// Regole del minigioco ad aste: scelta dei Pokémon possibili, estrazione, offerte. Nessuna grafica.
(function (G) {
  const { DEX, start } = G.DATA, LOTS = 12, EACH = 6, CREDITS = 20;
  const REGIONS = [['Kanto', 1, 151], ['Johto', 152, 251], ['Hoenn', 252, 386], ['Sinnoh', 387, 493], ['Unima', 494, 649], ['Kalos', 650, 721], ['Alola', 722, 809], ['Galar', 810, 898], ['Hisui', 899, 905], ['Paldea', 906, 1e6]];

  // Voce del catalogo -> scheda nelle regole ufficiali. Le poche varianti ignote al motore usano quella più vicina.
  const memo = new Map();
  function spec(x) {
    if (memo.has(x.name)) return memo.get(x.name); let r = null;
    for (const n of [x.name, x.name.replace(/-(breed|mask|standard|plumage|male)$/, ''), x.name.replace(/-female$/, '-f'), x.name.replace(/-dusk$/, '-dusk-mane').replace(/-dawn$/, '-dawn-wings'), x.name.replace('-male-', '-m-').replace('-female-', '-f-')]) { const s = DEX.species.get(n); if (s.exists && s.num > 0) { r = s; break; } }
    const w = x.name.split('-'); for (let n = w.length - 1; n && !r; n--) { const s = DEX.species.get(w.slice(0, n).join('-')); if (s.exists && s.num > 0) r = s; }
    memo.set(x.name, r); return r;
  }
  const isMega = s => !!start(s.name);
  const region = x => { const m = /-(alola|galar|hisui|paldea)(-|$)/.exec(x.name); return m && !/-cap$/.test(x.name) ? m[1][0].toUpperCase() + m[1].slice(1) : (REGIONS.find(r => x.num >= r[1] && x.num <= r[2]) || [''])[0]; };
  const legend = s => s.tags.some(t => /Legendary|Mythical/.test(t));
  // Fuori dall'estrazione: forme che esistono solo a scontro in corso, costumi e doppioni senza differenze.
  const odd = (x, s) => (s.battleOnly && !isMega(s)) || /-(gmax|eternamax|totem|starter)(-|$)|^(pikachu|eevee|koraidon|miraidon)-/.test(x.name);

  // Primo stadio di una linea evolutiva: si evolve e non deriva da nessuno. Fuori chi non si evolve (Pinsir, Dialga) e le forme regionali o alternative.
  const first = (x, s) => x.id < 10000 && !s.prevo && s.evos.length > 0;

  // o = { gen, region, type, mega, base, legend, strong, final } -> voci del catalogo ammesse. I primi tre sono elenchi: basta che uno dei valori vada bene, vuoto = tutti.
  const any = (L, ok) => !L || !L.length || L.some(ok);
  const pool = (C, o) => C.filter(x => {
    const s = spec(x); if (!s || odd(x, s)) return false; const mega = isMega(s);
    return (o.mega || !mega) && (!o.base || first(x, s)) && any(o.gen, v => x.gen === v) && any(o.region, v => region(x) === v) && any(o.type, v => x.types.includes(v)) && (!o.legend || legend(s)) && (!o.strong || s.bst >= 500) && (!o.final || !s.nfe);
  });
  const kinds = L => new Set(L.map(x => x.num)).size;
  // Ordine casuale, una sola forma per specie: prima si sorteggia la specie, così chi ha molte forme non esce più spesso.
  function draw(L, rnd = Math.random) {
    const by = new Map(); L.forEach(x => by.set(x.num, (by.get(x.num) || []).concat(x))); const a = [...by.values()].map(f => f[rnd() * f.length | 0]);
    for (let i = a.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a;
  }

  // Un'asta. who = a chi tocca; bid = { by, sign, x }: sign 1 per prenderlo, -1 per darlo all'avversario.
  // Vince l'ultima offerta: chi l'ha fatta paga: alla banca se prende il Pokémon, all'avversario se glielo dà. Una controfferta va nello stesso verso, perché è l'altro giocatore a volere il contrario.
  function create(lots) {
    const g = { lots, n: 0, who: 0, bid: null, passed: false, cr: [CREDITS, CREDITS], T: [[], []], phase: 'bid', sold: null, gifts: [], owner: [] };
    const opener = () => g.n % 2, min = () => (g.bid ? g.bid.x + 1 : 1), can = s => g.cr[s] >= min();
    function award(to, by, x, sign) { g.T[to].push(g.lots[g.n]); g.owner[g.n] = to; if (by != null) { g.cr[by] -= x; if (sign < 0) g.cr[to] += x; } g.sold = { id: g.lots[g.n], to, by, x, sign }; g.phase = 'sold'; }
    function close() { if (g.bid) { const { by, sign, x } = g.bid; award(sign > 0 ? by : 1 - by, by, x, sign); } else { const d = g.T[0].length - g.T[1].length; award(d ? +(d > 0) : opener(), null, 0, 0); } }
    // Chi non ha crediti per offrire passa da solo.
    function settle() { while (g.phase === 'bid' && !can(g.who)) step(); }
    function step() { if (g.bid || g.passed) close(); else { g.passed = true; g.who = 1 - g.who; } }
    Object.assign(g, {
      min, opener,
      offer(sign, x) { if (g.phase !== 'bid' || !Number.isInteger(x) || x < min() || x > g.cr[g.who] || (sign !== 1 && sign !== -1) || (g.bid && sign !== g.bid.sign)) return false; g.bid = { by: g.who, sign, x }; g.who = 1 - g.who; settle(); return true; },
      pass() { if (g.phase !== 'bid') return false; step(); settle(); return true; },
      // Lotto successivo. Se una squadra è completa, i Pokémon rimasti vanno gratis all'altra.
      next() {
        if (g.phase !== 'sold') return false; g.n++; g.bid = g.sold = null; g.passed = false; const full = g.T.findIndex(t => t.length >= EACH);
        if (full >= 0) for (; g.n < g.lots.length; g.n++) { g.T[1 - full].push(g.lots[g.n]); g.owner[g.n] = 1 - full; g.gifts.push(g.lots[g.n]); }
        if (g.n >= g.lots.length) { g.phase = 'end'; return true; } g.phase = 'bid'; g.who = opener(); settle(); return true;
      },
    });
    settle(); return g;
  }
  G.AUCTION = { LOTS, EACH, CREDITS, REGIONS, spec, pool, kinds, draw, region, create };
})(typeof window === 'undefined' ? globalThis : window);
