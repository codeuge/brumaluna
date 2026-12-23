// node test/tips.test.js
const assert = require('assert'); for (const f of ['vendor/battle-sim', 'js/data', 'js/tips']) require(`../${f}.js`);
const { D, DEX, KEYS, NATURE } = DATA, { about, hit } = TIPS, t = k => about(k).slice(0, 2).join(' | ').replace(/<[^>]+>/g, ' ').replace(/ +/g, ' ');

// Debolezze: valori noti dei giochi.
assert.equal(hit('Rock', ['Fire', 'Flying']), 4); assert.equal(hit('Ground', ['Fire', 'Flying']), 0); assert.equal(hit('Grass', ['Fire', 'Flying']), .25); assert.equal(hit('Water', ['Normal']), 1); assert.equal(hit('Dragon', ['Fairy']), 0);
D.push({ n: 'Prova', els: ['Fire', 'Flying'], st: [78, 84, 78, 109, 85, 100], species: 'Charizard', builds: [{ nature: 'timid', evs: { spa: 252, spe: 252 }, moves: [] }] });
assert.match(t('type:Fire:0'), /Superefficace su Lotta|Superefficace su/); assert.match(t('type:Fire:0'), /Danni ×4 da Roccia/); assert.match(t('type:Fire:0'), /Immune a Terra/); assert.doesNotMatch(t('type:Fire:'), /Danni/);
// Dati che la descrizione ufficiale non dice.
assert.match(t('move:gigadrain'), /Recupera il 50% del danno/); assert.match(t('move:flareblitz'), /Contraccolpo: 33%.*10% di probabilità di scottare.*contatto/); assert.match(t('move:extremespeed'), /Priorità \+2/); assert.match(t('move:dragontail'), /Priorità −6.*dopo/); assert.match(t('move:rockblast'), /da 2 a 5 volte/);
assert.match(t('pow:flamethrower:0'), /×1,5/); assert.doesNotMatch(t('pow:surf:0'), /×1,5/); assert.match(t('acc:hydropump'), /8 volte su 10/); assert.match(t('nature:timid'), /Velocità \+10%, Attacco −10%/); assert.match(t('nature:hardy'), /Non cambia/); assert.match(t('stat:spe:0'), /Base 100 EV 252 Natura \+10%/);
// Nessuna mossa, natura o tipo deve restare senza spiegazione o con valori mancanti.
for (const m of DEX.moves.all()) for (const k of ['move', 'pow', 'acc']) assert.doesNotMatch(t(`${k}:${m.id}:0`), /undefined|NaN|null/, m.id);
for (const k of Object.keys(NATURE)) assert.doesNotMatch(t('nature:' + k), /undefined/); for (const k of Object.keys(DATA.TERA)) { assert.doesNotMatch(t(`type:${k}:`), /undefined/); assert.doesNotMatch(t('tera:' + k), /undefined/); }
for (const k of KEYS) assert.doesNotMatch(t(`stat:${k}:0`), /undefined/); for (const k of ['cat:Physical', 'cat:Special', 'cat:Status', 'bst', 'iv', 'ev', 'src:smogon', 'src:learnset', 'form:base:0', 'item::0', 'go:sim', 'go:rand', 'go:asta']) assert.ok(about(k)[1], k);
console.log('ok');
