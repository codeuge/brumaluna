// node test/auction.test.js
const assert = require('assert'); for (const f of ['vendor/battle-sim', 'js/data', 'js/auction']) require(`../${f}.js`);
const { create, pool, kinds, draw, region } = AUCTION, lots = Array.from({ length: 12 }, (_, i) => i);

// Offerta per prenderlo: paga chi offre di più e il Pokémon è suo.
let g = create(lots); assert.equal(g.who, 0); assert(g.offer(1, 3)); assert.equal(g.who, 1);
assert(!g.offer(1, 3)); assert(!g.offer(-1, 4)); assert(!g.offer(1, 21)); assert(!g.offer(1, 4.5)); assert(g.offer(1, 5)); assert(g.pass());
assert.deepEqual([g.phase, g.cr, g.T], ['sold', [20, 15], [[], [0]]]); assert(!g.offer(1, 1)); assert(!g.pass());
// Offerta negativa: Pokémon e crediti vanno all'avversario. Al secondo lotto comincia l'altro.
g.next(); assert.equal(g.who, 1); assert(g.offer(-1, 2)); assert(g.offer(-1, 4)); g.pass(); assert.deepEqual([g.cr, g.T], [[16, 19], [[], [0, 1]]]);
// Due rinunce: gratis a chi ha meno Pokémon.
g.next(); g.pass(); assert.equal(g.who, 1); g.pass(); assert.deepEqual([g.T, g.cr, g.sold.by], [[[2], [0, 1]], [16, 19], null]);
// Chi offre tutto e non può essere superato chiude subito; chi è a zero passa da solo.
g = create(lots); g.offer(1, 20); assert.equal(g.phase, 'sold'); g.next(); assert.equal(g.who, 1); g.pass(); assert.equal(g.phase, 'sold'); assert.deepEqual(g.T, [[0], [1]]);

// Partite a caso: sempre sei a testa, tutti assegnati una volta, crediti mai negativi.
for (let k = 0; k < 3000; k++) {
  g = create(lots); let steps = 0, sum = 40;
  while (g.phase !== 'end') {
    assert(++steps < 600); if (g.phase === 'sold') { if (g.sold.sign > 0) sum -= g.sold.x; assert.equal(g.cr[0] + g.cr[1], sum); g.next(); continue; } assert(g.cr[g.who] >= g.min());
    if (Math.random() < .4) g.pass(); else assert(g.offer(g.bid ? g.bid.sign : Math.random() < .5 ? 1 : -1, g.min() + (Math.random() * Math.min(3, g.cr[g.who] - g.min() + 1) | 0)));
    assert(g.cr.every(c => c >= 0) && g.T.every(t => t.length <= 6));
  }
  assert.deepEqual(g.T.map(t => t.length), [6, 6]); assert.deepEqual(g.T.flat().sort((a, b) => a - b), lots);
}

// Filtri.
const x = (name, id, num, gen, ...types) => ({ name, id, num, gen, types });
const C = [x('charizard', 6, 6, 1, 'Fire', 'Flying'), x('charizard-mega-x', 10034, 6, 6, 'Fire', 'Dragon'), x('charizard-gmax', 10196, 6, 8, 'Fire', 'Flying'), x('charmander', 4, 4, 1, 'Fire'), x('rattata-alola', 10091, 19, 7, 'Dark', 'Normal'), x('mewtwo', 150, 150, 1, 'Psychic'), x('mew', 151, 151, 1, 'Psychic'), x('typhlosion-hisui', 10233, 157, 8, 'Fire', 'Ghost'), x('kleavor', 900, 900, 8, 'Bug', 'Rock'), x('basculegion-female', 10248, 902, 8, 'Water', 'Ghost'), x('aegislash-blade', 10026, 681, 6, 'Steel', 'Ghost'), x('pikachu-alola-cap', 10099, 25, 7, 'Electric'), x('raticate-totem-alola', 10093, 20, 7, 'Dark')];
const f = o => pool(C, o).map(y => y.name).join(' ');
assert.equal(f({}), 'charizard charmander rattata-alola mewtwo mew typhlosion-hisui kleavor basculegion-female');
assert.equal(f({ mega: true, region: ['Kanto'] }), 'charizard charizard-mega-x charmander mewtwo mew'); assert.equal(f({ mega: true, gen: [6] }), 'charizard-mega-x');
assert.equal(f({ region: ['Hisui'] }), 'typhlosion-hisui kleavor basculegion-female'); assert.equal(f({ region: ['Alola'] }), 'rattata-alola');
assert.equal(f({ base: true }), 'charmander'); assert.equal(f({ final: true, type: ['Fire'], gen: [1] }), 'charizard');
// Solo forme base: il primo stadio di chi si evolve.
const one = (n, id) => pool([x(n, id, id > 1e4 ? 1 : id, 1, 'Normal')], { base: true }).length;
for (const [n, id] of [['charmander', 4], ['pichu', 172], ['eevee', 133], ['mime-jr', 439], ['type-null', 772], ['cosmog', 789], ['applin', 840], ['dunsparce', 206]]) assert.equal(one(n, id), 1, n);
for (const [n, id] of [['charmeleon', 5], ['charizard', 6], ['pikachu', 25], ['pinsir', 127], ['dialga', 483], ['mr-mime', 122], ['corsola', 222], ['farfetchd', 83], ['vulpix-alola', 10103]]) assert.equal(one(n, id), 0, n);
 assert.equal(f({ legend: true }), 'mewtwo mew'); assert.equal(f({ strong: true, gen: [8] }), 'typhlosion-hisui kleavor basculegion-female');
// Più valori: ne basta uno per filtro, ma i filtri valgono insieme; elenco vuoto = tutti.
assert.equal(f({ gen: [1, 7] }), 'charizard charmander rattata-alola mewtwo mew'); assert.equal(f({ region: ['Alola', 'Hisui'], type: ['Dark', 'Bug'] }), 'rattata-alola kleavor'); assert.equal(f({ gen: [], region: [], type: [] }), f({}));
assert.equal(kinds(pool(C, { mega: true })), 8); const d = draw(pool(C, { mega: true })); assert.equal(new Set(d.map(y => y.num)).size, d.length); assert.equal(d.length, 8);
console.log('ok');
