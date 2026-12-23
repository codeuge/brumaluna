// Poké Ball in alto a destra: si apre e ne escono, come Pokémon, le due voci del menu (Info e Impostazioni). Qui ci sono anche le due finestre.
window.RADIAL = ({ test, pause }) => {
  const $ = i => document.getElementById(i), nav = $('dex'), btn = $('ball'), items = [...nav.querySelectorAll('[data-pop]')], S = SETTINGS;
  // ---------- Icone, 12x14 pixel ----------
  const COL = { k: '#121a38', r: '#d8433b', d: '#a32c2e', R: '#c23a35', w: '#f3f7f4', b: '#4fa5ff', c: '#b5e4ff', Y: '#ffd21f', G: '#5dbb46', s: '#9fdcb0', m: '#5fa884', y: '#f2c14e' };
  const DEX = 'kkkkkkkkkkkk|krrrrrrrrrrk|krccbrYrGrrk|krcbbrrrrrrk|krbbbrrrrrdk|krrrrrrrrddk|kkkkkkkkkkkk|kRwwwwwwwwRk|kRwssssssmRk|kRwsssssmmRk|kRwmmmmmmmRk|kRRRRRRRRRRk|kRyyRRRRkkdk|kkkkkkkkkkkk';
  const icon = { dex: g => DEX.split('|').forEach((r, y) => [...r].forEach((q, x) => { g.fillStyle = COL[q]; g.fillRect(x + 1, y, 1, 1); })),
    gear: g => {
      const on = (x, y) => { const X = x - 6.5, Y = y - 6.5, d = Math.hypot(X, Y); return d > 1.9 && d < (Math.cos(Math.atan2(Y, X) * 8) > .15 ? 7.2 : 5.4); };
      for (let y = 0; y < 14; y++) for (let x = 0; x < 14; x++) if (on(x, y)) { const rim = !on(x - 1, y) || !on(x + 1, y) || !on(x, y - 1) || !on(x, y + 1), t = x + y - 13; g.fillStyle = rim ? COL.k : t < -3 ? '#b5e4ff' : t > 3 ? '#2f6ea8' : '#4f9bd6'; g.fillRect(x, y, 1, 1); }
    } };
  for (const b of items) { const c = b.querySelector('canvas'); c.width = c.height = 14; icon[b.dataset.icon](c.getContext('2d')); }

  // ---------- Poké Ball e raggio di luce: un pixel del disegno ne vale 3 ----------
  const ball = btn.querySelector('canvas'), ray = nav.querySelector('.ray'), bg = ball.getContext('2d'), rg = ray.getContext('2d'), BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
  ball.width = ball.height = ray.width = 30; ray.height = 76; let k = 0, want = 0, last = 0, busy = false;
  function sphere(gap) {
    bg.clearRect(0, 0, 30, 30); const put = (x, y, c) => { bg.fillStyle = c; bg.fillRect(x, y, 1, 1); };
    // Luce fra le due metà: bianca al centro, dorata verso i bordi, con un alone a retino che esce dai lati.
    if (gap) for (let y = 14 - gap; y < 16 + gap; y++) for (let x = 0; x < 30; x++) {
      const X = Math.abs(x - 14.5), Y = Math.abs(y - 14.5), out = X - 10; if (out > 0) { if (Y < gap - .5 && (1 - out / 5) * (1 - Y / (gap + 1)) > BAY[(y & 3) * 4 + (x & 3)]) put(x, y, '#ffe98a'); continue; }
      const t = X / 10 + Y / (gap + 3) * .45; put(x, y, t < .55 ? '#ffffff' : t < .85 ? '#fff6c8' : t < 1.05 ? '#ffe98a' : '#f2c14e');
    }
    // Prima le due metà, con l'incavo illuminato nella bianca; poi, sopra a tutto, il pulsante attaccato alla rossa.
    for (const knob of [false, true]) for (let y = 0; y < 22; y++) for (let x = 0; x < 22; x++) {
      const X = x - 10.5, Y = y - 10.5, d = Math.hypot(X, Y), up = y < 11, mine = d < 4.1; if (d > 10.9) continue;
      if (knob) { if (mine) put(x + 4, y + 4 - gap, d > 2.9 ? '#121a38' : X + Y < 0 ? '#ffffff' : '#cfdde0'); continue; }
      if (mine) { if (gap && !up) put(x + 4, y + 4 + gap, d > 2.9 ? '#121a38' : '#ffe98a'); continue; }
      put(x + 4, y + 4 + (up ? -gap : gap), d > 9.8 || Math.abs(Y) < 1.1 ? '#121a38' : up ? (Math.hypot(X + 4.5, Y + 5) < 1.7 ? '#ffb3a6' : X + Y > 2 || X > 7 ? '#a32c2e' : X + Y < -9 ? '#f0675a' : '#d8433b') : X + Y > 8 ? '#a9c3cf' : X + Y > 4.5 ? '#cfdde0' : '#f3f7f4');
    }
  }
  // Il raggio accompagna le voci: bianco e oro quando escono, rosso quando rientrano; a menu fermo non c'è.
  function beam() {
    rg.clearRect(0, 0, 30, 76); if (k <= 0 || k >= 1) return; const end = 20 + 54 * k, C = want ? ['#ffffff', '#fff6c8', '#ffe98a'] : ['#ffd0c4', '#ff7a66', '#d8433b'];
    for (let y = 18; y < end; y++) for (let x = 3; x < 27; x++) { const X = Math.abs(x - 14.5) / (4 + (y - 18) * .14), v = (1 - X) * (1.25 - k * .7); if (v > BAY[(y & 3) * 4 + (x & 3)]) { rg.fillStyle = C[X < .3 ? 0 : X < .65 ? 1 : 2]; rg.fillRect(x, y, 1, 1); } }
  }
  const draw = () => { sphere(Math.min(3, Math.round(k * 5))); beam(); };
  // Una dozzina di scatti in circa tre decimi di secondo; con le animazioni spente si apre e si chiude subito.
  const step = now => { if (S.calm) k = want; else if (now - last > 22) { last = now; k = Math.max(0, Math.min(1, k + (want > k ? .08 : -.1))); } draw(); if (k !== want) requestAnimationFrame(step); else busy = false; };
  const open = v => { want = v ? 1 : 0; nav.classList.toggle('open', v); btn.setAttribute('aria-expanded', v); btn.setAttribute('aria-label', v ? 'Chiudi il menu' : 'Apri il menu'); items.forEach(b => { b.tabIndex = v ? 0 : -1; }); if (!busy) { busy = true; requestAnimationFrame(step); } };
  open(false); draw(); btn.onclick = () => open(!nav.classList.contains('open'));
  const tiny = () => nav.classList.toggle('tiny', scrollY > 60); addEventListener('scroll', tiny, { passive: true }); tiny();
  addEventListener('pointerdown', e => { if (!nav.contains(e.target)) open(false); });
  nav.addEventListener('keydown', e => { if (e.key === 'Escape') { open(false); btn.focus(); } });

  // ---------- Finestre ----------
  let resume = null;
  for (const b of items) b.onclick = () => { open(false); resume = pause(); $(b.dataset.pop).showModal(); };
  for (const d of document.querySelectorAll('dialog.pop:not(#cut)')) { d.addEventListener('close', () => { if (resume) resume(); resume = null; wipe(false); btn.focus({ preventScroll: true }); }); d.addEventListener('click', e => { if (e.target === d || e.target.closest('.shut')) d.close(); }); }

  const box = $('set');
  const fill = () => {
    for (const b of box.querySelectorAll('[role=switch]')) { const v = S.get(b.dataset.k); b.setAttribute('aria-checked', v); b.querySelector('b').textContent = v ? 'Sì' : 'No'; if (b.dataset.k === 'musica') b.disabled = !S.get('audio'); }
    for (const r of box.querySelectorAll('[type=radio]')) { r.checked = r.value === S.get(r.name); r.disabled = !S.get('numbers'); }
    for (const r of box.querySelectorAll('[type=range]')) { const v = S.get(r.dataset.k); r.value = v; r.disabled = !S.live(r.dataset.k); r.style.setProperty('--v', v + '%'); r.closest('label').querySelector('output').textContent = v + '%'; }
  };
  box.addEventListener('click', e => { const b = e.target.closest('[role=switch]'); if (b) S.set(b.dataset.k, !S.get(b.dataset.k)); });
  box.addEventListener('input', e => { if (e.target.type === 'radio') return S.set(e.target.name, e.target.value); const k = e.target.dataset.k; if (!k) return; S.set(k, +e.target.value); if (S.TUNE.includes(k)) SOUND.taste(k); }); // la musica si sente mentre la regoli
  box.addEventListener('close', () => SOUND.back());
  // Lasciando il cursore si sente un esempio del nuovo volume.
  box.addEventListener('change', e => { if (e.target.dataset.k) test(e.target.dataset.k); });
  S.on(fill); fill();

  // Cancellazione dei dati: il primo clic chiede conferma, il secondo cancella e riapre il sito da zero.
  let sure = false; const del = $('wipe'), wipe = v => { sure = v; del.textContent = v ? 'Confermi? Perdi squadre e preferenze' : 'Cancella i miei dati'; del.classList.toggle('sure', v); };
  del.onclick = () => { if (!sure) { wipe(true); return; } S.wipe(); location.reload(); };
};
