// scripts/update-issues-log.mjs
//
// Folds a scanner's JSON result into issues-log.json, the file the app's "Issues" screen (Owner Tools) reads.
//   node scripts/update-issues-log.mjs <scan.json> [issues-log.json]
// scan.json looks like { source: 'audio-links', errors: [{ kind, id, name, msg }] }.
//
// issues-log.json: { checkedAt, current: [issue...], history: [{ at, source, errors }] }
//   current  — what is wrong as of the latest check. Each source replaces only its own entries, so a new
//              kind of check can be added later without wiping the others. `since` is when an issue was
//              first seen (kept while it keeps appearing), so the screen can say how long it has been open.
//   history  — one line per check (newest last, last 60 kept): how many errors it found.
// Returns { changed } so a workflow can skip the commit when nothing differs.

import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const MAX_CURRENT = 300, MAX_HISTORY = 60;

export function foldScanIntoLog(log, scan, nowIso){
  const prev = (log && typeof log === 'object') ? log : {};
  const oldCurrent = Array.isArray(prev.current) ? prev.current : [];
  const history = Array.isArray(prev.history) ? prev.history.slice() : [];
  const source = scan.source || 'unknown';
  const key = i => [i.source, i.kind, i.id].join('|');
  const oldByKey = new Map(oldCurrent.map(i => [key(i), i]));
  const fresh = (scan.errors || []).slice(0, MAX_CURRENT).map(e => {
    const item = { source, kind: e.kind, id: e.id, name: e.name, msg: e.msg };
    const was = oldByKey.get(key(item));
    item.since = was && was.since ? was.since : nowIso;
    return item;
  });
  const others = oldCurrent.filter(i => i.source !== source);
  history.push({ at: nowIso, source, errors: (scan.errors || []).length });
  return { checkedAt: nowIso, current: others.concat(fresh), history: history.slice(-MAX_HISTORY) };
}

export async function updateIssuesLog(scanPath, logPath, nowIso){
  const scan = JSON.parse(await fs.readFile(scanPath, 'utf8'));
  let log = null;
  try{ log = JSON.parse(await fs.readFile(logPath, 'utf8')); }catch(_e){ log = null; }
  const next = foldScanIntoLog(log, scan, nowIso || new Date().toISOString());
  // A check that found exactly what the last one found is not worth a commit: compare ignoring the timestamps.
  const strip = l => JSON.stringify({ c: (l && l.current || []).map(i => [i.source, i.kind, i.id, i.msg]) });
  const changed = strip(log) !== strip(next) || !log;
  if(changed) await fs.writeFile(logPath, JSON.stringify(next, null, 1) + '\n');
  return { changed, count: next.current.length };
}

if(process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)){
  const [scanPath, logPath = 'issues-log.json'] = process.argv.slice(2);
  if(!scanPath){ console.error('usage: node scripts/update-issues-log.mjs <scan.json> [issues-log.json]'); process.exit(2); }
  updateIssuesLog(scanPath, logPath).then(r => {
    console.log(r.changed ? 'issues-log.json updated: ' + r.count + ' open issue(s).' : 'No change in issues (' + r.count + ' open).');
    if(process.env.GITHUB_OUTPUT) return fs.appendFile(process.env.GITHUB_OUTPUT, 'changed=' + r.changed + '\n');
  }).catch(e => { console.error('update failed: ' + (e && e.message || e)); process.exit(1); });
}
