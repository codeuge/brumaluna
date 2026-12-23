// I brani originali tornano a tempo, restano in tonalità, seguono gli accordi e girano senza stacchi.
require('../js/tunes.js'); const { T, score, render, chord, melody, PC, AC } = TUNES, bad = [];
(async () => {
  await Promise.all(Object.keys(T).map(async id => {
    const t = T[id], S = new Set(t.scale.split(' ').map(s => (PC[s[0]] + AC[s.slice(1)] + 12) % 12)); let on = 0, all = 0;
    for (const k in t.parts) {
      const C = t.parts[k][0].split(' ').map(chord), L = melody(t.parts[k][1]); if (C.length !== L.length) bad.push(`${id} ${k}: ${C.length} accordi, ${L.length} battute`);
      L.forEach((b, i) => {
        const sum = b.reduce((s, x) => s + x.d, 0); if (sum !== 16) bad.push(`${id} ${k} battuta ${i + 1}: ${sum}/16`); let p = 0;
        for (const x of b) { if (x.n != null) { if (!S.has(x.n % 12)) bad.push(`${id} ${k} ${i + 1}: nota fuori scala`); for (const q of [0, 8]) if (p <= q && p + x.d > q) { all++; if (C[i].some(c => c % 12 === x.n % 12)) on++; else console.log(`  ${id} ${k} ${i + 1}, sedicesimo ${q}: nota di passaggio`); } } p += x.d; }
        for (const c of C[i]) if (!S.has(c % 12)) bad.push(`${id} ${k} ${i + 1}: accordo fuori scala`);
      });
    }
    if (on / all < .85) bad.push(`${id}: melodia poco legata agli accordi (${on}/${all})`);
    const t0 = Date.now(), x = await render(id), n = x.l.length, a = Math.round(x.start * x.rate); let pk = 0, step = 0; for (let i = 1; i < n; i++) { if (!Number.isFinite(x.l[i])) { bad.push(id + ': suono non valido'); break; } pk = Math.max(pk, Math.abs(x.l[i])); step = Math.max(step, Math.abs(x.l[i] - x.l[i - 1])); }
    if (Math.abs(x.l[n - 1] - x.l[a]) > step) bad.push(id + ': stacco nel giro'); console.log(`${id}: ${x.end.toFixed(1)} s, gira da ${x.start.toFixed(1)}; note sull’accordo ${on}/${all}; picco ${pk.toFixed(2)}; ${Date.now() - t0} ms`);
  }));
  // Quattro giri del mazzo: ogni giro contiene tutti i brani di lotta, mai lo stesso due volte di fila.
  const L = Object.keys(T).filter(k => k.startsWith('lotta')), P = Array.from({ length: L.length * 4 }, () => TUNES.pick('lotta').n); for (let i = 0; i < 4; i++) if (new Set(P.slice(i * L.length, (i + 1) * L.length)).size !== L.length) bad.push('sorteggio non equilibrato'); if (P.some((x, i) => x === P[i - 1])) bad.push('stesso brano due volte di fila');
  if (bad.length) { console.error(bad.join('\n')); process.exit(1); } console.log('ok');
})();
