// Tipi, statistiche e nature. Nessun Pokémon, mossa, abilità o strumento è scritto qui: arrivano tutti da PokéAPI e da Smogon.
// Le regole stanno nel motore (vendor/battle-sim.js).
(function (G) {
  const DEX = G.BATTLE_SIM.Dex.forGen(9);
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  // n: nome, c: colore ufficiale, i: numero del tipo su PokéAPI (serve per il simbolo).
  const TERA = {
    Normal: { n: 'Normale', c: '#9fa19f', i: 1 },
    Fighting: { n: 'Lotta', c: '#ff8000', i: 2 },
    Flying: { n: 'Volante', c: '#81b9ef', i: 3 },
    Poison: { n: 'Veleno', c: '#9141cb', i: 4 },
    Ground: { n: 'Terra', c: '#915121', i: 5 },
    Rock: { n: 'Roccia', c: '#afa981', i: 6 },
    Bug: { n: 'Coleottero', c: '#91a119', i: 7 },
    Ghost: { n: 'Spettro', c: '#704170', i: 8 },
    Steel: { n: 'Acciaio', c: '#60a1b8', i: 9 },
    Fire: { n: 'Fuoco', c: '#e62829', i: 10 },
    Water: { n: 'Acqua', c: '#2980ef', i: 11 },
    Grass: { n: 'Erba', c: '#3fa129', i: 12 },
    Electric: { n: 'Elettro', c: '#fac000', i: 13 },
    Psychic: { n: 'Psico', c: '#ef4179', i: 14 },
    Ice: { n: 'Ghiaccio', c: '#3fd8ff', i: 15 },
    Dragon: { n: 'Drago', c: '#5060e1', i: 16 },
    Dark: { n: 'Buio', c: '#50413f', i: 17 },
    Fairy: { n: 'Folletto', c: '#ef70ef', i: 18 },
    Stellar: { n: 'Astrale', c: '#56a9c1', i: 19 },
  };
  const { Stellar, ...EL } = TERA;
  const ICONS = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/types/generation-ix/scarlet-violet/small/';
  const ST = { hp: 'PS', atk: 'Attacco', def: 'Difesa', spa: 'Att. Sp.', spd: 'Dif. Sp.', spe: 'Velocità' }, KEYS = Object.keys(ST);
  const NATURE = { adamant: 'Decisa', bashful: 'Ritrosa', bold: 'Sicura', brave: 'Audace', calm: 'Calma', careful: 'Cauta', docile: 'Docile', gentle: 'Gentile', hardy: 'Ardita', hasty: 'Lesta', impish: 'Scaltra', jolly: 'Allegra', lax: 'Fiacca', lonely: 'Schiva', mild: 'Mite', modest: 'Modesta', naive: 'Ingenua', naughty: 'Birbona', quiet: 'Quieta', quirky: 'Furba', rash: 'Ardente', relaxed: 'Placida', sassy: 'Vivace', serious: 'Seria', timid: 'Timida' };
  const LEVEL = 50, IVS = { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 };
  // Nomi italiani di mosse, abilità e strumenti: li riempie js/api.js. In "misses" finisce ciò che manca ancora.
  const NOMI = { moves: {}, abilities: {}, items: {} }, misses = new Map();
  const nome = (kind, id) => { if (NOMI[kind][id]) return NOMI[kind][id]; const x = DEX[kind].get(id); if (!x.exists) return id; misses.set(kind + '/' + x.id, [kind, x.id]); return x.name; };
  const D = []; // i Pokémon importati

  // Megaevoluzioni, archeorisvegli e Ultranecrozma esistono solo durante lo scontro: si entra nella forma di partenza,
  // con lo strumento che serve (o la mossa, per Rayquaza). id = immagine su PokéAPI, quando non è il numero nazionale.
  const FROM = { 'Necrozma-Dusk-Mane': [10155, 'Necrozma Dusk'], 'Meowstic-F': [10025, 'Meowstic Female'], 'Floette-Eternal': [10061, 'Floette Eternal'], 'Magearna-Original': [10147, 'Magearna Original'], 'Tatsugiri-Droopy': [10258, 'Tatsugiri Droopy'], 'Tatsugiri-Stretchy': [10259, 'Tatsugiri Stretchy'] };
  function start(name) {
    const s = DEX.species.get(name); if (!s.exists || !/(^|-)(Mega|Primal|Ultra)(-|$)/.test(s.forme)) return null;
    const L = [].concat(s.battleOnly || s.baseSpecies), b = DEX.species.get(L.find(x => FROM[x]) || L[0]), [id, n] = FROM[b.name] || [b.num, b.name];
    return { species: b.name, n, id, item: s.requiredItem ? DEX.items.get(s.requiredItem).id : '', move: s.requiredMove ? DEX.moves.get(s.requiredMove).id : '', abilities: b.name === 'Zygarde' ? ['powerconstruct'] : Object.values(b.abilities).map(a => DEX.abilities.get(a).id),
      // Zygarde megaevolve solo dalla Forma Perfetta, che raggiunge sotto metà PS.
      ...(b.name === 'Zygarde' ? { mid: { species: 'Zygarde-Complete', n: 'Zygarde Complete', id: 10120 } } : {}) };
  }
  // Strumenti che servono solo a trasformarsi.
  const morph = i => { const x = DEX.items.get(i); return !!(x.megaStone || x.isPrimalOrb || x.id === 'ultranecroziumz'); };

  // Statistiche reali: formula dei giochi, livello 50, IV perfetti.
  function stats(st, evs, nature, species) {
    const N = DEX.natures.get(nature), out = {};
    KEYS.forEach((k, i) => { const b = Math.floor((2 * st[i] + 31 + Math.floor((evs[k] || 0) / 4)) * LEVEL / 100); out[k] = k === 'hp' ? b + LEVEL + 10 : Math.floor((b + 5) * (N.plus === k ? 110 : N.minus === k ? 90 : 100) / 100); });
    const max = species && DEX.species.get(species).maxHP; if (max) out.hp = max; return out;
  }
  // EV e natura migliori quando nessuna fonte li indica: tutto dove serve, niente sprechi.
  function spread(st, moves, wall) {
    let f = 0, s = 0; for (const k of moves) { const m = DEX.moves.get(k); if (m.category === 'Physical') f += m.basePower || 60; else if (m.category === 'Special') s += m.basePower || 60; }
    const phys = f && s ? f * st[1] >= s * st[3] : f > 0 || !s && st[1] >= st[3];
    if (wall || !f && !s) { const def = st[2] <= st[4]; return { evs: def ? { hp: 252, def: 252, spd: 4 } : { hp: 252, def: 4, spd: 252 }, nature: def ? (f > s ? 'impish' : 'bold') : (f > s ? 'careful' : 'calm') }; }
    const a = phys ? 'atk' : 'spa', mixed = f && s;
    if (st[5] >= 70) return { evs: { hp: 4, [a]: 252, spe: 252 }, nature: mixed ? (phys ? 'naive' : 'hasty') : phys ? 'jolly' : 'timid' };
    return { evs: { hp: 252, [a]: 252, spd: 4 }, nature: mixed ? (phys ? 'brave' : 'quiet') : phys ? 'adamant' : 'modest' };
  }
  G.DATA = { start, morph, DEX, EL, TERA, ICONS, ST, KEYS, NATURE, LEVEL, IVS, D, NOMI, misses, nome, stats, spread, hex, mix };
})(typeof window === 'undefined' ? globalThis : window);
