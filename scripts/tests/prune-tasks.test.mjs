import test from 'node:test';
import assert from 'node:assert/strict';
import { pruneOldFinished } from '../lib/prune-tasks.mjs';
const now = Date.parse('2026-12-28T12:00:00Z');
const d = (days) => new Date(now - days * 86400000).toISOString();
test('only finished tasks older than a week are removed', () => {
  const tasks = [
    { id: 'a', status: 'done', updatedAt: d(8) }, { id: 'b', status: 'done', updatedAt: d(6) },
    { id: 'c', status: 'approved', updatedAt: d(30) }, { id: 'd', status: 'rejected', updatedAt: d(9) },
    { id: 'e', status: 'error', updatedAt: d(30) }, { id: 'f', status: 'queued', updatedAt: d(30) },
    { id: 'g', status: 'awaiting_review', updatedAt: d(30) }, { id: 'h', status: 'in_progress', updatedAt: d(30) },
    { id: 'i', status: 'done' }
  ];
  const { kept, removed } = pruneOldFinished(tasks, now, 7);
  assert.deepEqual(removed.map(t => t.id), ['a', 'c', 'd']);
  assert.deepEqual(kept.map(t => t.id), ['b', 'e', 'f', 'g', 'h', 'i']);
});
