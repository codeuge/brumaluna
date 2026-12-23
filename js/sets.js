// Set competitivi di Smogon (https://www.smogon.com/). Il sito non è leggibile da altre pagine: si usa la copia
// pubblica dei suoi set, aggiornata ogni giorno (https://github.com/pkmn/smogon). I dati si scaricano solo quando servono.
(function (G) {
  const { DEX, KEYS, TERA, spread, morph } = G.DATA, { slug } = G.API;
  const SOURCE = 'https://pkmn.github.io/smogon/data/sets/gen';
  // Solo scontri singoli con regole normali, dal formato preferito in giù.
  const FORMATS = ['ou', 'ubers', 'uu', 'ru', 'nu', 'pu', 'zu', 'ubersuu', 'battlestadiumsingles', 'battlespotsingles', 'nationaldex', 'nationaldexubers', 'nationaldexuu', 'nationaldexru', 'nfe', 'monotype', 'nationaldexmonotype', 'bdspou', 'anythinggoes', 'lc', '1v1'];
  const LABEL = { ubers: 'Ubers', ubersuu: 'Ubers UU', battlestadiumsingles: 'BSS', battlespotsingles: 'BSS', nationaldex: 'ND', nationaldexubers: 'ND Ubers', nationaldexuu: 'ND UU', nationaldexru: 'ND RU', monotype: 'Mono', nationaldexmonotype: 'ND Mono', bdspou: 'BDSP OU', anythinggoes: 'AG' };
  const first = v => (Array.isArray(v) ? v[0] : v), known = (kind, v) => { const x = DEX[kind].get(first(v) || ''); return x.exists ? x.id : ''; };

  const cache = {};
  const load = g => (cache[g] = cache[g] || fetch(`${SOURCE}${g}.json`, { signal: AbortSignal.timeout(30000), credentials: 'omit' }).then(r => { if (!r.ok) throw new Error('set non disponibili'); return r.json(); }).then(j => new Map(Object.entries(j).map(([k, v]) => [slug(k), v]))).catch(e => { delete cache[g]; throw e; }));
  // Lo stesso Pokémon può avere nomi diversi nelle due fonti.
  function names(name, species, isDefault) {
    const L = [name, name.replace(/-(breed|mask|standard|plumage|gmax)$/, ''), name.replace(/-female$/, '-f'), name.replace(/-dusk$/, '-dusk-mane').replace(/-dawn$/, '-dawn-wings')];
    if (isDefault && species) L.push(species); return [...new Set(L)];
  }
  // Smogon elenca i set delle megaevoluzioni sotto la forma di partenza: la megapietra dice a chi appartiene il set.
  function toSet(x, label, st, abilities, from) {
    const opts = [].concat(x.item || []).map(i => DEX.items.get(i)).filter(i => i.exists), held = opts.find(i => (from && from.item ? i.id === from.item : !morph(i.id) && !(from && i.zMove))); if (!held && (opts.length || from && from.item)) return null;
    const moves = []; for (const m of x.moves) { const o = [].concat(m).map(k => DEX.moves.get(k)).find(k => k.exists && !moves.includes(k.id)); if (o) moves.push(o.id); } if (!moves.length || from && from.move && !moves.slice(0, 4).includes(from.move)) return null;
    let evs = {}; const raw = first(x.evs) || {}; for (const k of KEYS) if (raw[k] > 0) evs[k] = Math.min(252, Math.floor(raw[k])); let nature = known('natures', x.nature); const total = Object.values(evs).reduce((a, b) => a + b, 0);
    // Le prime generazioni non avevano EV limitati né nature: si calcolano i migliori per il set.
    if (!nature || total < 400 || total > 510) { const b = spread(st, moves); if (total < 400 || total > 510) evs = b.evs; nature = nature || b.nature; }
    const ab = known('abilities', x.ability), tera = first(x.teratypes);
    return { name: label, moves: moves.slice(0, 4), item: held ? held.id : (moves.includes('acrobatics') ? '' : 'leftovers'), ability: ab && ab !== 'noability' ? ab : abilities[0], nature, evs, ...(TERA[tera] ? { tera } : {}) };
  }
  // -> fino a 4 set, oppure null se il Pokémon non ne ha. Vince la generazione più recente.
  async function find(name, species, isDefault, st, abilities, from) {
    for (let g = 9; g > 0; g--) {
      const T = await load(g), keys = [...(from ? names(slug(from.species), null, false) : []), ...names(slug(name), species && slug(species), isDefault)].filter(k => T.has(k)), out = [], seen = new Set();
      for (const F of (from ? keys : keys.slice(0, 1)).map(k => T.get(k))) for (const f of FORMATS) for (const [label, x] of Object.entries(F[f] || {})) {
        if (out.length === 4 || !x || !Array.isArray(x.moves)) continue; const s = toSet(x, `${label} · ${LABEL[f] || f.toUpperCase()} ${g}`, st, abilities, from), id = s && JSON.stringify([[...s.moves].sort(), s.item]); if (!s || seen.has(id)) continue; seen.add(id); out.push(s);
      }
      if (out.length) return out;
    }
    return null;
  }
  G.SETS = { find };
})(typeof window === 'undefined' ? globalThis : window);
