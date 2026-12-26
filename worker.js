// worker.js (2026-12-25) — Catholic Timeline site worker.
// The site is static files. This worker does exactly two extra things, both under /api/ on the SAME
// site (so the app makes no call to any other host):
//   POST /api/report   a visitor's phone says "narration for story X failed to load"
//   GET  /api/reports  the owner's Errors block reads the list back
// Everything else goes straight to the static files, unchanged.
//
// Reports hold only: kind, story id, story name, a short message, first/last time, count.
// No IP address, no user agent, nothing about the person. Kept 7 days, newest 200, in ONE KV key.
// If the KV store is not attached (binding REPORTS missing) the worker stays silent and harmless:
// POST answers 204 and GET answers an empty list, so the site can never break because of it.
// Known limits: two reports at the same instant can overwrite each other (one is lost); anyone can
// post a made-up report, which can only add a line to the list, never change the site.

const KEY = 'reports';
const KEEP_MS = 7 * 24 * 3600 * 1000;
const MAX_ITEMS = 200;
const KINDS = new Set(['PLAYBACK_FAILED']);

const clean = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f<>]/g, ' ').trim().slice(0, n);
const json = (obj, status) => new Response(JSON.stringify(obj), { status: status || 200,
  headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export function validateReport(body){
  if(!body || typeof body !== 'object') return null;
  const kind = clean(body.kind, 40), id = clean(body.id, 120);
  if(!KINDS.has(kind) || !/^[a-z0-9][a-z0-9-]*$/.test(id)) return null;
  return { kind, id, name: clean(body.name, 120) || id, msg: clean(body.msg, 200) };
}

export function foldReport(list, rep, nowMs){
  const out = (Array.isArray(list) ? list : []).filter(x => x && nowMs - Date.parse(x.last) < KEEP_MS);
  const hit = out.find(x => x.kind === rep.kind && x.id === rep.id);
  const nowIso = new Date(nowMs).toISOString();
  if(hit){ hit.count = (hit.count || 1) + 1; hit.last = nowIso; hit.msg = rep.msg; hit.name = rep.name; }
  else out.push({ kind: rep.kind, id: rep.id, name: rep.name, msg: rep.msg, first: nowIso, last: nowIso, count: 1 });
  out.sort((a, b) => Date.parse(b.last) - Date.parse(a.last));
  return out.slice(0, MAX_ITEMS);
}

export default {
  async fetch(request, env){
    const url = new URL(request.url);
    if(url.pathname === '/api/report'){
      if(request.method !== 'POST') return json({ error: 'POST only' }, 405);
      try{
        if(!env.REPORTS) return new Response(null, { status: 204 });
        const text = await request.text();
        if(text.length > 2048) return json({ error: 'too big' }, 413);
        const rep = validateReport(JSON.parse(text));
        if(!rep) return json({ error: 'not a valid report' }, 400);
        const list = JSON.parse((await env.REPORTS.get(KEY)) || '[]');
        await env.REPORTS.put(KEY, JSON.stringify(foldReport(list, rep, Date.now())));
        return new Response(null, { status: 204 });
      }catch(e){ return new Response(null, { status: 204 }); }
    }
    if(url.pathname === '/api/reports'){
      if(request.method !== 'GET') return json({ error: 'GET only' }, 405);
      try{
        if(!env.REPORTS) return json({ current: [] });
        const list = JSON.parse((await env.REPORTS.get(KEY)) || '[]');
        const now = Date.now();
        return json({ current: (Array.isArray(list) ? list : []).filter(x => x && now - Date.parse(x.last) < KEEP_MS) });
      }catch(e){ return json({ current: [] }); }
    }
    return env.ASSETS.fetch(request);
  }
};
