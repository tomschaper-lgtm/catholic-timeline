// scripts/services/image-generate.mjs  (v2, 2026-12-13: scene planner)
//
// Service: "image-generate"
//
// One task = one entity. NEW in v2: before any picture is made, a text model (the "scene planner",
// through ai-router.mjs, job "image-scene") reads the article, the variety menu in Scene_Ideas.md
// and a log of scenes already used across the collection, and writes 4-6 genuinely different scene
// descriptions. Candidate A and candidate B are made from two DIFFERENT scenes, and the scene text
// is saved in the task result so the app can show it. The master art-direction rules in
// Image_Generation.md still govern period, lighting, faces and style; the planner only decides WHAT
// is happening.
//
// Optional task.payload fields (all optional; the app will start sending them in a later version):
//   notes        free-text direction from the person; the planner must follow it
//   idea         a scene idea typed by the person; the planner expands it into two variants
//   useExact     true = skip the planner, use `idea` word for word for both candidates
//   avoid        array of scene titles/descriptions already tried; the planner must not repeat them
//
// If the planner fails (no key, bad answer), this falls back to the old single-prompt behaviour
// and records plannerError in the result, so a planner problem never blocks image making.
//
// This never touches data.json and never picks a winner — it hands back two files and asks to be
// reviewed. Picture Review (in the app) is where a human chooses, at which point a separate
// "image-finalize" task takes over.
//
// Requires Image_Generation.md and Scene_Ideas.md in the repo root, IMAGEGEN_API_KEY (pictures)
// and ANTHROPIC_API_KEY (planner; any key ai-router knows will do) passed by orchestrator.yml.

import { readFileSync } from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { stripHtml } from '../lib/text.mjs';
import { ask, jsonOf, flushUsage } from './ai-router.mjs';

const MASTER_INSTRUCTIONS_PATH = 'Image_Generation.md';
const SCENE_MENU_PATH = 'Scene_Ideas.md';
const SCENE_LOG_PATH = 'ai/image-scenes.jsonl';   // one line per scene used; read back to spot overused scene types

const TYPE_FOLDERS = { s: 'Saints', c: 'Councils', p: 'Persecutions', m: 'Marian', u: 'Eucharistic', e: 'Events' };

// Fallback only — used when an entry has no explicit "Location"/"Region" Quick Fact to draw on.
// Not meant to be precise, just enough for OpenAI to place the scene roughly correctly.
const REGION_NAMES = {
  rome: 'Italy', west: 'Western Europe', brit: 'Britain and Ireland',
  east: 'Byzantium and Eastern Europe', holy: 'the Holy Land',
  africa: 'Africa', americas: 'the Americas', asia: 'Asia and Oceania'
};

function getFact(entry, label){
  const f = (entry.facts || []).find(f => f.label === label);
  return f ? f.value : '';
}
function locationOf(entry){
  return getFact(entry, 'Location') || REGION_NAMES[entry.r] || '';
}

// The six category lead-ins, confirmed with Tom — every one names "Catholic ___" up front since
// OpenAI has no built-in notion of this project. This is just the identifying header line;
// the actual scene is picked by the model itself, per Image_Generation.md \u00a71-3, using the
// full article text appended after it in the final prompt (see articleText() below).
export function buildSceneRequest(entry, note){
  let line;
  switch(entry.t){
    case 's': {
      const feast = getFact(entry, 'Feast day') || 'unknown';
      line = `Catholic saint - ${entry.n}, ${entry.y} AD, feast day ${feast}. Follow the included Md file.`;
      break;
    }
    case 'c':
      line = `Catholic Church council - ${entry.n}, convened ${entry.y} AD at ${locationOf(entry)}. Follow the included Md file.`;
      break;
    case 'p': {
      const region = getFact(entry, 'Region') || REGION_NAMES[entry.r] || '';
      line = `Catholic historical persecution - ${entry.n}, ${region}, ${entry.y} AD. Follow the included Md file.`;
      break;
    }
    case 'm':
      line = `Catholic Marian apparition - ${entry.n}, ${entry.y} AD, at ${locationOf(entry)}. Follow the included Md file.`;
      break;
    case 'u':
      line = `Catholic Eucharistic miracle - ${locationOf(entry)}, ${entry.y} AD. Follow the included Md file.`;
      break;
    case 'e':
    default:
      line = `Catholic historical event - ${entry.n}, ${entry.y} AD at ${locationOf(entry)}. Follow the included Md file.`;
      break;
  }
  if(note && note.trim()) line += `\nExtra note to consider: "${note.trim()}"`;
  return line;
}

// Section 1 of Image_Generation.md ("Read the Article First") and \u00a73 ("Choose the Most
// Meaningful Scene") both depend on the model actually having the article in front of it — this
// wasn't part of the original design and would have silently made those sections do nothing.
// Headings included, since \u00a73 explicitly favors scenes tied to named events, and a heading is
// often the clearest signal of which event a section covers.
export function articleText(entry){
  const sections = (entry.art && entry.art.sections) || [];
  return sections
    .map(s => {
      const heading = stripHtml(s.h || '').replace(/\s+/g, ' ').trim();
      const body = stripHtml(s.b || '').replace(/\s+/g, ' ').trim();
      if(!body) return '';
      return (heading ? heading + '\n' : '') + body;
    })
    .filter(Boolean)
    .join('\n\n');
}

// OpenAI encodes straight to JPEG on its side (output_format below) rather than this handler
// decoding a PNG and re-encoding it — same result (no PNG ever touches the repo), no image
// library needed here, and a smaller response over the wire. output_compression is JPEG-only
// (ignored for png/webp) and defaults to 100 if omitted, which is barely smaller than PNG — 90
// is a size/quality point well suited to a portrait shown at phone-article width.
// SIZE (2026-12-14): the candidates are made in a tall phone-screen shape, about 9:19.5 (an iPhone 17
// Pro screen is 1206x2622). gpt-image-2 accepts any WIDTHxHEIGHT where both edges are multiples of 16,
// the long edge is at most 3840, the long:short ratio is at most 3:1 and the total is 0.65-8.3 million
// pixels. 768x1664 is 0.4615 (the phone is 0.4599). Override with the IMAGE_SIZE_CANDIDATE variable.
// If OpenAI ever rejects the size, this falls back once to the old 1024x1536 and says so in the result.
const SIZE_CANDIDATE = (process.env.IMAGE_SIZE_CANDIDATE || '768x1664').trim();
const SIZE_FALLBACK = '1024x1536';
async function generateOneImage(prompt, quality, apiKey, sizeNote){
  let size = SIZE_CANDIDATE;
  for(let attempt = 0; attempt < 2; attempt++){
    const res = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'gpt-image-2', prompt, size, quality,
        output_format: 'jpeg', output_compression: 90
      })
    });
    if(!res.ok){
      const errText = await res.text().catch(() => '');
      if(attempt === 0 && res.status === 400 && /size|resolution|dimension/i.test(errText) && size !== SIZE_FALLBACK){
        if(sizeNote) sizeNote.fellBack = SIZE_CANDIDATE + ' rejected: ' + errText.slice(0, 160);
        size = SIZE_FALLBACK;
        continue;
      }
      throw new Error('OpenAI images/generations ' + res.status + ': ' + errText.slice(0, 300));
    }
    const data = await res.json();
    if(sizeNote) sizeNote.size = size;
    return Buffer.from(data.data[0].b64_json, 'base64'); // already JPEG bytes
  }
}


// ---------------------------------------------------------------------------------------------
// Scene planner
// ---------------------------------------------------------------------------------------------

const PLANNER_SYSTEM = [
  'You are the scene planner for a Catholic history timeline. You decide WHAT is happening in an illustration; a separate step paints it as a photorealistic historical photograph.',
  '',
  'Work in two steps and return both in one JSON object.',
  '',
  '1. "standout": three to five short strings naming what is distinctive about THIS person or event, taken only from the article: signature episodes, places, works, companions, objects, patronage, the thing they are remembered for.',
  '2. "scenes": four to six scene options, best first. Every scene must come from something in "standout" or the article. Each scene is an object with:',
  '   - "title": 3-7 words',
  '   - "activity": one short tag for the kind of activity (for example: teaching children, building, saying Mass, nursing the sick, traveling, farming, hearing confession, debating, copying manuscripts, praying, founding, caring for the poor, meal, council session). Use the tags in the menu when one fits.',
  '   - "setting": one short tag (for example: hospital ward, road, harbor, courtyard, field, workshop, prison, mountain, village square, church interior)',
  '   - "sightline": ONE sentence of staging for anything people are looking at (an apparition, a miracle, a speaker, a patient, an altar). Say where the object of attention sits in the picture frame (for example: upper left, over the church wall), where the onlookers stand (for example: foreground right), and that they are turned in profile or three-quarter view toward it, so every pair of eyes points at that one spot INSIDE the frame. If nobody is looking at anything in particular, say "none".',
  '   - "emotion": one word for the feeling on the saint\'s face while doing the task (for example: joyful, somber, pensive, prayerful, playful, peaceful, tender, determined, weary, amused, concentrating, compassionate)',
  '   - "camera": the viewpoint and distance (for example: over the shoulder, high angle looking down on a courtyard, low angle through a doorway, wide landscape with the figure small, close on hands, from the back of a crowd, side profile in motion)',
  '   - "description": 2 to 4 sentences, ready to give to a painter: who is there (number, ages, roles), what each is doing, where, what time of day and weather, what the main object or action is. Concrete and visual. No names of modern things. No readable writing, signs or lettering anywhere in the scene.',
  '   - "basis": the fact or sentence from the article that supports this scene, in your own short words',
  '   - "inference": true if the scene is a plausible everyday scene that the article does not state directly, otherwise false. Never present an inferred scene as a documented event.',
  '',
  'SIGHTLINES (image makers get this wrong unless it is spelled out): whenever people react to something, that something must be visible inside the frame, and the viewers must be placed and turned so their eyes clearly meet it. Put the camera beside or slightly behind the onlookers, not in front of them, so they are seen in profile or three-quarter view looking into the picture toward the object. Never have onlookers look at the camera, out of frame, or at empty sky or wall that is not the apparition. For an apparition or miracle, state its position in the frame and have every onlooker face that spot with the same angle of gaze (a little upward if it is above them).',
  '',
  'ESSENCE FIRST (this outranks every variety rule):',
  '- Scene 1 must show the moment this person or event is MOST known for: the thing in "standout" that a well-informed Catholic would name first. Scene 2 must be either a second defining moment or the same defining moment from a very different viewpoint.',
  '- Everyday or generic scenes (feeding the poor, teaching children, nursing, building, praying alone) may appear only as later options, and only if the article documents them as part of this person\'s life. Never use them to stand in for the story.',
  '- Variety comes from camera, setting and framing, and from choosing different defining moments. It never comes from drifting away from the story.',
  '- Recognition test for every scene: if someone knew this story, would they recognize who or what this is without a caption? If not, discard the scene.',
  '- Follow the category named at the start of SUBJECT:',
  '   * Marian apparition: the apparition itself is the scene. Mary must be shown as the article describes her (where she stands or appears, clothing, light, gestures), with the visionaries reacting as they did, and only what the witnesses could actually see. Never replace the apparition with the visionary\'s ordinary life. Never include churches, shrines or statues built afterward.',
  '   * Eucharistic miracle: the miracle itself and the people who witnessed it (the priest, the host or the altar, the doubter, the onlookers).',
  '   * Council: the assembly in session at a defining moment (the debate, the vote, the arrival, a bishop speaking), not a lone bishop at a desk.',
  '   * Persecution: the historical circumstance, shown with dignity and without gore; the people and what they stood for.',
  '   * Event: the event itself as it happened.',
  '   * Saint: a defining episode from the saint\'s life (a conversion, a founding, a famous act or encounter, a martyrdom shown with dignity); ordinary life only as later options.',
  '',
  'Rules for variety (they apply after the essence rules above):',
  '- The first two scenes must differ in activity AND setting AND camera. They will be painted side by side.',
  '- The six options must not repeat each other. At least one option must avoid desks, scrolls, writing, and preaching to a crowd.',
  '- Do not default to "a person at a desk writing" or "a group of six or seven people standing around a speaker". Those are allowed only when the article makes them the defining moment, and then the camera and setting must still be unusual.',
  '- Prefer action, work, travel, service and human contact over standing and talking. Vary the number of people from one figure to a crowd. Prefer bright outdoor or daylit places.',
  '- You are given counts of scene types already used in the collection. Avoid the most used ones unless the article demands them, and never at the cost of showing the defining moment.',
  '- Obey "avoid" (scenes already tried) and "direction" (a direct instruction from the owner). Direction overrides the menu and the variety rules, but never the facts of the article or the rule against signs and lettering.',
  '- The saint (or central person) is the obvious subject. Their face must be clearly visible and well lit, in profile, three-quarter view, or turned toward the person or task, never from behind, hooded, in shadow, hidden by someone else, or tiny in a wide view. They are NOT posing and NOT looking at the camera: they are absorbed in the task. The emotion on their face comes from what they are doing. Say in each description where the face is and what it shows.',
  '- Be historically honest: no anachronisms, no buildings that did not yet exist, nothing the article contradicts.',
  '',
  'Return ONLY the JSON object: {"standout": [...], "scenes": [...]}. No commentary.'
].join('\n');

const IDEA_SYSTEM = [
  'You are the scene planner for a Catholic history timeline. The owner has chosen a scene idea. Expand it into exactly TWO variants of that same idea, differing in camera angle, distance and composition (not in the event itself), each fit to be given to a painter who will make a photorealistic historical photograph.',
  'Stay faithful to the idea and to the facts in the article. If the subject is a Marian apparition, Mary must appear as the article describes her. No readable writing, signs or lettering anywhere in the scene. No anachronisms.',
  'Whenever people react to something, give a "sightline" (where the object sits in the frame, where the onlookers stand, all turned toward it in profile or three-quarter view). Keep the saint\'s face clearly visible and well lit, turned toward the task (never posing, never looking at the camera), with an emotion that fits the task; give it in "emotion".',
  'Return ONLY JSON: {"standout": [], "scenes": [ {"title","activity","setting","camera","sightline","emotion","description","basis","inference"}, {…} ]}. "description" is 2-4 concrete visual sentences; "inference" is true if the idea goes beyond what the article states.'
].join('\n');

function clean(s, max){ return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, max); }

export function normalizeScenes(obj){
  const raw = Array.isArray(obj && obj.scenes) ? obj.scenes : [];
  const scenes = raw.map(s => ({
    title: clean(s && s.title, 80),
    activity: clean(s && s.activity, 60).toLowerCase(),
    setting: clean(s && s.setting, 60).toLowerCase(),
    camera: clean(s && s.camera, 120),
    emotion: clean(s && s.emotion, 40).toLowerCase(),
    sightline: clean(s && s.sightline, 300),
    description: clean(s && s.description, 1000),
    basis: clean(s && s.basis, 300),
    inference: !!(s && s.inference)
  })).filter(s => s.description.length >= 40);
  const standout = (Array.isArray(obj && obj.standout) ? obj.standout : []).map(x => clean(x, 200)).filter(Boolean).slice(0, 6);
  return { standout, scenes };
}

// Candidate A is the planner's first choice. Candidate B is the first later option that differs in
// activity and setting; if none does, the first that differs in either; otherwise the next one.
export function pickPair(scenes){
  if(scenes.length < 2) return null;
  const a = scenes[0];
  const rest = scenes.slice(1);
  const b = rest.find(s => s.activity !== a.activity && s.setting !== a.setting)
    || rest.find(s => s.activity !== a.activity || s.setting !== a.setting)
    || rest[0];
  return [a, b];
}

function readLogLines(){
  try{
    return readFileSync(SCENE_LOG_PATH, 'utf8').split('\n').filter(Boolean)
      .map(l => { try{ return JSON.parse(l); }catch(e){ return null; } }).filter(Boolean);
  }catch(e){ return []; }
}

// "teaching children x4, preaching x11, ..." for the last 150 scenes, most used first.
export function usageDigest(lines){
  const recent = lines.slice(-150);
  const counts = {};
  recent.forEach(l => { if(l.activity) counts[l.activity] = (counts[l.activity] || 0) + 1; });
  const top = Object.entries(counts).sort((x, y) => y[1] - x[1]).slice(0, 14);
  if(!top.length) return '(no scenes logged yet)';
  return top.map(([k, n]) => k + ' x' + n).join(', ') + ' (of the last ' + recent.length + ' scenes)';
}

async function runPlanner(entry, headerLine, article, payload){
  let menu = '';
  try{ menu = readFileSync(SCENE_MENU_PATH, 'utf8').trim(); }catch(e){ menu = '(Scene_Ideas.md not found; use your own judgment.)'; }
  const digest = usageDigest(readLogLines());
  const idea = clean(payload.idea, 1500);
  const avoid = (Array.isArray(payload.avoid) ? payload.avoid : []).map(x => clean(x, 300)).filter(Boolean).slice(0, 12);
  const notes = clean(payload.notes, 1500);

  const user = [
    'SUBJECT: ' + headerLine.split('\n')[0].replace(/ Follow the included Md file\.?/, ''),
    idea ? 'OWNER\'S CHOSEN IDEA (expand into two variants): ' + idea : '',
    notes ? 'DIRECTION FROM THE OWNER (must be followed): ' + notes : '',
    avoid.length ? 'AVOID (already tried):\n- ' + avoid.join('\n- ') : '',
    'SCENE TYPES ALREADY USED IN THE COLLECTION: ' + digest,
    'SCENE MENU (ideas for varying how a story is shown; the story itself always comes first):\n' + menu,
    article ? 'ARTICLE:\n' + article : '(No article text on file. Use only the identifying details above and historically plausible detail; mark every scene as inference.)'
  ].filter(Boolean).join('\n\n');

  let lastErr = null;
  for(let attempt = 0; attempt < 2; attempt++){
    try{
      const r = await ask('image-scene', idea ? IDEA_SYSTEM : PLANNER_SYSTEM, user);
      const parsed = normalizeScenes(jsonOf(r.text));
      if(parsed.scenes.length >= 2) return Object.assign(parsed, { model: r.model, by: r.by });
      lastErr = new Error('planner returned fewer than 2 usable scenes');
    }catch(e){ lastErr = e; }
  }
  throw lastErr;
}

function imagePrompt(masterInstructions, headerLine, article, scene){
  const parts = [masterInstructions.trim(), '---', headerLine];
  if(scene){
    parts.push(
      'SCENE TO DEPICT (already chosen — paint exactly this, do not substitute another scene):\n' + scene.description +
      (scene.camera ? '\nCamera: ' + scene.camera + '.' : '') +
      (scene.sightline && !/^none\b/i.test(scene.sightline) ? '\nSightlines: ' + scene.sightline + ' Everyone who is looking at something looks directly at it, with their eyes and heads turned toward that point inside the picture; nobody looks at the camera or out of frame.' : '') +
      '\nThe main subject\'s face is clearly visible, well lit and the obvious focus; they are absorbed in the task, not posing and not looking at the camera' + (scene.emotion ? ', and their face shows a ' + scene.emotion + ' expression' : '') + '.' +
      '\nNo readable text, signs, banners or lettering anywhere in the image; any writing on books or scrolls must be soft and unreadable.'
    );
    parts.push(article ? 'ARTICLE (for historical accuracy only; the scene above is already decided):\n' + article : '');
  }else{
    parts.push(article ? 'ARTICLE:\n' + article : '(No article text on file for this entry — use only the identifying details above and historically plausible detail per the guidelines.)');
  }
  return parts.filter(Boolean).join('\n\n');
}

/**
 * Handler signature expected by scripts/orchestrator.mjs: (task, dataJson) => outcome
 */
export async function runImageGenerate(task, dataJson){
  const apiKey = process.env.IMAGEGEN_API_KEY;
  if(!apiKey) throw new Error('Missing IMAGEGEN_API_KEY secret (add it under repo Settings → Secrets → Actions).');

  const entry = (dataJson.entries || []).find(e => e.id === task.entityId);
  if(!entry){
    return { result: null, summary: 'skipped — no entry with id ' + task.entityId };
  }

  let masterInstructions;
  try{ masterInstructions = readFileSync(MASTER_INSTRUCTIONS_PATH, 'utf8'); }
  catch(e){ throw new Error(MASTER_INSTRUCTIONS_PATH + ' not found in repo root.'); }

  const payload = task.payload || {};
  const note = clean(payload.notes, 1500);
  const headerLine = buildSceneRequest(entry, '');
  const article = articleText(entry);

  // --- decide the two scenes -------------------------------------------------------------
  let plan = null, plannerError = '', pair = null, usedPlanner = false;
  const idea = clean(payload.idea, 1500);
  if(idea && payload.useExact){
    const exact = { title: 'Your scene', activity: '', setting: '', camera: '', sightline: '', emotion: '', description: idea, basis: '', inference: true };
    pair = [exact, exact];
    plan = { standout: [], scenes: [exact], model: '', by: '' };
  }else{
    try{
      plan = await runPlanner(entry, headerLine, article, payload);
      pair = idea ? [plan.scenes[0], plan.scenes[1]] : pickPair(plan.scenes);
      usedPlanner = true;
    }catch(e){
      plannerError = String(e && e.message || e).slice(0, 300);
    }
  }

  const prompts = pair
    ? [imagePrompt(masterInstructions, headerLine, article, pair[0]), imagePrompt(masterInstructions, headerLine, article, pair[1])]
    : (() => {
        // Fallback: the old behaviour (one prompt, article chosen by the image model), with the note on top.
        const old = [masterInstructions.trim(), '---', buildSceneRequest(entry, note),
          article ? 'ARTICLE:\n' + article : '(No article text on file for this entry — use only the identifying details above and historically plausible detail per the guidelines.)'].join('\n\n');
        return [old, old];
      })();

  const folder = TYPE_FOLDERS[entry.t] || 'Other';
  const dir = path.join('Images', folder);
  await fsp.mkdir(dir, { recursive: true });
  const pathA = path.join(dir, entry.id + '-candidate-a.jpg').split(path.sep).join('/');
  const pathB = path.join(dir, entry.id + '-candidate-b.jpg').split(path.sep).join('/');

  // Two separate calls, not one call asking for n=2 — keeps each candidate independently
  // retryable later and means a failure on one doesn't cost the other.
  const sizeNote = {};
  const [bufA, bufB] = await Promise.all([
    generateOneImage(prompts[0], 'medium', apiKey, sizeNote),
    generateOneImage(prompts[1], 'medium', apiKey, sizeNote)
  ]);
  await fsp.writeFile(pathA, bufA);
  await fsp.writeFile(pathB, bufB);

  const filesToCommit = [pathA, pathB];

  // --- log the scenes used (for variety counts) and the planner's spend -------------------
  if(usedPlanner){
    try{
      await fsp.mkdir(path.dirname(SCENE_LOG_PATH), { recursive: true });
      const at = new Date().toISOString();
      const lines = pair.map((s, i) => JSON.stringify({ at, id: entry.id, side: i ? 'b' : 'a', activity: s.activity, setting: s.setting, camera: s.camera, title: s.title })).join('\n') + '\n';
      await fsp.appendFile(SCENE_LOG_PATH, lines);
      filesToCommit.push(SCENE_LOG_PATH);
    }catch(e){ /* logging is best-effort */ }
  }
  try{ const u = await flushUsage(); if(u) filesToCommit.push(u); }catch(e){ /* best-effort */ }

  const sceneOut = (s) => s ? { title: s.title, activity: s.activity, setting: s.setting, camera: s.camera, sightline: s.sightline, emotion: s.emotion, description: s.description, basis: s.basis, inference: s.inference } : null;
  const picked = new Set(pair || []);
  return {
    awaitingReview: true,
    result: {
      entityId: entry.id, name: entry.n,
      candidateA: pathA, candidateB: pathB,
      sceneRequest: headerLine, note,
      // v2 fields (older app versions simply ignore them)
      sceneA: pair ? sceneOut(pair[0]) : null,
      sceneB: pair ? sceneOut(pair[1]) : null,
      alternatives: plan ? plan.scenes.filter(s => !picked.has(s)).map(sceneOut) : [],
      standout: plan ? plan.standout : [],
      plannerModel: plan && plan.model ? plan.model : '',
      imageSize: sizeNote.size || '', sizeFallback: sizeNote.fellBack || '',
      plannerError: plannerError
    },
    summary: 'generated 2 candidates for ' + entry.n + (usedPlanner ? ' (planned scenes)' : plannerError ? ' (planner failed: ' + plannerError.slice(0, 80) + ')' : ''),
    filesToCommit
  };
}
