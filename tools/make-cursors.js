// Disegna i cursori del sito in img/cursori: node tools/make-cursors.js
// Ognuno è 16×16 punti, mostrato a 32 pixel; la versione @2x serve agli schermi ad alta densità.
const fs = require('fs'), path = require('path'), { png } = require('./make-share.js'), DIR = path.join(__dirname, '../img/cursori');
const INK = { k: '0b1230', w: 'fffbe8', s: 'e6cf9c', y: 'f4c552', o: 'c98f35', b: '9fd0e6', r: 'd2453b', d: '8e2a34', m: 'fbe3a0', n: 'd9ad68' };
const ART = {
  freccia: `
kk
kwk
kwwk
kwwwk
kwwwwk
kwwwwwk
kwwwwwwk.kkkk
kwwwwwwkkwmmmkk
kwwwwwwkwwmnnmk
kwwwkkkwwmmnnmmk
kwwk..kwmmmmmmmk
kwk...kmnnmmmnmk
kk....kmnnmmmmnk
.......kmmmnmnk
.......kkmmmnkk
.........kkkk`,
  mano: `
.....kk
....kwwk
....kwwk
....kwwk
....kwwkkk
....kwwkwwkkk
.kk.kwwkwwkwwkk
kwwkkwwwwwwwkwwk
kwwwkwwwwwwwwwwk
.kwwkwwwwwwwwwwk
..kwwwwwwwwwwwsk
..kwwwwwwwwwwsk
...kwwwwwwwwssk
....kyyyyyyyok
....kyyyyyyook
....kkkkkkkkkk`,
  pugno: `


....kkkkkkkk
...kwwkwwkwwkk
...kwwkwwkwwkwk
.kkkwwkwwkwwkwk
kwwkwwwwwwwwwwk
kwwwwwwwwwwwwwk
kwwwwwwwwwwwwsk
.kwwwwwwwwwwssk
..kwwwwwwwwssk
...kyyyyyyyok
...kyyyyyyook
...kkkkkkkkkk`,
  testo: `
....kkkkkkkk
....kwwkkwwk
....kkkwwkkk
......kwwk
......kwwk
......kwwk
......kwwk
......kyyk
......kyyk
......kwwk
......kwwk
......kwwk
......kwwk
....kkkwwkkk
....kwwkkwwk
....kkkkkkkk`,
  lente: `
....kkkkk
..kkyyyyykk
.kyykkkkkyyk
.kyk.....kyk
kyk.bb....kyk
kyk.b.....kyk
kyk.......kok
kyk.......kok
.kyk.....kok
.kyykkkkkook
..kkyyoookkwk
....kkkkk.kwwk
...........kwwk
............kwsk
.............ksk
..............kk`,
  regola: `



....kk....kk
...kwk....kwk
..kwwkkkkkkwwk
.kwwwkyyyykwwwk
kwwwwkywyykwwwwk
.kwwwkyyyokwwwk
..kwwkkkkkkwwk
...kwk....kwk
....kk....kk`,
};
const make = s => { const im = { w: 16, h: 16, d: new Uint8ClampedArray(1024) }; s.slice(1).split('\n').forEach((r, y) => [...r].forEach((c, x) => put(im, x, y, INK[c]))); return im; };
const put = (im, x, y, c) => { if (c) im.d.set([0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)).concat(255), (y * 16 + x) * 4); };
// Luna sbarrata: non disponibile.
const no = { w: 16, h: 16, d: new Uint8ClampedArray(1024) };
for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const a = x - 7.5, b = y - 7.5, r = Math.hypot(a, b), t = Math.abs(a - b); if (r < 7.9) put(no, x, y, r > 7 ? INK.k : r > 5 ? (a + b > 5 ? INK.d : INK.r) : t < 1.5 ? INK.r : t < 2.5 ? INK.k : r > 4.3 ? INK.k : a > b ? INK.y : INK.s); }
const ALL = { ...Object.fromEntries(Object.entries(ART).map(([k, s]) => [k, make(s)])), vietato: no };
fs.mkdirSync(DIR, { recursive: true }); for (const k in ALL) { fs.writeFileSync(path.join(DIR, k + '.png'), png(ALL[k], 2)); fs.writeFileSync(path.join(DIR, k + '@2x.png'), png(ALL[k], 4)); }
if (process.argv[2]) { const L = Object.values(ALL), W = L.length * 18 + 2, im = { w: W, h: 40, d: new Uint8ClampedArray(W * 160) }; for (let i = 0; i < W * 40; i++) im.d.set(i < W * 20 ? [230, 236, 236, 255] : [24, 72, 110, 255], i * 4); L.forEach((l, n) => { for (const oy of [2, 22]) for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (l.d[(y * 16 + x) * 4 + 3]) im.d.set(l.d.subarray((y * 16 + x) * 4, (y * 16 + x) * 4 + 4), ((y + oy) * W + x + 2 + n * 18) * 4); }); fs.writeFileSync(process.argv[2], png(im, 8)); }
