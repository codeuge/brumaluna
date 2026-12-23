// Ogni mossa ha i suoi suoni, validi e diversi da quelli di tutte le altre.
globalThis.document = { createElement: () => ({ getContext: () => ({}) }) };
for (const f of ['moves-fx', 'fx', 'sfx']) require(`../js/${f}.js`);
const bad = [], seen = {}, ok = l => l.f.every(f => f > 0 && f < 20000) && l.d > 0 && l.v > 0 && l.at >= 0;
for (const k in FX.PAL) if (!SFX.MAT[k]) bad.push('colore senza timbro ' + k);
for (const id in MOVES_FX) for (const s of [0, 1]) {
  const b = FX.build(id, s, [84, 125], [238, 62], 'Fire', 'F'), L = [...b.pre, ...b.hit].map(p => SFX.plan(p, id)); if (!L.flat().length) bad.push('muta ' + id); if (!L.flat().every(ok)) bad.push('suono non valido in ' + id);
  if (!s) { const k = JSON.stringify(L); if (seen[k]) bad.push(`uguali: ${id} e ${seen[k]}`); seen[k] = id; }
}
for (const k in SFX.CUE) if (!SFX.CUE[k].every(ok)) bad.push('suono non valido: ' + k);
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log(`ok: ${Object.keys(MOVES_FX).length} animazioni, tutte con suoni diversi`);
