// scripts/apply-patches.mjs (2026-12-25) — the single place that applies waiting patches to data.json.
// Run from the repo root:   node scripts/apply-patches.mjs [--now ISO]
//   reads   patches/pending/*.json   (one small file per patch, see scripts/lib/patches.mjs for the format)
//   writes  data.json (only if something applied), version.json (rev + 1, only if something applied)
//   moves   bad patches to patches/rejected/ with the reason (kept 14 days, then deleted)
//   deletes the patch files it applied (git history keeps them)
// Prints a summary for the Actions log and sets changed=true|false for the workflow.
// Exits 1 only if data.json itself cannot be read or the result would not be valid; a rejected patch is normal.
import { readFileSync, writeFileSync, readdirSync, mkdirSync, unlinkSync, statSync, appendFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { applyPatches, LIMITS } from './lib/patches.mjs';

const ROOT = process.cwd();
const PENDING = join(ROOT, 'patches', 'pending');
const REJECTED = join(ROOT, 'patches', 'rejected');
const KEEP_REJECTED_MS = 14 * 24 * 3600 * 1000;
const nowArg = process.argv.indexOf('--now');
const NOW = nowArg > 0 ? process.argv[nowArg + 1] : new Date().toISOString();

function setOutput(changed){ if(process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, 'changed=' + changed + '\n'); }

const dataPath = join(ROOT, 'data.json');
let raw, data;
try{ raw = readFileSync(dataPath, 'utf8'); data = JSON.parse(raw); }
catch(e){ console.error('Cannot read data.json: ' + e.message); setOutput(false); process.exit(1); }
const trailingNewline = raw.endsWith('\n');

mkdirSync(PENDING, { recursive: true }); mkdirSync(REJECTED, { recursive: true });

const files = readdirSync(PENDING).filter(f => f.endsWith('.json')).sort();
const items = files.map(file => {
  const p = join(PENDING, file);
  try{
    if(statSync(p).size > LIMITS.fileBytes) return { file, parseError: 'file is bigger than ' + LIMITS.fileBytes + ' bytes' };
    const text = readFileSync(p, 'utf8');
    try{ return { file, patch: JSON.parse(text) }; }
    catch(e){ return { file, parseError: 'not valid JSON: ' + e.message, raw: text.slice(0, 20000) }; }
  }catch(e){ return { file, parseError: 'cannot read: ' + e.message }; }
});

let result;
try{ result = applyPatches(data, items); }
catch(e){ console.error('Apply failed: ' + e.message); setOutput(false); process.exit(1); }

// 1. rejected patches: keep them, with the reason, out of pending
for(const r of result.rejected){
  const body = { rejectedAt: NOW, reason: r.reason, patch: r.patch !== undefined ? r.patch : undefined, raw: r.raw };
  writeFileSync(join(REJECTED, r.file), JSON.stringify(body, null, 1) + '\n');
  unlinkSync(join(PENDING, r.file));
}
// 2. old rejected files go
let pruned = 0;
for(const f of readdirSync(REJECTED).filter(f => f.endsWith('.json'))){
  try{
    const at = Date.parse(JSON.parse(readFileSync(join(REJECTED, f), 'utf8')).rejectedAt);
    if(Number.isFinite(at) && Date.parse(NOW) - at > KEEP_REJECTED_MS){ unlinkSync(join(REJECTED, f)); pruned++; }
  }catch(e){ /* unreadable: leave it for a human */ }
}
// 3. applied patches: write data + version, then remove the files
if(result.applied.length){
  const out = JSON.stringify(result.data, null, 1) + (trailingNewline ? '\n' : '');
  JSON.parse(out);   // must still be valid JSON
  writeFileSync(dataPath, out);
  const vp = join(ROOT, 'version.json');
  let v = { format: 1, rev: 0 };
  try{ v = JSON.parse(readFileSync(vp, 'utf8')); }catch(e){}
  v.rev = (Number.isInteger(v.rev) ? v.rev : 0) + 1;
  v.updatedAt = NOW;
  writeFileSync(vp, JSON.stringify(v, null, 2) + '\n');
  for(const a of result.applied) unlinkSync(join(PENDING, a.file));
}

console.log('Patches waiting: ' + items.length + ' · applied: ' + result.applied.length + ' · rejected: ' + result.rejected.length + ' · old rejected removed: ' + pruned);
for(const a of result.applied) console.log('  applied  ' + a.file + '  (' + a.who + ', ' + a.ops + ' op' + (a.ops === 1 ? '' : 's') + ')');
for(const r of result.rejected) console.log('  REJECTED ' + r.file + ' — ' + r.reason);
for(const c of result.conflicts) console.log('  CLASH    ' + c.story + ' / ' + c.field + ': ' + c.earlier + ' then ' + c.later + ' — later one kept');
if(result.applied.length) console.log('data.json saved; version.json rev is now ' + JSON.parse(readFileSync(join(ROOT, 'version.json'), 'utf8')).rev);
setOutput(result.applied.length || result.rejected.length || pruned ? true : false);
