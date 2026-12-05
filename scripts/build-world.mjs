// Builds public/world.json (compact country polygons) from Natural Earth data
// (public domain) bundled in the gods-eye-view repo (MIT, src/data/adminBoundaries.js decodeRing).
import fs from 'node:fs';
const src = JSON.parse(fs.readFileSync(new URL('../data/ne-countries.json', import.meta.url)));
const dec = src.meta.decimals ?? 3;
const decode = (e) => { const r = []; let x = 0, y = 0; for (let i = 0; i + 1 < e.length; i += 2) { x += e[i]; y += e[i + 1]; r.push([x / 10 ** dec, y / 10 ** dec]); } return r; };
function dp(pts, eps) { if (pts.length < 3) return pts; const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1; const st = [[0, pts.length - 1]];
  while (st.length) { const [a, b] = st.pop(); let m = 0, k = -1; const [ax, ay] = pts[a], [bx, by] = pts[b]; const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1e-12;
    for (let i = a + 1; i < b; i++) { const t = Math.max(0, Math.min(1, ((pts[i][0] - ax) * dx + (pts[i][1] - ay) * dy) / L)); const d = Math.hypot(pts[i][0] - (ax + t * dx), pts[i][1] - (ay + t * dy)); if (d > m) { m = d; k = i; } }
    if (m > eps && k > 0) { keep[k] = 1; st.push([a, k], [k, b]); } }
  return pts.filter((_, i) => keep[i]); }
const area = (r) => { let s = 0; for (let i = 0; i < r.length; i++) { const [x1, y1] = r[i], [x2, y2] = r[(i + 1) % r.length]; s += x1 * y2 - x2 * y1; } return Math.abs(s / 2); };
const out = [];
for (const f of src.features) {
  if (f.type !== 'Country' || !f.iso2 || f.iso2 === '-99') continue;
  const rings = []; let best = null;
  for (const poly of f.polygons) { const r = decode(poly[0]); const a = area(r); if (a < 0.02) continue; const s = dp(r, 0.06).map(([x, y]) => [+x.toFixed(1), +y.toFixed(1)]); if (s.length < 4) continue; rings.push(s); if (!best || a > best.a) best = { a, r }; }
  if (!rings.length) continue;
  const xs = best.r.map((p) => p[0]), ys = best.r.map((p) => p[1]);
  out.push({ n: f.name, a: f.iso2, c: [+((Math.min(...ys) + Math.max(...ys)) / 2).toFixed(1), +((Math.min(...xs) + Math.max(...xs)) / 2).toFixed(1)], s: +rings.reduce((t, r) => t + area(r), 0).toFixed(2), p: rings });
}
out.sort((a, b) => a.s - b.s); // smallest first so enclaves (Lesotho, Vatican) win lookups
fs.writeFileSync(new URL('../public/world.json', import.meta.url), JSON.stringify(out));
console.log('countries', out.length, 'bytes', fs.statSync(new URL('../public/world.json', import.meta.url)).size);
