// Versi dei Pokémon (da PokéAPI) e musica (file dell'utente nella cartella "musica").
window.SOUND = (() => {
  const CRY = 'https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/', bufs = new Map();
  // ids = numeri da provare in ordine: la forma, poi la specie. -> promessa di un suono pronto, o null
  const load = (AC, ids) => { const k = ids.join(); if (!bufs.has(k)) bufs.set(k, (async () => { let off = false; for (const id of ids) try { const r = await fetch(`${CRY}${id}.ogg`); if (r.ok) return await AC.decodeAudioData(await r.arrayBuffer()); } catch (e) { off = true; } if (off) bufs.delete(k); return null; })()); return bufs.get(k); };
  // Chi va KO ripete il suo verso più lento e più grave, come nei giochi. ok() dice se ha ancora senso farlo sentire.
  async function cry(AC, ids, faint, ok) {
    if (!AC) return; const b = await Promise.race([load(AC, ids), new Promise(k => setTimeout(k, 1500))]); if (!b || !ok()) return;
    const s = AC.createBufferSource(), g = AC.createGain(), t = AC.currentTime, d = b.duration / (faint ? .72 : 1); s.buffer = b; s.playbackRate.value = faint ? .72 : 1; g.gain.setValueAtTime(.4, t); if (faint) g.gain.linearRampToValueAtTime(.05, t + d); s.connect(g).connect(AC.destination); s.start();
  }

  // Musica. Col server i brani si decodificano e girano con precisione; aprendo il file senza server si usa un normale lettore.
  const VOL = .24, el = new Audio(), found = {}; el.loop = true; el.volume = VOL; let ctx = null, src = null, gain = null, turn = 0, now = null, on = true, tellUI = () => {};
  try { on = localStorage.getItem('brumaluna-musica') !== 'no'; } catch (e) { /* memoria assente */ }
  // Il file di un brano, o null se non c'è. Dalla pagina aperta senza server fetch non funziona: si prova direttamente.
  const file = n => found[n] = found[n] || (async () => {
    for (const x of ['mp3', 'ogg', 'm4a']) { const u = `musica/${n}.${x}`; if (location.protocol === 'file:') { if (await new Promise(k => { const a = new Audio(); a.oncanplay = () => k(true); a.onerror = () => k(false); a.src = u; })) return { u, n: `${n}.${x}` }; } else try { const r = await fetch(u); if (r.ok) return { n: `${n}.${x}`, b: await r.blob() }; } catch (e) { /* si prova il prossimo */ } }
    return null;
  })();
  // Brani numerati (ost_battle_1, ost_battle_2, …, ost_victory_1, …): si contano una volta, poi se ne sorteggia uno diverso dall'ultimo.
  const SETS = { lotta: 'ost_battle_', vittoria: 'ost_victory_' }, FADE = { vittoria: 1.2 }, counted = {}, prev = {};
  const there = u => (location.protocol === 'file:' ? new Promise(k => { const a = new Audio(); a.oncanplay = () => k(true); a.onerror = () => k(false); a.src = u; }) : fetch(u, { method: 'HEAD' }).then(r => r.ok, () => false));
  const count = p => counted[p] = counted[p] || (async () => { let n = 0; for (;;) { let ok = false; for (const x of ['mp3', 'ogg', 'm4a']) if (await there(`musica/${p}${n + 1}.${x}`)) { ok = true; break; } if (!ok) return n; n++; } })();
  async function pick(k) { const p = SETS[k], n = p ? await count(p) : 0; if (!n) return file(k); let i; do i = 1 + Math.floor(Math.random() * n); while (n > 1 && i === prev[p]); prev[p] = i; return file(p + i); }
  // Giro senza stacchi: prima della fine della sezione si sfuma nei secondi che ne precedono l'inizio, dove la musica è la stessa.
  function seam(b, l) {
    const a = Math.round(l.start * b.sampleRate), e = Math.min(b.length, Math.round(l.end * b.sampleRate)), n = Math.min(a, Math.round(.06 * b.sampleRate));
    for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) { const k = i / n; d[e - n + i] = d[e - n + i] * (1 - k) + d[a - n + i] * k; } }
  }
  // Il browser tiene l'audio sospeso fino al primo clic.
  const go = () => { if (ctx) { if (on && src) ctx.resume(); else if (!on) ctx.suspend(); } if (now && now.u && on) el.play().catch(() => { /* idem */ }); else el.pause(); };
  function hush() { if (src) { const t = ctx.currentTime; gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(gain.gain.value, t); gain.gain.linearRampToValueAtTime(0, t + .5); src.stop(t + .55); src = null; } }
  async function music(n) {
    const id = ++turn; const f = await pick(n) || TUNES.pick(n); if (id !== turn) return;
    if (f && f === now) { go(); return; } now = f; hush(); if (!f) { go(); return; } tellUI(on); let l = (window.LOOPS || {})[f.n];
    if (f.u) { el.src = f.u; el.ontimeupdate = () => { if (l && el.currentTime >= l.end) el.currentTime -= l.end - l.start; }; go(); return; }
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); let b; try { if (f.tune) { b = await TUNES.buffer(ctx, f); l = f.loop; } else b = await ctx.decodeAudioData(await f.b.arrayBuffer()); } catch (e) { return; } if (id !== turn) return;
    src = ctx.createBufferSource(); gain = ctx.createGain(); if (FADE[n]) { gain.gain.value = 0; gain.gain.setValueAtTime(0, ctx.currentTime); gain.gain.linearRampToValueAtTime(VOL, ctx.currentTime + FADE[n]); } else gain.gain.value = VOL; src.buffer = b; src.loop = true; if (l && l.end <= b.duration) { if (!f.tune) seam(b, l); src.loopStart = l.start; src.loopEnd = l.end; } src.connect(gain).connect(ctx.destination); src.start(); go();
  }
  for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { if (on && (ctx && ctx.state === 'suspended' || el.paused)) go(); }, true);
  const toggle = () => { on = !on; try { localStorage.setItem('brumaluna-musica', on ? 'si' : 'no'); } catch (e) { /* idem */ } go(); tellUI(on); };
  return { load, cry, music, toggle, ui: f => (tellUI = f) };
})();
