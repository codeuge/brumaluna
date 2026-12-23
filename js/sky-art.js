// Disegni fissi della homepage (mare di notte sotto la luna) e dell'asta (tramonto sopra le nuvole). Ogni pezzo è { w, h, d }: scene.js li muove.
(function (G) {
  const { nz, fb, bay } = G.NOISE, { sin, cos, abs, max, min, hypot, floor, sqrt } = Math, TAU = 6.28319;
  const P = L => L.split(' ').map(c => [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16))), pick = (p, v, x, y) => p[max(0, min(p.length - 1, floor(v * (p.length - 1) + bay(x, y))))];
  const rnd = i => { const s = sin(i * 12.9898 + 4.1) * 43758.5453; return s - floor(s); };
  class Lay {
    constructor(w, h, f) { this.w = w; this.h = h; this.d = new Uint8ClampedArray(w * h * 4); if (f) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = f(x, y); if (c) this.put(x, y, c); } }
    put(x, y, c) { x = floor(x); y = floor(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = (y * this.w + x) * 4; this.d[i] = c[0]; this.d[i + 1] = c[1]; this.d[i + 2] = c[2]; this.d[i + 3] = 255; }
    tone(x, y, p, v) { x = floor(x); y = floor(y); this.put(x, y, pick(p, v, x & 1023, y & 1023)); }
    rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.put(x + i, y + j, c); }
  }
  // rumore che si ripete ogni w pixel
  const loop = (x, y, w, sx, sy, o, n = 4) => { const t = x / w; return fb(x / sx + o, y / sy + o, n) * (1 - t) + fb((x - w) / sx + o, y / sy + o, n) * t; };
  const pine = (L, x, y, s, p, side) => { const h = s * 2.6 | 0; for (let j = 0; j < h; j++) { const t = j / h, w = s * (.1 + t * .75) * (.62 + ((t * 5) % 1) * .5); for (let i = -w; i <= w; i++) if (abs(i) < w - 1.2 || nz((x + i) / 1.3, j / 1.2) > .45) L.tone(x + i, y - h + j, p, .42 + i / w * .3 * side - ((t * 5) % 1) * .2 + (nz((x + i) / 1.3, (y + j) / 1.3) - .5) * .7); } };

  // ---------- homepage ---------- hz = orizzonte, mx = dove sta la luna, R = raggio, gut = spazio libero ai lati
  function home(W, H, hz, mx, R, gut) {
    const NIGHT = P('080d28 0d1538 152150 20356c 335484 5580a0 86aebc'), MOON = P('b08c5c cfae74 e8cc8c f8e4ae fff6d4 fffdf0'), s = R / 19, D = H - hz;
    const sky = new Lay(W, hz + 2, (x, y) => { const b = abs(y - hz * .55 + (x - W * .5) * .13 + (fb(x / 50, y / 30, 2) - .5) * 26) / 30, neb = max(0, 1 - b) * fb(x / 17 + 9, y / 11 + 4); return pick(NIGHT, .06 + (y / hz) ** 1.5 * .72 + neb * .3 + max(0, 1 - hypot(x - mx, y - hz * .45) / (R * 4.4)) * .2, x, y); });
    for (let i = 0; i < W * hz / 85; i++) { const x = rnd(i) * W | 0, y = rnd(i + 5e3) * hz * .86 | 0, q = rnd(i + 9e3); if (hypot(x - mx, y - hz * .4) > R * 1.5) sky.put(x, y, q < .55 ? NIGHT[4] : q < .85 ? NIGHT[6] : q < .93 ? [255, 226, 190] : [240, 248, 255]); }
    const CR = [[-6, -5, 5.5], [6, 4, 4.4], [-4, 9, 3.4], [8, -8, 2.8], [-12, 4, 2.4], [1, -12, 2.2], [13, 2, 1.8], [2, 13, 1.6], [-1, 1, 1.5], [-10, -10, 1.5]];
    const moon = new Lay(R * 6, R * 6, (x, y) => {
      const X = x - R * 3 + .5, Y = y - R * 3 + .5, d = hypot(X, Y); if (d >= R) { const k = 1 - (d - R) / (R * 1.9), ring = abs(d - R * 2.1) < 1 ? .07 : 0; return k * k * .62 + ring > bay(x, y) ? d < R * 1.45 ? [150, 172, 190] : [84, 118, 156] : null; }
      let v = .74 - (X * .5 + Y * .75) / R * .3 + (fb(X / 6 / s + 40, Y / 6 / s + 40) - .5) * .55 - max(0, .55 - fb(X / 13 / s + 70, Y / 11 / s + 70)) * 1.3; for (const [a, b, r] of CR) { const q = hypot(X / s - a, Y / s - b) / r; if (q < 1) v += -.2 - (X / s - a + Y / s - b) / r * -.17; else if (q < 1.3) v += .14; } return pick(MOON, v - (d > R - 1.3 ? .12 : 0), x, y);
    });
    const cloud = (h, w, o, thr, p) => new Lay(w, h, (x, y) => { const e = 1 - abs(y - h / 2) / (h / 2), a = loop(x, y, w, 40, 7, o) - (1 - e) * .28; return a > thr ? pick(p, .3 + (a - (loop(x, y - 2, w, 40, 7, o) - (1 - e) * .28)) * 7 + (a - thr) * 1.6, x, y) : null; });
    const clouds = [cloud(34, 620, 3, .5, P('17244f 21356a 34527f 587d9e 8fb2c0')), cloud(26, 760, 21, .47, P('1a2a58 28436f 41678e 6f98ae b4d0d0'))];
    // monti lontani con neve, illuminati dal lato della luna
    const ridge = (h, f, p, snow) => new Lay(W, h, (x, y) => { const t = f(x), k = y - t; if (k < 0) return null; const lit = (x < mx ? 1 : -1) * (f(x - 2) - f(x + 2)) * .07, g = fb(x / 6 + 11 + k * .05, k / 8 + x * .05, 4); return snow && k < 7 + (g - .5) * 34 - t * .28 ? pick(snow, .5 + lit * 1.6 + (g - .5) * .9, x, y) : pick(p, (k < 1.2 ? .8 : .46) + lit + (g - .5) * 1.05 - k / h * .15, x, y); });
    const far = ridge(62, x => 53 - (fb(x / 34 + 3, 5) ** 1.5 * 72 + (nz(x / 4, 6) - .5) * 4) * (1 - .72 * max(0, 1 - max(0, abs(x - mx) - 22) / 58)), P('1a3058 24426c 335a82 4c7a9a 7aa6b8'), P('4c7898 6f9cb2 98bfca c4dedf'));
    const near = ridge(40, x => 29 - fb(x / 27 + 60, 9) * 26 - (nz(x / 3, 2) - .5) * 2 + max(0, 1 - abs(x - mx) / 70) * 9, P('0c1a3a 13264c 1d3860 2d5176'));
    for (let i = 0; i < W / 3.2; i++) { const x = i * 3.2 + rnd(i) * 3 | 0; let y = 0; while (y < 39 && !near.d[(y * W + min(W - 1, x)) * 4 + 3]) y++; pine(near, x, y + 4 + rnd(i + 70) * 12, 2.4 + rnd(i + 30) * 2.6, P('091530 10233f 1a3a56 30607a'), x < mx ? 1 : -1); }
    // paesino sulla riva opposta
    for (let i = 0; i < W / 9; i++) { const x = rnd(i + 200) * W | 0, y = 37 - rnd(i + 300) * 7 | 0, w = 3 + rnd(i + 90) * 3 | 0; if (abs(x - mx) < 24) continue; near.rect(x, y - 3, w, 4, P('1a2848')[0]); for (let k = -1; k <= w; k++) near.put(x + k, y - 4, P('2c3c60')[0]); near.put(x + 1, y - 2, P('ffd890')[0]); if (w > 4) near.put(x + 3, y - 2, P('ffb860')[0]); }
    // mare: onde che si allargano venendo avanti
    const SEA = P('152c56 1b3a66 244c78 326489 4a8299 74a9ae a8d0c8'), wave = (x, y) => { const z = y / D, q = .5 + z * 2.6; return nz((x - W / 2) / (5 * q) + 90, y / (1 + z * 1.6) + 5) * .65 + nz((x - W / 2) / (2.2 * q) + 40, y / (.8 + z)) * .35; };
    const sea = new Lay(W, D, (x, y) => { const z = y / D, w = wave(x, y); return pick(SEA, .34 - sin(min(1, z * 1.5) * 3.14) * .2 + max(0, z - .62) * 1.25 + (w - .5) * .5 + (w > .72 ? .2 : 0), x, y); });
    const GL = P('8fb2bc c8cdb0 f6e2a8 fffbe6'), glint = Array.from({ length: 8 }, (_, f) => new Lay(W, D, (x, y) => { const z = y / D, w = wave(x, y), u = abs(x - mx + sin(y * .35) * 3) / (R * .55 + z * R * 2.1), a = sin((f / 8 + nz(x / 3, y / 1.5) * 2) * TAU) * .16; if (u < 1) return w + a > .4 + u * .42 ? pick(GL, (1 - u) * .95 + a - z * .12, x, y) : null; return w + a * 1.3 > .86 ? SEA[5] : null; }));
    // scogli in primo piano: una pagoda illuminata a sinistra, pini piegati dal vento a destra
    const front = new Lay(W, H), RK = P('070d22 0e1a38 1b2f52 335474 6a94a6'), rock = (cx, by, w, h, side) => { for (let x = -w; x <= w; x++) { const t = h * (1 - (abs(x) / w) ** 2.4) * (.62 + fb((cx + x) / 6, cx, 3) * .75); for (let y = 0; y < t; y++) front.tone(cx + x, by - y, RK, .45 + x / w * .3 * side + (fb((cx + x) / 4, (by - y) / 5, 3) - .5) * 1.1 + (y > t - 1.6 ? .35 : 0) - (y < 3 ? .2 : 0)); if (nz(x / 2, 8) > .35) front.put(cx + x, by + 1, SEA[6]); if (nz(x / 3, 3) > .5) front.put(cx + x, by + 2, SEA[5]); } }, lamps = [];
    if (gut > 26) {
      const cx = gut * .5 | 0, by = hz + D * .5 | 0, WD = P('1c1428 3c2234 6a3440 a05048'), RF = P('0c1230 1a2648 30486c 5c84a0 a4c8cc'); rock(cx, by, gut * .52 | 0, 17, 1); let y = by - 13;
      for (let t = 0; t < 4; t++) { const w = 9 - t * 1.6, h = 7 - (t > 1 ? 1 : 0); for (let j = 0; j < h; j++) for (let i = -w; i <= w; i++) front.tone(cx + i, y - j, WD, .5 + i / w * .35 + (floor(i + 20) % 4 === 0 ? -.4 : 0)); for (const i of [-1, 0, 1]) { const X = cx + i * (w * .6) | 0; front.rect(X - 1, y - h + 2, 2, 3, i ? P('ffc868')[0] : P('fff0b0')[0]); } lamps.push([cx, y - 3]); y -= h; for (let j = 0; j < 5; j++) { const q = w + 5 - j * 1.5; for (let i = -q; i <= q; i++) front.tone(cx + i, y - j + (abs(i) > q - 2 && j === 0 ? -1 : 0), RF, .4 + i / q * .3 + (j === 4 ? .35 : 0) + (floor(i + 40) % 3 === 0 ? -.2 : 0)); } y -= 5; } front.rect(cx, y - 7, 1, 8, RF[3]); front.put(cx, y - 8, P('ffe9a0')[0]); front.rect(cx - 1, y - 4, 3, 1, RF[4]);
      const rx = W - gut * .5 | 0, ry = hz + D * .56 | 0; rock(rx, ry, gut * .5 | 0, 20, -1); rock(rx - gut * .3 | 0, ry + 14, 8, 7, -1);
      for (const [o, h, l] of [[-4, 34, -9], [5, 26, -6], [11, 18, -4]]) { for (let j = 0; j < h; j++) { const X = rx + o + l * (j / h) ** 2; front.rect(X, ry - 13 - j, j < h * .5 ? 3 : 2, 1, RK[1]); front.put(X, ry - 13 - j, P('6a5a68')[0]); } for (let k = 0; k < 4; k++) { const t = .5 + k * .17, X = rx + o + l * t * t + (k % 2 ? 4 : -5), Y = ry - 13 - h * t, r = 8 - k * 1.2; for (let j = -3; j <= 2; j++) for (let i = -r; i <= r; i++) if ((i / r) ** 2 + (j / 3) ** 2 < .7 + nz((X + i) / 1.6, (Y + j) / 1.2) * .6) front.tone(X + i, Y + j, P('0b1c34 143448 24565c 4a8a7c 90c0a4'), .42 - j * .13 - i / r * .22 + (nz((X + i) / 1.2, Y + j) - .5) * .7); } }
    }
    const fog = [2, 7].map((o, i) => new Lay(480, 24, (x, y) => loop(x, y, 480, 46, 9, o, 3) * (1 - abs(y - 12) / 12) * (i ? .85 : .95) > .2 + bay(x, y) * .62 ? i ? [125, 160, 182] : [150, 184, 198] : null));
    return { sky, moon, clouds, far, near, sea, glint, front, lamps, fog };
  }

  // ---------- asta ---------- gut come sopra: ai lati stanno il sole, l'isola sospesa e la torre
  function dusk(W, H, gut) {
    const wide = gut > 34, sx = wide ? gut * .55 : W * .5, sy = H * .66, SKY = P('070a26 11123e 221c5c 432a74 743c80 a94e7c d86c6c f49a64 ffc878 ffeaac');
    const sky = new Lay(W, H, (x, y) => {
      const X = x - sx, Y = y - sy, d = hypot(X, Y * 1.1); if (d < 21) return d > 19.4 ? SKY[8] : y > sy + 3 && (y - floor(sy)) % 4 === 0 ? SKY[8] : [255, 250, 222];
      const a = Math.atan2(Y, X), ray = max(0, nz(a * 9 + 30, 2) - .5) * max(0, 1 - d / 190) * .32, n = fb(x / 60 + 8, y / 8 + (x - y) * .006), up = fb(x / 60 + 8, (y + 2) / 8 + (x - y) * .006), base = min(1, y / (H * .84)); return pick(SKY, .02 + base ** 1.25 * .74 + max(0, 1 - d / (W * .5)) * .3 + ray + (n > .5 ? (n - .5) * .55 + (n - up) * 2.6 * (.3 + base) : 0), x, y);
    });
    for (let i = 0; i < W * H / 260; i++) { const x = rnd(i) * W | 0, y = rnd(i + 5e3) ** 1.6 * H * .5 | 0; sky.put(x, y, rnd(i + 9e3) < .6 ? SKY[4] : [214, 196, 240]); }
    // cumuli: tante palle, ognuna in luce dal lato del sole; il banco si ripete in orizzontale
    const bank = (w, h, r0, r1, o, p, v0 = .56) => { const L = new Lay(w, h), B = Array.from({ length: Math.ceil(w / r0 * 3.4) }, (_, i) => { const u = rnd(i + o), v = rnd(i + o + 700), t = .5 + .5 * sin(u * TAU * 3 + o), r = r0 + v * v * (r1 - r0) * (.45 + t * .7), y = h - rnd(i + o + 1400) * (h * .24 + t * h * .3); return [u * w, max(r * 1.18 + 2, y), r]; }).sort((a, b) => a[1] - b[1]);
      for (const [cx, cy, r] of B) for (let j = -r * 1.15; j <= r * 1.15; j++) for (let i = -r * 1.15; i <= r * 1.15; i++) { const X = ((floor(cx + i) % w) + w) % w, Y = floor(cy + j), q = hypot(i, j) / r + (fb((cx + i) / 5, (cy + j) / 5, 3) - .5) * .5; if (q < 1) L.tone(X, Y, p, v0 - (i * .5 + j * .85) / r * .42 + (fb((cx + i) / 4 + 9, (cy + j) / 4, 3) - .5) * .5 - max(0, (Y - h * .42) / h) * .85); }
      for (let x = 0; x < w; x++) { let y = 0; while (y < h && !L.d[(y * w + x) * 4 + 3]) y++; for (; y < h; y++) if (!L.d[(y * w + x) * 4 + 3]) L.tone(x, y, p, .4 - y / h * .4 + (nz(x / 3, y / 3) - .5) * .3); } return L; };
    const PB = [P('7a3c78 9c4c80 c46684 ea8e84 ffbc90 ffe6b4'), P('4a2866 6a3678 944a84 c66a86 f49c88 ffd2a0'), P('1f1846 34235c 523272 7c4684 b4648a ee9c90')], b = [bank(560, 84, 8, 20, 11, PB[0]), bank(700, 88, 11, 27, 52, PB[1]), bank(860, 90, 15, 36, 97, PB[2], .42)], low = PB.map(p => p[0]);
    let isle = null, tower = null; if (wide) {
      const w = min(64, gut * .8) | 0, c = w / 2, base = 30, GR = P('1e2c3c 2c4a48 4c7050 86a058 d4cc7c'), RO = P('24163c 3e2450 653a60 98586a d48c78'); isle = new Lay(w, 86);
      for (let x = 0; x < w; x++) { const e = 1 - (abs(x - c) / (c - 1)) ** 2.2, dp = max(0, e) * 40 * (.45 + fb(x / 5, 4, 3) * 1.05); for (let y = 0; y < dp; y++) isle.tone(x, base + y, RO, .62 - (x - c) / c * .32 - y / 60 + (fb(x / 4, y / 6, 3) - .5) * .9); const g = 2 + nz(x / 2, 1) * 5; if (e > .02) for (let y = -1 - e * 2; y < min(g, dp); y++) isle.tone(x, base + y, GR, .75 - y / g * .5 + (nz(x, y) - .5) * .4 - (x - c) / c * .2); }
      for (const [o, s] of [[-.5, 5], [.55, 6], [.25, 4]]) pine(isle, c + o * c | 0, base - 1, s, P('182a3c 28484c 4c7452 90a45c e8cc84'), -1); const rx = c - 6 | 0; for (const k of [0, 5, 10]) isle.rect(rx + k, base - 13, 2, 11, RO[4]); isle.rect(rx - 1, base - 15, 14, 2, P('ffd0a0')[0]); isle.rect(rx + 1, base - 13, 12, 1, RO[1]); for (let y = base; y < 84; y++) if ((y * 5 + 3) % 7 || y < 62) { isle.put(c + 9, y, P('dff4ff')[0]); if (y < 72) isle.put(c + 10, y, P('8cc0e0')[0]); }
      // torre che buca le nuvole
      const tw = min(56, gut * .72) | 0, th = H * .74 | 0, m = tw / 2, ST = P('1c1440 32205a 543470 86507c c47c80 f8b88c ffe4b4'); tower = new Lay(tw, th); const seg = 24;
      for (let y = 10; y < th; y++) { const k = floor((y - 10) / seg), f = (y - 10) % seg, hw = min(m - 3, 8 + k * 2.1) + (f < 4 ? 3 - f * .5 : 0), ruin = nz(y / 4, 3); for (let i = -hw; i <= hw; i++) { if (i > hw - 3 * ruin && ruin > .62) continue; const a = i / hw, brick = (y % 5 === 0) || (floor(i + 40 + (floor(y / 5) % 2) * 4) % 8 === 0), arch = f > 9 && f < 21 && abs(((i + 60) % 12) - 6) < (f < 12 ? 1.5 : 2.6); if (arch) { tower.tone(m + i, y, abs(a) < .75 && rnd(k * 7 + floor((i + 60) / 12)) > .55 ? P('a85a50 ffc870') : ST, abs(a) < .75 ? .1 + (f > 15 ? .7 : 0) : .1); continue; } const moss = nz((m + i) / 5, y / 9) > .7; tower.tone(m + i, y, moss ? P('1c3040 34584c 6a8850 c0b870') : ST, .6 - a * .42 + (f < 4 ? .22 : 0) - (f === 4 || f === 5 ? .35 : 0) + (nz((m + i) / 2, y / 2) - .5) * .4 - (brick ? .16 : 0) - y / th * .12); } }
      for (let j = 0; j < 10; j++) for (const i of [-8, -3, 2, 7]) if (j > nz(i, 2) * 6) tower.rect(m + i, j, 2, 1, ST[5]);
    }
    return { sky, b, low, isle, tower, sun: [sx, sy] };
  }
  G.SKY_ART = { home, dusk };
})(typeof window === 'undefined' ? globalThis : window);
