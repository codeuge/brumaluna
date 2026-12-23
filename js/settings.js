// Preferenze di chi gioca (animazioni, suoni, danni, volumi) e finestre a comparsa. Si salvano solo se si cambia qualcosa.
window.SETTINGS = (() => {
  const KEY = 'brumaluna-impostazioni', OLD = 'brumaluna-musica', MID = 70, V = { anim: !matchMedia('(prefers-reduced-motion: reduce)').matches, audio: true, numbers: true, size: 'M', upright: false, musica: true, moves: MID, cries: MID, menu: MID, asta: MID, lotta: MID, vittoria: MID }, TUNE = ['menu', 'asta', 'lotta', 'vittoria'], VOLS = ['moves', 'cries', ...TUNE], subs = [];
  // 'upright' = squadre in verticale. Prima si chiamava 'column', era attivo di partenza e si salvava con tutto il resto: non si riprende.
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || '{}'); if (localStorage.getItem(OLD) === 'no') V.musica = false;
    if (typeof d.music === 'number') for (const k of TUNE) d[k] = d[k] ?? d.music; // prima c'era un volume solo per tutta la musica
    for (const k in V) if (typeof d[k] === typeof V[k] && (k !== 'size' || /^[SML]$/.test(d[k]))) V[k] = typeof V[k] === 'number' ? Math.max(0, Math.min(100, d[k])) : d[k];
  } catch (e) { /* memoria assente: valori di partenza */ }
  // Resti di versioni precedenti del sito.
  try { for (const k of ['brumaluna-v1', 'brumaluna-v2', 'brumaluna-v3']) localStorage.removeItem(k); } catch (e) { /* idem */ }
  const wipe = () => { try { Object.keys(localStorage).filter(k => k.startsWith('brumaluna')).forEach(k => localStorage.removeItem(k)); } catch (e) { /* idem */ } };
  const mark = () => document.documentElement.classList.toggle('still', !V.anim); mark();
  const set = (k, v) => { if (V[k] === v) return; V[k] = v; try { localStorage.setItem(KEY, JSON.stringify(V)); localStorage.removeItem(OLD); } catch (e) { /* idem */ } mark(); subs.forEach(f => f(k)); };
  // 'all' è il volume generale: non si salva, mostra la media degli altri e spostarlo li porta tutti a quel valore.
  const get = k => (k === 'all' ? Math.round(VOLS.reduce((a, q) => a + V[q], 0) / VOLS.length / 5) * 5 : V[k]), put = (k, v) => (k === 'all' ? VOLS.forEach(q => set(q, v)) : set(k, v));
  // Volume da moltiplicare a quello di base: 1 a metà corsa abbondante, 0 se i suoni, o la musica, sono spenti.
  return { TUNE, get, set: put, wipe, on: f => subs.push(f), live: k => V.audio && (V.musica || !TUNE.includes(k)), vol(k) { return this.live(k) ? (V[k] / MID) ** 1.5 : 0; }, get calm() { return !V.anim; } };
})();
