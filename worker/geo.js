import world from '../public/world.json' with { type: 'json' };
const inRing = (r, lon, lat) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) c = !c; } return c; };
export const countries = world;
export const byIso = new Map(world.map((c) => [c.a, c]));
/** ISO2 of the country containing the point, or null over sea. */
export function countryAt(lat, lon) { for (const c of world) for (const r of c.p) if (inRing(r, lon, lat)) return c.a; return null; }
/** Country only if the point is not near a border/coast (4 probes at ±0.5°). */
export function clearCountryAt(lat, lon, d = 0.5) { const a = countryAt(lat, lon); if (!a) return null; return [[d, 0], [-d, 0], [0, d], [0, -d]].every(([x, y]) => countryAt(lat + y, lon + x) === a) ? a : null; }
export function km(a, b) { const R = 6371, t = Math.PI / 180, dLa = (b[0] - a[0]) * t, dLo = (b[1] - a[1]) * t; const h = Math.sin(dLa / 2) ** 2 + Math.cos(a[0] * t) * Math.cos(b[0] * t) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); }
export function bearing(a, b) { const t = Math.PI / 180, y = Math.sin((b[1] - a[1]) * t) * Math.cos(b[0] * t), x = Math.cos(a[0] * t) * Math.sin(b[0] * t) - Math.sin(a[0] * t) * Math.cos(b[0] * t) * Math.cos((b[1] - a[1]) * t); return (Math.atan2(y, x) / t + 360) % 360; }
export const arrow = (deg) => ['⬆️', '↗️', '➡️', '↘️', '⬇️', '↙️', '⬅️', '↖️'][Math.round(deg / 45) % 8];
