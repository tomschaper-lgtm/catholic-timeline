// scripts/build-share-pages.mjs — builds the per-entry share preview pages.
// VERSION: 3 (2026-12-16) — each story gets its own 2:3 preview picture (s/img/<id>-<hash>.jpg), cropped around
// its focal point (centre if none), because Messages shows tall pictures at full height. Needs sharp + Images/.
// VERSION: 2 (2026-12-16) — resolveAsset now drops a repeated base folder (Images/Images/...) like the app does;
// every picture added through the paste/approve workflow had a 404 og:image, so no preview picture.
// VERSION: 1 (2026-09-25)
//
// For every public entry in data.json, writes s/<entry-id>.html: a tiny page whose Open Graph
// tags carry that entry's name, short description and picture, and which forwards anyone who
// opens it straight to the entry in the app (/#<entry-id>). The app's share button sends
// https://catholictimeline.org/s/<entry-id>; Messages reads these tags to build one link card
// with the saint's picture on it. Plain static files: they work on any hosting.
//
// Run by .github/workflows/share-pages.yml. Only rewrites pages whose content changed, and
// removes pages for entries that no longer exist (or are hidden for review).

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const SITE = 'https://catholictimeline.org';
const SITE_NAME = 'Catholic Timeline';
const FALLBACK_IMAGE = '/Images/heroLogo.jpg';
const OUT_DIR = 's';
const IMG_DIR = path.join(OUT_DIR, 'img');   // 2:3 preview pictures, cropped around the focal point (centre if none)
const PREVIEW_W = 800, PREVIEW_H = 1200;     // 2:3

let sharp = null;
try { sharp = (await import('sharp')).default; } catch (err) { console.log('sharp not installed - previews use the original pictures'); }
let focal = {};
try { focal = (JSON.parse(fs.readFileSync('Images/focal-points.json', 'utf8')).points) || {}; } catch (err) {}
const db = JSON.parse(fs.readFileSync('data.json', 'utf8'));
const settings = db.settings || {};
const entries = (db.entries || []).filter(e => e && e.id && !e.review);

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(IMG_DIR, { recursive: true });
const keepImg = new Set();
let written = 0, unchanged = 0, removed = 0;
const keep = new Set();

for (const e of entries) {
  const id = String(e.id).replace(/[^A-Za-z0-9_-]/g, '');
  if (!id) continue;
  const file = path.join(OUT_DIR, id + '.html');
  keep.add(id + '.html');
  const previewImage = await makePreview(e, id);
  const html = page(e, id, previewImage);
  if (fs.existsSync(file) && fs.readFileSync(file, 'utf8') === html) { unchanged++; continue; }
  fs.writeFileSync(file, html);
  written++;
}
for (const f of fs.readdirSync(OUT_DIR)) {
  if (f.endsWith('.html') && !keep.has(f)) { fs.unlinkSync(path.join(OUT_DIR, f)); removed++; }
}
for (const f of fs.readdirSync(IMG_DIR)) { if (!keepImg.has(f)) { fs.unlinkSync(path.join(IMG_DIR, f)); removed++; } }
console.log(`share pages: ${written} written, ${unchanged} unchanged, ${removed} removed (${entries.length} public entries)`);

function page(e, id, previewImage) {
  const title = e.n || SITE_NAME;
  const desc = plain(e.d || '').slice(0, 280) || SITE_NAME;
  const image = previewImage || absolute(resolveAsset(e.img, settings.imageBase) || FALLBACK_IMAGE);
  const pageUrl = SITE + '/s/' + id;
  const target = SITE + '/#' + id;
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<title>${esc(title)} \u2014 ${SITE_NAME}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${esc(desc)}">
<meta property="og:site_name" content="${SITE_NAME}">
<meta property="og:type" content="article">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${esc(image)}">
<meta property="og:image:alt" content="${esc(title)}">
<meta property="og:url" content="${esc(pageUrl)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${esc(image)}">
<link rel="canonical" href="${esc(pageUrl)}">
<meta http-equiv="refresh" content="0; url=${esc(target)}">
<script>location.replace(${JSON.stringify(target)});</script>
</head><body style="background:#0B1630;color:#EFE6CE;font-family:Georgia,serif;text-align:center;padding:40px 20px">
<p><a style="color:#E8CD7E" href="${esc(target)}">${esc(title)} \u2014 ${SITE_NAME}</a></p>
</body></html>
`;
}
// Messages shows a tall picture at full height. So each story gets its own 2:3 picture, cropped around the
// focal point saved with Focal mode (x/y in percent of the picture); with none, the centre. The file name
// carries a hash of the source picture + point, so a replaced picture gets a new address and Messages
// does not keep showing the old preview. Returns the absolute URL, or '' to use the original picture.
async function makePreview(e, id) {
  if (!sharp || !e.img || /^(https?:)?\/\//i.test(e.img) || e.img.startsWith('data:')) return '';
  const rel = e.img.replace(/^\/+/, '');
  const src = [rel, path.join('Images', rel.replace(/^Images\//i, ''))].find(p => fs.existsSync(p));
  if (!src) return '';
  try {
    const bytes = fs.readFileSync(src);
    const pt = focal[e.img] || focal[rel.replace(/^Images\//i, '')] || null;
    const fx = pt && isFinite(pt.x) ? Math.min(100, Math.max(0, +pt.x)) : 50;
    const fy = pt && isFinite(pt.y) ? Math.min(100, Math.max(0, +pt.y)) : 50;
    const hash = crypto.createHash('sha1').update(bytes).update(`|${fx}|${fy}|${PREVIEW_W}x${PREVIEW_H}|1`).digest('hex').slice(0, 8);
    const name = `${id}-${hash}.jpg`;
    keepImg.add(name);
    const out = path.join(IMG_DIR, name);
    if (!fs.existsSync(out)) {
      const meta = await sharp(bytes).rotate().metadata();
      const w = meta.autoOrient ? meta.autoOrient.width : meta.width, h = meta.autoOrient ? meta.autoOrient.height : meta.height;
      const rot = (meta.orientation || 1) >= 5 ? [h, w] : [w, h];
      const [iw, ih] = rot;
      // largest 2:3 window that fits, centred on the focal point but kept inside the picture
      let cw = iw, ch = Math.round(iw * 3 / 2);
      if (ch > ih) { ch = ih; cw = Math.round(ih * 2 / 3); }
      const left = Math.round(Math.min(iw - cw, Math.max(0, iw * fx / 100 - cw / 2)));
      const top = Math.round(Math.min(ih - ch, Math.max(0, ih * fy / 100 - ch / 2)));
      await sharp(bytes).rotate().extract({ left, top, width: cw, height: ch })
        .resize(PREVIEW_W, PREVIEW_H, { fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality: 82, mozjpeg: true }).toFile(out);
    }
    return `${SITE}/${IMG_DIR.replace(/\\/g, '/')}/${name}`;
  } catch (err) {
    console.log('preview picture failed for ' + id + ': ' + err.message);
    return '';
  }
}
// Same rules as index.html's resolveAsset() (including its v565 rule: a path that already starts with the
// base folder's own name, e.g. "Images/Saints/x.jpg" with a base ending in "/Images", must not repeat it).
function resolveAsset(p, base) {
  if (!p) return '';
  if (/^(https?:)?\/\//i.test(p) || p.startsWith('/') || p.startsWith('data:')) return p;
  if (!base) return p;
  const b = base.replace(/\/+$/, '');
  let rel = p.replace(/^\/+/, '');
  const lastSeg = b.split('/').pop();
  const slash = rel.indexOf('/');
  if (lastSeg && slash > 0 && rel.slice(0, slash).toLowerCase() === lastSeg.toLowerCase()) rel = rel.slice(slash + 1);
  return (b + '/' + rel).replace(/([^:])\/{2,}/g, '$1/');
}
function absolute(p) {
  if (/^https?:\/\//i.test(p)) return p;
  if (p.startsWith('//')) return 'https:' + p;
  if (p.startsWith('data:')) return SITE + FALLBACK_IMAGE; // crawlers can't use inline images
  return SITE + '/' + p.replace(/^\/+/, '');
}
function plain(s) { return String(s).replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim(); }
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
