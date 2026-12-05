import { byIso, km, bearing, arrow } from './geo.js';
import { portById } from './ports.js';
import { livePlane, liveQuake, liveShip } from './feeds.js';
import { FALLBACK } from './fixtures.js';
export const EPOCH = Date.UTC(2026, 11, 5); // puzzle #1
export const MAX_TRIES = 3;
export const dayKey = (d = new Date()) => d.toISOString().slice(0, 10);
export const puzzleNumber = (day) => Math.floor((Date.parse(day) - EPOCH) / 864e5) + 1;
const fallbackFor = (day) => FALLBACK[((puzzleNumber(day) % FALLBACK.length) + FALLBACK.length) % FALLBACK.length];

/** Build a day's puzzle from live feeds; any failed round falls back to its recorded twin. */
export async function buildPuzzle(day) {
  const fb = fallbackFor(day);
  const rounds = await Promise.all([livePlane, liveQuake, liveShip].map((f, i) => f(day).catch(() => fb[i])));
  return { day, number: puzzleNumber(day), rounds };
}
/** Same puzzle for everyone: KV when bound, else the recorded set. */
export async function getPuzzle(env, day, { build = false } = {}) {
  if (!env.PUZZLES) return { day, number: puzzleNumber(day), rounds: fallbackFor(day) };
  const key = `p:${day}`; const hit = build ? null : await env.PUZZLES.get(key, 'json');
  if (hit) return hit;
  const puzzle = await buildPuzzle(day); await env.PUZZLES.put(key, JSON.stringify(puzzle), { expirationTtl: 3 * 864e5 }); return puzzle;
}
/** Everything the client may see: no answers. */
export function publicView(p) {
  return { day: p.day, number: p.number, maxTries: MAX_TRIES, rounds: p.rounds.map((r) => ({ type: r.type, pos: r.pos, clues: r.clues, options: r.options, source: r.source })) };
}
/** Score one guess. Returns {status: 'win'|'near'|'miss', ...hint}; `reveal` once solved or out of tries. */
export function evaluate(round, guess, attempt) {
  let out;
  if (round.type === 'plane') {
    const g = byIso.get(String(guess).toUpperCase()); if (!g) return { error: 'unknown country' };
    if (g.a === round.answer) out = { status: 'win' };
    else { const d = Math.round(km(g.c, round.pos)); out = { status: d < 1500 ? 'near' : 'miss', distanceKm: d, arrow: arrow(bearing(g.c, round.pos)), guessIso: g.a }; }
  } else if (round.type === 'quake') {
    const m = Number(guess); if (!Number.isFinite(m) || m < 0 || m > 10) return { error: 'bad magnitude' };
    const d = Math.round((round.answer - m) * 10) / 10, ad = Math.abs(d);
    out = { status: ad <= 0.2 ? 'win' : ad <= 0.6 ? 'near' : 'miss', direction: d > 0 ? 'higher' : 'lower' };
  } else {
    const port = portById.get(guess); if (!port) return { error: 'unknown port' };
    out = guess === round.answer ? { status: 'win' } : { status: 'miss', distanceKm: Math.round(km(port[2], round.pos)) };
  }
  if (out.status === 'win' || attempt >= MAX_TRIES) out.reveal = { answer: round.answer, answerName: round.type === 'plane' ? byIso.get(round.answer)?.n : round.type === 'ship' ? portById.get(round.answer)?.[1] : round.answer + '' };
  return out;
}
export const SHARE_RE = /^(\d{1,4})-([123x]{3})$/;
export const shareCode = (n, results) => `${n}-${results.map((r) => (r ? r : 'x')).join('')}`;
