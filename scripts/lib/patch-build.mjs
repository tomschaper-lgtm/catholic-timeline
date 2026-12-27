// Builds field-level patch files (see patches/README.md and scripts/lib/patches.mjs) from what a
// script changed in its in-memory copy of data.json. Used by the orchestrator so that it no longer
// rewrites data.json itself: it drops small patch files into patches/pending/ and the "Apply patches"
// workflow is the only thing that writes data.json.
//
// The same diff rules as the app's Publish (index.html patchBuildChunks): a story that did not exist
// at the start becomes {add}; a story that did gets {story, set:{only the fields that changed}} and
// {story, unset:[fields that were removed]}. Stories are never deleted here (this runner never
// removes entries). Settings / carloLinks, if changed, go as a {top} op.

import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { TOP_KEYS } from './patches.mjs';

export const MAX_BYTES = 600000;
export const MAX_OPS = 150;

// Snapshot of the top-level keys a patch can carry, taken when the run starts.
export function snapshotTop(dataJson){
  const out = {};
  for(const k of TOP_KEYS) if(dataJson && dataJson[k] !== undefined) out[k] = JSON.stringify(dataJson[k]);
  return out;
}

// baseline: Map-of-Maps from snapshotData() (key -> id -> JSON string of the item at run start).
// Returns { chunks:[[op,...],...], unsupported:string|null }.
//   unsupported is set when something OTHER than stories/settings/carloLinks changed (a list such as
//   tasks or changelog) — a patch cannot carry that, so the caller must use its old path instead.
export function buildOps(dataJson, baseline, topBaseline){
  const ops = [];
  const entriesBase = (baseline && baseline.entries) || new Map();
  for(const e of (dataJson && dataJson.entries) || []){
    if(!e || e.id == null) continue;
    const baseStr = entriesBase.get(String(e.id));
    if(baseStr === undefined){ ops.push({ add: e }); continue; }
    if(baseStr === JSON.stringify(e)) continue;
    const base = JSON.parse(baseStr);
    const set = {}, unset = [];
    for(const k of new Set([...Object.keys(e), ...Object.keys(base)])){
      if(k === 'id') continue;
      const now = (k in e) ? JSON.stringify(e[k]) : undefined;
      const was = (k in base) ? JSON.stringify(base[k]) : undefined;
      if(now === was) continue;
      if(k in e) set[k] = e[k]; else unset.push(k);
    }
    if(Object.keys(set).length) ops.push({ story: e.id, set });
    if(unset.length) ops.push({ story: e.id, unset });
  }
  const top = {};
  for(const k of TOP_KEYS){
    if(topBaseline && topBaseline[k] !== undefined && dataJson[k] !== undefined && JSON.stringify(dataJson[k]) !== topBaseline[k]) top[k] = dataJson[k];
  }
  if(Object.keys(top).length) ops.push({ top });

  // Any other list that changed (items added, removed or edited) cannot travel in a patch.
  let unsupported = null;
  for(const [key, val] of Object.entries(dataJson || {})){
    if(key === 'entries' || !Array.isArray(val)) continue;
    const base = (baseline && baseline[key]) || new Map();
    const now = new Map();
    for(const it of val) if(it && it.id != null) now.set(String(it.id), JSON.stringify(it));
    if(now.size !== base.size) { unsupported = '"' + key + '" changed'; break; }
    for(const [id, s] of now) if(base.get(id) !== s){ unsupported = '"' + key + '" changed'; break; }
    if(unsupported) break;
  }

  const chunks = [];
  let cur = null, bytes = 0;
  for(const op of ops){
    const b = JSON.stringify(op).length;
    if(!cur || bytes + b > MAX_BYTES || cur.length >= MAX_OPS){ cur = []; bytes = 0; chunks.push(cur); }
    cur.push(op); bytes += b;
  }
  return { chunks, unsupported };
}

function stamp(d){
  const p = n => String(n).padStart(2, '0');
  return d.getUTCFullYear() + p(d.getUTCMonth() + 1) + p(d.getUTCDate()) + '-' + p(d.getUTCHours()) + p(d.getUTCMinutes()) + p(d.getUTCSeconds());
}

// Writes one patch file per chunk into `dir`. Returns the repo-relative paths written.
// `label` (a task id, say) goes into the "who" field so the apply log shows where it came from.
export function writePatchFiles(chunks, dir, label){
  if(!chunks.length) return [];
  mkdirSync(dir, { recursive: true });
  const out = [];
  const now = new Date();
  chunks.forEach((ops, i) => {
    const rnd = Math.random().toString(36).slice(2, 6);
    const id = stamp(now) + '-orch-' + String(i + 1) + '-' + rnd;
    const patch = { id, who: 'orchestrator' + (label ? ':' + String(label).slice(0, 60) : ''), at: new Date(now.getTime() + i).toISOString(), ops };
    const path = join(dir, id + '.json');
    writeFileSync(path, JSON.stringify(patch));
    out.push(path);
  });
  return out;
}
