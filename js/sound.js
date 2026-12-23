// Versi dei Pokémon (da PokéAPI) e musica.
window.SOUND = (() => {
  const CRY = 'https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/', bufs = new Map(); let out = null;
  // ids = numeri da provare in ordine: la forma, poi la specie. -> promessa di un suono pronto, o null
  const load = (AC, ids) => { const k = ids.join(); if (!bufs.has(k)) bufs.set(k, (async () => { let off = false; for (const id of ids) try { const r = await fetch(`${CRY}${id}.ogg`); if (r.ok) return await AC.decodeAudioData(await r.arrayBuffer()); } catch (e) { off = true; } if (off) bufs.delete(k); return null; })()); return bufs.get(k); };
  // Chi va KO ripete il suo verso più lento e più grave, come nei giochi. ok() dice se ha ancora senso farlo sentire.
  async function cry(AC, ids, faint, ok) {
    if (!AC) return; const b = await Promise.race([load(AC, ids), new Promise(k => setTimeout(k, 1500))]); if (!b || !ok()) return;
    const s = AC.createBufferSource(), g = AC.createGain(), t = AC.currentTime, d = b.duration / (faint ? .72 : 1); s.buffer = b; s.playbackRate.value = faint ? .72 : 1; g.gain.setValueAtTime(.4, t); if (faint) g.gain.linearRampToValueAtTime(.05, t + d);
    if (!out || out.context !== AC) { out = AC.createGain(); out.gain.value = SETTINGS.vol('cries'); out.connect(AC.destination); } s.connect(g).connect(out); s.start();
  }

  // Musica: i brani originali di js/tunes.js. Il browser tiene l'audio sospeso fino al primo clic.
  const VOL = .24; let ctx = null, src = null, gain = null, turn = 0, now = null, lev = null, kind = 'menu', home = null; const loud = () => SETTINGS.vol(kind); // kind: menu, asta, lotta o vittoria, ognuno col suo volume
  // Senza volume l'audio si ferma, ma solo dopo che il brano di prima ha finito di sfumare.
  const go = () => { if (ctx) { if (loud() && src) ctx.resume(); else if (!loud()) setTimeout(() => { if (!loud()) ctx.suspend(); }, 700); } };
  function hush() { if (src) { const t = ctx.currentTime; gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(gain.gain.value, t); gain.gain.linearRampToValueAtTime(0, t + .5); src.stop(t + .55); src = null; } }
  async function play(n, f) {
    const id = ++turn; kind = n; if (f && f === now) { go(); return; } now = f; hush(); if (!f) { go(); return; }
    let b; try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); b = await TUNES.buffer(ctx, f); } catch (e) { return; } if (id !== turn) return;
    src = ctx.createBufferSource(); gain = ctx.createGain(); lev = ctx.createGain(); lev.gain.value = loud(); src.buffer = b; src.loop = true; src.loopStart = f.loop.start; src.loopEnd = f.loop.end;
    gain.gain.value = VOL; src.connect(gain).connect(lev).connect(ctx.destination); src.start(); go();
  }
  const music = n => { home = [n, TUNES.pick(n)]; return play(...home); };
  // Dalle impostazioni si può assaggiare un altro tipo di musica; back() rimette il brano di prima.
  const taste = n => { if (n !== kind) play(n, TUNES.pick(n)); }, back = () => { if (home) play(...home); };
  for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { if (loud() && ctx && ctx.state === 'suspended') go(); }, true);
  SETTINGS.on(() => { if (src) { lev.gain.setTargetAtTime(loud(), ctx.currentTime, .03); go(); } if (out) out.gain.setTargetAtTime(SETTINGS.vol('cries'), out.context.currentTime, .03); });
  return { load, cry, music, taste, back };
})();
