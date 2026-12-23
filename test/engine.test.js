// node test/engine.test.js
const assert = require('assert'); for (const f of ['vendor/battle-sim', 'js/data', 'js/engine']) require(`../${f}.js`);
const { D, DEX, KEYS, stats, spread } = DATA, { simulate, rng, team, est } = ENG, { Battle } = BATTLE_SIM;
assert.equal(D.length, 0); // si parte senza Pokémon

// Statistiche al livello 50 con IV 31, confrontate con valori noti dei giochi.
assert.deepEqual(stats([108, 130, 95, 80, 85, 102], { hp: 4, atk: 252, spe: 252 }, 'jolly'), { hp: 184, atk: 182, def: 115, spa: 90, spd: 105, spe: 169 });
assert.equal(stats([1, 90, 45, 30, 30, 40], {}, 'adamant', 'Shedinja').hp, 1);

// Regole ufficiali, controllate su mostri scelti apposta.
const mk = (i, species, moves, o = {}) => { const s = DEX.species.get(species), st = KEYS.map(k => s.baseStats[k]); D[i] = { id: i, n: 'M' + i, els: s.types, st, species: s.name, builds: [{ n: 'x', moves, item: '', ability: 'pressure', nature: 'serious', tera: s.types[0], ...spread(st, moves), ...o }] }; return { id: i, b: 0 }; };
const seen = (a, b, re, n = 25) => { let k = 0; for (let i = 0; i < n; i++) if (simulate([].concat(a), [].concat(b), i).events.some(e => re.test(e.txt || ''))) k++; return k; };
assert.equal(seen(mk(0, 'Garchomp', ['earthquake']), mk(1, 'Heatran', ['flashcannon']), /superefficace/, 5), 5);
assert(seen(mk(0, 'Garchomp', ['earthquake']), mk(1, 'Gengar', ['sludgebomb'], { ability: 'levitate' }), /Non ha effetto su M1/) > 0);
assert(seen(mk(0, 'Snorlax', ['bodyslam']), mk(1, 'Gengar', ['shadowball']), /Non ha effetto su M1/) > 0);
assert.equal(seen(mk(0, 'Pikachu', ['thunderwave', 'thunderbolt']), mk(1, 'Raichu', ['thunderbolt']), /M1 è paralizzato/), 0); // gli Elettro non si paralizzano
assert(seen(mk(0, 'Toxapex', ['rest', 'sleeptalk', 'scald']), mk(1, 'Blissey', ['seismictoss']), /M0 sta dormendo/) > 0);
assert.equal(seen(mk(0, 'Kingambit', ['kowtowcleave']), mk(1, 'Gengar', ['thunderbolt'], { item: 'focussash' }), /M1 resiste grazie a/), 25);
assert(seen([mk(0, 'Landorus-Therian', ['earthquake'], { ability: 'intimidate' })], mk(1, 'Snorlax', ['bodyslam']), /Attacco di M1 diminuisce/) === 25);
{ const a = [mk(0, 'Charizard', ['flamethrower', 'airslash'], { item: 'charizarditey', ability: 'blaze' })]; assert(seen(a, mk(1, 'Venusaur', ['sludgebomb']), /megaevolve/) === 25); }
{ const a = [mk(0, 'Dragonite', ['terablast', 'extremespeed'], { tera: 'Normal' })]; a.ace = 0; let k = 0; for (let i = 0; i < 25; i++) if (simulate(a, [mk(1, 'Blissey', ['seismictoss'])], i).events.some(e => e.kind === 'tera' && e.type === 'Normal')) k++; assert(k > 0); }
{ const a = [mk(0, 'Zoroark', ['darkpulse'], { ability: 'illusion' }), mk(2, 'Blissey', ['seismictoss'])]; for (let i = 0; i < 40; i++) for (const e of simulate(a, [mk(1, 'Machamp', ['closecombat'])], i).events) if (e.t === 'hp') assert(Number.isInteger(e.d), JSON.stringify(e)); }

// Ogni megaevoluzione, archeorisveglio e Ultranecrozma: entra nella forma di partenza con il suo strumento e si trasforma in quella giusta.
{ require('../js/api.js'); require('../js/sets.js'); require('../js/import.js'); const L = DEX.species.all().filter(s => s.num > 0 && DATA.start(s.name)); assert(L.length > 90); let one = 0;
  const rec = (s, i) => D[i] = IMPORT.toCreature({ key: s.id, name: s.name, species: s.name, types: s.types, baseStats: s.baseStats, sets: [{ name: 'x', moves: ['tackle', 'return'], item: 'lifeorb', ability: DEX.abilities.get(s.abilities[0]).id, nature: 'hardy', evs: {} }] }, i);
  for (const s of L) {
    const c = rec(s, 0), f = c.from; mk(1, 'Blissey', ['softboiled']); assert.equal(c.builds[0].item, s.requiredItem ? DEX.items.get(s.requiredItem).id : 'lifeorb'); assert(f.abilities.includes(c.builds[0].ability), s.name);
    const g = new Battle({ formatid: 'gen9customgame', seed: [1, 2, 3, 4], p1: { name: 'a', team: team([{ id: 0, b: 0 }]) }, p2: { name: 'b', team: team([{ id: 1, b: 0 }]) } }); g.choose('p1', 'default'); g.choose('p2', 'default');
    const p = g.sides[0].active[0]; if (s.name === 'Rayquaza-Mega' || s.name === 'Zygarde-Mega') { g.destroy(); if (s.name === 'Zygarde-Mega') { c.builds[0].moves = ['tackle']; mk(1, 'Steelix', ['seismictoss']); const ev = Array.from({ length: 12 }, (_, i) => simulate([{ id: 0, b: 0 }], [{ id: 1, b: 0 }], i).events).find(L => L.some(e => e.t === 'zen')); assert(ev, 'Zygarde'); assert.equal(ev.find(e => e.t === 'form').b, 2); assert(ev.findIndex(e => e.t === 'form') < ev.findIndex(e => e.t === 'zen')); } else { const ev = simulate([{ id: 0, b: 0 }], [{ id: 1, b: 0 }], 1).events; assert(ev.some(e => e.t === 'zen' && e.kind === 'mega') && !ev.some(e => e.kind === 'tera')); } one++; continue; }
    const primal = /Primal/.test(s.forme); assert.equal(g.sides[0].pokemon[0].set.species, f.species); if (!primal) { assert.equal(p.species.name, f.species); assert.equal(p.canTerastallize, null, s.name); g.choose('p1', p.canUltraBurst ? 'move 1 ultra' : 'move 1 mega'); g.choose('p2', 'default'); } assert.equal(p.species.name, s.name); g.destroy();
    const ev = simulate([{ id: 0, b: 0 }], [{ id: 1, b: 0 }], 1).events, z = ev.filter(e => e.t === 'zen'); assert(ev.find(e => e.t === 'in' && e.s === 0).b, s.name); assert.deepEqual(z.map(e => [e.kind, e.id]), [['mega', 0]], s.name); assert(z[0].txt.includes(c.n)); one++;
  }
  // Una sola megaevoluzione per squadra; chi l'ha fatta resta così anche se esce e rientra.
  rec(DEX.species.get('Venusaur-Mega'), 0); rec(DEX.species.get('Blastoise-Mega'), 2); D[0].builds[0].moves = ['uturn']; D[2].builds[0].moves = ['uturn']; mk(1, 'Blissey', ['softboiled']); const T = [{ id: 0, b: 0 }, { id: 2, b: 0 }], ev = simulate(T, [{ id: 1, b: 0 }], 3).events; assert.equal(ev.filter(e => e.t === 'zen').length, 1); const own = ev.filter(e => e.t === 'in' && e.s === 0); assert(own.length > 3); assert.deepEqual(own.slice(0, 4).map(e => [e.id, e.b]), [[0, 1], [2, 1], [0, 0], [2, 1]]); console.log('forme che si trasformano in battaglia', one); }

// Un gruppo di Pokémon veri: statistiche del motore, stima dell'IA e molti scontri casuali.
const POOL = [['Garchomp', ['earthquake', 'dragonclaw', 'swordsdance', 'stealthrock'], 'roughskin', 'rockyhelmet'], ['Kingambit', ['kowtowcleave', 'suckerpunch', 'ironhead', 'swordsdance'], 'supremeoverlord', 'leftovers'], ['Rotom-Wash', ['hydropump', 'voltswitch', 'willowisp', 'thunderbolt'], 'levitate', 'leftovers'], ['Toxapex', ['toxic', 'recover', 'surf', 'haze'], 'regenerator', 'blacksludge'],
  ['Dragonite', ['extremespeed', 'dragondance', 'earthquake', 'icespinner'], 'multiscale', 'heavydutyboots'], ['Gholdengo', ['makeitrain', 'shadowball', 'nastyplot', 'recover'], 'goodasgold', 'airballoon'], ['Scizor', ['bulletpunch', 'uturn', 'knockoff', 'swordsdance'], 'technician', 'choiceband'], ['Clefable', ['moonblast', 'calmmind', 'softboiled', 'thunderwave'], 'unaware', 'leftovers'],
  ['Volcarona', ['quiverdance', 'flamethrower', 'bugbuzz', 'gigadrain'], 'flamebody', 'heavydutyboots'], ['Iron Valiant', ['closecombat', 'moonblast', 'knockoff', 'encore'], 'quarkdrive', 'boosterenergy']];
D.length = 0; POOL.forEach(([n, m, ability, item], i) => { mk(i, n, m, { ability, item }); const t = team([{ id: i, b: 0 }]), [x] = t; assert.equal(x.level, 50); assert(KEYS.every(k => x.ivs[k] === 31)); assert(Object.values(x.evs).reduce((a, b) => a + b, 0) <= 510);
  const g = new Battle({ formatid: 'gen9customgame', seed: [1, 2, 3, 4], p1: { name: 'a', team: t }, p2: { name: 'b', team: t } }), p = g.sides[0].pokemon[0]; assert.deepEqual({ hp: p.maxhp, ...p.baseStoredStats }, ENG.stats(D[i], 0)); g.destroy(); });
// La stima dell'IA deve somigliare al danno vero calcolato dal motore (stesso colpo, senza brutti colpi).
{ let worst = 0, sum = 0, n = 0; const r = rng(11), all = D; for (let i = 0; i < 400; i++) {
  const [a, d] = [all[r() * 10 | 0], all[r() * 10 | 0]], g = new Battle({ formatid: 'gen9customgame', seed: [i, 2, 3, 4], p1: { name: 'a', team: team([{ id: a.id, b: 0 }]) }, p2: { name: 'b', team: team([{ id: d.id, b: 0 }]) } }); g.choose('p1', 'default'); g.choose('p2', 'default');
  const [A, B] = g.sides.map(s => s.active[0]), id = a.builds[0].moves[r() * 3 | 0], m = DEX.moves.get(id), e = est(g, A, B, id) / (m.accuracy === true ? 1 : m.accuracy / 100); const act = g.dex.getActiveMove(id); act.willCrit = false; act.hit = 1; const x = g.actions.getDamage(A, B, act, true); if (typeof x === 'number' && x > 0 && e < 0.95) { const q = Math.abs(e * B.hp / x - 1); worst = Math.max(worst, q); sum += q; n++; } g.destroy(); }
assert(n > 100 && sum / n < 0.12, `errore medio ${sum / n}`); console.log('stima IA', { casi: n, erroreMedio: +(sum / n).toFixed(3), peggiore: +worst.toFixed(2) }); }

const r = rng(5), N = 800; let tt = 0;
for (let i = 0; i < N; i++) {
  const T = [0, 1].map(() => { const p = [...D].sort(() => r() - .5).slice(0, 1 + (i % 6)).map(s => ({ id: s.id, b: 0 })); p.ace = r() * p.length | 0; return p; }), x = simulate(...T, i); tt += x.turns; assert(x.turns < 300); assert.deepEqual(x.unknown, []);
  assert.equal(x.events.at(-1).t, 'end'); x.events.forEach(e => { if (e.t === 'hp') assert(e.hp >= 0 && e.hp <= e.max && Number.isInteger(e.hp) && Number.isInteger(e.d)); if (e.txt) assert(!/undefined|NaN|\[|\|/.test(e.txt), e.txt); }); if (i < 30) assert.deepEqual(x, simulate(...T, i));
}
console.log('ok', { turniMedi: +(tt / N).toFixed(1) });
