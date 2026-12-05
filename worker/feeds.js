import { clearCountryAt } from './geo.js';
import { parseDestination, portById } from './ports.js';
// Seeded RNG so every isolate that builds a day's puzzle makes the same choices.
export function rng(seed) { let h = 1779033703 ^ seed.length; for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); } return () => { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }
const pick = (r, a) => a[Math.floor(r() * a.length)];
async function getJson(url, headers = {}) { const res = await fetch(url, { headers: { 'User-Agent': 'orbit-daily/1.0 (game jam)', ...headers }, signal: AbortSignal.timeout(9000) }); if (!res.ok) throw new Error(`${url} ${res.status}`); return res.json(); }
const HUBS = [[50, 10], [40, -90], [34, 110], [-25, 135], [20, 78], [-10, -55], [52, -2], [38, -100], [10, 20], [-30, 25], [45, 60], [36, 140]];

/** Plane: an airborne aircraft over land; answer = country under it. */
export async function livePlane(day) {
  const r = rng(day + 'plane');
  for (const hub of [pick(r, HUBS), pick(r, HUBS), pick(r, HUBS)]) {
    const data = await getJson(`https://api.adsb.lol/v2/lat/${hub[0]}/lon/${hub[1]}/dist/250`);
    const ok = (data.ac || []).filter((a) => Number.isFinite(a.lat) && Number.isFinite(a.lon) && typeof a.alt_baro === 'number' && a.alt_baro > 10000 && a.flight?.trim()).sort((a, b) => a.hex.localeCompare(b.hex));
    for (let i = 0; i < 30 && ok.length; i++) {
      const a = ok.splice(Math.floor(r() * ok.length), 1)[0]; const iso = clearCountryAt(a.lat, a.lon);
      if (iso) return { type: 'plane', pos: [a.lat, a.lon], clues: { callsign: a.flight.trim(), aircraft: a.t || '?', altitudeFt: a.alt_baro, speedKt: Math.round(a.gs || 0), headingDeg: Math.round(a.track || 0) }, answer: iso, source: 'adsb.lol' };
    }
  }
  throw new Error('no plane');
}
/** Quake: pick a M2.5+ event from the last 24 h; answer = magnitude. */
export async function liveQuake(day) {
  const d = await getJson('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson');
  const rows = (d.features || []).filter((f) => f.properties?.type === 'earthquake' && Number.isFinite(f.properties.mag) && f.properties.mag >= 2.5 && f.properties.place && f.geometry?.coordinates?.length >= 3).sort((a, b) => a.properties.time - b.properties.time);
  if (!rows.length) throw new Error('no quakes');
  const big = rows.filter((f) => f.properties.mag >= 4); const f = pick(rng(day + 'quake'), big.length ? big : rows);
  const [lon, lat, depth] = f.geometry.coordinates;
  return { type: 'quake', pos: [lat, lon], clues: { place: f.properties.place, depthKm: Math.round(depth), utc: new Date(f.properties.time).toISOString() }, answer: Math.round(f.properties.mag * 10) / 10, source: 'USGS' };
}
/** Ship: a moving vessel in Digitraffic AIS whose destination is a known port. */
export async function liveShip(day) {
  const H = { 'Digitraffic-User': 'orbit-daily' }; const r = rng(day + 'ship');
  const vessels = (await getJson('https://meri.digitraffic.fi/api/ais/v1/vessels', H)).filter((v) => v.name && parseDestination(v.destination)).sort((a, b) => a.mmsi - b.mmsi);
  for (let i = 0; i < 12 && vessels.length; i++) {
    const v = vessels.splice(Math.floor(r() * vessels.length), 1)[0];
    let loc; try { loc = await getJson(`https://meri.digitraffic.fi/api/ais/v1/locations/${v.mmsi}`, H); } catch { continue; }
    const [lon, lat] = loc.geometry?.coordinates || []; const p = loc.properties || {};
    if (!Number.isFinite(lat) || !(p.sog > 2)) continue;
    const answer = parseDestination(v.destination); const ids = [...portById.keys()].filter((x) => x !== answer);
    const options = [answer]; while (options.length < 4) options.push(ids.splice(Math.floor(r() * ids.length), 1)[0]);
    for (let k = options.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [options[k], options[j]] = [options[j], options[k]]; }
    return { type: 'ship', pos: [lat, lon], clues: { name: v.name, speedKn: Math.round(p.sog * 10) / 10, courseDeg: Math.round(p.cog || 0), shipType: v.shipType ?? null, draughtM: v.draught ? v.draught / 10 : null }, options: options.map((id) => ({ id, name: portById.get(id)[1] })), answer, source: 'Digitraffic AIS' };
  }
  throw new Error('no ship');
}
