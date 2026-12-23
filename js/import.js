// Importa i Pokémon: dati da PokéAPI, set da Smogon. -> record da salvare -> Pokémon pronto per lo scontro.
(function (G) {
  const { DEX, EL, TERA, KEYS, spread, start } = G.DATA, { SETS, API } = G, { toID } = G.BATTLE_SIM;
  const STATS = { hp: 'hp', attack: 'atk', defense: 'def', 'special-attack': 'spa', 'special-defense': 'spd', speed: 'spe' };
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k), obj = v => v && typeof v === 'object' && !Array.isArray(v), list = v => (Array.isArray(v) ? v : []);
  const need = (ok, msg) => { if (!ok) throw new Error(msg); }, link = v => { try { const u = new URL(v); return u.protocol === 'https:' ? u.href : null; } catch (e) { return null; } };
  const type = t => { const k = typeof t === 'string' ? t.charAt(0).toUpperCase() + t.slice(1) : ''; need(has(EL, k), `tipo sconosciuto: ${API.clean(t, 30)}`); return k; };

  // Il nome che il motore delle regole usa per questo Pokémon: stesso nome e numero, oppure stesse statistiche.
  function speciesOf(name, num, types, st) {
    const L = [name, name.replace(/-(breed|mask|standard|plumage|male)$/, ''), name.replace(/-female$/, '-f'), name.replace(/-dusk$/, '-dusk-mane').replace(/-dawn$/, '-dawn-wings')];
    const same = s => s.types.join() === types.join() && KEYS.every((k, i) => s.baseStats[k] === st[i]);
    for (const n of L) { const s = DEX.species.get(toID(n)); if (s.exists && s.num > 0 && (s.num === num && s.types.join() === types.join() || same(s))) return s.name; }
    if (num) for (const k of Object.keys(DEX.data.Pokedex)) if (DEX.data.Pokedex[k].num === num) { const s = DEX.species.get(k); if (same(s)) return s.name; }
    return undefined;
  }

  // Risposta di PokéAPI -> record con i soli dati che servono.
  function normalize(j) {
    need(obj(j) && Array.isArray(j.stats) && Array.isArray(j.types) && j.types.length, 'risposta non valida');
    const baseStats = {}; for (const s of j.stats) { const n = s && s.stat && s.stat.name; if (has(STATS, n)) baseStats[STATS[n]] = s.base_stat; }
    need(KEYS.every(k => Number.isInteger(baseStats[k])), 'statistiche mancanti'); const types = [...j.types].sort((a, b) => a.slot - b.slot).map(t => type(t && t.type && t.type.name)), sp = obj(j.sprites) ? j.sprites : {}, art = obj(sp.other) && obj(sp.other['official-artwork']) ? sp.other['official-artwork'] : {};
    const abilities = list(j.abilities).filter(a => a && a.ability).sort((a, b) => !!a.is_hidden - !!b.is_hidden).map(a => toID(a.ability.name)).filter(a => DEX.abilities.get(a).exists), num = obj(j.species) && +(/\/(\d+)\/?$/.exec(j.species.url || '') || [])[1];
    const name = API.clean(API.title(String(j.name || '')), 40), species = speciesOf(String(j.name || ''), num, types, KEYS.map(k => baseStats[k]));
    need(species, `${name || 'questo Pokémon'}: non esiste nelle regole ufficiali`);
    return { key: String(j.name), v: 2, at: Date.now(), name, species, types, baseStats, abilities: abilities.length ? abilities : [toID(DEX.species.get(species).abilities[0])], images: { front: link(sp.front_default || art.front_default) || `${API.SPRITES}${DEX.species.get(species).num}.png`, back: link(sp.back_default) } };
  }

  // Strumento, abilità e mossa che servono davvero per trasformarsi.
  const morphing = (s, from) => ({ ...s, item: from.item || (DEX.items.get(s.item).zMove ? '' : s.item), ability: from.abilities.includes(s.ability) ? s.ability : from.abilities[0], moves: from.move && !s.moves.includes(from.move) ? [from.move, ...s.moves.slice(0, 3)] : s.moves });
  // Record -> Pokémon pronto. Lancia un errore se il record è rovinato (per esempio nella memoria del browser).
  function toCreature(m, id) {
    need(obj(m) && obj(m.baseStats) && DEX.species.get(m.species).exists, 'dati non validi'); const n = API.clean(m.name, 40), sd = DEX.species.get(m.species), from = start(sd.name), st = KEYS.map(k => m.baseStats[k]), ok = (kind, v) => typeof v === 'string' && DEX[kind].get(v).exists;
    need(n && list(m.types).length && m.types.every(e => has(EL, e)) && st.every(v => Number.isInteger(v) && v > 0 && v < 256) && list(m.sets).length, 'dati non validi');
    const builds = m.sets.map(s => {
      need(obj(s) && list(s.moves).length && s.moves.length < 5 && s.moves.every(k => ok('moves', k)) && (!s.item || ok('items', s.item)) && ok('abilities', s.ability) && ok('natures', s.nature) && obj(s.evs) && Object.entries(s.evs).every(([k, v]) => KEYS.includes(k) && v >= 0 && v <= 252) && (!s.tera || has(TERA, s.tera)), 'dati non validi');
      // Chi si trasforma in battaglia parte con lo strumento e l'abilità della forma iniziale.
      const o = from ? morphing(s, from) : s;
      return { n: API.clean(s.name, 60) || 'Set', moves: o.moves.map(toID), item: toID(o.item), ability: toID(o.ability), nature: toID(s.nature), evs: s.evs, tera: s.tera || m.types[0] };
    });
    return { id, key: String(m.key), n, species: sd.name, els: [...m.types], st, d: API.clean(m.description, 300), builds, ...(from ? { from: { ...from, after: toID(sd.abilities[0]) } } : {}) };
  }

  // Due set per chi non ne ha uno pubblicato: solo mosse che il Pokémon impara davvero.
  function compose(pool, els, st, ability) {
    const L = [...new Set(pool)].map(k => DEX.moves.get(k)).filter(m => m.exists && !m.isZ && !m.isMax), phys = st[1] >= st[3], ids = s => s.map(m => m.id);
    const score = m => { if (m.category === 'Status') return 0; let p = m.basePower || (m.damage === 'level' ? 60 : m.basePowerCallback ? 60 : m.damageCallback ? 30 : 0); if (m.multihit) p *= Array.isArray(m.multihit) ? 3.1 : m.multihit; if (/^(dreameater|snore|lastresort|belch|synchronoise|steelroller|burnup)$/.test(m.id)) p *= 0.1; if (m.flags.charge || m.flags.recharge) p *= 0.5; if (m.id === 'focuspunch') p *= 0.4; if (m.selfdestruct || m.mindBlownRecoil) p *= 0.4; if (m.flags.futuremove) p *= 0.5; if (m.priority < 0) p *= 0.8; if (m.self && m.self.boosts && Object.values(m.self.boosts).some(v => v < 0)) p *= 0.88; return p * (m.accuracy === true ? 1 : m.accuracy / 100) * (els.includes(m.type) ? 1.5 : 1) * (m.category === 'Physical' ? st[1] : st[3]) / Math.max(st[1], st[3]); };
    const atk = L.filter(m => score(m) > 0).sort((a, b) => score(b) - score(a) || (a.id < b.id ? -1 : 1)), stab = els.map(t => atk.find(m => m.type === t)).filter(Boolean), pick = (...k) => k.map(q => L.find(m => m.id === q)).find(Boolean);
    const fill = (s, n) => { for (const same of [false, true]) for (const m of atk) if (s.length < n && !s.includes(m) && (same || !s.some(q => q.category !== 'Status' && q.type === m.type))) s.push(m); return s; }, rest = s => { for (const m of L) if (s.length < 4 && !s.includes(m)) s.push(m); return s; };
    const up = phys ? pick('dragondance', 'swordsdance', 'shiftgear', 'bulkup', 'honeclaws', 'howl') : pick('quiverdance', 'nastyplot', 'tailglow', 'calmmind', 'growth', 'workup'), A = fill([...stab], up ? 3 : 4); if (up) A.push(up); rest(fill(A, 4));
    const B = stab.slice(0, 1); for (const m of [pick('spore', 'toxic', 'willowisp', 'thunderwave', 'sleeppowder', 'yawn', 'leechseed', 'stunspore'), pick('recover', 'roost', 'slackoff', 'softboiled', 'moonlight', 'synthesis', 'morningsun', 'milkdrink', 'shoreup', 'wish', 'rest'), pick('stealthrock', 'spikes', 'stickyweb', 'toxicspikes', 'reflect', 'protect', 'irondefense', 'harden')]) if (m && !B.includes(m)) B.push(m); rest(fill(B, 4));
    const mk = (name, s, wall) => ({ name, moves: ids(s).slice(0, 4), item: wall ? 'leftovers' : 'lifeorb', ability, ...spread(st, ids(s), wall) }); return A.length ? [mk('Attacco', A, false), mk('Resistenza', B, true)].filter(s => s.moves.length) : null;
  }

  async function one(j) {
    const m = normalize(j), from = start(m.species), st = KEYS.map(k => m.baseStats[k]), info = j.species && link(j.species.url) ? await API.get(j.species.url).catch(() => null) : null; if (info) m.description = API.clean(API.italian(info.flavor_text_entries, 'flavor_text'), 300);
    // Alcune forme speciali non hanno mosse proprie: valgono set e mosse della forma base.
    if (!list(j.moves).length && !j.is_default && info) { const v = list(info.varieties).find(x => x.is_default); if (v) j = await API.get(v.pokemon.url); }
    const sets = await SETS.find(j.name, j.species && j.species.name, j.is_default, st, from ? from.abilities : m.abilities, from).catch(() => { m.offline = true; return null; });
    if (sets) Object.assign(m, { sets, source: 'smogon' });
    else {
      // Le mosse di un solo gioco, quello in cui ne impara di più.
      const by = new Map(); for (const x of list(j.moves)) for (const d of list(x.version_group_details)) { const g = d.version_group.name; by.set(g, (by.get(g) || new Set()).add(x.move.name)); }
      const own = compose([...([...by.values()].sort((a, b) => b.size - a.size)[0] || [])].map(toID), m.types, st, m.abilities[0]); need(own, `${m.name}: nessuna mossa disponibile`); Object.assign(m, { sets: own, source: 'learnset' });
      // Un Pokémon non ancora evoluto resiste meglio con l'Evolcondensa; chi ha difese alte usa il set difensivo.
      if (DEX.species.get(m.species).nfe) own[own.length - 1].item = 'eviolite'; if (st[2] + st[4] > 1.7 * Math.max(st[1], st[3])) own.reverse();
    }
    m.sets = m.sets.slice(0, 1).map(s => (from ? morphing(s, from) : s)); // ogni Pokémon usa il suo set migliore
    toCreature(m, 0); await API.names(m.sets.flatMap(s => [...s.moves.map(k => ['moves', k]), ['abilities', s.ability], ...(from ? [['abilities', toID(DEX.species.get(m.species).abilities[0])]] : []), ...(s.item ? [['items', s.item]] : [])])); return m;
  }
  // Scarica uno o più Pokémon, indicati con il nome o il numero di PokéAPI. -> { monsters, errors }
  async function fetchMonsters(list) {
    const done = await Promise.allSettled(list.map(async n => { try { return await one(await API.get(`pokemon/${API.slug(n)}/`)); } catch (e) { throw new Error(`${API.title(String(n))}: ${e.message}`); } }));
    return { monsters: done.filter(r => r.status === 'fulfilled').map(r => r.value), errors: done.filter(r => r.status === 'rejected').map(r => r.reason.message) };
  }
  G.IMPORT = { normalize, toCreature, fetchMonsters, compose };
})(typeof window === 'undefined' ? globalThis : window);
