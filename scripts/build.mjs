// "Build" = validate the static assets and stamp the version; wrangler bundles the Worker itself.
import fs from 'node:fs';
const w = JSON.parse(fs.readFileSync('public/world.json'));
if (w.length < 150) throw new Error('world.json looks wrong');
for (const f of ['public/index.html', 'worker/index.js', 'wrangler.jsonc']) if (!fs.existsSync(f)) throw new Error('missing ' + f);
fs.writeFileSync('public/version.json', JSON.stringify({ built: new Date().toISOString(), sha: process.env.GITHUB_SHA?.slice(0, 7) ?? 'local' }));
console.log('build ok:', w.length, 'countries');
