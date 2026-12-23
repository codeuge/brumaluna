// Disegno fisso dello sfondo dello scontro: il mare di Kyogre a sinistra, il vulcano di Groudon a destra.
// Restituisce otto fotogrammi in cui cambiano solo lava, bagliori e riflessi dell'acqua, più i punti dove scene.js aggiunge il resto.
(function (G) {
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16), bay = (x, y) => BAY[(y & 3) * 4 + (x & 3)], N = 8;
  const T = new Float32Array(65536); { let s = 991; for (let i = 0; i < 65536; i++) T[i] = (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
  const nz = (x, y) => { const a = Math.floor(x), b = Math.floor(y); let u = x - a, v = y - b; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const i = a & 255, j = (b & 255) << 8, i1 = (a + 1) & 255, j1 = ((b + 1) & 255) << 8, p = T[i + j], q = T[i + j1]; return (p + (T[i1 + j] - p) * u) * (1 - v) + (q + (T[i1 + j1] - q) * u) * v; };
  const fb = (x, y, o = 4) => { let s = 0, k = .5, t = 0; for (let i = 0; i < o; i++) { s += nz(x, y) * k; t += k; x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; k *= .5; } return s / t; };
  // gut = larghezza libera ai lati dello schermo di gioco, dove vanno le cose da guardare
  function draw(W, H, gut) {
    const { hex, mix } = G.DATA, { sin, abs, max, min, hypot, floor } = Math, P = L => L.split(' ').map(c => hex('#' + c)), buf = new Uint8ClampedArray(W * H * 4), cyc = [];
    const put = (x, y, c) => { x = floor(x); y = floor(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 4; buf[i] = c[0]; buf[i + 1] = c[1]; buf[i + 2] = c[2]; buf[i + 3] = 255; };
    const at = (x, y) => { const i = (max(0, min(H - 1, floor(y))) * W + max(0, min(W - 1, floor(x)))) * 4; return [buf[i], buf[i + 1], buf[i + 2]]; };
    const tone = (x, y, p, v) => put(x, y, p[max(0, min(p.length - 1, floor(v * (p.length - 1) + bay(floor(x), floor(y)))))]);
    const flow = (x, y, p, ph) => { x = floor(x); y = floor(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const k = ((floor(ph) % N) + N) % N; put(x, y, p[k]); cyc.push((y * W + x) * 4, p, k); };
    const wide = gut > 34, side = wide ? gut : W * .3, sea = H * .3 | 0, peak = [W - side * .5 | 0, H * .36 | 0], ground = H * .84 | 0, edge = y => W / 2 + (nz(y / 26, 7) - .5) * 44 + sin(y / 6) * 2;
    const bed = x => H * .9 - fb(x / 34, 3, 3) * H * .07 + sin(x / 19) * 2;
    const STORM = P('060a1e 0c1531 142349 203863 33557f 54799c 8ab0c4 c4dde2'), DEEP = P('7fd8dc 4fb4cc 3394b8 23759f 1a5b8a 144774 0f355f 0b274b 081b39'), SAND = P('10304f 194866 24627c 3a8294 63aaad 9cd0c4');
    const ASH = P('0d0610 1c0a18 330f20 54162a 822430 b83a2e e2662c f8a040 ffd878'), ROCK = P('0f0710 1d0d18 311624 4b2030 6c3038 94443a c4623e'), LAVA = P('fff8c8 ffe98a ffd05a ffae38 fb8a2a f4702a ffae38 ffd05a'), HOT = P('ffb03a ff9a2e f47a24 d8521f b83a1c d8521f f47a24 ff9a2e');
    // colate: percorsi che scendono dal cratere, la terza si divide a metà strada
    const fallY = y => (y - peak[1]) / (ground - peak[1]), RUN = [[0, 0, 0, 2.3], [-.2, .02, 3, 1.7], [.23, .05, 7, 1.9], [-.36, .4, 3, 1.3], [.1, .5, 0, 1.4], [.4, .55, 7, 1.2]].slice(0, side < 110 ? 4 : 6).map(([o, from, s, w]) => ({ o: o * side, from, s, w }));
    const runX = (r, y) => { const t = fallY(y); return peak[0] + r.o * max(0, t) ** .8 + (nz(y / 15, r.s) - .5) * min(16, side * .12) * min(1, max(0, t) * 4) + (nz(y / 5, r.s + 9) - .5) * 4; };
    const slope = x => { const d = abs(x - peak[0]); return peak[1] + max(0, d - 6) ** .92 * (ground - peak[1]) / (max(104, side * .92) ** .92) + (d > 6 ? (fb(x / 7, 5, 3) - .5) * 13 : 0); };
    const far = x => ground - H * .06 - fb(x / 40, 21) * H * .3 - max(0, 1 - abs(x - W * .66) / (W * .09)) * H * .16, isle = x => sea - 3 - max(0, fb(x / 16, 31) - .46) * 62;
    const hill = [x => H * .88 - fb(x / 36, 41) * H * .42, x => H * .92 - fb(x / 24, 47) * H * .3];
    const E = Array.from({ length: H }, (_, y) => edge(y)), rx = Array.from({ length: H }, (_, y) => RUN.map(r => (y > peak[1] + 2 && fallY(y) >= r.from ? runX(r, y) : 1e4)));
    for (let x = 0; x < W; x++) {
      const b0 = bed(x), h0 = hill[0](x), h1 = hill[1](x), i0 = isle(x), s0 = slope(x), f0 = far(x);
      for (let y = 0; y < H; y++) {
        const d = x - E[y];
        if (d < 0) {
          if (y < sea) { // cielo in tempesta, scogli all'orizzonte
            if (y > i0) { tone(x, y, STORM.slice(0, 5), y - i0 < 1.5 ? .7 : .25 + (fb(x / 5, y / 7, 3) - .5) * .9); continue; }
            const n = fb(x / 44, y / 13 + 5), up = fb(x / 44, (y - 3) / 13 + 5); tone(x, y, STORM, .04 + y / sea * .42 + (n - .5) * .5 + (n > .5 ? (n - up) * 3.2 : 0)); continue;
          }
          const u = (y - sea) / (H - sea), q = x + y * .55, ray = max(0, nz(q / 13, 3) - .42) * max(0, .8 - u) * (.7 + nz(q / 3.5, 8) * .6), v = u * .98 - ray * .75 + (fb(x / 50, y / 22, 3) - .5) * .14;
          if (y > b0) { const z = (y - b0) / (H - b0 + 1), rip = sin(y * (1.5 - z * .7) + fb(x / 17, y / 9, 3) * 13); tone(x, y, SAND, (y - b0 < 1.5 ? .78 : .5) - z * .22 + rip * .13 + (nz(x / 1.7, y / 1.2) - .5) * .28 + ray * .5); continue; }
          if (y > h1) { tone(x, y, P1, (y - h1 < 1.5 ? .85 : .5) + (fb(x / 6, y / 8, 3) - .5) * 1 - (y - h1) / 80 + ray * .6); continue; }
          if (y > h0) { tone(x, y, P0, (y - h0 < 1.5 ? .8 : .5) + (fb(x / 9, y / 11, 3) - .5) * .9 - (y - h0) / 150 + ray * .7); continue; }
          tone(x, y, DEEP, v); const ca = abs(nz(x / 8, y / 3.6 + 60) - .5) + abs(nz(x / 5 + 9, y / 2.6) - .5) * .5; if (u < .3 && ca < .075 * (1 - u / .3)) flow(x, y, CA, nz(x / 9, y / 5) * 16); continue;
        }
        if (y > ground) { // crosta spaccata: lastre di roccia e lava nelle fessure
          const z = (y - ground) / (H - ground), s = .5 + z * 1.25, X = (x - W * .75) / (15 * s) + 80 + (nz(x / 6, y / 4) - .5) * .35, Y = 40 - 3.4 / s + (nz(x / 7 + 40, y / 4) - .5) * .25, cx = floor(X), cy = floor(Y); let a = 9, b = 9, id = 0;
          for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const h = ((cx + i) & 255) + (((cy + j) & 255) << 8), D = hypot(cx + i + .15 + T[h] * .7 - X, cy + j + .15 + T[(h + 7777) & 65535] * .7 - Y); if (D < a) { b = a; a = D; id = h; } else if (D < b) b = D; }
          const g = b - a, w = .07 + T[(id * 3) & 65535] * .06; if (g < w) flow(x, y, g < w * .5 ? LAVA : HOT, nz(x / 14, y / 5) * 20); else tone(x, y, ROCK, g < w + .07 ? .95 : g < w + .16 ? .66 : .16 + T[id] * .22 + (fb(x / 5, y / 3, 3) - .5) * .55 + (z < .06 ? .2 : 0)); continue;
        }
        const D = hypot(x - peak[0], (y - peak[1]) * .9);
        if (y >= s0) {
          if (abs(x - peak[0]) < 8 && y < peak[1] + 4) { flow(x, y, LAVA, abs(x - peak[0]) * .8 + y); continue; }
          let n = 99, w = 1; for (let i = 0; i < RUN.length; i++) { const e = abs(x - rx[y][i]), ww = RUN[i].w * (.75 + fallY(y) * .6); if (e - ww < n - w) { n = e; w = ww; } }
          const gl = max(0, 1 - (n - w) / 11); if (n < w) { flow(x, y, n < w * .55 ? LAVA : HOT, -y * .7 + nz(x / 2, y / 6) * 5 + n); continue; }
          const ang = (x - peak[0]) / (y - peak[1] + 22), gully = fb(ang * 7 + 30, y / 26, 4); tone(x, y, ROCK, n < w + 1.3 ? .05 : .24 + (gully - .5) * 1.25 + (fb(x / 5, y / 4, 2) - .5) * .35 + gl * .5 + (y - s0 < 1.6 ? .35 : 0) - fallY(y) * .1 + max(0, 1 - D / 40) * .3); continue;
        }
        if (y >= f0) { const cr = max(0, 1 - hypot(x - W * .66, y - far(W * .66)) / 16); tone(x, y, P('1a0a18 280f1e 3c1626 5a2230 88362f'), (y - f0 < 1.5 ? .8 : .38) + (fb(x / 7, y / 9, 3) - .5) * .9 + cr * .9); continue; }
        const n = fb(x / 40 + 60, y / 15 + 9), lo = fb(x / 40 + 60, (y + 3) / 15 + 9); tone(x, y, ASH, .06 + y / ground * .3 + max(0, 1 - D / (H * .42)) * .5 + (n - .5) * .55 + (n > .48 ? (n - lo) * 3 * (.5 + max(0, 1 - D / 170)) : 0));
      }
    }
    // ---------- mare: faro, tempio sommerso, coralli ----------
    const cx = side * .5, light = [side * .2 | 0, isle(side * .2) | 0];
    if (wide) {
      const [lx] = light, ly = sea; for (let y = ly - 9; y < ly; y++) { const w = 15 - (ly - y) * .9 + nz(y, 2) * 4; for (let i = -w; i <= w; i++) tone(lx + i, y, STORM, .24 + (ly - y) * .02 + (nz((lx + i) / 2.4, y / 2) - .5) * .5 - i / w * .1); }
      for (let j = 0; j < 27; j++) { const w = 4.2 - j * .06; for (let i = -w; i <= w; i++) tone(lx + i, ly - 8 - j, (j / 5 | 0) % 2 ? P('3c1c34 6e2c40 a84850') : P('4c5c7c 8ca4b8 dce8ea'), .8 - (i + w) / w * .45); } const ty = ly - 35; for (let i = -5; i <= 5; i++) { put(lx + i, ty, hex('#1a2746')); put(lx + i, ty - 1, hex('#54799c')); } for (let j = 2; j < 8; j++) for (let i = -3; i <= 3; i++) put(lx + i, ty - j, hex(abs(i) === 3 ? '#1a2746' : '#fff3b8')); for (let j = 0; j < 4; j++) for (let i = -4 + j; i <= 4 - j; i++) put(lx + i, ty - 8 - j, hex(i < 0 ? '#a84850' : '#6e2c40')); light[1] = ty - 5;
      const MB = P('123654 1f5571 337a8e 5aa5a8 94d2c4 d4f4e0'), by = bed(cx) + 5 | 0, w2 = min(34, side * .37) | 0;
      const block = (x, y, v, k = 0) => { const m = nz(x / 4, y / 5); m > .63 ? tone(x, y, P('134a4c 22705c 45986a 86c680'), v + (nz(x, y) - .5) * .5) : tone(x, y, MB, v + (nz(x / 2.2, y / 2.2) - .5) * .4 + k); };
      for (let s = 0; s < 4; s++) for (let j = 0; j < 4; j++) for (let i = -w2 - 6 + s * 2; i <= w2 + 6 - s * 2; i++) block(cx + i, by - s * 4 - j, j === 3 ? .95 : .5 - i / w2 * .2 - (j === 0 ? .3 : 0));
      const top = by - 16, n = 5, st = w2 * 2 / (n - 1), hh = [40, 40, 40, 23, 30]; for (let i = 0; i < n; i++) { const x0 = cx - w2 + i * st | 0, h = hh[i]; for (let j = 0; j < h; j++) for (let q = -3; q <= 3; q++) { if (i > 2 && j > h - 5 && nz((x0 + q) / 2, 8) * 5 < j - h + 5) continue; block(x0 + q, top - j, .8 - (q + 3) * .11 + (q % 2 ? -.14 : .05) - (j % 9 === 8 ? .3 : 0)); } for (let q = -5; q <= 5; q++) { block(x0 + q, top, .9); block(x0 + q, top - 1, .5); if (i < 3) { block(x0 + q, top - h, .5); block(x0 + q, top - h - 1, .95); } } }
      for (let j = 0; j < 9; j++) for (let x = cx - w2 - 5; x < cx + 7 + nz(j, 4) * 6; x++) block(x, top - 43 - j, j === 8 ? 1 : j === 0 ? .1 : .6 - (j > 1 && j < 7 && (floor(x) % 7 < 2) ? .35 : 0)); for (let j = 0; j < 9; j++) for (let x = cx - w2 + j * 2.4; x < cx + 5 - j * 1.1; x++) block(x, top - 52 - j, j < 1 ? .2 : .72);
      // la sfera blu fra le colonne
      const ox = cx - w2 + st * 1.5, oy = top - 14; for (let j = -13; j <= 13; j++) for (let i = -13; i <= 13; i++) { const q = hypot(i, j); if (q <= 5) tone(ox + i, oy + j, P('123a9c 2468d8 4ca4f8 a8e4ff ffffff'), .5 - (i + j) / 11); else if ((1 - q / 13) * .75 > bay(floor(ox + i), floor(oy + j)) && abs(i) < 6) put(ox + i, oy + j, mix(at(ox + i, oy + j), hex('#58b8ff'), .5)); } for (let j = 0; j < 9; j++) for (let i = -3 - (j > 6 ? 2 : 0); i <= 3 + (j > 6 ? 2 : 0); i++) block(ox + i, oy + 6 + j, .7 - i * .08);
    }
    const water = (c, y) => mix(hex(c), hex('#123f6c'), .18 + max(0, (y - H * .8) / H) * .5), KO = [['ff8fa0', 'e0567c', '8c2f62'], ['ffc878', 'e88a4c', '94483c'], ['d8a4ff', '9a62d4', '523688'], ['8cf0d0', '3cb49c', '1c6474'], ['fff0a0', 'd8b44c', '7c6438']].map(p => p.map(c => '#' + c));
    const kelp = [], glow = []; for (let i = 0, x = 4; x < W / 2 - 24; i++, x += 7 + T[i * 13 + 5] * 15) {
      const q = T[i * 29 + 3], s = .7 + T[i * 31 + 9] * .8, y = bed(x) + 2 + T[i * 7 + 1] * (H - bed(x)) * .7 | 0, p = KO[floor(T[i * 11 + 2] * 5)].map(c => water(c, y)); if (wide && abs(x - cx) < 30 && y < bed(cx) + 9) { continue; }
      if (q < .3) { const go = (X, Y, a, l, w) => { for (let t = 0; t < l; t++) { X += Math.cos(a); Y += sin(a); for (let k = 0; k < w; k++) put(X + k, Y, p[k === 0 ? 0 : k < w - 1 || w === 2 ? 1 : 2]); } if (l > 3) { go(X, Y, a - .5, l * .7, max(1, w - 1)); go(X, Y, a + .5, l * .72, max(1, w - 1)); } else put(X, Y - 1, water('#ffffff', y)); }; go(x, y, -1.57, 7 * s, 3); }
      else if (q < .5) { const r = 5 * s + 2; for (let j = -r; j <= 1; j++) for (let k = -r * 1.3; k <= r * 1.3; k++) if ((k / 1.3) ** 2 + j * j < r * r) tone(x + k, y + j, [p[2], p[1], p[0]], .55 - j / r * .4 - k / r * .2 + sin(nz((x + k) / 3, (y + j) / 3) * 22) * .35); }
      else if (q < .68) for (let t = 0; t < 4; t++) { const h = (6 + T[i * 5 + t] * 11) * s, X = x + t * 4 - 6; for (let j = 0; j < h; j++) for (let k = 0; k < 3; k++) put(X + k, y - j, p[j > h - 1.5 ? 0 : k]); put(X + 1, y - h, p[2]); }
      else if (q < .8) { const r = 11 * s; for (let a = -2.7; a < -.4; a += .13) for (let t = 1; t < r; t++) if (nz(a * 9, t / 3) > .3) put(x + Math.cos(a) * t, y + sin(a) * t, p[t > r - 2 ? 0 : (t + a * 20 | 0) % 3 ? 1 : 2]); }
      else { const r = 3 + s * 4; for (let j = -r; j <= r * .5; j++) for (let k = -r * 1.5; k <= r * 1.5; k++) if ((k / 1.5) ** 2 + j * j < r * r * (.7 + nz((x + k) / 3, (y + j) / 3) * .5)) tone(x + k, y + j, SAND, .5 - j / r * .35 - k / r * .15 + (nz((x + k) / 2, (y + j) / 2) - .5) * .6 - .15); }
      if (i % 2 === 0) for (let k = 0; k < 3; k++) kelp.push([x + k * 4 - 4 + 8 | 0, y + 2, 18 + T[i * 17 + k] * 34 | 0, i + k]);
    }
    // ---------- vulcano: colonne di basalto e alberi bruciati ----------
    const tree = (x, y, h) => { const go = (X, Y, a, l, w) => { for (let t = 0; t < l; t++) { X += Math.cos(a); Y += sin(a); a += (nz(X / 3, Y / 3) - .5) * .25; for (let k = 0; k < w; k++) put(X + k, Y, k === 0 && x > peak[0] || k === w - 1 && x <= peak[0] ? hex('#a8482e') : hex('#12070f')); } if (l > 4) { go(X, Y, a - .45 - T[X & 255] * .3, l * .68, max(1, w - 1)); go(X, Y, a + .4 + T[Y & 255] * .3, l * .62, max(1, w - 1)); } }; go(x, y, -1.57, h, 3); };
    for (const [x, h] of [[W - side * .93, 15], [W * .6, 14], [W - side * .04, 17]]) tree(x | 0, ground + 4, h);
    const pillars = (x0, n, base, hm) => { for (let i = 0; i < n; i++) { const e = 1 - abs(i - n / 2) / n * 1.5, h = hm * (.35 + e * .5 + T[(x0 + i * 7) & 65535] * .3) | 0, X = x0 + i * 6, b = base + (i % 2) * 3; for (let j = 0; j < h; j++) for (let k = 0; k < 6; k++) tone(X + k, b - j, ROCK, (k < 1 ? .08 : k < 3 ? .62 : k < 5 ? .36 : .12) + (nz((X + k) / 2, (b - j) / 4) - .5) * .4 - ((j + i * 5) % 13 === 0 ? .3 : 0) + max(0, 1 - j / 9) * .35); for (let k = 0; k < 6; k++) { put(X + k, b - h, ROCK[5]); put(X + k, b - h - 1, k > 0 && k < 5 ? ROCK[6] : ROCK[4]); } } };
    pillars(W * .53 | 0, 6, H * .93 | 0, 30); pillars(W - 14, 4, H * .9 | 0, 44); pillars(W - side - 26 | 0, 5, H * .9 | 0, 34);
    // ---------- vapore dove i due mondi si scontrano ----------
    const VS = P('6c98b4 9cc4d2 cbe2e6 ffffff'), VD = P('a0605c d09a88 f0cfc0 ffffff'); for (let y = 0; y < H; y++) for (let x = E[y] - 44 | 0; x < E[y] + 44; x++) { const d = x - E[y], n = fb(x / 13, y / 13 + 80), k = 1 - abs(d) / 30 + (n - .5) * 2.1; if (k > .15 + bay(x, y) * .5) tone(x, y, d < 0 ? VS : VD, .25 + (n - fb((x + 3) / 13, (y + 3) / 13 + 80)) * 3.4 + k * .42); }
    const frames = []; for (let f = 0; f < N; f++) { const b = new Uint8ClampedArray(buf); for (let i = 0; i < cyc.length; i += 3) { const o = cyc[i], c = cyc[i + 1][(cyc[i + 2] - f + N) % N]; if (buf[o] === cyc[i + 1][cyc[i + 2]][0] && buf[o + 1] === cyc[i + 1][cyc[i + 2]][1]) { b[o] = c[0]; b[o + 1] = c[1]; b[o + 2] = c[2]; } } frames.push(b); }
    return { frames, sea, peak, ground, edge: E, kelp, light: wide ? light : null, side };
  }
  const L = s => s.split(' ').map(c => [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)));
  const P0 = L('0f3a66 154a78 1c5c8a 2a7299 3f8eac'), P1 = L('0a2850 0f3560 164670 205c82 347c98'), CA = L('b8f4ec 8fe0e0 6cccd6 58bcd0 4fb4cc 58bcd0 6cccd6 8fe0e0');
  G.DUEL_ART = draw; G.NOISE = { nz, fb, bay }; // il rumore serve anche a sky-art.js
})(typeof window === 'undefined' ? globalThis : window);
