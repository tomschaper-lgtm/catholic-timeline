import test from 'node:test';
import assert from 'node:assert/strict';
import { foldScanIntoLog } from '../update-issues-log.mjs';

const scan = errs => ({ source: 'audio-links', errors: errs });
const e1 = { kind: 'SITE_AUDIO_404', id: 'a', name: 'A', msg: 'gone' };

test('first check creates the log', () => {
  const l = foldScanIntoLog(null, scan([e1]), '2026-12-25T10:00:00Z');
  assert.equal(l.current.length, 1);
  assert.equal(l.current[0].since, '2026-12-25T10:00:00Z');
  assert.equal(l.history.length, 1);
});
test('an issue that persists keeps its first-seen date; a fixed one disappears', () => {
  let l = foldScanIntoLog(null, scan([e1, { ...e1, id: 'b' }]), '2026-12-25T10:00:00Z');
  l = foldScanIntoLog(l, scan([e1]), '2026-12-26T10:00:00Z');
  assert.equal(l.current.length, 1);
  assert.equal(l.current[0].since, '2026-12-25T10:00:00Z');
});
test('another source is left alone', () => {
  let l = foldScanIntoLog(null, { source: 'other', errors: [{ kind: 'X', id: 'z', name: 'Z', msg: 'm' }] }, 't1');
  l = foldScanIntoLog(l, scan([]), 't2');
  assert.equal(l.current.length, 1);
  assert.equal(l.current[0].source, 'other');
});
test('history is capped at 60', () => {
  let l = null; for(let i = 0; i < 70; i++) l = foldScanIntoLog(l, scan([]), 't' + i);
  assert.equal(l.history.length, 60);
});
