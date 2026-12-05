import { getPuzzle, publicView, evaluate, dayKey, SHARE_RE, MAX_TRIES } from './game.js';
const json = (o, status = 200, extra = {}) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...extra } });
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
function sharePage(url, code) {
  const [, n, res] = code.match(SHARE_RE); const grid = [...res].map((c) => (c === 'x' ? '🟥' : c === '1' ? '🟩' : '🟨')).join('');
  const title = `Orbit Daily #${n} ${grid}`; const desc = 'A daily game played on live Earth data: planes, quakes and ships. Can you beat this score?';
  return new Response(`<!doctype html><meta charset=utf-8><title>${esc(title)}</title><meta property=og:title content="${esc(title)}"><meta property=og:description content="${esc(desc)}"><meta name=twitter:card content=summary><meta http-equiv=refresh content="0;url=${esc(url.origin)}/"><body style="font:20px system-ui;background:#0b1020;color:#fff;text-align:center;padding:3em"><p>${esc(title)}</p><a style=color:#7fd4ff href="/">Play today's puzzle</a>`, { headers: { 'content-type': 'text/html;charset=utf-8' } });
}
export default {
  async fetch(req, env) {
    const url = new URL(req.url); const day = dayKey();
    try {
      if (url.pathname === '/api/puzzle') return json(publicView(await getPuzzle(env, day)));
      if (url.pathname === '/api/guess' && req.method === 'POST') {
        const b = await req.json(); const puzzle = await getPuzzle(env, day); const round = puzzle.rounds[b.round];
        const attempt = Number(b.attempt);
        if (!round || !Number.isInteger(attempt) || attempt < 1 || attempt > MAX_TRIES) return json({ error: 'bad request' }, 400);
        return json(evaluate(round, b.guess, attempt));
      }
      const m = url.pathname.match(/^\/s\/([^/]+)$/); if (m && SHARE_RE.test(m[1])) return sharePage(url, m[1]);
      return env.ASSETS.fetch(req);
    } catch (e) { return json({ error: 'server error' }, 500); }
  },
  /** Cron 00:00 UTC: build and store the new day's puzzle before anyone plays. */
  async scheduled(_evt, env, ctx) { ctx.waitUntil(getPuzzle(env, dayKey(), { build: true })); },
};
