import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { snapshotData } from '../lib/data-merge.mjs';
import { snapshotTop, buildOps, writePatchFiles } from '../lib/patch-build.mjs';
import { applyPatches } from '../lib/patches.mjs';

const mk = () => ({
  v: 1,
  entries: [
    { id: 'a-100', y: 100, n: 'A', d: 'one', audio: '', art: { sections: [{ h: 'H', b: 'text' }] } },
    { id: 'b-200', y: 200, n: 'B', d: 'two', extra: 'x' },
  ],
  settings: { s: 1 },
  carloLinks: [],
  changelog: [{ id: 'c1', t: 'x' }],
});

test('no changes: no ops', () => {
  const d = mk();
  const r = buildOps(d, snapshotData(d), snapshotTop(d));
  assert.deepEqual(r.chunks, []);
  assert.equal(r.unsupported, null);
});

test('only the changed fields travel, and applying them reproduces the in-memory data', () => {
  const start = mk();
  const base = snapshotData(start), top = snapshotTop(start);
  const now = mk();
  now.entries[0].audio = 'audio/a.mp3';
  now.entries[0].audioTiming = 'audio/a.json';
  delete now.entries[1].extra;
  now.entries.push({ id: 'c-300', y: 300, n: 'C' });
  now.settings = { s: 2 };
  const r = buildOps(now, base, top);
  assert.equal(r.unsupported, null);
  const ops = r.chunks.flat();
  const first = ops.find(o => o.story === 'a-100' && o.set);
  assert.deepEqual(Object.keys(first.set).sort(), ['audio', 'audioTiming']);
  assert.ok(ops.find(o => o.story === 'b-200' && o.unset && o.unset[0] === 'extra'));
  assert.ok(ops.find(o => o.add && o.add.id === 'c-300'));
  assert.ok(ops.find(o => o.top && o.top.settings));
  // round trip through the real apply code
  const files = writePatchFiles(r.chunks, mkdtempSync(join(tmpdir(), 'pb-')), 'test task');
  assert.ok(files.length >= 1);
  const items = files.map(f => ({ file: f.split('/').pop(), patch: JSON.parse(readFileSync(f, 'utf8')) }));
  const out = applyPatches(start, items);
  assert.equal(out.rejected.length, 0);
  assert.deepEqual(out.data, now);
});

test('a change to another list cannot travel as a patch', () => {
  const start = mk();
  const now = mk();
  now.changelog.push({ id: 'c2', t: 'y' });
  assert.match(buildOps(now, snapshotData(start), snapshotTop(start)).unsupported, /changelog/);
  const edited = mk();
  edited.changelog[0].t = 'changed';
  assert.match(buildOps(edited, snapshotData(start), snapshotTop(start)).unsupported, /changelog/);
});

test('many changes are split into several patch files, each applied whole', () => {
  const start = { entries: Array.from({ length: 400 }, (_, i) => ({ id: 's' + i, n: 'N' + i })) };
  const now = JSON.parse(JSON.stringify(start));
  now.entries.forEach(e => { e.n = e.n + '!'; });
  const r = buildOps(now, snapshotData(start), {});
  assert.ok(r.chunks.length >= 3);
  assert.ok(r.chunks.every(c => c.length <= 150));
  const files = writePatchFiles(r.chunks, mkdtempSync(join(tmpdir(), 'pb-')), 'big');
  const items = files.map(f => ({ file: f.split('/').pop(), patch: JSON.parse(readFileSync(f, 'utf8')) }));
  const out = applyPatches(start, items);
  assert.equal(out.rejected.length, 0);
  assert.deepEqual(out.data, now);
});

test('patch file names are unique and ordered', () => {
  const dir = mkdtempSync(join(tmpdir(), 'pb-'));
  const f1 = writePatchFiles([[{ add: { id: 'x' } }], [{ add: { id: 'y' } }]], dir, 't');
  assert.equal(new Set(f1).size, 2);
  assert.equal(readdirSync(dir).length, 2);
  assert.deepEqual(writePatchFiles([], dir, 't'), []);
});
