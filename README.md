# 🌍 Orbit Daily

A Wordle-style daily game played on **live Earth data**. Everyone gets the same three rounds each UTC day, three tries each:

1. ✈️ **Which country is this plane over?** Live ADS-B from adsb.lol. Wrong guesses show the distance and direction to the plane.
2. 🌋 **How strong was this quake?** A real M2.5+ event from the last 24 h (USGS). Within ±0.2 is a win; you get higher/lower hints.
3. 🚢 **Where is this ship heading?** A moving vessel from Digitraffic AIS (Nordic/Baltic), with four port choices.

Answers are checked on the Worker, so the page never contains them. Results share as an emoji grid plus a `/s/<code>` link. Scores and streaks are stored in the browser.

## How it works
- `worker/` Cloudflare Worker: `/api/puzzle`, `/api/guess`, `/s/:code` and static assets. A cron at 00:00 UTC builds the day's puzzle into KV. If a feed is down (or KV isn't bound) it uses recorded fallback rounds, so the game never breaks.
- `public/` the single-page client plus `world.json` (country polygons for scoring and the map).
- `scripts/build-world.mjs` regenerates `world.json` from `data/ne-countries.json`.

## Run
```bash
npm install
npm test
npm run dev      # http://localhost:8787
```

## Deploy with Cloudflare git connect
1. Create a GitHub repo and upload this zip's contents, or just upload the zip into a `drop/` folder. `.github/workflows/unpack-build.yml` unpacks it into the repo root, runs tests and the build, and commits the result.
2. In Cloudflare: Workers & Pages → Create → Import a repository. Build command `npm install && npm test && npm run build`, deploy command `npx wrangler deploy`. The KV namespace is created automatically on first deploy.
3. Every commit to the branch (including the workflow's unpack commit) redeploys to `https://orbit-daily.<your-subdomain>.workers.dev`. No GitHub secrets are needed.

## Credits & licences
Code is MIT. Adapted ideas and code from [gods-eye-view](https://github.com/bilawalsidhu/gods-eye-view) (MIT, © 2026 Bilawal Sidhu; see `LICENSE-gods-eye-view-MIT.txt`): USGS feed handling, adsb.lol usage, the country polygon encoding. "God's Eye View" is a trademark of its owners; this project is unaffiliated. Country shapes: Natural Earth (public domain). Live data © adsb.lol (ODbL), USGS (public domain), Fintraffic/Digitraffic (CC BY 4.0). Check each provider's terms before heavy use.

## Known limits
Ships cover Finnish/Baltic waters only (AISStream would add global coverage but needs a key). The server trusts the client's attempt counter, which is fine for a casual daily game but not for competitive leaderboards.
