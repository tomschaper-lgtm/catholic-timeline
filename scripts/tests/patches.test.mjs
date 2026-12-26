import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { applyPatches } from '../lib/patches.mjs';

const base = () => ({ v: 1, entries: [
  { id: 'a-1', n: 'A', y: 1, audio: 'a.mp3', art: { sections: [{ h: 'x', b: 'y' }] } },
  { id: 'b-2', n: 'B', y: 2, audio: 'b.mp3' } ], tasks: [{ id: 't' }] });
const P = (file, at, ops, extra) => ({ file, patch: Object.assign({ id: file, who: 'test', at, ops }, extra) });

test('set on different fields of the same story from two patches: both stay', () => {
  const r = applyPatches(base(), [
    P('p1', '2026-12-25T10:00:00Z', [{ story: 'a-1', set: { audioTiming: 't.json' } }]),
    P('p2', '2026-12-25T10:00:01Z', [{ story: 'a-1', set: { n: 'A!' } }]) ]);
  assert.equal(r.applied.length, 2); assert.equal(r.conflicts.length, 0);
  const a = r.data.entries[0]; assert.equal(a.audioTiming, 't.json'); assert.equal(a.n, 'A!'); assert.equal(a.audio, 'a.mp3');
});
test('same field, different values: later wins and the clash is reported', () => {
  const r = applyPatches(base(), [
    P('p2', '2026-12-25T10:00:05Z', [{ story: 'a-1', set: { n: 'LATER' } }]),
    P('p1', '2026-12-25T10:00:00Z', [{ story: 'a-1', set: { n: 'EARLIER' } }]) ]);
  assert.equal(r.data.entries[0].n, 'LATER'); assert.equal(r.conflicts.length, 1);
  assert.deepEqual([r.conflicts[0].earlier, r.conflicts[0].later], ['p1', 'p2']);
});
test('same field, same value: no clash', () => {
  const r = applyPatches(base(), [P('p1', '2026-12-25T10:00:00Z', [{ story: 'a-1', set: { n: 'Z' } }]), P('p2', '2026-12-25T10:00:01Z', [{ story: 'a-1', set: { n: 'Z' } }])]);
  assert.equal(r.conflicts.length, 0);
});
test('a patch with one bad op is rejected whole; nothing from it is applied', () => {
  const d = base();
  const r = applyPatches(d, [P('p1', '2026-12-25T10:00:00Z', [{ story: 'a-1', set: { n: 'CHANGED' } }, { story: 'nope', set: { n: 'x' } }])]);
  assert.equal(r.applied.length, 0); assert.equal(r.rejected.length, 1); assert.match(r.rejected[0].reason, /op 2.*no such story/);
  assert.equal(r.data, d); assert.equal(d.entries[0].n, 'A');
});
test('input data is never mutated', () => {
  const d = base(); const snap = JSON.stringify(d);
  applyPatches(d, [P('p1', '2026-12-25T10:00:00Z', [{ story: 'a-1', set: { 'art.sections': [] } }, { delete: 'b-2' }])]);
  assert.equal(JSON.stringify(d), snap);
});
test('dotted paths, unset, add, delete; other top-level keys untouched', () => {
  const r = applyPatches(base(), [P('p1', '2026-12-25T10:00:00Z', [
    { story: 'a-1', set: { 'art.quotes': [{ text: 'q', source: 's' }] } }, { story: 'b-2', unset: ['audio'] },
    { add: { id: 'c-3', n: 'C', y: 3 } }, { delete: 'a-1' }])]);
  assert.equal(r.applied.length, 1);
  assert.deepEqual(r.data.entries.map(e => e.id), ['b-2', 'c-3']); assert.equal('audio' in r.data.entries[0], false);
  assert.deepEqual(r.data.tasks, [{ id: 't' }]); assert.equal(r.data.v, 1);
});
test('bad input is rejected with a reason: id change, bad field name, duplicate add, malformed patch, non-object parent', () => {
  const cases = [
    [{ story: 'a-1', set: { id: 'zzz' } }, /never be changed/], [{ story: 'a-1', set: { 'bad field': 1 } }, /bad field name/],
    [{ add: { id: 'a-1', n: 'dup' } }, /already exists/], [{ story: 'a-1', set: {} }, /at least one field/],
    [{ story: 'a-1', set: { 'n.x': 1 } }, /not an object/], [{ story: 'a-1' }, /exactly one of/], [{ delete: 'zz' }, /no such story/] ];
  for(const [op, re] of cases){
    const r = applyPatches(base(), [P('p', '2026-12-25T10:00:00Z', [op])]);
    assert.equal(r.rejected.length, 1, JSON.stringify(op)); assert.match(r.rejected[0].reason, re);
  }
  assert.match(applyPatches(base(), [{ file: 'x', patch: { id: 'x' } }]).rejected[0].reason, /who/);
  assert.match(applyPatches(base(), [{ file: 'x', patch: { id: 'x', who: 'w', at: 'nope', ops: [{}] } }]).rejected[0].reason, /"at"/);
  assert.match(applyPatches(base(), [{ file: 'x', parseError: 'not valid JSON' }]).rejected[0].reason, /not valid JSON/);
});
test('a story deleted by an earlier patch makes a later patch for it fail, not crash', () => {
  const r = applyPatches(base(), [P('p1', '2026-12-25T10:00:00Z', [{ delete: 'a-1' }]), P('p2', '2026-12-25T10:00:01Z', [{ story: 'a-1', set: { n: 'x' } }])]);
  assert.equal(r.applied.length, 1); assert.equal(r.rejected.length, 1);
});
test('a reused patch id in one run is rejected (no double apply)', () => {
  const mk = (file, at) => ({ file, patch: { id: 'same', who: 'w', at, ops: [{ story: 'a-1', set: { n: 'x' } }] } });
  const r = applyPatches(base(), [mk('f1', '2026-12-25T10:00:00Z'), mk('f2', '2026-12-25T10:00:01Z')]);
  assert.equal(r.applied.length, 1); assert.match(r.rejected[0].reason, /already used/);
});

// ---- the command-line script, in a throwaway folder ----
function repo(files){
  const d = mkdtempSync(join(tmpdir(), 'patches-'));
  mkdirSync(join(d, 'patches', 'pending'), { recursive: true }); mkdirSync(join(d, 'patches', 'rejected'), { recursive: true });
  writeFileSync(join(d, 'data.json'), JSON.stringify(base(), null, 1) + '\n');
  writeFileSync(join(d, 'version.json'), JSON.stringify({ format: 1, rev: 4, note: 'n' }, null, 2) + '\n');
  for(const [name, text] of Object.entries(files)) writeFileSync(join(d, 'patches', 'pending', name), typeof text === 'string' ? text : JSON.stringify(text));
  return d;
}
const run = (d, now) => execFileSync('node', [join(process.cwd(), 'scripts', 'apply-patches.mjs'), '--now', now || '2026-12-25T12:00:00Z'], { cwd: d, encoding: 'utf8', env: { ...process.env, GITHUB_OUTPUT: join(d, 'out.txt') } });

test('CLI: applies, bumps rev by one for several patches, removes applied files, reports a bad one, keeps formatting', () => {
  const d = repo({
    '1.json': { id: '1', who: 'app', at: '2026-12-25T10:00:00Z', ops: [{ story: 'a-1', set: { n: 'AA' } }] },
    '2.json': { id: '2', who: 'orch', at: '2026-12-25T10:00:01Z', ops: [{ story: 'b-2', set: { audio: 'new.mp3' } }] },
    '3.json': { id: '3', who: 'bad', at: '2026-12-25T10:00:02Z', ops: [{ story: 'zzz', set: { n: 1 } }] },
    '4.json': '{ not json' });
  const out = run(d);
  assert.match(out, /applied: 2 · rejected: 2/); assert.match(out, /REJECTED 3\.json/); assert.match(out, /rev is now 5/);
  const data = JSON.parse(readFileSync(join(d, 'data.json'), 'utf8'));
  assert.equal(data.entries[0].n, 'AA'); assert.equal(data.entries[1].audio, 'new.mp3');
  assert.equal(readFileSync(join(d, 'data.json'), 'utf8'), JSON.stringify(data, null, 1) + '\n');
  assert.equal(JSON.parse(readFileSync(join(d, 'version.json'), 'utf8')).rev, 5);
  assert.deepEqual(readdirSync(join(d, 'patches', 'pending')), []);
  assert.deepEqual(readdirSync(join(d, 'patches', 'rejected')).sort(), ['3.json', '4.json']);
  assert.match(JSON.parse(readFileSync(join(d, 'patches', 'rejected', '3.json'), 'utf8')).reason, /no such story/);
  assert.match(readFileSync(join(d, 'out.txt'), 'utf8'), /changed=true/);
});
test('CLI: nothing waiting changes nothing and says so; rejected files older than 14 days are removed', () => {
  const d = repo({});
  writeFileSync(join(d, 'patches', 'rejected', 'old.json'), JSON.stringify({ rejectedAt: '2026-12-01T00:00:00Z', reason: 'x' }));
  writeFileSync(join(d, 'patches', 'rejected', 'new.json'), JSON.stringify({ rejectedAt: '2026-12-24T00:00:00Z', reason: 'x' }));
  const before = readFileSync(join(d, 'data.json'), 'utf8');
  const out = run(d);
  assert.match(out, /applied: 0 · rejected: 0 · old rejected removed: 1/);
  assert.equal(readFileSync(join(d, 'data.json'), 'utf8'), before);
  assert.equal(JSON.parse(readFileSync(join(d, 'version.json'), 'utf8')).rev, 4);
  assert.deepEqual(readdirSync(join(d, 'patches', 'rejected')), ['new.json']);
});
test('CLI: unreadable data.json exits 1 and touches nothing', () => {
  const d = repo({ '1.json': { id: '1', who: 'a', at: '2026-12-25T10:00:00Z', ops: [{ story: 'a-1', set: { n: 'x' } }] } });
  writeFileSync(join(d, 'data.json'), '{broken');
  assert.throws(() => run(d), /Command failed/);
  assert.deepEqual(readdirSync(join(d, 'patches', 'pending')), ['1.json']);
});

test('top op: replaces settings / carloLinks whole; other keys refused; clash reported', () => {
  const d = Object.assign(base(), { settings: { imageBase: 'a' }, carloLinks: [{ id: 1 }], changelog: [1] });
  const r = applyPatches(d, [P('p1', '2026-12-25T10:00:00Z', [{ top: { settings: { imageBase: 'b' } } }]),
                             P('p2', '2026-12-25T10:00:01Z', [{ top: { settings: { imageBase: 'c' }, carloLinks: [] } }])]);
  assert.deepEqual(r.data.settings, { imageBase: 'c' }); assert.deepEqual(r.data.carloLinks, []);
  assert.deepEqual(r.data.changelog, [1]); assert.equal(r.conflicts.length, 1); assert.equal(d.settings.imageBase, 'a');
  const bad = applyPatches(d, [P('p', '2026-12-25T10:00:00Z', [{ top: { changelog: [] } }])]);
  assert.match(bad.rejected[0].reason, /may only change/);
  const bad2 = applyPatches(d, [P('p', '2026-12-25T10:00:00Z', [{ story: 'a-1', set: { n: 'x' } }, { top: { tasks: [] } }])]);
  assert.equal(bad2.applied.length, 0);
});
