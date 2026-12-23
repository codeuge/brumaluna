// Scena notturna del menu (luna, bruma, mare) e dissolvenza a mosaico fra le schermate. Un pixel della scena vale 3 pixel dello schermo.
const SCENE = (() => {
  const { hex } = DATA, wakes = []; let calm = SETTINGS.calm; SETTINGS.on(k => { if (k === 'anim') { calm = SETTINGS.calm; wakes.forEach(f => f()); } });
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16), bay = (x, y) => BAY[(y & 3) * 4 + (x & 3)];
  const layer = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = f(x, y); if (v) { const i = (y * w + x) * 4; im.data[i] = v[0]; im.data[i + 1] = v[1]; im.data[i + 2] = v[2]; im.data[i + 3] = 255; } } g.putImageData(im, 0, 0); return c; };
  // da { w, h, d } a tela pronta da stampare
  const bmp = a => { const c = document.createElement('canvas'); c.width = a.w; c.height = a.h; c.getContext('2d').putImageData(new ImageData(a.d, a.w, a.h), 0, 0); return c; };
  const SHORE = '#cfdde0', out = k => 1 - (1 - k) ** 3;

  function init(cv, hero) {
    const P = 3, g = cv.getContext('2d'); let W, H, hz, mx, top = 0, L, R, stars, late, seen = true, born = performance.now(), last = -1e9;
    // Il disegno fisso sta in js/sky-art.js; qui sorge la luna, passano le nuvole e si muove l'acqua.
    function build() {
      W = cv.width = Math.ceil(hero.clientWidth / P); H = cv.height = Math.ceil(hero.clientHeight / P); hz = Math.round(Math.min(H * .5, 77)); const small = W < 266; R = small ? 15 : 25; mx = Math.round(W * (small ? .85 : .5)); top = small ? (parseFloat(getComputedStyle(hero).getPropertyValue('--st')) || 0) / P : 0; // sotto il notch, accanto alla Poké Ball
      const A = SKY_ART.home(W, H, hz, mx, R, Math.max(0, (hero.clientWidth - 1240) / 2 / P)); L = { lamps: A.lamps }; for (const k of ['sky', 'moon', 'far', 'near', 'sea', 'front']) L[k] = bmp(A[k]); for (const k of ['clouds', 'glint', 'fog']) L[k] = A[k].map(bmp);
      stars = Array.from({ length: Math.round(W / 9) }, (_, i) => [(i * 73 + (i * i * 31) % 97) % W, (i * 37) % Math.max(1, hz - 26), i % 5]); draw(performance.now());
    }
    function draw(now) {
      const t = calm ? 9e3 : Math.max(0, now - born), s = calm ? 0 : Math.min(scrollY, 700) / P, rise = out(Math.min(1, Math.max(0, t - 250) / 1500)), k = Math.floor(t / 125), px = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.floor(x), Math.floor(y), w, h); };
      const strip = (im, v, y) => { const o = Math.floor(t / v) % im.width; for (let x = -o; x < W; x += im.width) g.drawImage(im, x, y | 0); };
      g.drawImage(L.sky, 0, 0); for (const [x, y, p] of stars) { const q = (k + p * 9 + x) % 31; if (calm || q > 3) { px('#eef6ff', x, y + s * .3); if (p === 0) { const c = calm || q > 12 ? '#5f86b4' : '#b8d4ec'; px(c, x - 1, y + s * .3); px(c, x + 1, y + s * .3); px(c, x, y + s * .3 - 1); px(c, x, y + s * .3 + 1); } } }
      // ogni tanto una stella cadente
      const f = t % 11000, n = Math.floor(t / 11000); if (!calm && t > 5000 && f < 700) { const x = W * (.12 + (n * .37) % .7) + f * .09, y = 6 + (n * 7) % 16 + f * .035; for (let i = 0; i < 16; i++) px(i < 3 ? '#ffffff' : i < 8 ? '#a8c8e4' : '#4c74a4', x - i, y - i * .39); }
      const my = Math.round(hz + R + 6 - (hz - 3 + (W < 266 ? 9 : 0) - top) * rise + s * .55); g.save(); g.beginPath(); g.rect(0, 0, W, hz + 2); g.clip(); g.drawImage(L.moon, mx - R * 3, my - R * 3); strip(L.clouds[0], 420, 6 + s * .42); strip(L.clouds[1], 260, 34 + s * .36);
      g.drawImage(L.far, 0, Math.round(hz - 60 + s * .28)); g.drawImage(L.near, 0, Math.round(hz - 38 + s * .12)); g.restore(); g.drawImage(L.sea, 0, hz); g.globalAlpha = rise; g.drawImage(L.glint[calm ? 0 : (k >> 1) % 8], 0, hz); g.globalAlpha = 1;
      strip(L.fog[0], 320, hz - 14 + s * .1); strip(L.fog[1], 210, hz - 5 + s * .1); g.drawImage(L.front, 0, 0);
      // le finestre della pagoda si specchiano nell'acqua
      for (const [x, y] of L.lamps) for (let i = 0; i < 5; i++) { const b = hz + (H - hz) * .5 + 4 + (L.lamps[0][1] - y) * .55 + i; if (Math.sin(k * .4 + i * 2 + y) > -.3) px(i % 2 ? '#e8a860' : '#a8785c', x - 3 + Math.sin(k * .3 + i + y) * 2, b, 5); }
      // risacca: scie di schiuma, sabbia bagnata e bordo che diventa lo sfondo della pagina
      for (let x = 0; x < W; x++) { const w = Math.sin(x / 15 + k * .12) * 2.1 + Math.sin(x / 5.7 - k * .09) * 1.3, h = Math.round(5 + w), h2 = Math.round(11 + Math.sin(x / 21 - k * .08) * 2 + Math.sin(x / 6 + k * .07) * 1.2), q = Math.sin(x / 3.1 + k * .13) + Math.sin(x / 7.3 - k * .1); if (q > -.5) px('#a8d0c8', x, H - h2); if (q > .7) px('#e4f4ee', x, H - h2 - 1); px('#8fc0c0', x, H - h - 3); px('#ffffff', x, H - h - 2, 1, q > .4 ? 2 : 1); px('#e6f0ee', x, H - h - 1); px(SHORE, x, H - h, 1, h); if ((x * 7) % 11 === 0) px('#b4c8cc', x, H - h + 2); }
    }
    // 12 fotogrammi al secondo: ritmo da pixel art e poco lavoro per il computer
    let going = false; const loop = now => { if (calm) { going = false; return; } requestAnimationFrame(loop); if (!seen || document.hidden || now - last < (now - born < 1900 ? 32 : 80)) return; last = now; draw(now); };
    new ResizeObserver(() => { if (hero.clientWidth && (Math.ceil(hero.clientWidth / P) !== W || Math.ceil(hero.clientHeight / P) !== H)) { if (Math.ceil(hero.clientWidth / P) === W) build(); else { clearTimeout(late); late = setTimeout(build, 120); } } }).observe(hero);
    new IntersectionObserver(e => (seen = e[e.length - 1].isIntersecting)).observe(hero); build(); const wake = () => { if (calm) draw(performance.now()); else if (!going) { going = true; requestAnimationFrame(loop); } }; wakes.push(wake); wake(); addEventListener('scroll', () => { if (seen) last = -1e9; }, { passive: true });
  }

  // ---------- Dissolvenza a mosaico ----------
  const v = document.getElementById('veil'), vg = v.getContext('2d'); let job = 0;
  function tiles(k, open) {
    const w = v.width, h = v.height; vg.clearRect(0, 0, w, h); vg.fillStyle = '#121a38';
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = (x / w + y / h) * .32 + bay(x, y) * .36; if (open ? k < o : k >= o) vg.fillRect(x, y, 1, 1); }
  }
  const sweep = (ms, open) => new Promise(ok => { const id = ++job, t0 = performance.now(); v.width = Math.ceil(innerWidth / 28); v.height = Math.ceil(innerHeight / 28); v.hidden = false; tiles(0, open); const f = n => { if (id !== job) return ok(); const k = (n - t0) / ms; if (k >= 1 || document.hidden) { open ? (v.hidden = true) : tiles(1.01, false); return ok(); } tiles(k, open); requestAnimationFrame(f); }; requestAnimationFrame(f); });
  const open = () => { if (calm || document.hidden) { v.hidden = true; return Promise.resolve(); } return sweep(620, true); };
  // Copre lo schermo, cambia scena, lo scopre.
  const swap = async f => { if (calm || document.hidden) return f(); await sweep(340, false); f(); open(); };
  // ---------- Cielo dell'asta: tramonto sopra un mare di nuvole, con Rayquaza e gli uccelli leggendari ----------
  // lane = altezza a cui passano (frazione dello schermo), a turno; z = ingrandimento; trail = scia.
  const FLYERS = [
    { n: 384, z: 2.5, sec: 30, wait: 0, lane: [.88, .85], sway: .035, trail: 'jade' },
    { n: 146, z: 1.5, sec: 19, wait: 3, lane: [.07, .9], sway: .03, trail: 'fire' },
    { n: 144, z: 1.5, sec: 23, wait: 9, lane: [.93, .08], sway: .035, trail: 'ice' },
    { n: 145, z: 1.5, sec: 16, wait: 6, lane: [.87, .06], sway: .025, trail: 'bolt' },
  ];
  const TRAIL = { fire: [['#fff0a8', '#ffb03a', '#f0602e', '#8e2f3f'], -.35, 1.2], ice: [['#ffffff', '#c9f4ff', '#7fcdf0', '#5a7fc0'], .3, .9], bolt: [['#ffffff', '#fff27a', '#ffd21f', '#c98f2a'], .1, 1.6], jade: [['#e6ffd0', '#7fe6a0', '#2fae7c', '#2a5f7a'], .06, .8] };
  function sky(box, url) {
    const P = 3, cv = box.querySelector('canvas'), g = cv.getContext('2d'); let W = 0, H = 0, L, on = false, last = 0, drawn = 0, clock = 0, bits = [], stars = [], late;
    const crew = FLYERS.map(f => { const im = new Image(); im.alt = ''; im.hidden = true; im.onload = () => { im.style.width = im.naturalWidth * f.z + 'px'; im.hidden = false; if (calm) paint(0); }; box.append(im); return { ...f, im, x: -1e3, y: 0 }; });
    function build() {
      W = cv.width = Math.ceil(box.clientWidth / P); H = cv.height = Math.ceil(box.clientHeight / P); const gut = Math.max(0, (box.clientWidth - 1040) / 2 / P), A = SKY_ART.dusk(W, H, gut); L = { sky: bmp(A.sky), b: A.b.map(bmp), low: A.low.map(c => `rgb(${c})`), isle: A.isle && bmp(A.isle), tower: A.tower && bmp(A.tower), gut };
      stars = Array.from({ length: W / 7 | 0 }, (_, i) => [(i * 97 + (i * i * 29) % 113) % W, (i * 41) % (H * .4 | 0), i % 6]); bits = []; paint(0);
    }
    function move() {
      const w = box.clientWidth, h = box.clientHeight;
      for (const c of crew) {
        const iw = c.im.naturalWidth * c.z || 200, ih = c.im.naturalHeight * c.z || 150, t = clock / 1000 - c.wait, lap = c.sec + 5, k = Math.floor(t / lap), p = (t - k * lap) / c.sec, right = (k + c.n) % 2 !== 0;
        c.live = t > 0 && p <= 1; if (calm) { c.x = w * [.03, .84, .1, .8][crew.indexOf(c)]; c.y = h * [.72, .05, .06, .82][crew.indexOf(c)]; c.im.style.transform = `translate(${c.x}px,${c.y}px)`; continue; }
        const q = right ? p : 1 - p; c.x = -iw + q * (w + iw * 2); c.y = Math.max(-ih * .2, Math.min(h - ih * .8, h * c.lane[((k % 2) + 2) % 2] - ih / 2 + Math.sin(p * 6.2832 * 1.6 + c.n) * h * c.sway)); c.cx = (c.x + iw * (right ? .3 : .7)) / P; c.cy = (c.y + ih * .55) / P; c.r = ih / P * .22; c.back = right ? -1 : 1;
        c.im.style.visibility = c.live ? '' : 'hidden'; if (c.live) c.im.style.transform = `translate(${c.x.toFixed(1)}px,${c.y.toFixed(1)}px)${right ? ' scaleX(-1)' : ''}`;
      }
    }
    function paint(dt) {
      if (!W) return; if (calm) move(); const t = clock, k = Math.floor(t / 130); g.drawImage(L.sky, 0, 0); g.fillStyle = '#f0ecff'; for (const [x, y, p] of stars) if ((k + p * 7 + x) % 29 > 3) { g.fillRect(x, y, 1, 1); if (!p) { g.globalAlpha = .4; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); g.globalAlpha = 1; } }
      const row = (i, y, v) => { const im = L.b[i], o = Math.floor(t / v) % im.width; for (let x = -o; x < W; x += im.width) g.drawImage(im, x, y); g.fillStyle = L.low[i]; if (y + im.height < H) g.fillRect(0, y + im.height, W, H); };
      row(0, H * .8 - 50 | 0, 200); if (L.tower) g.drawImage(L.tower, W - L.gut * .5 - L.tower.width / 2 | 0, H * .3 | 0); if (L.isle) g.drawImage(L.isle, L.gut * .5 - L.isle.width / 2 | 0, H * .2 + Math.sin(t / 1900) * 3 | 0);
      // Zapdos accende le nuvole lontane: un bagliore breve e tenue, mai a tutto schermo
      const z = crew[3], f = z.live && !calm ? t % 5200 : 1e4; if (f < 260) { g.globalAlpha = .3 * (1 - f / 260); g.fillStyle = '#fff27a'; for (let y = -16; y < 16; y++) { const w = Math.sqrt(256 - y * y) * 2.4; g.fillRect(z.cx - w | 0, H * .8 + y | 0, w * 2 | 0, 1); } g.globalAlpha = 1; }
      row(1, H * .87 - 42 | 0, 115);
      for (const c of crew) if (c.live && !c.im.hidden && !calm) for (let i = 0; i < 3; i++) if (bits.length < 420) bits.push({ x: c.cx + (Math.random() - .5) * 8, y: c.cy + (Math.random() - .5) * c.r * 2, vx: c.back * Math.random() * .5, vy: TRAIL[c.trail][1] * Math.random(), a: 0, l: 900 + Math.random() * 1100, k: c.trail });
      bits = bits.filter(b => (b.a += dt) < b.l); for (const b of bits) { const [col] = TRAIL[b.k], u = b.a / b.l, s = u < .35 ? 2 : 1; b.x += b.vx; b.y += b.vy; if (b.k === 'bolt' && Math.random() < .3) { b.x += Math.random() * 4 - 2; b.y += Math.random() * 4 - 2; } g.fillStyle = col[Math.min(3, u * 4 | 0)]; g.fillRect(b.x | 0, b.y | 0, s, s); if (b.k === 'ice' && u < .2) { g.fillRect((b.x | 0) - 1, b.y | 0, 4, 1); g.fillRect(b.x | 0, (b.y | 0) - 1, 1, 4); } }
      row(2, H * .97 - 34 | 0, 60);
    }
    const loop = now => { if (!box.offsetWidth || calm) { on = false; return; } requestAnimationFrame(loop); const dt = Math.max(0, Math.min(60, now - last)); last = now; if (document.hidden) return; clock += dt; move(); if (now - drawn > 80) { paint(Math.min(200, now - drawn)); drawn = now; } };
    // Gli sprite si scaricano solo quando la schermata si apre la prima volta.
    new ResizeObserver(() => { if (!box.clientWidth) return; if (!crew[0].im.src) crew.forEach(c => (c.im.src = url(c.n, calm))); if (!W) build(); else if (Math.ceil(box.clientWidth / P) !== W || Math.ceil(box.clientHeight / P) !== H) { clearTimeout(late); late = setTimeout(() => { if (box.clientWidth) build(); }, 150); } if (!on && !calm) { on = true; last = performance.now(); requestAnimationFrame(loop); } }).observe(box);
    wakes.push(() => { if (crew[0].im.src) crew.forEach(c => (c.im.src = url(c.n, calm))); if (!box.clientWidth || !W) return; if (calm) { move(); paint(0); } else if (!on) { on = true; last = performance.now(); requestAnimationFrame(loop); } });
  }
  // ---------- Sfondo dello scontro: il mare di Kyogre contro la terra di Groudon ----------
  // side 0 = mare a sinistra, 1 = vulcano a destra. home = sta al suo posto; gli altri entrano da un bordo, passano dietro lo schermo e tornano.
  const CAST = [
    { n: 382, side: 0, z: 2, home: 1, y: .64, bits: 'bub' }, { n: 226, side: 0, z: 1.5, sec: 15, wait: 1, y: [.45, .86], bits: 'bub' }, { n: 319, side: 0, z: 1.5, sec: 9, wait: 7, y: [.88, .5], bits: 'bub' }, { n: 279, side: 0, z: 1.5, sec: 13, wait: 4, y: [.1, .17] },
    { n: 383, side: 1, z: 2, home: 1, ground: .97 }, { n: 6, side: 1, z: 1.5, sec: 14, wait: 2, y: [.14, .3], bits: 'fire' }, { n: 637, side: 1, z: 1.5, sec: 18, wait: 9, y: [.4, .12], bits: 'fire' },
  ];
  function duel(box, url) {
    const cv = box.querySelector('canvas'), g = cv.getContext('2d'); const P = 3; let W = 0, H = 0, A, on = false, last = 0, drawn = 0, clock = 0, bits = [], puffs = [], peak, sea, late;
    const crew = CAST.map(f => { const im = new Image(); im.alt = ''; im.hidden = true; im.onload = () => { im.style.width = im.naturalWidth * f.z + 'px'; im.hidden = false; if (calm) { move(); paint(0); } }; box.append(im); return { ...f, im, lane: f.y }; });
    // Il disegno fisso sta in js/duel-art.js; qui si anima quello che si muove.
    function build() {
      W = cv.width = Math.ceil(box.clientWidth / P); H = cv.height = Math.ceil(box.clientHeight / P); A = DUEL_ART(W, H, Math.max(0, (box.clientWidth - 1040) / 2 / P)); sea = A.sea; peak = A.peak;
      A.frames = A.frames.map(d => bmp({ w: W, h: H, d })); bits = []; puffs = []; move(); paint(0);
    }
    // sbuffi di fumo e vapore: palle a retino che si allargano e si diradano
    const puff = (dark, mid, lit) => [[6, .95], [8, .8], [11, .6], [14, .4], [16, .22]].map(([r, k]) => layer(r * 2 + 1, r * 2 + 1, (x, y) => { const X = x - r, Y = y - r, q = Math.hypot(X, Y) / r + Math.sin(x * 1.1 + r) * Math.cos(y * .9) * .12; return (1 - q) * 2.4 * k > bay(x, y) ? hex(X + Y < -r * .5 ? lit : X + Y < r * .3 ? mid : dark) : null; }));
    const SMOKE = { ash: puff('#1c0a18', '#3a1826', '#6e2c34'), steam: puff('#8fb4c4', '#cfe2e6', '#ffffff') }, SHOAL = [{ y: .5, v: 11, n: 9, c: ['#ffd27a', '#e88a4c'], d: 1 }, { y: .74, v: 7, n: 7, c: ['#c4f0f4', '#5aa5c8'], d: -1 }, { y: .4, v: 15, n: 6, c: ['#ff9fb0', '#b04a78'], d: -1 }];
    function move() {
      const w = box.clientWidth, h = box.clientHeight, gut = Math.max(0, (w - 1040) / 2), t = clock / 1000;
      for (const c of crew) {
        const iw = c.im.naturalWidth * c.z || 200, ih = c.im.naturalHeight * c.z || 150; let flip = !c.side; c.live = true;
        if (c.home) { const mid = Math.max(iw * .3, gut / 2), step = c.side ? Math.max(0, Math.sin(t * 2.1)) * 5 : 0; c.x = (c.side ? w - mid : mid) - iw / 2 + Math.sin(t * .6) * (c.side ? 5 : 16); c.y = c.ground ? h * c.ground - ih - step : h * c.lane - ih / 2 + Math.sin(t * 1.1) * 16; }
        else {
          const u = t - c.wait, lap = c.sec + 3, k = Math.floor(u / lap), p = (u - k * lap) / c.sec, back = ((k % 2) + 2) % 2 === 1; c.live = calm || u > 0 && p <= 1; const q = calm ? .25 : back ? 1 - p : p, far = w / 2 - iw / 2;
          c.x = -iw + q * (far + iw); if (c.side) c.x = w - iw - c.x; flip = c.side ? back : !back; c.y = h * c.lane[calm ? 0 : Math.abs(Math.floor(k / 2)) % 2] - ih / 2 + Math.sin(t * 1.3 + c.n) * 14;
        }
        c.cx = (c.x + iw / 2) / P; c.cy = (c.y + ih * .55) / P; c.im.style.visibility = c.live ? '' : 'hidden'; c.im.style.transform = `translate(${c.x.toFixed(1)}px,${c.y.toFixed(1)}px)${flip ? ' scaleX(-1)' : ''}`;
      }
    }
    const spark = (x, y, vx, vy, l, k) => { if (bits.length < 320) bits.push({ x, y, vx, vy, l, k, a: 0 }); };
    const HUE = { bub: ['#e6fbff', '#a9def0', '#6db6d6'], fire: ['#fff0a8', '#ffb03a', '#e2481f'], lava: ['#ffe07a', '#ff9a2e', '#b8321f'], ash: ['#ffb03a', '#e2481f', '#7a2b35'] };
    function paint(dt) {
      if (!W) return; const k = Math.floor(clock / 110), px = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.floor(x), Math.floor(y), w, h); }, L = A.light, mid = A.edge[sea] - 14;
      g.drawImage(A.frames[(k >> 1) % 8], 0, 0);
      // fulmine lontano, dentro le nuvole: breve, sottile, mai a tutto schermo
      const f = clock % 9000, n = Math.floor(clock / 9000); if (!calm && clock > 9000 && f < 260) { let x = W * (.06 + (n * .37) % .34), y = sea * .22; for (let i = 0; y < sea - 6; i++) { const q = Math.sin(i * 7.3 + n * 5) * 3; for (let j = 0; j < 4; j++) { x += q / 4; px(f < 130 ? '#f4fbff' : '#7fa4d0', x, y++, i % 3 ? 1 : 2); } if (i === 4) for (let j = 0; j < 9; j++) px('#7fa4d0', x + j * .8, y + j); } }
      // il fascio del faro gira
      if (L) { const a = clock / 1500, c = Math.cos(a), far = Math.abs(c) * 78; for (let x = 4; x < far; x++) { const h = 1 + x * .11; for (let y = -h | 0; y <= h; y++) if ((1 - x / 80) * .75 > bay(x, y + 64)) px('#ffeeb0', L[0] + (c > 0 ? x : -x), L[1] + y); } px('#ffffff', L[0] - 1, L[1] - 1, 3, 3); }
      for (let i = 0; i < W / 5; i++) { const near = i % 3 === 0, y = (i * 37 + k * (near ? 14 : 9)) % sea, x = (((i * 53 - k * (near ? 5 : 3)) % mid) + mid) % mid; for (let j = 0; j < (near ? 6 : 4); j++) px(near ? '#9cc4dc' : '#54799c', x - (j >> 1), y + j); }
      // superficie: creste, schiuma, spruzzi della pioggia
      for (let x = 0; x < mid; x++) { const y = sea - 3 + Math.round(Math.sin(x / 13 + k * .2) * 2.4 + Math.sin(x / 5.1 - k * .15) * 1.2), w = Math.sin(x / 3.3 + k * .1) + Math.sin(x / 7 - k * .13); px('#4fb4cc', x, y, 1, sea - y + 2); px('#eefcfa', x, y); if (w > .5) px('#c8f4f0', x, y + 1); if (w > 1.2) px('#ffffff', x, y + 2); if ((x * 31 + k * 17) % 97 === 0) { px('#eefcfa', x - 1, y - 2); px('#eefcfa', x + 1, y - 2); } }
      for (const [x, y, h, q] of A.kelp) for (let j = 0; j < h; j++) { const o = Math.sin(k * .11 + q + j * .13) * j * .11; px(j > h - 4 ? '#8cd884' : q % 2 ? '#1c6a58' : '#2a8462', x + o, y - j, 2); if (j % 5 === 2 && j < h - 3) px(q % 2 ? '#2f9468' : '#58b878', x + o + (j % 10 === 2 ? 2 : -2), y - j - 1, 2, 2); }
      SHOAL.forEach((s, i) => { const lap = W * .5 + 60, X = ((clock / 1000 * s.v + i * 70) % lap) - 30; for (let q = 0; q < s.n; q++) { const x = X + (q * 29) % 41 - 20, y = H * s.y + (q * 17) % 23 + Math.sin(k * .2 + q * 2) * 1.5, m = s.d > 0 ? x : W * .5 - x, edge = A.edge[Math.max(0, Math.min(H - 1, y | 0))] - 16; if (m > edge) continue; px(s.c[1], m - 1, y + 1, 4); px(s.c[0], m - 1, y, 4); px(s.c[1], m - s.d * 3 + 1, y - 1 + (k + q) % 2, 1, 2); px('#10243c', m + s.d + 1, y); } });
      // cratere: bagliore, fumo, fontana di lava
      const pul = 20 + Math.sin(k * .3) * 4; for (let y = -pul | 0; y < 7; y++) for (let x = -pul | 0; x < pul; x++) { const q = Math.hypot(x, y) / pul; if ((1 - q) * .75 > bay(x + 64, y + 64)) px(q < .35 ? '#ffd05a' : '#f4702a', peak[0] + x, peak[1] + y); }
      if (dt) {
        if (k % 4 === 0) puffs.push({ x: peak[0] + Math.random() * 8 - 4, y: peak[1] - 6, vx: -.35 - Math.random() * .3, vy: -.9 - Math.random() * .4, a: 0, l: 6500, k: 'ash' }); if (k % 5 === 0) { const y = Math.random() * H | 0; puffs.push({ x: A.edge[y] + Math.random() * 16 - 8, y, vx: Math.random() * .5 - .25, vy: -.7, a: 0, l: 3200, k: 'steam' }); }
        for (let i = 0; i < 5; i++) spark(peak[0] + Math.random() * 12 - 6, peak[1], Math.random() * 2.2 - 1.1, -1.8 - Math.random() * 2, 1600, 'lava'); if (k % 2) { spark(W * (.52 + Math.random() * .48), H * (.8 + Math.random() * .2), Math.random() * .5 - .25, -.6 - Math.random() * .8, 4200, 'ash'); spark(Math.random() * W * .46, H * (.86 + Math.random() * .14), 0, -.8 - Math.random() * .8, 6000, 'bub'); }
        for (const c of crew) if (c.live && c.bits && !c.im.hidden) spark(c.cx + Math.random() * 20 - 10, c.cy + Math.random() * 16 - 8, Math.random() * .5 - .25, c.bits === 'bub' ? -.9 : .1 - Math.random() * .5, 1200, c.bits);
      }
      puffs = puffs.filter(b => (b.a += dt) < b.l && b.y > -20); for (const b of puffs) { b.x += b.vx; b.y += b.vy; const im = SMOKE[b.k][Math.min(4, b.a / b.l * 5 | 0)]; g.drawImage(im, b.x - im.width / 2 | 0, b.y - im.height / 2 | 0); }
      bits = bits.filter(b => (b.a += dt) < b.l && !(b.k === 'bub' && b.y < sea + 5)); for (const b of bits) { const u = b.a / b.l; if (b.k === 'lava') b.vy += .12; b.x += b.vx + (b.k === 'bub' ? Math.sin(b.a / 260 + b.l) * .4 : 0); b.y += b.vy; const c = HUE[b.k][Math.min(2, u * 3 | 0)], x = b.x | 0, y = b.y | 0; if (b.k === 'bub' && b.l > 5000) { px(c, x + 1, y, 3); px(c, x, y + 1, 1, 3); px(c, x + 4, y + 1, 1, 3); px(c, x + 1, y + 4, 3); px('#ffffff', x + 1, y + 1); } else px(c, x, y, u < .4 ? 2 : 1, u < .4 ? 2 : 1); }
    }
    const loop = now => { if (!box.offsetWidth || calm) { on = false; return; } requestAnimationFrame(loop); const dt = Math.max(0, Math.min(60, now - last)); last = now; if (document.hidden) return; clock += dt; move(); if (now - drawn > 80) { paint(Math.min(200, now - drawn)); drawn = now; } };
    new ResizeObserver(() => { if (!box.clientWidth) return; if (!crew[0].im.src) crew.forEach(c => (c.im.src = url(c.n, calm))); if (!W) build(); else if (Math.ceil(box.clientWidth / P) !== W || Math.ceil(box.clientHeight / P) !== H) { clearTimeout(late); late = setTimeout(() => { if (box.clientWidth) build(); }, 150); } if (!on && !calm) { on = true; last = performance.now(); requestAnimationFrame(loop); } }).observe(box);
    wakes.push(() => { if (crew[0].im.src) crew.forEach(c => (c.im.src = url(c.n, calm))); if (!box.clientWidth || !W) return; if (calm) { move(); paint(0); } else if (!on) { on = true; last = performance.now(); requestAnimationFrame(loop); } });
  }
  return { init, open, swap, sky, duel };
})();
