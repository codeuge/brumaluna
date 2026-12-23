// Scena notturna del menu (luna, bruma, mare) e dissolvenza a mosaico fra le schermate. Un pixel della scena vale 4 pixel dello schermo.
const SCENE = (() => {
  const { hex, mix } = DATA, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, P = 4;
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16), bay = (x, y) => BAY[(y & 3) * 4 + (x & 3)];
  const layer = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = f(x, y); if (v) { const i = (y * w + x) * 4; im.data[i] = v[0]; im.data[i + 1] = v[1]; im.data[i + 2] = v[2]; im.data[i + 3] = 255; } } g.putImageData(im, 0, 0); return c; };
  // Sfumatura a bande con retino, senza colori intermedi sfocati.
  const ramp = (cols, n = 4) => { const L = []; for (let i = 0; i < cols.length - 1; i++) for (let j = 0; j < n; j++) L.push(mix(hex(cols[i]), hex(cols[i + 1]), j / n)); L.push(hex(cols[cols.length - 1])); return (t, x, y) => L[Math.max(0, Math.min(L.length - 1, Math.floor(t * (L.length - 1) + bay(x, y))))]; };
  const SHORE = '#cfdde0', out = k => 1 - (1 - k) ** 3;

  function init(cv, hero) {
    const g = cv.getContext('2d'); let W, H, hz, L, R, stars, seen = true, born = performance.now(), last = -1e9;
    function build() {
      W = cv.width = Math.ceil(hero.clientWidth / P); H = cv.height = Math.ceil(hero.clientHeight / P); hz = Math.round(Math.min(H * .5, 58));
      const sky = ramp(['#121a38', '#1b2a55', '#2c4675', '#56789a']), sea = ramp(['#4a7590', '#2f5a80', '#234a73', '#2b6580', '#5f9aa3']), s = (R = W < 200 ? 11 : 19) / 19;
      const hills = (a, b, c, col, lit) => layer(W, 26, (x, y) => { const h = 26 - (a + Math.sin(x / b) * a * .45 + Math.sin(x / (b * .37) + c) * a * .3 + Math.sin(x / 5 + c) * 1); return y < h ? null : hex(y < h + 1.5 ? lit : col); });
      const fog = (s, k) => layer(320, 14, (x, y) => { const t = x / 320 * 6.2832, v = .5 + .28 * Math.sin(t * 3 + s) + .22 * Math.sin(t * 7 + s * 2.3), e = 1 - Math.abs(y - 7) / 7; return v * e * k > bay(x, y) ? hex('#a9c3cf') : null; });
      L = {
        sky: layer(W, hz + 2, (x, y) => sky(y / hz, x, y)), sea: layer(W, H - hz, (x, y) => sea(y / (H - hz), x, y)), far: hills(11, 41, 1, '#3d6085', '#547a9c'), near: hills(6, 23, 4, '#27466c', '#35597f'), fog: [fog(0, .8), fog(2, .62)],
        moon: layer(R * 4, R * 4, (x, y) => { const X = x - R * 2 + .5, Y = y - R * 2 + .5, d = Math.hypot(X, Y); if (d < R) { const cr = [[-6, -5, 5], [6, 3, 4], [-3, 8, 3], [8, -8, 2.5], [-11, 4, 2]].some(([a, b, r]) => Math.hypot(X / s - a, Y / s - b) < r); return hex(X * .7 + Y > R * .72 ? '#d9b978' : cr ? '#ecd08e' : X + Y < -R * .9 ? '#fff6d6' : '#fbe6a9'); } const k = (1 - (d - R) / (R * .95)) * .42; return k > bay(x, y) ? hex('#5f7fa3') : null; }),
      };
      stars = Array.from({ length: Math.round(W / 7) }, (_, i) => [(i * 73 + (i * i * 31) % 97) % W, (i * 37) % Math.max(1, hz - 14), i % 5]); draw(performance.now());
    }
    function draw(now) {
      const t = calm ? 9e3 : now - born, s = calm ? 0 : Math.min(scrollY, 700) / P, rise = out(Math.min(1, Math.max(0, t - 250) / 1500)), k = Math.floor(t / 125);
      g.drawImage(L.sky, 0, 0); g.fillStyle = '#dfeaf0'; for (const [x, y, p] of stars) if (calm || (k + p * 9) % 23 > 2) { g.globalAlpha = p === 0 ? 1 : .55; g.fillRect(x, y + s * .3 | 0, 1, 1); } g.globalAlpha = 1;
      const mx = Math.round(W * (W < 200 ? .85 : .5)), my = Math.round(hz + R + 5 - (hz - 3 + (W < 200 ? 8 : 0)) * rise + s * .55); g.save(); g.beginPath(); g.rect(0, 0, W, hz + 2); g.clip(); g.drawImage(L.moon, mx - R * 2, my - R * 2);
      g.drawImage(L.far, 0, Math.round(hz - 23 + s * .28)); g.drawImage(L.near, 0, Math.round(hz - 22 + s * .12)); g.restore(); g.drawImage(L.sea, 0, hz);
      // riflesso della luna e luccichii
      for (let y = 0; y < H - hz; y += 2) { const w = 5 + y * .42 + Math.sin(k * .7 + y) * 3; g.fillStyle = y % 4 ? '#fbe6a9' : '#9dbccb'; g.globalAlpha = rise * Math.max(.18, .85 - y / (H - hz)); const x = mx + Math.sin(k * .35 + y * .8) * 3; g.fillRect(x - w | 0, hz + y, w * .8 | 0, 1); g.fillRect(x + w * .25 | 0, hz + y, w * .7 | 0, 1); } g.globalAlpha = 1;
      g.fillStyle = '#86b3c2'; for (let i = 0; i < W / 9; i++) { const y = (i * 29) % Math.max(1, H - hz - 8); if ((k + i * 5) % 16 < 7) g.fillRect((i * 47 + (k >> 2)) % W, hz + 3 + y, 3 + i % 4, 1); }
      L.fog.forEach((f, i) => { const o = Math.floor(t / (i ? 210 : 320)) % 320; for (let x = -o; x < W; x += 320) g.drawImage(f, x, hz - 9 + i * 7 + s * .1 | 0); });
      // risacca sulla riva: il bordo inferiore diventa lo sfondo della pagina
      for (let x = 0; x < W; x++) { const h = Math.round(3.5 + Math.sin(x / 11 + k * .12) * 1.6 + Math.sin(x / 4.3 - k * .09)); g.fillStyle = '#f3f7f4'; g.fillRect(x, H - h - 1, 1, 1); g.fillStyle = SHORE; g.fillRect(x, H - h, 1, h); }
    }
    // 12 fotogrammi al secondo: ritmo da pixel art e poco lavoro per il computer
    const loop = now => { requestAnimationFrame(loop); if (!seen || document.hidden || now - last < (now - born < 1900 ? 32 : 80)) return; last = now; draw(now); };
    new ResizeObserver(() => { if (hero.clientWidth && (Math.ceil(hero.clientWidth / P) !== W || Math.ceil(hero.clientHeight / P) !== H)) build(); }).observe(hero);
    new IntersectionObserver(e => (seen = e[e.length - 1].isIntersecting)).observe(hero); build(); if (!calm) { requestAnimationFrame(loop); addEventListener('scroll', () => { if (seen) last = -1e9; }, { passive: true }); }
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
    const cv = box.querySelector('canvas'), g = cv.getContext('2d'); let W = 0, H = 0, L, on = false, last = 0, drawn = 0, clock = 0, bits = [], stars = [];
    const crew = FLYERS.map(f => { const im = new Image(); im.alt = ''; im.hidden = true; im.onload = () => { im.style.width = im.naturalWidth * f.z + 'px'; im.hidden = false; if (calm) paint(0); }; box.append(im); return { ...f, im, x: -1e3, y: 0 }; });
    // Banco di nuvole ripetibile in orizzontale: cerchi affiancati, bordo illuminato, ombra a retino.
    const bank = (w, h, r0, r1, seed, [lit, col, low]) => {
      const C = Array.from({ length: Math.ceil(w / r0 * 1.5) }, (_, i) => { const a = Math.sin(i * 12.9898 + seed) * 43758.5, u = a - Math.floor(a), b = Math.sin(i * 78.233 + seed) * 12543.1, v = b - Math.floor(b); return [u * w, r0 + v * v * (r1 - r0)]; }), top = [];
      for (let x = 0; x < w; x++) { let t = 5 + Math.sin(x / w * 6.2832 * 3 + seed) * 3; for (const [cx, r] of C) { const d = Math.min(Math.abs(x - cx), w - Math.abs(x - cx)); if (d < r) t = Math.max(t, Math.sqrt(r * r - d * d) + r * .35); } top.push(Math.round(h - Math.min(h, t))); }
      const a = hex(lit), b = hex(col), c = hex(low); return layer(w, h, (x, y) => { const d = y - top[x]; return d < 0 ? null : d < 2 ? a : d < 6 && (6 - d) / 7 > bay(x, y) ? a : (y / h - .3) / .66 > bay(x, y) ? c : b; });
    };
    function build() {
      W = cv.width = Math.ceil(box.clientWidth / P); H = cv.height = Math.ceil(box.clientHeight / P); const up = ramp(['#0d1130', '#1c1c4e', '#40296e', '#7d3b78', '#c65c6c', '#f2a765', '#ffe0a0'], 5), hz = Math.round(H * .8);
      L = { sky: layer(W, H, (x, y) => { const X = x - W * .5, Y = (y - hz) * 1.7, sun = Math.hypot(X, Y); return sun < 24 ? hex(y > hz - 9 && y % 4 === 0 ? '#f2a765' : '#fff3cf') : up(Math.min(1, y / hz * .86 + Math.max(0, .24 - sun / 420)), x, y); }), b: [bank(420, 60, 7, 17, 1, ['#f7b88a', '#b8607f', '#7a3f7c']), bank(520, 62, 9, 22, 5, ['#ef9a8c', '#8a4680', '#4d2f6e']), bank(640, 60, 12, 28, 9, ['#a85f94', '#4a2f6c', '#231d4c'])] };
      stars = Array.from({ length: W / 5 | 0 }, (_, i) => [(i * 97 + (i * i * 29) % 113) % W, (i * 41) % (H * .42 | 0), i % 6]); bits = []; paint(0);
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
      if (!W) return; if (calm) move(); const t = clock, k = Math.floor(t / 130); g.drawImage(L.sky, 0, 0); g.fillStyle = '#e8ecff'; for (const [x, y, p] of stars) if ((k + p * 7) % 29 > 2) { g.globalAlpha = p ? .5 : 1; g.fillRect(x, y, 1, 1); } g.globalAlpha = 1;
      const row = (i, y, v) => { const im = L.b[i], o = Math.floor(t / v) % im.width; for (let x = -o; x < W; x += im.width) g.drawImage(im, x, y); g.fillStyle = ['#7a3f7c', '#4d2f6e', '#231d4c'][i]; if (y + im.height < H) g.fillRect(0, y + im.height, W, H); };
      row(0, H * .8 - 34 | 0, 260);
      // Zapdos accende le nuvole lontane: un bagliore breve e tenue, mai a tutto schermo
      const z = crew[3], f = z.live && !calm ? t % 5200 : 1e4; if (f < 260) { g.globalAlpha = .3 * (1 - f / 260); g.fillStyle = '#fff27a'; for (let y = -16; y < 16; y++) { const w = Math.sqrt(256 - y * y) * 2.4; g.fillRect(z.cx - w | 0, H * .8 + y | 0, w * 2 | 0, 1); } g.globalAlpha = 1; }
      row(1, H * .87 - 26 | 0, 150);
      for (const c of crew) if (c.live && !c.im.hidden && !calm) for (let i = 0; i < 3; i++) if (bits.length < 420) bits.push({ x: c.cx + (Math.random() - .5) * 8, y: c.cy + (Math.random() - .5) * c.r * 2, vx: c.back * Math.random() * .5, vy: TRAIL[c.trail][1] * Math.random(), a: 0, l: 900 + Math.random() * 1100, k: c.trail });
      bits = bits.filter(b => (b.a += dt) < b.l); for (const b of bits) { const [col] = TRAIL[b.k], u = b.a / b.l, s = u < .35 ? 2 : 1; b.x += b.vx; b.y += b.vy; if (b.k === 'bolt' && Math.random() < .3) { b.x += Math.random() * 4 - 2; b.y += Math.random() * 4 - 2; } g.fillStyle = col[Math.min(3, u * 4 | 0)]; g.fillRect(b.x | 0, b.y | 0, s, s); if (b.k === 'ice' && u < .2) { g.fillRect((b.x | 0) - 1, b.y | 0, 4, 1); g.fillRect(b.x | 0, (b.y | 0) - 1, 1, 4); } }
      row(2, H * .97 - 22 | 0, 80);
    }
    const loop = now => { if (!box.offsetWidth) { on = false; return; } requestAnimationFrame(loop); const dt = Math.min(60, now - last); last = now; if (document.hidden) return; clock += dt; move(); if (now - drawn > 80) { paint(Math.min(200, now - drawn)); drawn = now; } };
    // Gli sprite si scaricano solo quando la schermata si apre la prima volta.
    new ResizeObserver(() => { if (!box.clientWidth) return; if (!crew[0].im.src) crew.forEach(c => (c.im.src = url(c.n))); if (Math.ceil(box.clientWidth / P) !== W || Math.ceil(box.clientHeight / P) !== H) build(); if (!on && !calm) { on = true; last = performance.now(); requestAnimationFrame(loop); } }).observe(box);
  }
  // ---------- Sfondo dello scontro: il mare di Kyogre contro la terra di Groudon ----------
  // side 0 = mare a sinistra, 1 = vulcano a destra. home = sta al suo posto; gli altri entrano da un bordo, passano dietro lo schermo e tornano.
  const CAST = [
    { n: 382, side: 0, z: 2, home: 1, y: .64, bits: 'bub' }, { n: 226, side: 0, z: 1.5, sec: 15, wait: 1, y: [.45, .86], bits: 'bub' }, { n: 319, side: 0, z: 1.5, sec: 9, wait: 7, y: [.88, .5], bits: 'bub' }, { n: 279, side: 0, z: 1.5, sec: 13, wait: 4, y: [.1, .17] },
    { n: 383, side: 1, z: 2, home: 1, ground: .97 }, { n: 6, side: 1, z: 1.5, sec: 14, wait: 2, y: [.14, .3], bits: 'fire' }, { n: 637, side: 1, z: 1.5, sec: 18, wait: 9, y: [.4, .12], bits: 'fire' },
  ];
  function duel(box, url) {
    const cv = box.querySelector('canvas'), g = cv.getContext('2d'); let W = 0, H = 0, L, on = false, last = 0, drawn = 0, clock = 0, bits = [], edge, peak, sea;
    const crew = CAST.map(f => { const im = new Image(); im.alt = ''; im.hidden = true; im.onload = () => { im.style.width = im.naturalWidth * f.z + 'px'; im.hidden = false; if (calm) { move(); paint(0); } }; box.append(im); return { ...f, im, lane: f.y }; });
    function build() {
      W = cv.width = Math.ceil(box.clientWidth / P); H = cv.height = Math.ceil(box.clientHeight / P); sea = H * .3 | 0; peak = [W * .91 | 0, H * .4 | 0]; edge = y => W / 2 + Math.sin(y / 17) * 7 + Math.sin(y / 5.3) * 2;
      const storm = ramp(['#0b1230', '#1a2b58', '#38567f']), deep = ramp(['#3f93b5', '#23699b', '#174779', '#0f2a57', '#0a1838'], 5), ash = ramp(['#1d0c1f', '#4a1730', '#8c2b2f', '#d2552f', '#f59a3c']), rock = ['#2a1422', '#3d1c29', '#5a2a2f'].map(hex), lava = ['#ffe07a', '#ff9a2e', '#e2481f'].map(hex), ground = H * .84;
      const ridge = x => ground - Math.max(0, 1 - Math.abs(x - peak[0]) / (W * .3)) ** 1.5 * (ground - peak[1]) - Math.sin(x / 7) * 1.5 - Math.sin(x / 2.7);
      L = layer(W, H, (x, y) => {
        const d = x - edge(y); if (Math.abs(d) < 14 && 1 - Math.abs(d) / 14 > bay(x, y)) return hex(Math.abs(d) < 5 ? '#e9f1ef' : d < 0 ? '#9fc4d4' : '#d9a493');
        if (d < 0) { if (y < sea) return storm(y / sea, x, y); const u = (y - sea) / (H - sea), ray = Math.max(0, Math.sin((x + y * .55) / 11)) * Math.max(0, .55 - u); return deep(Math.max(0, u - ray * .45), x, y); }
        const r = ridge(x); if (y < r && !(Math.abs(x - peak[0]) < 9 && y > peak[1])) return ash(Math.min(1, y / ground * .95 + Math.max(0, .3 - Math.hypot(x - peak[0], y - peak[1]) / 170)), x, y);
        if (y < peak[1] + 4 && Math.abs(x - peak[0]) < 9) return y < peak[1] + 2 ? null : lava[0];
        const run = [0, -13, 15].some((o, i) => y > peak[1] + i * 5 && Math.abs(x - peak[0] - o * Math.min(1, (y - peak[1]) / 34) - Math.sin(y / 6 + i * 2) * 2.5) < 1.6 + i % 2 * .5); if (run && y < ground + 4) return lava[(x + y) % 5 ? 1 : 0];
        if (y > ground) { const c = Math.sin(x / 9 + Math.sin(y / 4) * 1.6) + Math.sin(y / 3.1 + x / 23); if (Math.abs(c) < .13) return lava[y > H * .93 ? 0 : 1]; return rock[(y - ground) / (H - ground) > bay(x, y) ? 0 : 1]; }
        return y - r < 2 ? rock[2] : rock[(y - r) / 60 > bay(x, y) ? 0 : 1];
      }); bits = []; move(); paint(0);
    }
    function move() {
      const w = box.clientWidth, h = box.clientHeight, gut = Math.max(0, (w - 1040) / 2), t = clock / 1000;
      for (const c of crew) {
        const iw = c.im.naturalWidth * c.z || 200, ih = c.im.naturalHeight * c.z || 150; let flip = !c.side; c.live = true;
        if (c.home) { const mid = Math.max(iw * .3, gut / 2), step = c.side ? Math.max(0, Math.sin(t * 2.1)) * 5 : 0; c.x = (c.side ? w - mid : mid) - iw / 2 + Math.sin(t * .6) * (c.side ? 5 : 16); c.y = c.ground ? h * c.ground - ih - step : h * c.lane - ih / 2 + Math.sin(t * 1.1) * 16; }
        else {
          const u = t - c.wait, lap = c.sec + 3, k = Math.floor(u / lap), p = (u - k * lap) / c.sec, back = ((k % 2) + 2) % 2 === 1; c.live = calm || u > 0 && p <= 1; const q = calm ? .25 : back ? 1 - p : p, far = w / 2 - iw / 2;
          c.x = -iw + q * (far + iw); if (c.side) c.x = w - iw - c.x; flip = c.side ? back : !back; c.y = h * c.lane[Math.abs(Math.floor(k / 2)) % 2] - ih / 2 + Math.sin(t * 1.3 + c.n) * 14;
        }
        c.cx = (c.x + iw / 2) / P; c.cy = (c.y + ih * .55) / P; c.im.style.visibility = c.live ? '' : 'hidden'; c.im.style.transform = `translate(${c.x.toFixed(1)}px,${c.y.toFixed(1)}px)${flip ? ' scaleX(-1)' : ''}`;
      }
    }
    const spark = (x, y, vx, vy, l, k) => { if (bits.length < 320) bits.push({ x, y, vx, vy, l, k, a: 0 }); };
    const HUE = { bub: ['#e6fbff', '#a9def0', '#6db6d6'], fire: ['#fff0a8', '#ffb03a', '#e2481f'], lava: ['#ffe07a', '#ff9a2e', '#b8321f'], ash: ['#ffb03a', '#e2481f', '#7a2b35'] };
    function paint(dt) {
      if (!W) return; const k = Math.floor(clock / 110); g.drawImage(L, 0, 0);
      // pioggia sul mare, onde in superficie, luccichii
      g.fillStyle = '#7fa8c8'; for (let i = 0; i < W / 7; i++) { const y = (i * 37 + k * 9) % sea, x = (i * 53 + W - (k * 3) % W) % (W / 2 - 12); g.fillRect(x | 0, y, 1, 4); }
      for (let x = 0; x < W / 2 - 8; x++) { const y = sea + Math.round(Math.sin(x / 9 + k * .22) * 2.2 + Math.sin(x / 3.7 - k * .16)); g.fillStyle = '#38567f'; g.fillRect(x, sea - 4, 1, Math.max(0, y - sea + 4)); g.fillStyle = '#eaf7f7'; g.fillRect(x, y, 1, 1); g.fillStyle = '#7cc4d8'; g.fillRect(x, y + 1, 1, 2); }
      // bagliore e fontana del cratere
      const pul = 15 + Math.sin(k * .3) * 3; g.fillStyle = '#ff9a2e'; for (let y = -pul | 0; y < pul; y++) for (let x = -pul | 0; x < pul; x++) if ((1 - Math.hypot(x, y) / pul) * .6 > bay(x + 64, y + 64)) g.fillRect(peak[0] + x, peak[1] + y, 1, 1);
      if (dt) { for (let i = 0; i < 4; i++) spark(peak[0] + Math.random() * 10 - 5, peak[1], Math.random() * 1.6 - .8, -1.4 - Math.random() * 1.5, 1500, 'lava'); if (k % 2) { spark(W * (.52 + Math.random() * .48), H * (.8 + Math.random() * .2), Math.random() * .4 - .2, -.5 - Math.random() * .6, 3600, 'ash'); spark(Math.random() * W * .46, H, 0, -.6 - Math.random() * .6, 6000, 'bub'); } for (const c of crew) if (c.live && c.bits && !c.im.hidden) spark(c.cx + Math.random() * 16 - 8, c.cy + Math.random() * 12 - 6, Math.random() * .4 - .2, c.bits === 'bub' ? -.7 : .1 - Math.random() * .4, 1200, c.bits); }
      bits = bits.filter(b => (b.a += dt) < b.l && !(b.k === 'bub' && b.y < sea + 4)); for (const b of bits) { const u = b.a / b.l; if (b.k === 'lava') b.vy += .09; b.x += b.vx + (b.k === 'bub' ? Math.sin(b.a / 260 + b.l) * .3 : 0); b.y += b.vy; g.fillStyle = HUE[b.k][Math.min(2, u * 3 | 0)]; const x = b.x | 0, y = b.y | 0; if (b.k === 'bub' && b.l > 5000) { g.fillRect(x + 1, y, 2, 1); g.fillRect(x, y + 1, 1, 2); g.fillRect(x + 3, y + 1, 1, 2); g.fillRect(x + 1, y + 3, 2, 1); } else g.fillRect(x, y, u < .4 ? 2 : 1, u < .4 ? 2 : 1); }
    }
    const loop = now => { if (!box.offsetWidth) { on = false; return; } requestAnimationFrame(loop); const dt = Math.min(60, now - last); last = now; if (document.hidden) return; clock += dt; move(); if (now - drawn > 80) { paint(Math.min(200, now - drawn)); drawn = now; } };
    new ResizeObserver(() => { if (!box.clientWidth) return; if (!crew[0].im.src) crew.forEach(c => (c.im.src = url(c.n))); if (Math.ceil(box.clientWidth / P) !== W || Math.ceil(box.clientHeight / P) !== H) build(); if (!on && !calm) { on = true; last = performance.now(); requestAnimationFrame(loop); } }).observe(box);
  }
  return { init, open, swap, calm, sky, duel };
})();
