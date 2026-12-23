// Ricrea vendor/battle-sim.js da @pkmn/sim. Serve solo per aggiornare il motore:
//   npm i --no-save --ignore-scripts @pkmn/sim esbuild && node tools/build-sim.js
const es = require('esbuild'), fs = require('fs'), path = require('path');
const dir = path.dirname(require.resolve('@pkmn/sim')).replace(/build.cjs.sim$/, ''), { version } = JSON.parse(fs.readFileSync(path.join(dir, 'package.json')));
// Vecchie generazioni, mosse apprendibili, legalità e testi inglesi non servono durante lo scontro.
const slim = { name: 'slim', setup(b) {
  b.onLoad({ filter: /data[\\/]mods[\\/].*\.mjs$/ }, () => ({ contents: 'export const Learnsets = {}, Legality = {};' }));
  b.onLoad({ filter: /data[\\/]learnsets\.mjs$/ }, () => ({ contents: 'export const Learnsets = {};' }));
  b.onLoad({ filter: /data[\\/]legality\.mjs$/ }, () => ({ contents: 'export const Legality = {};' }));
  b.onLoad({ filter: /data[\\/]pokemongo\.mjs$/ }, () => ({ contents: 'export const PokemonGoData = {};' }));
  b.onLoad({ filter: /data[\\/]text[\\/](moves|abilities|items)\.mjs$/ }, () => ({ contents: 'export const MovesText = {}, AbilitiesText = {}, ItemsText = {};' }));
} };
es.build({ stdin: { contents: "export { Dex, Battle, toID } from '@pkmn/sim';", resolveDir: process.cwd() }, bundle: true, format: 'iife', globalName: 'BATTLE_SIM', minify: true, plugins: [slim], platform: 'browser', define: { global: 'globalThis' }, legalComments: 'none',
  banner: { js: `/* @pkmn/sim ${version} (motore di Pokémon Showdown). Licenza MIT: vedi vendor/LICENSE-battle-sim.txt */` }, footer: { js: 'globalThis.BATTLE_SIM = BATTLE_SIM;' }, outfile: path.join(__dirname, '../vendor/battle-sim.js'), logLevel: 'info' })
  // Il motore contiene anche ts-chacha20: la sua licenza MIT va riportata insieme all'altra.
  .then(() => fs.writeFileSync(path.join(__dirname, '../vendor/LICENSE-battle-sim.txt'), [path.join(dir, 'LICENSE'), path.join(path.dirname(require.resolve('ts-chacha20/package.json', { paths: [dir] })), 'LICENSE')].map(f => fs.readFileSync(f, 'utf8').trim()).join('\n\n\n--- ts-chacha20 (https://www.npmjs.com/package/ts-chacha20), incluso nel motore ---\n\n') + '\n')).catch(() => process.exit(1));
