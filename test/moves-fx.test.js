// Ogni mossa ha la sua animazione, scritta bene, diversa da tutte le altre, e si disegna senza errori.
require('../vendor/battle-sim.js'); require('../js/data.js'); require('../js/moves-fx.js');
const calls = { n: 0 }, ctx = new Proxy({}, { get: (t, k) => k in t ? t[k] : (...a) => { calls.n++; if (a.some(v => typeof v === 'number' && !Number.isFinite(v))) throw new Error('numero non valido in ' + String(k)); }, set: (t, k, v) => { if (typeof v === 'number' && !Number.isFinite(v)) throw new Error('valore non valido ' + String(k)); if (k === 'fillStyle' && typeof v !== 'string') throw new Error('colore mancante'); t[k] = v; return true; } });
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) };
require('../js/fx.js');
const bad = [], R = MOVES_FX, seen = {}, all = DATA.DEX.moves.all().filter(m => !m.isMax && m.isNonstandard !== 'Custom' && m.id && m.id !== 'recharge');
for (const m of all) if (!R[m.id]) bad.push('manca ' + m.id);
for (const m of all) if (m.flags.charge && !R[m.id + '+']) bad.push('manca la preparazione di ' + m.id);
for (const id in R) {
  const base = id.replace('+', ''); if (!DATA.DEX.moves.get(base).exists) bad.push('mossa inesistente ' + id);
  if (seen[R[id]]) bad.push(`uguali: ${id} e ${seen[R[id]]}`); seen[R[id]] = id;
  if (/\.\.|\.(\s|$|\*|@)/.test(R[id])) bad.push('punto di troppo in ' + id);
  const r = FX.parse(R[id]); for (const s of [...r.pre, ...r.hit].flat()) {
    if (!FX.PRIMS[s.name]) bad.push(`effetto sconosciuto ${s.name} in ${id}`);
    for (const o in s.o) if (!'el me foe up low rev flat out spin tilt floor dome brick wide arc fan thin slow rings sparks spiral twin multi wavy zig cone full trail slant point in curve heavy thorn zap down craters crescent back'.split(' ').includes(o)) bad.push(`opzione sconosciuta ${o} in ${id}`);
  }
}
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
let longest = 0, who = '';
for (const id in R) for (const s of [0, 1]) {
  const P = [[84, 125], [238, 62]], b = FX.build(id, s, P[s], P[1 - s], 'Fire', 'F'); let tot = 0;
  for (const ph of [...b.pre, ...b.hit]) { tot += ph.d; if (!(ph.d > 0)) throw new Error('durata ' + id); for (const a of ph.acts) a.t0 = a.t; for (let t = 0; t < ph.d; t += 45) for (const z of [-1, 0, 1]) { const M = [FX.pose(), FX.pose()], cam = { x: 0, y: 0 }; try { FX.paint(ph.acts, t, z, ctx, M, cam); } catch (x) { console.error(id, x.message); process.exit(1); } for (const m of M) for (const k in m) if (typeof m[k] === 'number' && !Number.isFinite(m[k])) { console.error('posa', id, k); process.exit(1); } } }
  if (tot > longest) { longest = tot; who = id; }
}
console.log(`ok: ${all.length} mosse, ${Object.keys(R).length} animazioni tutte diverse; la più lunga è ${who}, ${longest | 0} ms`);
