// scripts/lib/patches.mjs (2026-12-25) — the rules for applying "patch" files to data.json.
// Pure functions only (no file or network access) so they can be tested to death.
//
// A patch is one small JSON file written by any writer (the app's Publish, the orchestrator, a script):
//   { "id": "…", "who": "app-publish", "at": "2026-12-25T23:00:00Z",
//     "ops": [ { "story": "st-augustine-430", "set": { "audio": "…", "audioTiming": "…" } },
//              { "story": "st-augustine-430", "unset": ["oldField"] },
//              { "add": { "id": "…", "n": "…", "y": 0, "t": "s", "r": "rome", … } },
//              { "delete": "story-id" },
//              { "top": { "settings": { … } } } ] }       (whole-value replace of an allowed top-level key, see TOP_KEYS)
// A patch names a story id and a field. Never a file, a line, or an array position, so the later move to
// one-file-per-story only changes the apply step, not the writers.
//
// Rules: a patch is applied whole or not at all (any bad op rejects the whole patch, with a reason).
// Patches apply oldest "at" first (ties by file name). If two patches set the SAME field of the SAME story to
// different values, the later one wins and the clash is reported. Only entries (data.json "entries") are
// addressed, plus the whole-value "top" op for the few top-level keys the app edits (TOP_KEYS). Nothing else in
// data.json can be touched by a patch.

export const LIMITS = { fileBytes: 1_000_000, ops: 200, fieldsPerOp: 100 };
export const TOP_KEYS = ['settings', 'carloLinks'];
const FIELD_RE = /^[A-Za-z0-9_]+(\.[A-Za-z0-9_]+)*$/;

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const clone = (v) => JSON.parse(JSON.stringify(v));

export function validateShape(p){
  if(!isObj(p)) return 'the patch is not a JSON object';
  if(typeof p.id !== 'string' || !p.id) return 'missing "id"';
  if(typeof p.who !== 'string' || !p.who) return 'missing "who"';
  if(typeof p.at !== 'string' || Number.isNaN(Date.parse(p.at))) return 'missing or unreadable "at" time';
  if(!Array.isArray(p.ops) || !p.ops.length) return '"ops" must be a non-empty list';
  if(p.ops.length > LIMITS.ops) return 'more than ' + LIMITS.ops + ' ops';
  return null;
}

function checkField(f){
  if(typeof f !== 'string' || !FIELD_RE.test(f)) return 'bad field name "' + f + '"';
  if(f === 'id' || f.startsWith('id.')) return 'the "id" of a story can never be changed';
  return null;
}

function setPath(entry, path, value){
  const parts = path.split('.');
  let cur = entry;
  for(let i = 0; i < parts.length - 1; i++){
    const k = parts[i];
    if(cur[k] === undefined) cur[k] = {};
    if(!isObj(cur[k])) throw new Error('"' + parts.slice(0, i + 1).join('.') + '" is not an object, so "' + path + '" cannot be set');
    cur = cur[k];
  }
  cur[parts[parts.length - 1]] = value;
}
function unsetPath(entry, path){
  const parts = path.split('.');
  let cur = entry;
  for(let i = 0; i < parts.length - 1; i++){ cur = cur && cur[parts[i]]; if(!isObj(cur)) return; }
  delete cur[parts[parts.length - 1]];
}

// Apply ONE patch to `entries` (an array, changed in place only if every op succeeds). Throws Error(reason).
// `touched` gets one "story|field" key per set/unset so the caller can spot clashes.
function applyOne(entries, topIn, patch){
  const topWork = Object.assign({}, topIn);
  const work = entries.map(e => e);                 // shallow copy of the list; entries cloned when first changed
  const changed = new Map();                        // id -> cloned entry
  const touched = [];
  const get = (id) => changed.get(id) || work.find(e => e && e.id === id);
  const own = (id) => {
    if(changed.has(id)) return changed.get(id);
    const i = work.findIndex(e => e && e.id === id);
    if(i < 0) return null;
    const c = clone(work[i]); work[i] = c; changed.set(id, c); return c;
  };
  patch.ops.forEach((op, n) => {
    const at = 'op ' + (n + 1) + ': ';
    try{
      if(!isObj(op)) throw new Error('not an object');
      const kinds = ['set', 'unset', 'add', 'delete', 'top'].filter(k => k in op);
      if(kinds.length !== 1) throw new Error('needs exactly one of set / unset / add / delete / top');
      if('top' in op){
        if(!isObj(op.top) || !Object.keys(op.top).length) throw new Error('"top" must be an object with at least one key');
        for(const [k, v] of Object.entries(op.top)){
          if(!TOP_KEYS.includes(k)) throw new Error('"top" may only change: ' + TOP_KEYS.join(', ') + ' (not "' + k + '")');
          topWork[k] = clone(v); touched.push({ story: '(top)', field: k, value: JSON.stringify(v) });
        }
      }else if('add' in op){
        const e = op.add;
        if(!isObj(e) || typeof e.id !== 'string' || !e.id) throw new Error('"add" needs a story object with an "id"');
        if(get(e.id)) throw new Error('story "' + e.id + '" already exists');
        const c = clone(e); work.push(c); changed.set(e.id, c);
      }else if('delete' in op){
        const id = op.delete;
        if(typeof id !== 'string' || !get(id)) throw new Error('cannot delete "' + id + '": no such story');
        const i = work.findIndex(e => e && e.id === id); work.splice(i, 1); changed.delete(id);
      }else{
        if(typeof op.story !== 'string' || !op.story) throw new Error('missing "story"');
        const e = own(op.story);
        if(!e) throw new Error('no such story "' + op.story + '"');
        if('set' in op){
          if(!isObj(op.set) || !Object.keys(op.set).length) throw new Error('"set" must be an object with at least one field');
          if(Object.keys(op.set).length > LIMITS.fieldsPerOp) throw new Error('too many fields in one op');
          for(const [f, v] of Object.entries(op.set)){
            const bad = checkField(f); if(bad) throw new Error(bad);
            setPath(e, f, clone(v)); touched.push({ story: op.story, field: f, value: JSON.stringify(v) });
          }
        }else{
          if(!Array.isArray(op.unset) || !op.unset.length) throw new Error('"unset" must be a non-empty list of field names');
          for(const f of op.unset){
            const bad = checkField(f); if(bad) throw new Error(bad);
            unsetPath(e, f); touched.push({ story: op.story, field: f, value: undefined });
          }
        }
      }
    }catch(err){ throw new Error(at + err.message); }
  });
  const ids = new Set();
  for(const e of work){ if(!e || typeof e.id !== 'string') throw new Error('a story lost its id'); if(ids.has(e.id)) throw new Error('duplicate story id "' + e.id + '"'); ids.add(e.id); }
  return { entries: work, top: topWork, touched };
}

// patches: [{ file, patch }] (patch may be an unparsed string/Error marker as { file, parseError }).
// Returns { data, applied:[{file,id,who,ops}], rejected:[{file,reason,patch}], conflicts:[…] } and never mutates `data`.
export function applyPatches(data, items){
  const out = { data, applied: [], rejected: [], conflicts: [] };
  let entries = Array.isArray(data && data.entries) ? data.entries : null;
  if(!entries) throw new Error('data.json has no "entries" list');
  const ready = [];
  for(const it of items){
    if(it.parseError){ out.rejected.push({ file: it.file, reason: it.parseError, raw: it.raw }); continue; }
    const bad = validateShape(it.patch);
    if(bad){ out.rejected.push({ file: it.file, reason: bad, patch: it.patch }); continue; }
    ready.push(it);
  }
  ready.sort((a, b) => Date.parse(a.patch.at) - Date.parse(b.patch.at) || (a.file < b.file ? -1 : a.file > b.file ? 1 : 0));
  let topState = {};
  const last = new Map();   // "story|field" -> { value, file }
  const seenIds = new Set();
  for(const it of ready){
    try{
      if(seenIds.has(it.patch.id)) throw new Error('patch id "' + it.patch.id + '" was already used in this run');
      const r = applyOne(entries, topState, it.patch);
      entries = r.entries; topState = r.top; seenIds.add(it.patch.id);
      for(const t of r.touched){
        const k = t.story + '|' + t.field, prev = last.get(k);
        if(prev && prev.value !== t.value) out.conflicts.push({ story: t.story, field: t.field, earlier: prev.file, later: it.file, winner: it.file });
        last.set(k, { value: t.value, file: it.file });
      }
      out.applied.push({ file: it.file, id: it.patch.id, who: it.patch.who, ops: it.patch.ops.length });
    }catch(err){ out.rejected.push({ file: it.file, reason: err.message, patch: it.patch }); }
  }
  out.data = out.applied.length ? Object.assign({}, data, topState, { entries }) : data;
  return out;
}
