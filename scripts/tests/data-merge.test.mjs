import test from 'node:test';
import assert from 'node:assert/strict';
import { snapshotData, mergeDataOntoRemote } from '../lib/data-merge.mjs';

const mk = () => ({ entries: [{ id: 'a', n: 'A', d: 'one', audio: '' }, { id: 'b', n: 'B', d: 'two' }], settings: {} });

test('run changes audio, remote changed description: both survive', () => {
  const start = mk(); const baseline = snapshotData(start);
  const ours = mk(); ours.entries[0].audio = 'audio/a.mp3';
  const remote = mk(); remote.entries[0].d = 'edited on phone';
  const out = mergeDataOntoRemote(remote, ours, baseline);
  assert.equal(out.entries[0].audio, 'audio/a.mp3');
  assert.equal(out.entries[0].d, 'edited on phone');
});

test('untouched entries keep the remote version', () => {
  const start = mk(); const baseline = snapshotData(start);
  const ours = mk(); ours.entries[0].audio = 'x';
  const remote = mk(); remote.entries[1].d = 'remote b';
  assert.equal(mergeDataOntoRemote(remote, ours, baseline).entries[1].d, 'remote b');
});

test('new entry from this run is added; removed field is removed', () => {
  const start = mk(); const baseline = snapshotData(start);
  const ours = mk(); ours.entries.push({ id: 'c', n: 'C' }); delete ours.entries[0].audio;
  const remote = mk(); remote.entries[0].audio = 'old.mp3'; remote.entries[0].d = 'phone';
  const out = mergeDataOntoRemote(remote, ours, baseline);
  assert.ok(out.entries.find(e => e.id === 'c'));
  assert.equal('audio' in out.entries[0], false);
  assert.equal(out.entries[0].d, 'phone');
});

test('same field changed by both: this run wins', () => {
  const start = mk(); const baseline = snapshotData(start);
  const ours = mk(); ours.entries[0].d = 'ours';
  const remote = mk(); remote.entries[0].d = 'theirs';
  assert.equal(mergeDataOntoRemote(remote, ours, baseline).entries[0].d, 'ours');
});
