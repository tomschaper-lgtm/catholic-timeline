import test from 'node:test';
import assert from 'node:assert/strict';
import worker, { validateReport, foldReport } from '../../worker.js';

const kv = () => { const m = new Map(); return { get: async k => m.get(k) ?? null, put: async (k, v) => { m.set(k, v); }, m }; };
const assets = { fetch: async () => new Response('static file') };
const post = (body) => new Request('https://x.test/api/report', { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body) });
const good = { kind: 'PLAYBACK_FAILED', id: 'st-augustine-430', name: 'St. Augustine', msg: 'audio file could not be loaded (a.mp3)' };

test('validate rejects bad kind, bad id, non-objects; trims and strips tags', () => {
  assert.equal(validateReport(null), null);
  assert.equal(validateReport({ ...good, kind: 'X' }), null);
  assert.equal(validateReport({ ...good, id: '../etc' }), null);
  assert.equal(validateReport({ ...good, id: '' }), null);
  assert.equal(validateReport({ ...good, name: '<b>Hi</b>' }).name, 'b Hi /b');
});
test('fold: counts repeats, drops reports older than 7 days, newest first, capped', () => {
  const t0 = Date.parse('2026-12-25T00:00:00Z');
  let l = foldReport([], validateReport(good), t0);
  l = foldReport(l, validateReport(good), t0 + 1000);
  assert.equal(l.length, 1); assert.equal(l[0].count, 2);
  l = foldReport(l, validateReport({ ...good, id: 'other-1' }), t0 + 8 * 24 * 3600 * 1000);
  assert.deepEqual(l.map(x => x.id), ['other-1']);
  let big = [];
  for(let i = 0; i < 250; i++) big = foldReport(big, validateReport({ ...good, id: 'a' + i }), t0 + i);
  assert.equal(big.length, 200);
});
test('POST stores, GET returns it, other paths go to the static files', async () => {
  const env = { REPORTS: kv(), ASSETS: assets };
  assert.equal((await worker.fetch(post(good), env)).status, 204);
  const j = await (await worker.fetch(new Request('https://x.test/api/reports'), env)).json();
  assert.equal(j.current.length, 1); assert.equal(j.current[0].id, 'st-augustine-430');
  assert.equal(await (await worker.fetch(new Request('https://x.test/index.html'), env)).text(), 'static file');
});
test('invalid or oversized reports are refused and store nothing', async () => {
  const env = { REPORTS: kv(), ASSETS: assets };
  assert.equal((await worker.fetch(post({ kind: 'nope' }), env)).status, 400);
  assert.equal((await worker.fetch(post('x'.repeat(3000)), env)).status, 413);
  assert.equal(env.REPORTS.m.size, 0);
});
test('no KV attached: silent and harmless', async () => {
  const env = { ASSETS: assets };
  assert.equal((await worker.fetch(post(good), env)).status, 204);
  assert.deepEqual(await (await worker.fetch(new Request('https://x.test/api/reports'), env)).json(), { current: [] });
});
test('broken stored data never throws', async () => {
  const k = kv(); await k.put('reports', '{not json');
  const env = { REPORTS: k, ASSETS: assets };
  assert.equal((await worker.fetch(post(good), env)).status, 204);
  assert.equal((await (await worker.fetch(new Request('https://x.test/api/reports'), env)).json()).current.length >= 0, true);
});
