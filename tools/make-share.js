// Disegna l'icona del sito e l'immagine delle anteprime (WhatsApp, Discord…): node tools/make-share.js
const zlib = require('zlib'), fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
globalThis.DATA = { hex: c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), mix: (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k)) };
require('../js/duel-art.js'); require('../js/sky-art.js');
const rgb = c => [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16));

// ---------- PNG ---------- ogni pixel del disegno diventa un quadrato di s pixel
function png(im, s = 1) {
  const crc = b => { let c = ~0; for (const v of b) { c ^= v; for (let k = 0; k < 8; k++) c = c >>> 1 ^ (c & 1 ? 0xedb88320 : 0); } return ~c >>> 0; };
  const part = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), l = Buffer.alloc(4), c = Buffer.alloc(4); l.writeUInt32BE(d.length); c.writeUInt32BE(crc(b)); return Buffer.concat([l, b, c]); };
  const w = im.w * s, h = im.h * s, n = w * 4 + 1, raw = Buffer.alloc(n * h);
  for (let y = 0; y < h; y++) { if (y % s) { raw[y * n] = 2; continue; } for (let x = 0; x < w; x++) for (let k = 0, i = ((y / s) * im.w + (x / s | 0)) * 4; k < 4; k++) raw[y * n + 1 + x * 4 + k] = im.d[i + k]; } // righe ripetute: filtro "su", tutto zero
  const H = Buffer.alloc(13); H.writeUInt32BE(w); H.writeUInt32BE(h, 4); H[8] = 8; H[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', H), part('IDAT', zlib.deflateSync(raw, { level: 9 })), part('IEND', Buffer.alloc(0))]);
}
const sheet = (w, h) => ({ w, h, d: new Uint8ClampedArray(w * h * 4) });
const dot = (im, x, y, c) => { if (x >= 0 && y >= 0 && x < im.w && y < im.h) im.d.set([...c, 255], (y * im.w + x) * 4); };
const lay = (im, l, X, Y) => { for (let y = 0; y < l.h; y++) for (let x = 0; x < l.w; x++) { const i = (y * l.w + x) * 4; if (l.d[i + 3]) dot(im, x + X, y + Y, l.d.subarray(i, i + 3)); } };

// ---------- icona ---------- falce di luna su un riquadro di cielo; full = senza angoli tagliati (iPhone li arrotonda da sé)
function icon(n, full) {
  const im = sheet(n, n), k = n / 16, INK = rgb('0b1230'), SKY = ['16224f', '1d2f66', '27427c'].map(rgb), M = ['c99a55', 'eccb84', 'fbeab4', 'fffbe8'].map(rgb), e = n > 16 ? 2 : 1;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const a = Math.min(x, n - 1 - x), b = Math.min(y, n - 1 - y); if (!full && a + b < e) continue;
    const X = (x + .5) / k, Y = (y + .5) / k, v = Y / 16 * 2.4 + ((x + y) % 2 ? .25 : -.05); dot(im, x, y, !full && (a < k / 2 || b < k / 2 || a + b < e + (n > 16 ? 1 : 0)) ? INK : SKY[Math.max(0, Math.min(2, v | 0))]);
    const q = Math.hypot(X - 7.6, Y - 8.2), cut = Math.hypot(X - 10.9, Y - 6.1); if (q >= 5.9 || cut < 4.7) continue;
    let t = 2.75 - (X * .45 + Y * .8 - 7) * .24; if (n > 16) { t += ((x + y) % 2 ? .22 : -.22); for (const [cx, cy, r] of [[4.4, 8.6, 1.1], [7.4, 11.9, .9], [5.2, 5.4, .7], [10.3, 12.1, .6]]) { const g = Math.hypot(X - cx, Y - cy); if (g < r) t -= 1; } } dot(im, x, y, M[Math.max(0, Math.min(3, Math.round(t)))]);
  }
  const star = (X, Y, big) => { const x = Math.floor(X * k), y = Math.floor(Y * k); dot(im, x, y, M[3]); if (big && n > 16) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(im, x + i, y + j, M[2]); };
  star(11.5, 6.5, 1); star(13.2, 3.2); star(2.6, 2.8); return im;
}
const ico = L => { const H = Buffer.alloc(6 + L.length * 16); H.writeUInt16LE(1, 2); H.writeUInt16LE(L.length, 4); let o = H.length; L.forEach(([n, b], i) => { const p = 6 + i * 16; H[p] = H[p + 1] = n; H.writeUInt16LE(1, p + 4); H.writeUInt16LE(32, p + 6); H.writeUInt32LE(b.length, p + 8); H.writeUInt32LE(o, p + 12); o += b.length; }); return Buffer.concat([H, ...L.map(l => l[1])]); };

// ---------- anteprima ---------- 400×210 ingrandito 3 volte: 1200×630
const NAME = `
######.....................................##........................
#######....................................##........................
##...##.##.##..##...##.##.##..###...#####..##.##...##.##.###...#####.
##...##.######.##...##.##########..#######.##.##...##.#######.#######
######..###.#..##...##.##..##..##.......##.##.##...##.##...##......##
#######.##.....##...##.##..##..##...######.##.##...##.##...##..######
##...##.##.....##...##.##..##..##..#######.##.##...##.##...##.#######
##...##.##.....##...##.##..##..##..##...##.##.##...##.##...##.##...##
#######.##.....#######.##..##..##..#######.##.#######.##...##.#######
######..##......###.##.##..##..##...###.##.##..###.##.##...##..###.##`.trim().split('\n');
function banner() {
  const W = 400, H = 210, hz = 128, mx = 200, R = 46, my = 60, a = SKY_ART.home(W, H, hz, mx, R, 78), im = sheet(W, H);
  lay(im, a.sky, 0, 0); lay(im, a.clouds[1], -150, 6); lay(im, a.moon, mx - (a.moon.w >> 1), my - (a.moon.h >> 1)); lay(im, a.clouds[0], -60, 78);
  lay(im, a.far, 0, hz + 2 - 62); lay(im, a.near, 0, hz + 2 - 40); lay(im, a.sea, 0, hz); lay(im, a.glint[0], 0, hz); lay(im, a.front, 0, 0);
  const s = 3, X = (W - NAME[0].length * s) >> 1, Y = 153, w = NAME[0].length * s, h = NAME.length * s, on = (x, y) => NAME[Math.floor(y / s)]?.[Math.floor(x / s)] === '#', INK = rgb('0a1230'), F = ['fffdf0', 'fff3c8', 'f8dc98', 'eec070'].map(rgb);
  for (let y = -3; y < h + 6; y++) for (let x = -3; x < w + 3; x++) { let c = null; if (on(x, y)) c = F[Math.min(3, Math.max(0, Math.floor(y / h * 3.4 + ((x + y) % 2 ? .3 : 0))))]; else for (let j = -6; j <= 3 && !c; j++) for (let i = -3; i <= 3 && !c; i++) if (on(x + i, y + j)) c = INK; if (c) dot(im, X + x, Y + y, c); }
  return im;
}
module.exports = { png };
if (require.main === module) {
  const out = (f, b) => { fs.writeFileSync(path.join(ROOT, f), b); console.log(f, (b.length / 1024).toFixed(1) + ' KB'); };
  fs.mkdirSync(path.join(ROOT, 'img'), { recursive: true });
  out('favicon.ico', ico([[16, png(icon(16))], [32, png(icon(32))], [48, png(icon(16), 3)]]));
  out('img/icona-192.png', png(icon(32), 6)); out('img/icona-apple.png', png(icon(30, true), 6)); out('img/anteprima.png', png(banner(), 3));
  if (process.argv[2]) { const f = process.argv[2], L = [icon(16), icon(32), icon(30, true)], im = sheet(110, 34); for (let i = 0; i < im.w * im.h; i++) im.d.set(i % 110 < 55 ? [240, 240, 240, 255] : [40, 40, 44, 255], i * 4); lay(im, L[0], 2, 2); lay(im, L[1], 20, 1); lay(im, L[1], 57, 1); lay(im, L[0], 92, 2); fs.writeFileSync(f, png(im, 8)); }
}
