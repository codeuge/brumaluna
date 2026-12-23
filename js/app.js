// Interfaccia: menu squadre e regia dello scontro.
{
  const { D, DEX, EL, TERA, ICONS, ST, NATURE, NOMI, misses, nome, hex, mix } = DATA, $ = i => document.getElementById(i), NAMES = ['Squadra Kyogre', 'Squadra Groudon'], CLS = ['lag', 'cor'];
  const KEY = 'brumaluna-v4'; let calm = SETTINGS.calm;
  // Spazio occupato da notch e barre del telefono, in pixel (vedi --st e simili in style.css).
  const safe = k => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(k)) || 0;
  const bmp = p => { const c = document.createElement('canvas'); c.width = p.w; c.height = p.h; c.getContext('2d').putImageData(new ImageData(p.data, p.w, p.h), 0, 0); return c; };
  // Segnaposto per quando l'immagine manca o non è ancora arrivata.
  const none = [92, 128].map(z => { const c = document.createElement('canvas'); c.width = c.height = z; const g = c.getContext('2d'); g.fillStyle = '#14263a33'; g.beginPath(); g.arc(z / 2, z * .62, z * .36, 0, 7); g.fill(); g.fillStyle = '#fffdf5'; g.font = `${z * .6}px 'Jersey 15', monospace`; g.textAlign = 'center'; g.fillText('?', z / 2, z * .78); return c; });
  // La forma teracristallizzata è l'immagine del Pokémon con riflessi del colore del teratipo.
  const glow = (im, tera) => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .38; g.fillStyle = (TERA[tera] || EL.Normal).c; g.fillRect(0, 0, c.width, c.height); g.globalAlpha = .3; g.fillStyle = '#fff'; for (let i = -c.height; i < c.width; i += 22) { g.beginPath(); g.moveTo(i, c.height); g.lineTo(i + c.height, 0); g.lineTo(i + c.height + 6, 0); g.lineTo(i + 6, c.height); g.fill(); } return c; };
  // base: la forma con cui entra in campo chi poi si trasforma.
  const spr = (id, back, z, tera, base) => { const s = D[id]; const p0 = base && (base === 2 && s.pic1 || s.pic0); if (p0) return back ? p0.back : p0.front; if (!s.pic) return none[+back]; const im = back ? s.pic.back : s.pic.front, k = back + (tera || s.els[0]); return z ? s.pic[k] || (s.pic[k] = glow(im, tera || s.els[0])) : im; };
  const cv = (id, z, tera, base) => `<canvas width="92" height="92" data-s="${id}" ${base ? 'data-b="1"' : ''} ${z ? `data-z="1" data-t="${tera || ''}"` : ''} aria-hidden="true"></canvas>`;
  const paint = root => root.querySelectorAll('canvas[data-s]').forEach(c => c.getContext('2d').drawImage(spr(+c.dataset.s, false, !!c.dataset.z, c.dataset.t, !!c.dataset.b), 0, 0));
  // Etichetta di un tipo: simbolo ufficiale e nome, oppure solo il simbolo.
  const badge = (t, bare, m) => `<span class="el${bare ? ' bare' : ''}"${m == null ? '' : ` data-tip="type:${t}:${m}"`} style="background:${TERA[t].c}" title="${TERA[t].n}"><img src="${ICONS}${TERA[t].i}.png" alt="${bare ? TERA[t].n : ''}" width="20" height="20">${bare ? '' : `<b>${TERA[t].n}</b>`}</span>`;
  const els = (a, bare, m) => `<div class="els">${a.map(e => badge(e, bare, m)).join('')}</div>`;

  const empty = () => ({ m: [], ace: -1 });
  const okTeam = t => t && Array.isArray(t.m) && t.m.length <= 6 && t.m.every(x => D[x.id] && D[x.id].builds[x.b]);
  let S = { T: [empty(), empty()], on: 0, sel: null, look: null, X: [], N: NOMI };

  // ---------- Pokémon importati (S.X) ----------
  const picture = (url, size) => new Promise(ok => {
    const go = cors => {
      const im = new Image(); if (cors) im.crossOrigin = 'anonymous';
      im.onerror = () => (cors ? go(false) : ok(null));
      im.onload = () => {
        const w = im.naturalWidth, h = im.naturalHeight; if (!w || !h) return ok(null);
        const f = Math.min(1, 256 / Math.max(w, h)), a = document.createElement('canvas'); a.width = Math.max(1, w * f | 0); a.height = Math.max(1, h * f | 0); const ax = a.getContext('2d'); ax.drawImage(im, 0, 0, a.width, a.height);
        let x0 = 0, y0 = 0, x1 = a.width, y1 = a.height;
        try { // toglie il bordo trasparente, così i piedi toccano terra
          const d = ax.getImageData(0, 0, a.width, a.height).data; let l = x1, t = y1, r = -1, b = -1;
          for (let y = 0; y < a.height; y++) for (let x = 0; x < a.width; x++) if (d[(y * a.width + x) * 4 + 3] > 20) { l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y); }
          if (r >= 0) { x0 = l; y0 = t; x1 = r + 1; y1 = b + 1; }
        } catch (e) { /* immagine senza CORS: si usa intera */ }
        const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'), k = Math.min(size / (x1 - x0), size / (y1 - y0), size > 92 ? 1.6 : 1), W = (x1 - x0) * k, H = (y1 - y0) * k;
        g.imageSmoothingEnabled = k < 1; g.drawImage(a, x0, y0, x1 - x0, y1 - y0, Math.round((size - W) / 2), Math.round(size - H), W, H); ok(c);
      };
      im.src = url;
    }; go(true);
  });
  const pair = async (f, b) => { const [front, back] = await Promise.all([picture(f, 92), picture(b || f, 128)]); return front && { front, back: back || front }; };
  const dress = async (c, m) => { const i = m.images || {}, U = API.SPRITES, [a, b, d] = await Promise.all([i.front && pair(i.front, i.back), ...[c.from, c.from && c.from.mid].map(f => f && pair(`${U}${f.id}.png`, `${U}back/${f.id}.png`))]); if (a) c.pic = a; if (b) c.pic0 = b; if (d) c.pic1 = d; };
  const setExt = X => { const L = X.map((m, i) => IMPORT.toCreature(m, i)); D.length = 0; D.push(...L); return Promise.all(L.map((c, i) => dress(c, X[i]))); };
  const load = d => {
    if (!d || !Array.isArray(d.X) || !Array.isArray(d.T)) return;
    // Si tengono solo i Pokémon in squadra: gli altri si riscaricano, con i set aggiornati, quando servono.
    const used = [...new Set(d.T.flatMap(t => t.m.map(m => m.id)))]; d.T.forEach(t => t.m.forEach(m => Object.assign(m, { id: used.indexOf(m.id), b: 0 }))); d.look = Math.max(0, used.indexOf(d.look)); d.X = used.map(i => d.X[i]);
    const pics = setExt(d.X); if (d.T.length !== 2 || !d.T.every(okTeam)) d.T = [empty(), empty()];
    for (const k in NOMI) for (const [id, n] of Object.entries((d.N || {})[k] || {})) NOMI[k][id] = API.clean(n, 40);
    if (!d.tera) d.T.forEach(t => (t.ace = -1)); // prima la Tera si assegnava da sola
    S = { tera: 1, T: d.T, on: d.on ? 1 : 0, sel: d.sel, look: D[d.look] ? d.look : D.length ? 0 : null, X: d.X, N: NOMI }; pics.then(() => { if (S.X !== d.X) return; draw(); const old = S.X.filter(m => (DATA.start(m.species) ? m.v !== 2 : m.sets.some(s => DATA.morph(s.item)))).map(m => m.key); if (old.length) busy(() => bring(old)); });
  };
  try { load(JSON.parse(localStorage.getItem(KEY))); } catch (e) { D.length = 0; /* memoria assente o rovinata: si parte da zero */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* idem */ } };
  const cur = () => S.sel == null ? null : S.T[owner()].m[S.sel];

  let was = [[], []], shown = null;
  // Nella barra ogni sprite riempie la sua casella: si toglie il vuoto attorno e i più piccoli si ingrandiscono di un numero intero di volte, senza sfocarsi.
  const snug = c => {
    const g = c.getContext('2d'), w = c.width, h = c.height; let p; try { p = g.getImageData(0, 0, w, h).data; } catch (e) { return; }
    let l = w, r = -1, t = h, b = -1; for (let i = 3; i < p.length; i += 4) if (p[i] > 20) { const n = i >> 2, x = n % w, y = n / w | 0; if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y; }
    if (r < 0) return; const a = r - l + 1, o = b - t + 1, k = Math.max(1, Math.floor(w / Math.max(a, o))), q = document.createElement('canvas'); q.width = a; q.height = o; q.getContext('2d').drawImage(c, l, t, a, o, 0, 0, a, o);
    g.clearRect(0, 0, w, h); g.imageSmoothingEnabled = false; g.drawImage(q, (w - a * k) >> 1, (h - o * k) >> 1, a * k, o * k);
  };
  const X = '<em class="x"></em>';
  // Sul telefono ogni squadra sta in una riga: caselle piccole, + per aggiungere e − per togliere.
  const slim = matchMedia('(max-width:760px)'); slim.addEventListener('change', () => teams());
  function teams() {
    // Le squadre si ridisegnano a ogni modifica: chi usa la tastiera deve ritrovarsi dov'era.
    const f = document.activeElement, box = f && f.closest('.team,#dock [data-side]'), at = box && (f.dataset.i ? `[data-i="${f.dataset.i}"]` : f.dataset.a ? `[data-a="${f.dataset.a}"]` : '.who');
    S.T.forEach((t, s) => {
      const e = $('t' + s); e.classList.toggle('on', S.on === s);
      e.innerHTML = `<div class="top"><h2>${NAMES[s]}</h2><button data-a="rnd">Casuale</button><button data-a="clr" ${t.m.length ? '' : 'disabled'}>Svuota</button></div><div class="slots">` + [0, 1, 2, 3, 4, 5].map(i => { const m = t.m[i]; return m ? `<button class="slot full${owner() === s && S.sel === i ? ' sel' : ''}${was[s].includes(D[m.id].key) ? '' : ' pop'}" style="--i:${i}" data-i="${i}" aria-label="${slim.matches ? 'Scheda di' : 'Togli'} ${D[m.id].n}, posto ${i + 1}">${t.ace === i ? '<i>Tera</i>' : ''}${cv(m.id, t.ace === i, D[m.id].builds[m.b].tera)}<span>${D[m.id].n}</span>${X}</button>` : `<button class="slot" data-i="${i}">Aggiungi</button>`; }).join('') + `<button class="pm" data-a="add" aria-label="Aggiungi alla ${team(s)}" ${t.m.length < 6 ? '' : 'disabled'}></button><button class="pm less" data-a="cut" aria-label="Togli dalla ${team(s)}" ${t.m.length ? '' : 'disabled'}></button></div>`; paint(e); if (slim.matches) e.querySelectorAll('canvas').forEach(snug); was[s] = t.m.map(m => D[m.id].key);
      const d = $('dock').querySelector(`[data-side="${s}"]`); d.classList.toggle('on', S.on === s); const name = NAMES[s].split(' ')[1];
      d.innerHTML = `<button class="who" aria-pressed="${S.on === s}" aria-label="Aggiungi alla ${NAMES[s].replace('S', 's')}, ${t.m.length} su 6"><b>${name}</b><span>${t.m.length}/6</span></button><div class="row">` + [0, 1, 2, 3, 4, 5].map(i => { const m = t.m[i]; return m ? `<button data-i="${i}" class="${owner() === s && S.sel === i ? 'sel' : ''}${t.ace === i ? ' ace' : ''}" aria-label="Togli ${D[m.id].n}, posto ${i + 1}">${cv(m.id)}${X}</button>` : '<i></i>'; }).join('') + '</div>'; paint(d); d.querySelectorAll('canvas').forEach(snug);
    });
    if (at) { const b = box.querySelector(at) || box.querySelector('.who,.slot'); if (b) b.focus({ preventScroll: true }); }
    const miss = S.T.findIndex(t => !t.m.length); $('sim').disabled = $('sim2').disabled = miss >= 0;
    $('hint').textContent = miss < 0 ? '' : S.T.every(t => !t.m.length) ? 'Scegli almeno un Pokémon per squadra.' : `Scegli almeno un Pokémon per la ${NAMES[miss].replace("S", "s")}.`; // si vede solo passando sul pulsante spento
  }
  // Il catalogo si costruisce una volta sola; poi cambiano solo i colori e i filtri.
  let C = [], tiles = [], F = '', GEN = 0;
  // Generazione in cui è comparsa la forma (Rattata di Alola: settima). Le poche varianti ignote al motore si riconoscono dal nome, o seguono la specie.
  const LAST = [151, 251, 386, 493, 649, 721, 809, 905], born = x => { const s = DEX.species.get(x.name); if (s.exists && s.gen) return s.gen; const k = [[/paldea|mega/, 9], [/galar|world-cap/, 8], [/alola|totem|-cap$|power-construct/, 7]].find(r => r[0].test(x.name)); if (k) return k[1]; const i = LAST.findIndex(n => x.num <= n); return i < 0 ? 9 : i + 1; };
  // Le caselle compaiono, una dopo l'altra, quando entrano nello schermo.
  const eye = new IntersectionObserver(L => L.filter(e => e.isIntersecting).forEach((e, i) => { e.target.style.setProperty('--d', Math.min(i * 28, 340) + 'ms'); e.target.classList.add('seen'); eye.unobserve(e.target); }), { rootMargin: '0px 0px 60px' });
  function shelf(L) {
    L.forEach(x => (x.gen = born(x))); C = L; $('grid').innerHTML = L.map(x => `<button data-n="${x.name}" style="--t:${EL[x.types[0]].c}"><img src="${API.SPRITES}${x.id}.png" data-base="${x.num}" alt="" width="96" height="96" loading="lazy"><span>${API.title(x.name)}</span>${els(x.types, 1)}<em></em></button>`).join('') + '<p hidden>Nessun Pokémon con questi filtri.</p>'; tiles = [...$('grid').querySelectorAll('button')]; tiles.forEach(t => eye.observe(t));
  }
  $('grid').addEventListener('load', e => { if (e.target.tagName === 'IMG') e.target.classList.add('ok'); }, true);
  // Le poche forme senza immagine propria usano quella della specie.
  $('grid').addEventListener('error', e => { const i = e.target; if (i.dataset && i.dataset.base) { i.src = `${API.SPRITES}${i.dataset.base}.png`; delete i.dataset.base; } }, true);
  function grid() {
    if (!C.length) return; const q = API.slug($('q').value), n = /^\d+$/.test(q) ? +q : 0, f = F, [t0, t1] = S.T.map(t => new Set(t.m.map(m => D[m.id].key))), inn = S.on ? t1 : t0, look = D[S.look] && D[S.look].key; let shown = 0;
    C.forEach((x, i) => { const ok = (!q || (n ? x.num === n : x.name.includes(q))) && (!f || x.types.includes(f)) && (!GEN || x.gen === GEN); tiles[i].hidden = !ok; shown += ok; const k = tiles[i].classList; k.toggle('look', x.name === look); k.toggle('in', inn.has(x.name)); k.toggle('t0', t0.has(x.name)); k.toggle('t1', t1.has(x.name)); });
    $('count').textContent = shown === C.length ? `${shown}` : `${shown} di ${C.length}`;
    $('grid').lastElementChild.hidden = shown > 0;
  }
  // Le parti della scheda di un Pokémon, usate dal menu e dall'asta.
  function sheet(s, { tera = true } = {}) {
    const B = s.builds[0], v = ENG.stats(s, 0);
    const view = (t, c, x) => `<div>${c.replace('<canvas', `<canvas data-tip="${t}"`)}<span data-tip="${t}">${x}</span></div>`;
    const tip = (t, x) => `<span class="tip" tabindex="0" data-tip="${t}">${x}</span>`; const N = DEX.natures.get(B.nature), K = { Physical: 'Fisico', Special: 'Speciale', Status: 'Stato' }, src = S.X[s.id].source, evs = Object.entries(B.evs).filter(e => e[1]).map(([k, x]) => `${x} ${ST[k]}`).join(', ');
    return {
      head: `<div class="top"><h2>${s.n}</h2>${els(s.els, false, s.id)}</div><p class="d">${s.d || ''}</p>`,
      pair: `<div class="pair">${s.from ? view(`form:from:${s.id}`, cv(s.id, 0, '', 1), 'Inizio') + view(`form:now:${s.id}`, cv(s.id), 'In battaglia') : view(`form:base:${s.id}`, cv(s.id), 'Base') + (tera ? view(`tera:${B.tera}`, cv(s.id, 1, B.tera), `Tera ${TERA[B.tera].n}`) : '')}</div>`,
      moves: `<ul class="mv">${B.moves.map(k => { const x = DEX.moves.get(k); return `<li data-tip="move:${x.id}">${badge(x.type, false, '')}<b tabindex="0">${nome('moves', x.id)}</b><small><span data-tip="cat:${x.category}">${K[x.category]}</span><span data-tip="pow:${x.id}:${s.id}">${x.basePower > 1 ? x.basePower : '–'}</span><span data-tip="acc:${x.id}">${x.accuracy === true ? '–' : x.accuracy + '%'}</span></small></li>`; }).join('')}</ul>`,
      data: `<dl>${[['Abilità', tip('abil:' + B.ability, nome('abilities', B.ability)) + (s.from && s.from.after !== B.ability ? `, poi ${tip('abil:' + s.from.after, nome('abilities', s.from.after))}` : '')], ['Strumento', tip(`item:${B.item || ''}:${s.id}`, B.item ? nome('items', B.item) : 'nessuno')], ['Natura', tip('nature:' + B.nature, NATURE[B.nature] || B.nature)]].map(([k, x]) => `<dt>${k}</dt><dd>${x}</dd>`).join('')}</dl>`,
      note: `${src === 'smogon' ? '<p class="src"><small data-tip="src:smogon">Set da <a href="https://www.smogon.com/dex/" target="_blank" rel="noopener">Smogon</a>.</small>' : `<p class="src"><small${src === 'learnset' ? ' data-tip="src:learnset"' : ''}>${src === 'learnset' ? 'Nessun set su Smogon: mosse che impara.' : '&nbsp;'}</small>`}
      <small data-tip="iv">Livello 50, IV 31 in tutte le statistiche</small><small data-tip="ev">EV: ${evs}</small></p>`,
      stats: `<div>${Object.keys(ST).map(k => `<div class="stat${N.plus === k ? ' su' : N.minus === k ? ' giu' : ''}" data-tip="stat:${k}:${s.id}"><span>${ST[k]}</span><b>${v[k]}</b><div><i style="width:${Math.min(100, v[k] / (k === 'hp' ? 2.6 : 2.2))}%"></i></div></div>`).join('')}<div class="stat bst" data-tip="bst"><span>BST</span><b>${s.st.reduce((a, b) => a + b, 0)}</b></div></div>`,
    };
  }
  function info() {
    $('info').className = S.look == null ? 'idle' : D[S.look].key === shown ? '' : 'fresh'; if (S.look == null) { shown = null; $('info').innerHTML = '<p>Clicca un Pokémon per aggiungerlo alla squadra, cliccalo ancora per toglierlo. Puoi anche trascinarlo.</p>'; return; } shown = D[S.look].key;
    const s = D[S.look], m = cur(), mine = m && m.id === S.look, T = S.T[owner()], h = sheet(s);
    $('info').innerHTML = h.head + h.pair + h.moves + h.data + h.note + h.stats + `<div class="acts">${mine ? `<button data-a="ace" aria-pressed="${T.ace === S.sel}" ${s.from ? 'disabled title="Chi si trasforma non può teracristallizzare"' : T.ace === S.sel ? 'title="Clicca per toglierla"' : ''}>${s.from ? 'Niente Tera' : T.ace === S.sel ? 'Userà la Tera' : 'Assegna Tera'}</button><button data-a="del">Togli</button>` : `<button class="add" data-a="add">${T.m.length < 6 ? 'Aggiungi a ' + NAMES[S.on].split(' ')[1] : swap === S.look ? 'Annulla sostituzione' : 'Sostituisci un compagno'}</button>`}</div>`;
    paint($('info')); fit();
  }
  // La scheda ha un’altezza fissa: i testi troppo lunghi si rimpiccioliscono quanto basta per stare nel loro spazio.
  function fit(root = $('info')) {
    for (const e of root.querySelectorAll('.top h2,.d,.mv li>b,dd,.src small')) { e.style.fontSize = ''; let z = parseFloat(getComputedStyle(e).fontSize); while (z > 12 && (e.matches('.d') ? e.scrollHeight > e.clientHeight + 1 : e.scrollWidth > e.clientWidth)) e.style.fontSize = --z + 'px'; }
  }
  // Lugia vola davanti alla luna: è lo sprite animato di PokéAPI, compare solo se si riesce a scaricarlo.
  $('lugia').onload = e => { e.target.hidden = false; }; const gif = (n, still) => `${API.SPRITES}versions/generation-v/black-white/${still ? '' : 'animated/'}${n}.${still ? 'png' : 'gif'}`; $('lugia').src = gif(249, calm);
  document.fonts.ready.then(() => fit()); addEventListener('resize', () => fit());
  // La Tera si assegna solo a mano (ace = -1: nessuno). Chi porta una megapietra non può usarla.
  const ace = T => { const ok = i => T.m[i] && !D[T.m[i].id].from; if (!ok(T.ace)) T.ace = -1; };
  // La scheda mostra S.look come membro della squadra owner(): quella su cui è passato il mouse (view) o, se no, quella attiva.
  let view = null;
  const owner = () => (view != null && S.T[view].m.some(m => m.id === S.look) ? view : S.on), pick = () => { const i = S.T[owner()].m.findIndex(m => m.id === S.look); S.sel = i < 0 ? null : i; };
  // Passando su un compagno si vede la sua scheda, senza ridisegnare le squadre e senza cambiare quella attiva.
  function peek(s, i) {
    const m = S.T[s].m[i]; if (!m || swap != null || S.look === m.id && owner() === s) return; S.look = m.id; view = s; pick();
    document.querySelectorAll('.slot.sel,#dock .sel').forEach(x => x.classList.remove('sel')); document.querySelectorAll(`#t${s} [data-i="${i}"],#dock [data-side="${s}"] [data-i="${i}"]`).forEach(x => x.classList.add('sel')); grid(); info(); save();
  }
  const draw = () => { pick(); S.T.forEach(ace); if (swap != null && S.T[S.on].m.length < 6) swap = null; document.body.classList.toggle('swap', swap != null); teams(); grid(); info(); save(); };

  // ---------- Comporre le squadre ----------
  // swap = Pokémon in attesa di un posto quando la squadra è piena.
  let swap = null;
  // Ogni modifica passa da qui: la Tera segue il suo Pokémon e, se c'è un messaggio, si può annullare.
  function change(f, text) {
    const old = JSON.stringify(S.T), on = S.on, look = S.look, star = S.T.map(t => t.m[t.ace]); swap = null; view = null; f();
    S.T.forEach((t, s) => { t.ace = star[s] ? t.m.indexOf(star[s]) : -1; }); draw();
    tell(text || '', false, text && ['Annulla', () => { S.T = JSON.parse(old); S.on = on; S.look = look; swap = null; draw(); tell(''); }]);
  }
  const drop = (s, i) => { const m = S.T[s].m[i]; if (m) change(() => S.T[s].m.splice(i, 1), `${D[m.id].n} tolto dalla ${team(s)}.`); };
  const team = s => NAMES[s].replace('S', 's'), stop = () => { swap = null; draw(); tell(''); };
  // Mette un Pokémon nella squadra s, al posto j se indicato. Se è piena chiede chi sostituire.
  function put(id, s, j) {
    const T = S.T[s], old = T.m[j]; S.on = s; S.look = id; view = null;
    if (T.m.some(m => m.id === id)) { draw(); tell(`${D[id].n} è già nella ${team(s)}.`); return; }
    if (old) { change(() => { T.m[j] = { id, b: 0 }; }, `${D[id].n} al posto di ${D[old.id].n}.`); return; }
    if (T.m.length < 6) { change(() => T.m.push({ id, b: 0 })); return; }
    swap = id; draw(); tell(`${NAMES[s]} piena: clicca chi sostituire con ${D[id].n}.`, false, ['Annulla', stop], true);
  }
  // Sposta un compagno: su un altro si scambiano di posto, su una casella libera ci va, fuori dalle squadre esce.
  function move(s, i, to, j) {
    const A = S.T[s].m, B = S.T[to].m, a = A[i], b = B[j]; if (!a) return;
    if (s === to) { if (i === j || j == null) return; S.look = a.id; S.on = s; change(() => { if (b) { A[i] = b; A[j] = a; } else A.push(A.splice(i, 1)[0]); }); return; }
    if (B.some((m, k) => m.id === a.id && k !== j) || b && A.some((m, k) => m.id === b.id && k !== i)) { tell('Una squadra non può avere due volte lo stesso Pokémon.'); return; }
    if (!b && B.length > 5) { tell(`${NAMES[to]} piena: trascinalo su chi vuoi scambiare.`); return; }
    S.look = a.id; S.on = to; change(() => { if (b) { A[i] = b; B[j] = a; } else { A.splice(i, 1); B.push(a); } });
  }
  // Clic su una casella: toglie il Pokémon, o lo sostituisce se si sta scegliendo chi. Col dito, e sul telefono, mostra la scheda.
  function slot(s, i, x) {
    const m = S.T[s].m[i]; if (swap != null && s === S.on && m && !(x && touch)) { put(swap, s, i); return; }
    if (m && (x || !touch && !slim.matches)) { drop(s, i); return; }
    if (swap != null) { swap = null; tell(''); } S.on = s; view = null; if (m) S.look = m.id; draw();
  }
  $('types').innerHTML = Object.keys(EL).map(k => `<button data-t="${k}" style="--t:${EL[k].c}" aria-pressed="false" aria-label="${EL[k].n}" title="${EL[k].n}"><img src="${ICONS}${EL[k].i}.png" alt=""></button>`).join('');
  // Filtrando da metà elenco si torna al suo inizio.
  const shelfTop = document.querySelector('#pick .cat'); // sul telefono la scheda sta sopra il catalogo: si scorre fino al catalogo, non alla scheda
  const bar = shelfTop.querySelector('.bar'), stuck = () => bar.classList.toggle('stuck', shelfTop.getBoundingClientRect().top < safe('--st')); addEventListener('scroll', stuck, { passive: true });
  const filter = () => { grid(); const y = shelfTop.getBoundingClientRect().top + scrollY - safe('--st'); if (scrollY > y) scrollTo(0, y); };
  $('q').oninput = filter;
  $('gens').innerHTML = '<span>Gen</span>' + LAST.concat(0).map((_, i) => `<button data-g="${i + 1}" aria-pressed="false" aria-label="Generazione ${i + 1}" title="Generazione ${i + 1}">${i + 1}</button>`).join('');
  $('gens').onclick = e => { const b = e.target.closest('button'); if (!b) return; GEN = GEN === +b.dataset.g ? 0 : +b.dataset.g; for (const x of $('gens').querySelectorAll('button')) x.setAttribute('aria-pressed', +x.dataset.g === GEN); filter(); };
  $('types').onclick = e => { const b = e.target.closest('button'); if (!b) return; F = F === b.dataset.t ? '' : b.dataset.t; $('types').classList.toggle('pick', !!F); for (const x of $('types').children) x.setAttribute('aria-pressed', x.dataset.t === F); filter(); };
  [0, 1].forEach(s => ($('t' + s).onclick = e => {
    const b = e.target.closest('button'), a = b && b.dataset.a;
    if (a === 'rnd') { S.on = s; view = null; random(s); } else if (a === 'clr') { S.on = s; change(() => { S.T[s].m = []; }, `${NAMES[s]} svuotata.`); }
    else if (a === 'cut') cut(s);
    else { const free = b && !b.classList.contains('full'); slot(s, b && b.dataset.i ? +b.dataset.i : -1, e.target.closest('.x')); if (free) { shelfTop.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); if (matchMedia('(hover:hover)').matches) $('q').focus({ preventScroll: true }); } }
  }));
  // Popup per togliere uno o più compagni: ogni tocco ne toglie uno, alla chiusura si può annullare tutto insieme.
  const CUT = $('cut'); let gone = null;
  const cuts = () => { const s = gone.s, L = S.T[s].m; CUT.querySelector('ul').innerHTML = L.map((m, i) => `<li><button class="slot full" data-i="${i}" aria-label="Togli ${D[m.id].n}">${S.T[s].ace === i ? '<i>Tera</i>' : ''}${cv(m.id, S.T[s].ace === i, D[m.id].builds[m.b].tera)}<span>${D[m.id].n}</span>${X}</button></li>`).join('') + '<li class="void"></li>'.repeat(6 - L.length); $('cut-n').textContent = L.length + '/6'; paint(CUT); };
  function cut(s) { if (swap != null) stop(); gone = { s, old: JSON.stringify(S.T), on: S.on, look: S.look, names: [] }; CUT.className = 'pop ' + CLS[s]; $('cut-t').textContent = NAMES[s]; cuts(); CUT.showModal(); }
  CUT.addEventListener('click', e => {
    if (e.target === CUT || e.target.closest('.shut')) { CUT.close(); return; } const b = e.target.closest('[data-i]'); if (!b) return; const i = +b.dataset.i, s = gone.s;
    gone.names.push(D[S.T[s].m[i].id].n); change(() => S.T[s].m.splice(i, 1)); if (!S.T[s].m.length) { CUT.close(); return; } cuts(); CUT.querySelectorAll('[data-i]')[Math.min(i, S.T[s].m.length - 1)].focus({ preventScroll: true });
  });
  CUT.addEventListener('close', () => {
    const { s, old, on, look, names } = gone, b = $('t' + s).querySelector('[data-a=cut]:enabled') || $('t' + s).querySelector('[data-a=add]'); b.focus({ preventScroll: true }); if (!names.length) return;
    tell(names.length > 1 ? `${names.length} Pokémon tolti dalla ${team(s)}.` : `${names[0]} tolto dalla ${team(s)}.`, false, ['Annulla', () => { S.T = JSON.parse(old); S.on = on; S.look = look; swap = null; draw(); tell(''); }]);
  });
  // Procura i dati di un Pokémon del catalogo (la prima volta si scaricano), poi lo passa a f.
  function take(n, f) {
    const have = D.findIndex(c => c.key === n), used = S.T.some(t => t.m.some(m => m.id === have)), b = tiles[C.findIndex(x => x.name === n)];
    if (have >= 0 && (used || Date.now() - S.X[have].at < API.DAY)) { f(have); return; }
    if (b.classList.contains('load')) return; b.classList.add('load'); tell(`Scarico ${API.title(n)}…`, true);
    busy(async () => { try { const { ids, r } = await bring([n]); if (!ids.length) throw new Error(r.errors[0]); f(ids[0]); if (offline(r) && swap == null) tell(offline(r)); } finally { b.classList.remove('load'); } });
  }
  // Un clic aggiunge il Pokémon alla squadra attiva, un altro clic lo toglie.
  $('grid').onclick = e => {
    const b = e.target.closest('button'); if (!b || !b.dataset.n) return; const s = S.on, i = S.T[s].m.findIndex(m => D[m.id].key === b.dataset.n);
    if (i >= 0) { S.look = S.T[s].m[i].id; drop(s, i); } else take(b.dataset.n, id => put(id, s));
  };
  $('info').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const T = S.T[owner()];
    if (b.dataset.a === 'add') { if (swap === S.look) stop(); else put(S.look, S.on); } else if (b.dataset.a === 'ace') { T.ace = T.ace === S.sel ? -1 : S.sel; draw(); } else if (b.dataset.a === 'del') drop(owner(), S.sel);
  };
  addEventListener('keydown', e => {
    if ($('menu').hidden) return; if (e.key === 'Escape' && swap != null) stop();
    const b = (e.key === 'Delete' || e.key === 'Backspace') && e.target.closest('.slot.full,#dock [data-i]'); if (b) { e.preventDefault(); drop(side(b), +b.dataset.i); }
  });
  // Trascinare col mouse: dal catalogo a una squadra, fra le caselle, fra le squadre, o fuori per togliere.
  let drag = null, touch = false, soon;
  addEventListener('pointerdown', e => { touch = e.pointerType === 'touch'; }, true);
  const over = e => { const b = e.target.closest('.slot.full,#dock .row button'); clearTimeout(soon); if (b && !drag && !touch) soon = setTimeout(() => { if (b.isConnected) peek(side(b), +b.dataset.i); }, 70); };
  $('menu').addEventListener('pointerover', over); $('menu').addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) over(e); });
  const side = e => { const b = e && e.closest('.team,#dock [data-side]'); return b ? b.dataset.side ? +b.dataset.side : +b.id[1] : null; };
  const under = e => { const x = document.elementFromPoint(e.clientX, e.clientY), s = side(x), b = s != null && x.closest('[data-i]'); return { s, j: b ? +b.dataset.i : null, el: s != null && (b || x.closest('.team,[data-side]')) }; };
  const release = () => { if (!drag) return; if (drag.g) drag.g.remove(); document.querySelectorAll('.over').forEach(x => x.classList.remove('over')); document.body.classList.remove('drag'); drag = null; };
  $('menu').addEventListener('dragstart', e => e.preventDefault());
  $('menu').addEventListener('pointerdown', e => {
    release(); if (e.pointerType !== 'mouse' || e.button) return; const b = e.target.closest('.slot.full,#dock .row button,#grid button[data-n]'); if (!b) return;
    drag = { x: e.clientX, y: e.clientY, n: b.dataset.n, s: side(b), i: +b.dataset.i, pic: b.querySelector('canvas,img') };
  });
  addEventListener('pointermove', e => {
    if (!drag) return; if (!e.buttons) { release(); return; }
    if (!drag.g) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return; const g = drag.g = document.createElement('canvas'); g.id = 'ghost'; g.width = g.height = 96; const c = g.getContext('2d'); c.imageSmoothingEnabled = false; try { c.drawImage(drag.pic, 0, 0, 96, 96); } catch (x) { /* immagine non ancora pronta */ } document.body.append(g); document.body.classList.add('drag');
    }
    const u = under(e); drag.g.style.translate = `${e.clientX - 48}px ${e.clientY - 48}px`; drag.g.classList.toggle('out', drag.n == null && u.s == null);
    document.querySelectorAll('.over').forEach(x => x !== u.el && x.classList.remove('over')); if (u.el) u.el.classList.add('over');
  });
  addEventListener('pointerup', e => {
    const d = drag; if (!d || !d.g) { drag = null; return; } const u = under(e); release();
    const mute = x => { x.stopPropagation(); x.preventDefault(); }; addEventListener('click', mute, { capture: true, once: true }); setTimeout(() => removeEventListener('click', mute, true), 60);
    if (d.n != null) { if (u.s != null) take(d.n, id => put(id, u.s, u.j)); } else if (u.s == null) drop(d.s, d.i); else move(d.s, d.i, u.s, u.j);
  });
  addEventListener('pointercancel', release);

  // Scarica i Pokémon richiesti, o aggiorna i set di quelli già scaricati. -> { ids, r }
  async function bring(list) {
    const r = await IMPORT.fetchMonsters(list), ids = [], fresh = [];
    for (const m of r.monsters) {
      const old = D.findIndex(s => s.key === m.key), i = old < 0 ? D.length : old, c = IMPORT.toCreature(m, i); ids.push(i);
      if (old < 0) fresh.push([c, m]); else { c.pic = D[i].pic; c.pic0 = D[i].pic0; c.pic1 = D[i].pic1; S.T.forEach(t => t.m.forEach(q => { if (q.id === i && !c.builds[q.b]) q.b = 0; })); } D[i] = c; S.X[i] = m;
    }
    await Promise.all(fresh.map(([c, m]) => dress(c, m))); return { ids, r };
  }
  let hush; const tell = (t, work, act, stay) => { clearTimeout(hush); $('msg').textContent = t; $('msg').className = work ? 'work' : ''; if (t && act) { const b = document.createElement('button'); b.textContent = act[0]; b.onclick = act[1]; $('msg').append(b); } if (t && !work && !stay) hush = setTimeout(() => tell(''), act ? 4500 : 6000); }, offline = r => (r.monsters.some(m => m.offline) ? 'Smogon non risponde: per ora uso le mosse che imparano.' : '');
  // Le richieste si eseguono una dopo l'altra, così si può cliccare in fretta.
  let line = Promise.resolve(); const busy = f => { const mine = (line = line.then(f).then(draw).catch(x => { tell(`Non riuscito: ${x.message}.`); draw(); }).then(() => { if (line === mine) document.querySelectorAll('.wait').forEach(e => e.classList.remove('wait')); })); return mine; };
  // Pokémon a caso, tutti diversi e completamente evoluti.
  async function lucky(n) {
    const nfe = new Set(DEX.species.all().filter(x => !x.forme && x.nfe).map(x => x.num)), L = C.filter(x => x.id < 10000 && !nfe.has(x.id)).map(x => [Math.random(), x.name]).sort((a, b) => a[0] - b[0]).slice(0, n); if (!L.length) throw new Error('l’elenco dei Pokémon non è ancora pronto');
    const { ids, r } = await bring(L.map(x => x[1])); if (ids.length < Math.min(n, 2)) throw new Error(r.errors[0] || 'nessun Pokémon trovato'); return { ids, r };
  }
  // Scontro con due squadre a caso, che non toccano quelle del menu.
  function gamble() {
    if ($('rand').disabled) return; if (swap != null) stop(); $('rand').disabled = true; tell('Scarico dodici Pokémon a caso…', true); const from = run.id, here = $('menu').hidden;
    try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); } catch (e) { AC = null; }
    busy(async () => {
      try {
        const { ids } = await lucky(12), h = Math.ceil(ids.length / 2); tell(''); if (run.id !== from || $('menu').hidden !== here || !$('asta').hidden) return;
        match = null; dice = [ids.slice(0, h), ids.slice(h)].map(t => ({ m: t.map(id => ({ id, b: 0 })) })); start();
      } finally { $('rand').disabled = false; const b = $('more'); if (b) b.disabled = false; }
    });
  }
  // Squadra casuale: sei Pokémon.
  function random(s) {
    tell('Scarico sei Pokémon a caso…', true); $('t' + s).classList.add('wait');
    busy(async () => {
      const { ids, r } = await lucky(6);
      S.on = s; const some = S.T[s].m.length; S.look = ids[0]; change(() => { S.T[s].m = ids.map(id => ({ id, b: 0 })); }, some ? `${NAMES[s]} cambiata.` : ''); const bad = (r.errors.length ? `Non riusciti: ${r.errors.length}. ` : '') + offline(r); if (bad) tell(bad);
    });
  }
  async function stock() {
    $('grid').innerHTML = '<div class="prog"><span>Carico i Pokémon</span><div><i style="width:0"></i></div></div>' + Array.from({ length: 18 }, (_, i) => `<div class="skel" style="--i:${i}"></div>`).join('');
    try { shelf(await API.catalog(k => { const b = $('grid').querySelector('.prog i'); if (b) b.style.width = k * 100 + '%'; })); grid(); if (!$('asta').hidden && auction.idle()) auction.render(); } catch (x) { $('count').textContent = ''; $('grid').innerHTML = '<p><span></span> <button id="retry">Riprova</button></p>'; $('grid').querySelector('span').textContent = `Non riesco a caricare i Pokémon: ${x.message}.`; $('retry').onclick = e => { e.stopPropagation(); stock(); }; }
  }

  // ---------- Suoni ----------
  let AC, sound = SETTINGS.get('audio');
  // Numeri del verso di un Pokémon: la forma in campo (base, se deve ancora trasformarsi), poi la specie.
  const voices = (id, b) => { const c = D[id], x = C.find(y => y.name === c.key), num = DEX.species.get(c.species).num, own = b && c.from ? (b === 2 && c.from.mid || c.from).id : x && x.id; return [...new Set([own, num])].filter(Boolean); };
  const cry = (id, b, faint) => { if (!sound || run.fast) return; const n = run.id; SOUND.cry(AC, voices(id, b), faint, () => sound && !run.fast && run.id === n); };
  const beep = (f0, f1, d, type = 'square', v = .05, at = 0) => { if (!sound || !AC || run.fast) return; const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + at; v *= SETTINGS.vol('moves'); if (!v) return; o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0005, t + d); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d); };

  // ---------- Scena ----------
  const cx = $('cv').getContext('2d'), POS = [[84, 175], [238, 100]];
  let bg, arena, A, fx = [], flash = 0, shake = 0, acts = [], base = [FX.pose(), FX.pose()], ease = [0, 0], nums = [], wx = null, ter = null, impact = null, run = { id: 0, sp: 1, pause: false, fast: false }, fight = null, last = 0, clock = 0;
  const blank = () => ({ id: null, z: false, a: 0, x: 0, y: 0, hit: 0, sink: 0, tint: 0, scale: 1 });
  const part = (x, y, vx, vy, life, c, s = 2, g = 0) => calm || fx.push({ x, y, vx, vy, l: life, L: life, c, s, g });
  const amb = Array.from({ length: 34 }, (_, i) => ({ x: Math.random() * 320, y: Math.random() * 180, p: i }));
  function ambient(t) {
    const k = ARENE.list[arena].fx; if (k === 'nessuno' || calm) return;
    amb.forEach((a, i) => {
      if (k === 'neve') { cx.fillStyle = '#fff'; cx.fillRect((a.x + Math.sin(t / 900 + i) * 8) | 0, (a.y + t / 40 * (1 + i % 3 * .4)) % 180 | 0, 1 + i % 2, 1 + i % 2); }
      else if (k === 'coriandoli') { cx.fillStyle = ['#ffd447', '#58c8e8', '#f07090'][i % 3]; cx.fillRect((a.x + Math.sin(t / 500 + i) * 5) | 0, (a.y + t / 30) % 180 | 0, 2, 1); }
      else if (k === 'polvere') { cx.fillStyle = '#fff0c8'; cx.fillRect((a.x + t / 14 * (1 + i % 3)) % 320 | 0, a.y | 0, 3, 1); }
      else if (i < 18 && Math.sin(t / 600 + i * 2) > .3) { cx.fillStyle = k === 'lucciole' ? '#f8ff90' : '#c8f8ff'; cx.fillRect((a.x + Math.sin(t / 1700 + i) * 12) | 0, (a.y * .8 + Math.cos(t / 1300 + i) * 8) | 0, 1 + (i % 4 === 0), 1 + (i % 4 === 0)); }
    });
  }
  const tmp = document.createElement('canvas'); tmp.width = tmp.height = 128; const tx = tmp.getContext('2d');
  function frame(now) {
    if ($('fight').hidden || !A) return; const dt = Math.min(50, now - last) * (run.pause ? 0 : run.sp); last = now; clock += dt;
    if (typed < words.length) { typed = run.fast ? words.length : Math.min(words.length, Math.max(typed, Math.floor((clock - since) / 13))); spell(); }
    cx.setTransform(1, 0, 0, 1, 0, 0); if (shake > 0) { shake -= dt; if (!calm) cx.translate(Math.round(Math.sin(clock / 18) * 2), 0); }
    // Pose dei due Pokémon: quella in cui li ha lasciati la fase precedente, più i movimenti in corso.
    acts = acts.filter(q => clock < q.t0 + q.d || q.keep && clock < q.keep); const cam = { x: 0, y: 0 }, M = base.map((b, s) => { if (ease[s] > 0) { ease[s] = Math.max(0, ease[s] - dt); const k = ease[s] / 260; if (!k) { base[s] = FX.pose(); return FX.pose(); } return { ...b, x: b.x * k, y: b.y * k, rot: b.rot * k, sink: b.sink * k, a: 1 - (1 - b.a) * k, sx: 1 + (b.sx - 1) * k, sy: 1 + (b.sy - 1) * k }; } return { ...b }; });
    FX.paint(acts, clock, -1, null, M, cam); cx.translate(Math.round(cam.x), Math.round(cam.y));
    cx.drawImage(bg, 0, 0); FX.weather(cx, calm ? 0 : clock, wx, ter, false); FX.paint(acts, clock, 0, cx);
    for (const s of [1, 0]) {
      const m = A[s]; if (m.id == null || m.a <= 0) continue; const im = spr(m.id, !s, m.z, m.tera, m.b), [X, Y] = POS[s], bob = calm ? 0 : Math.round(Math.sin(clock / 420 + s * 2) * 1.2), w = Math.round(im.width * m.scale), h = Math.round(im.height * m.scale);
      m.hit = Math.max(0, m.hit - dt); if (m.hit > 0 && !calm && (clock / 60 | 0) % 2) continue; const P = M[s], tint = Math.max(m.tint, P.ta), sink = Math.min(1, Math.max(m.sink, P.sink)), al = m.a * P.a; if (al <= 0) continue;
      let src = im; if (tint > 0) { tx.clearRect(0, 0, 128, 128); tx.globalCompositeOperation = 'source-over'; tx.drawImage(im, 0, 0); tx.globalCompositeOperation = 'source-atop'; tx.globalAlpha = Math.min(1, tint); tx.fillStyle = P.ta > m.tint && P.tc || '#fff'; tx.fillRect(0, 0, 128, 128); tx.globalAlpha = 1; src = tmp; }
      const cut = Math.round(h * sink), y = Math.round(Y - h + 5 + m.y) + (sink ? 0 : bob), low = y + h, body = (dx, dy, al) => { if (h - cut <= 0) return; cx.save(); cx.imageSmoothingEnabled = false; cx.globalAlpha = al; cx.translate(Math.round(X + m.x + P.x + dx), Math.round(low + P.y + dy)); if (P.rot) { cx.translate(0, -h / 2 | 0); cx.rotate(Math.round(P.rot * 16) / 16); cx.translate(0, h / 2 | 0); } cx.scale(P.sx, P.sy); cx.drawImage(src, 0, 0, im.width, im.height * (1 - sink), Math.round(-w / 2), cut - h, w, h - cut); cx.restore(); };
      for (let i = P.clones; i > 0; i--) P.spread ? body((i % 2 ? 1 : -1) * Math.ceil(i / 2) * P.spread, 0, al * .45) : body(-P.x * i * .13, -P.y * i * .13, al * (.5 - i * .06));
      body(0, 0, al);
    }
    fx = fx.filter(p => (p.l -= dt) > 0); for (const p of fx) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; cx.fillStyle = p.c; const z = Math.max(1, Math.round(p.s * Math.min(1, p.l / p.L * 1.6))); cx.fillRect(p.x - z / 2 | 0, p.y - z / 2 | 0, z, z); }
    FX.paint(acts, clock, 1, cx); FX.weather(cx, calm ? 0 : clock, wx, ter, true); ambient(clock); figures();
    if (flash > 0) { flash -= dt; if (!calm) { cx.fillStyle = `rgba(255,255,255,${Math.min(.6, flash / 260)})`; cx.fillRect(-4, 0, 328, 180); } }
    requestAnimationFrame(frame);
  }
  // I danni saltano fuori dal bersaglio, restano leggibili e svaniscono.
  const HURTC = { colpo: '#ffffff', effetto: '#f0c890', brn: '#ff9a50', psn: '#d89af0', tox: '#d89af0', cura: '#8af0a0' };
  // Stanno su una tela quattro volte più fitta di quella del campo: così a ogni grandezza i pixel restano interi.
  const FIG = { L: 1, M: .75, S: .5 }, fg = $('figs').getContext('2d'); let inked = false;
  function figures() {
    nums = nums.filter(q => clock < q.t + q.d); if (!nums.length && !inked) return; const f = FIG[SETTINGS.get('size')], m = cx.getTransform();
    fg.setTransform(1, 0, 0, 1, 0, 0); fg.clearRect(0, 0, 1280, 720); inked = nums.length > 0;
    for (const q of nums) { const k = clock - q.t, up = calm ? 12 : k < 130 ? k / 130 * 18 : k < 230 ? 18 - (k - 130) / 100 * 6 : 12, z = q.z + (!calm && q.big && k < 90 ? 1 : 0), left = q.t + q.d - clock; if (left < 180 && (left / 45 | 0) % 2) continue; fg.setTransform(4 * f, 0, 0, 4 * f, Math.round((q.x + m.e) * 4), Math.round((q.y - up + m.f + (1 - f) * 10) * 4)); FX.digits(fg, q.txt, 0, 0, q.c, z); if (q.sub) FX.digits(fg, q.sub, 0, 7 * z + 4, q.sc || '#ffe08a', 1, true); if (q.lab) FX.digits(fg, q.lab, 0, -9, q.lc, 1, true); }
  }
  function number(s, e) {
    if (!SETTINGS.get('numbers')) { if (e.why === 'colpo') fight.sum -= e.d; return; }
    const [x, y] = mid(s), dmg = -e.d, hit = e.why === 'colpo', pct = Math.max(1, Math.round(Math.abs(e.d) / e.max * 100)), n = hit ? fight.n++ : 0, big = hit && (e.cr || e.e > 1);
    if (hit) for (const q of nums) if (q.s === s && q.hit) q.d = Math.min(q.d, clock - q.t + 180);
    nums.push({ s, hit, t: clock, d: 1250, x: Math.max(34, Math.min(286, x + (n % 2 ? 1 : -1) * Math.min(n, 1) * 12)), y: Math.max(40, y - 22), txt: (e.d < 0 ? '-' : '+') + Math.abs(e.d), z: big ? 3 : 2, big, c: e.d > 0 ? HURTC.cura : hit ? (e.cr ? '#ffd84a' : e.e > 1 ? '#ff8a5a' : e.e < 1 ? '#a9bbd8' : '#ffffff') : HURTC[e.why] || HURTC.effetto, sub: pct + '%', sc: '#dfe8ff', lab: !hit ? '' : e.cr ? 'BRUTTO COLPO' : e.e > 1 ? 'SUPEREFFICACE' : e.e < 1 ? 'POCO EFFICACE' : '', lc: e.cr ? '#ffd84a' : e.e > 1 ? '#ff8a5a' : '#a9bbd8' });
    if (hit) fight.sum += dmg;
  }
  const sfx = (list, s, v) => { if (sound && AC && !run.fast) SFX.play(AC, list, { speed: Math.min(run.sp, 2), pan: s ? .25 : -.25, v }); };

  // Mette in scena una fase dopo l'altra. Con il movimento ridotto restano solo gli effetti fermi sul posto.
  async function stage(list, s) {
    for (const ph of list) {
      if (run.fast) return; const L = calm ? [] : ph.acts; for (const i of [0, 1]) if (FX.moves(ph, i !== s) && !calm) { const y = base[i].y; base[i] = FX.pose(); if (y < -100) base[i].y = y; ease[i] = 0; }
      const t0 = clock; acts.push(...L.map(q => ({ ...q, ph, t0: t0 + q.t, keep: q.z < 0 && FX.STAY.test(q.q.name) ? t0 + ph.d + 400 : 0 }))); sfx(SFX.plan(ph, ph.id), s); await wait(calm ? Math.min(ph.d, 450) : ph.d); if (!calm && !run.fast) FX.end(ph, base, s); acts = acts.filter(q => q.ph !== ph || !q.keep);
    }
  }
  const home = s => { const b = base[s]; if (b.x || b.y || b.sink || b.a < 1 || b.rot) ease[s] = b.y < -100 || Math.abs(b.x) > 140 ? .01 : 260; };
  const make = (id, s, e) => { const b = FX.build(id, s, mid(s), mid(1 - s), e.el, e.k); b.id = id; b.e = e; for (const ph of [...b.pre, ...b.hit]) ph.id = id; return b; };
  // attesa che rispetta pausa e velocità; f riceve l'avanzamento 0..1
  const wait = (ms, f) => new Promise((ok, no) => { const id = run.id; let t = 0, p = performance.now(); const k = n => { if (run.id !== id) return no('stop'); if (run.fast) { f && f(1); return ok(); } if (!run.pause) t += Math.min(60, n - p) * run.sp; p = n; f && f(Math.min(1, t / ms)); t >= ms ? ok() : requestAnimationFrame(k); }; requestAnimationFrame(k); });

  const SC = { brn: ['SCT', '#d8502c'], psn: ['AVV', '#8a4aa8'], tox: ['IPR', '#6a2a90'], par: ['PAR', '#b08800'], slp: ['SON', '#5a6a80'], frz: ['CNG', '#4fb4cc'] };
  function hud(s) { const h = fight.h[s], e = $('h' + s), p = h.hp / h.max * 100; if (e.dataset.k !== h.k) { e.dataset.k = h.k; e.innerHTML = '<div class="r"><b></b><span class="stt"></span><span class="n"></span></div><div class="hp"><u></u><i></i></div>'; } e.querySelector('b').innerHTML = h.n + (h.tera ? ' ' + badge(h.tera, 1) : ''); const t = e.querySelector('.stt'); t.textContent = h.st ? SC[h.st][0] : ''; t.style.background = h.st ? SC[h.st][1] : 'none'; const b = e.querySelector('.hp i'); b.style.width = b.previousSibling.style.width = p + '%'; b.className = p < 25 ? 'l' : p < 50 ? 'm' : ''; e.querySelector('.n').textContent = `${h.see ?? h.hp}/${h.max}`; e.classList.add('show'); squad(s); }

  // ---------- Squadre in campo: una casella per Pokémon, sopra il riquadro dei PS ----------
  // Toglie il vuoto attorno allo sprite, così ognuno riempie la sua casella; i più piccoli non si ingrandiscono oltre misura.
  const crop = c => { const g = c.getContext('2d'), w = c.width, h = c.height, d = g.getImageData(0, 0, w, h).data; let a = w, b = h, x1 = -1, y1 = -1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 20) { a = Math.min(a, x); x1 = Math.max(x1, x); b = Math.min(b, y); y1 = Math.max(y1, y); } if (x1 < 0) return; const W = x1 - a + 1, H = y1 - b + 1, n = Math.max(W, H, 40), t = document.createElement('canvas'); t.width = W; t.height = H; t.getContext('2d').drawImage(c, -a, -b); c.width = c.height = n; g.drawImage(t, (n - W) / 2 | 0, n - H); };
  // Costruisce le due file a inizio scontro; squad() le aggiorna a ogni cambio di PS, stato o Pokémon in campo.
  function squads() {
    for (const s of [0, 1]) { const e = $('q' + s); e.innerHTML = `${fight.T[s].m.map((m, i) => `<button class="pk" data-s="${s}" data-i="${i}" aria-describedby="peek">${cv(m.id, 0, '', D[m.id].from ? 1 : 0)}<i><u></u></i></button>`).join('')}`; paint(e); e.querySelectorAll('canvas').forEach(crop); squad(s); }
  }
  function squad(s) {
    const L = fight.now[s], e = $('q' + s); if (!e.children.length) return; const on = fight.on[s]; if (on != null && fight.h[s].max) Object.assign(L[on], { hp: fight.ko[s].has(on) ? 0 : fight.h[s].hp, max: fight.h[s].max, st: fight.h[s].st });
    e.querySelectorAll('.pk').forEach((b, i) => { const q = L[i], ko = fight.ko[s].has(i), p = ko ? 0 : q.hp / q.max * 100; b.className = 'pk' + (ko ? ' ko' : i === on ? ' on' : ''); const u = b.querySelector('u'); u.style.width = p + '%'; u.className = p < 25 ? 'l' : p < 50 ? 'm' : ''; b.style.setProperty('--st', q.st && !ko ? SC[q.st][1] : '#0000'); b.setAttribute('aria-label', `${D[fight.T[s].m[i].id].n}, ${ko ? 'esausto' : Math.max(1, Math.round(p)) + '% dei PS'}`); });
    peek();
  }
  // Le file stanno in orizzontale sopra i riquadri dei PS o, se scelto e se c'è posto, in verticale fuori dallo schermo, accanto a quei riquadri.
  const roomy = matchMedia('(min-width:761px)');
  function place() {
    const up = SETTINGS.get('upright') && roomy.matches, R = $('ring'); $('fight').classList.toggle('cols', up);
    for (const s of [0, 1]) { const q = $('q' + s), box = $('h' + s).parentNode; if (up && q.parentNode !== R) R.append(q); if (!up && q.parentNode !== box) box.prepend(q); q.style.left = q.style.top = ''; }
    if (!up || $('fight').hidden) return; R.style.setProperty('--u', $('screen').clientWidth / 100 + 'px'); /* stessa misura delle caselle in orizzontale */ const r = R.getBoundingClientRect(), c = $('screen').getBoundingClientRect();
    for (const s of [0, 1]) { const q = $('q' + s), w = q.offsetWidth, free = c.left - r.left >= w + 18, x = s ? (free ? c.left - r.left - w - 8 : -w - 8) : free ? c.right - r.left + 8 : r.width + 8; q.style.left = Math.round(x) + 'px'; q.style.top = Math.round(s ? c.top - r.top : c.bottom - r.top - q.offsetHeight) + 'px'; }
    peek();
  }
  new ResizeObserver(place).observe($('screen')); roomy.addEventListener('change', place); SETTINGS.on(k => { if (k === 'upright') place(); });
  // Scheda di un Pokémon: si apre passando il mouse sulla sua casella (o toccandola sul telefono).
  // Con un clic resta aperta (pin) e lo sfondo si scurisce: si chiude cliccando attorno o con Esc, sfumando (fading).
  let seen = null, slow = 0, pin = false, fading = 0, cool = 0; // cool: dopo il clic che chiude, per 2 secondi passare sulle caselle non apre nulla
  const loose = () => { clearTimeout(fading); fading = 0; pin = false; seen = null; $('peek').classList.remove('pin', 'bye'); $('peek').setAttribute('role', 'tooltip'); $('shade').className = ''; peek(); };
  const hold = (s, i) => { clearTimeout(slow); if (fading) loose(); seen = { s, i }; pin = true; peek(); const P = $('peek'); P.classList.add('pin'); P.setAttribute('role', 'dialog'); P.setAttribute('aria-label', P.querySelector('h2').textContent); $('shade').className = 'on'; P.scrollTop = 0; P.focus({ preventScroll: true }); };
  const unpin = () => { if (!pin || fading) return; const b = $('q' + seen.s).children[seen.i]; fading = setTimeout(loose, 220); cool = performance.now() + 2000; if (b && $('peek').contains(document.activeElement)) b.focus({ preventScroll: true }); $('peek').classList.add('bye'); $('shade').className = ''; };
  const aim = (s, i) => { if (pin && !fading) return; clearTimeout(slow); if (seen && !fading && s != null && seen.s === s && seen.i === i) return; if (s == null) { if (!fading) { seen = null; peek(); } return; } slow = setTimeout(() => { if (fading) loose(); seen = { s, i }; peek(); }, Math.max(seen && !fading ? 0 : 110, cool - performance.now())); };
  function peek() {
    const P = $('peek'); if (!seen || $('fight').hidden) { P.hidden = true; delete P.dataset.k; return; }
    const { s, i } = seen, id = fight.T[s].m[i].id, c = D[id], q = fight.now[s][i], ko = fight.ko[s].has(i), p = ko ? 0 : q.hp / q.max * 100, k = s + '-' + i, ace = fight.T[s].ace === i;
    const fresh = P.dataset.k !== k; if (fresh) { const h = sheet(c); P.dataset.k = k; P.hidden = false; P.className = s ? 'cor' : 'lag'; P.innerHTML = '<div class="half">' + h.head + '<div class="now"><div class="hp"><i></i></div><b></b><span class="stt"></span></div>' + h.moves + h.note + '</div><div class="half">' + h.data + (c.from ? `<p class="turns">Entra in campo come ${c.from.n}</p>` : ace ? `<p class="turns">Può teracristallizzare: ${badge(c.builds[0].tera).replace(/title="[^"]*"/, `data-tip="tera:${c.builds[0].tera}"`)}</p>` : '') + h.stats + '</div>'; }
    const up = $('fight').classList.contains('cols'), wide = !up && roomy.matches, r = $('q' + s).getBoundingClientRect(), g = 10, room = (s ? r.left : innerWidth - r.right) - g - 8, out = up && room >= 340; P.style.width = out ? Math.min(400, room) + 'px' : ''; P.classList.toggle('slim', out && room < 392); if (fresh || P.classList.contains('wide') !== wide) { P.classList.toggle('wide', wide); fit(P); }
    P.querySelector('.now b').textContent = ko ? 'Esausto' : `${q.hp}/${q.max} PS`; const b = P.querySelector('.hp i'), t = P.querySelector('.stt'); b.style.width = p + '%'; b.className = p < 25 ? 'l' : p < 50 ? 'm' : ''; t.textContent = q.st && !ko ? SC[q.st][0] : ''; t.style.background = q.st && !ko ? SC[q.st][1] : 'none';
    // squadre in verticale: dal lato della squadra, fuori dalla colonna se c'è posto, altrimenti attaccata alla colonna verso l'interno; in orizzontale: sopra o sotto la fila
    const w = P.offsetWidth, h = P.offsetHeight, a = $('q' + s).children[i].getBoundingClientRect(); let x, y;
    if (up) { x = out === !s ? r.right + g : r.left - g - w; y = a.top + a.height / 2 - h / 2; }
    else { const over = r.top - g - 8, under = innerHeight - r.bottom - g - 8, top = s ? under < h && over > under : over >= h || over > under; x = a.left + a.width / 2 - w / 2; y = top ? r.top - g - h : r.bottom + g; }
    P.style.transform = `translate(${Math.round(Math.max(8, Math.min(innerWidth - w - 8, x)))}px,${Math.round(Math.max(8 + safe('--st'), Math.min(innerHeight - h - 8 - safe('--sb'), y)))}px)`;
  }
  { const T = $('ring'), of = e => e.target.closest('.pk'); T.addEventListener('pointerover', e => { const b = of(e); if (e.pointerType === 'mouse') b ? aim(+b.dataset.s, +b.dataset.i) : aim(null); }); T.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') aim(null); });
    T.addEventListener('focusin', e => { const b = of(e); if (b && !fading && b.matches(':focus-visible')) aim(+b.dataset.s, +b.dataset.i); }); T.addEventListener('focusout', () => aim(null)); T.addEventListener('click', e => { const b = of(e); if (b) hold(+b.dataset.s, +b.dataset.i); });
    $('shade').onclick = unpin; $('peek').addEventListener('focusout', e => { if (e.relatedTarget && !$('peek').contains(e.relatedTarget)) unpin(); });
    document.addEventListener('pointerdown', e => { if (seen && !e.target.closest('.pk')) aim(null); }); document.addEventListener('keydown', e => { if (e.key === 'Escape' && seen) pin ? unpin() : aim(null); }); addEventListener('scroll', () => seen && peek(), { passive: true }); }
  // Il testo si scrive una lettera alla volta; la parte che manca occupa già il suo posto.
  let words = '', typed = 0, since = 0;
  const voice = (t, now) => { words = t; typed = now || calm || run.fast ? t.length : 0; since = clock; const p = document.createElement('p'); p.append(document.createElement('span'), document.createElement('u')); $('say').replaceChildren(p); spell(); };
  const spell = () => { const p = $('say').firstChild; if (!p) return; p.firstChild.textContent = words.slice(0, typed); p.lastChild.textContent = words.slice(typed); };
  const say = async (txt, ms = 750) => { voice(txt); await wait(ms); };
  const mid = s => [POS[s][0], POS[s][1] - (s ? 38 : 50)];

  // Cosa succede alla mossa: a segno, evitata, parata, senza effetto. Si guarda avanti nella cronaca.
  function fate(i, s) { for (let j = i + 1; j < fight.ev.length; j++) { const q = fight.ev[j]; if (/^(mv|turn|end|in)$/.test(q.t)) break; if (q.t === 'hp' && q.why === 'colpo' && q.s !== s) return 'colpo'; if (q.t === 'miss') return 'evitata'; if (q.no) return q.no; } return ''; }
  const leaving = (i, s) => { for (let j = i + 1; j < fight.ev.length; j++) { const q = fight.ev[j]; if (q.t === 'mv' || q.t === 'turn' || q.t === 'end') return false; if ((q.t === 'out' || q.t === 'ko') && q.s === s) return true; } return false; };
  async function strike(b, s, i) { const go = stage(b.hit, s); if (b.hit.length && !leaving(i, s) && !b.hit.some(ph => FX.moves(ph))) { go.catch(() => {}); await wait(170); home(s); } await go; for (const k of [0, 1]) if (!leaving(i, k)) home(k); }
  async function cast(s, e, i) {
    impact = null; fight.n = fight.sum = 0; if (e.still && !e.prep || run.fast) { home(s); return; }
    if (e.prep) { await stage(make(MOVES_FX[e.id + '+'] ? e.id + '+' : '=glow.el aura.el', s, e).pre, s); return; }
    const b = make(e.id, s, e), f = fate(i, s); if (f === 'fallita') { home(s); return; }
    await stage(b.pre, s); if (/^(futuresight|doomdesire)$/.test(e.id)) return;
    if (f === 'colpo') { impact = { b, s, i, n: 0 }; return; }
    if (f === 'scudo') { await stage(make('=shield.green.dome.foe star.green', s, e).pre, s); home(s); return; }
    if (f) { setTimeout(() => home(s), 0); return; }
    await strike(b, s, i);
  }
  const named = e => { const c = D[e.id]; return (e.b ? e.b === 2 && c.from.mid || c.from : c).n; };
  const bare = new Set(['turn', 'end']);
  async function play(e, i) {
    const s = e.s, m = A[s], h = fight.h[s];
    if (e.t === 'turn' || e.txt) { const li = document.createElement('li'); li.textContent = e.t === 'turn' ? 'Turno ' + e.turn : e.txt; if (e.t === 'turn') li.className = 't'; $('log').append(li); }
    if (e.t === 'turn') $('arena').classList.add('off');
    if (e.t === 'hp') { const li = document.createElement('li'); li.className = e.d < 0 ? 'dn' : 'up'; li.textContent = `${h.n}: ${e.d < 0 ? '−' : '+'}${Math.abs(e.d)} PS (${Math.max(1, Math.round(Math.abs(e.d) / e.max * 100))}%), ne restano ${e.hp}`; $('log').append(li); }
    if ('wx' in e) wx = e.wx; if ('ter' in e) ter = e.ter; if ('cant' in e) home(e.cant);
    if (bare.has(e.t)) { if (e.t === 'end') { voice(e.txt); [523, 659, 784, 1047].forEach((f, i) => beep(f, f, .2, 'square', .05, i * .13)); } return; }
    if (e.t === 'in') {
      base[s] = FX.pose(); ease[s] = 0; fight.on[s] = e.i;
      Object.assign(m, blank(), { id: e.id, b: e.b, z: e.z, tera: e.tera }); fight.h[s] = { k: s + '-' + e.i + Math.random(), n: named(e), tera: e.tera, hp: e.hp, max: e.max, st: e.st }; voice(e.txt); beep(260, 620, .22, 'square', .05);
      const [x, y] = mid(s); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.28; part(x, y + 20, Math.cos(a) * .1, Math.sin(a) * .07, 380, i % 2 ? '#fff' : '#ffd447', 4); }
      await wait(380, t => { m.a = 1; m.tint = 1 - t; m.scale = .2 + .8 * t; }); m.tint = 0; m.scale = 1; cry(e.id, e.b); hud(s); await wait(620);
    } else if (e.t === 'out') { voice(e.txt); await wait(420); await wait(260, t => { m.tint = t; m.scale = 1 - .85 * t; m.a = 1 - t * .3; }); m.a = 0; m.id = null; base[s] = FX.pose(); fight.on[s] = null; squad(s); $('h' + s).classList.remove('show'); }
    else if (e.t === 'mv') { if (e.txt) { voice(e.txt); await wait(e.still && !e.prep ? 600 : 330); } await cast(s, e, i); }
    else if (e.t === 'miss') { sfx(SFX.CUE.miss, s); home(1 - s); await wait(260, t => { m.x = (s ? 1 : -1) * 26 * Math.sin(t * 3.14); }); m.x = 0; await say(e.txt); }
    else if (e.t === 'hp') {
      const from = h.hp, own = impact && e.why === 'colpo' && e.s !== impact.s ? impact : null, [x, y] = mid(s); let act = null; if (own) { act = strike(own.n++ ? make(own.b.id, own.s, own.b.e) : own.b, own.s, i); act.catch(() => {}); await wait(90); }
      h.hp = e.hp; h.see = from; hud(s); number(s, e); const count = wait(420, t => { h.see = t < 1 ? Math.round(from + (e.hp - from) * t) : null; $('h' + s).querySelector('.n').textContent = `${h.see ?? h.hp}/${h.max}`; }); count.catch(() => {});
      if (e.d < 0) { m.hit = e.why === 'colpo' ? 420 : 240; if (e.why === 'colpo') { sfx([...SFX.CUE[e.e > 1 ? 'super' : e.e < 1 ? 'weak' : 'hit'], ...(e.cr ? SFX.CUE.crit : [])], s); if (e.e > 1 || e.cr) { shake = 300; flash = 130; } } else { sfx(SFX.CUE[e.why] || SFX.CUE.hurt, s, .7); const c = { brn: '#e8542f', psn: '#8a4aa8', tox: '#8a4aa8' }[e.why] || '#9a7748'; for (let i = 0; i < 10; i++) part(x + (Math.random() - .5) * 44, y + 24, 0, -.06, 500, c, 3); } } else { sfx(SFX.CUE.heal, s); for (let i = 0; i < 14; i++) part(x + (Math.random() - .5) * 54, y + 30, 0, -.08, 560, i % 2 ? '#8af0a0' : '#fff', 3); }
      await wait(480); await count; if (act) await act; h.see = null; const more = fight.ev[i + 1], last = !(more && more.t === 'hp' && more.why === 'colpo'); if (!last && e.why === 'colpo') { /* i colpi in serie si susseguono: il testo arriva con l’ultimo */ } else if (e.txt) await say(e.txt, 620); else if (e.why === 'colpo') await wait(260);
    } else if (e.t === 'boost') { const [x, y] = mid(s), c = e.n > 0 ? '#ffb030' : '#5080e0'; sfx(SFX.CUE[e.n > 0 ? 'up' : 'down'], s); for (let i = 0; i < 18; i++) part(x + (Math.random() - .5) * 56, y + (e.n > 0 ? 34 : -30), 0, e.n > 0 ? -.11 : .11, 520, c, 3); await say(e.txt, 620); }
    else if (e.t === 'st') { h.st = e.st; if (e.all) fight.now[s].forEach(q => { q.st = null; }); hud(s); if (!e.st) { await say(e.txt); return; } const [x, y] = mid(s); for (let i = 0; i < 16; i++) part(x + (Math.random() - .5) * 50, y + (Math.random() - .5) * 44, 0, -.03, 560, SC[e.st][1], 4); sfx(SFX.CUE[e.st] || SFX.CUE.hurt, s); await say(e.txt); }
    else if (e.t === 'ko') { fight.ko[s].add(e.i); hud(s); cry(m.id, m.b, true); voice(e.txt); await wait(460, t => { m.sink = t; }); m.a = 0; m.id = null; base[s] = FX.pose(); ease[s] = 0; fight.on[s] = null; squad(s); await wait(480); $('h' + s).classList.remove('show'); }
    else if (e.t === 'zen') {
      const [x, y] = mid(s); voice(e.txt); beep(110, 1400, .9, 'triangle', .09);
      await wait(900, t => { m.tint = t; const a = Math.random() * 6.3, r = 54 * (1 - t * .5); part(x + Math.cos(a) * r, y + Math.sin(a) * r, -Math.cos(a) * .12, -Math.sin(a) * .12, 300, ['#ffd447', '#ff8ac0', '#7af0e8', '#fff'][Math.random() * 4 | 0], 4); });
      if (e.kind === 'tera') { m.z = true; m.tera = h.tera = e.type; } else if (m.b) { m.b = false; h.n = D[m.id].n; } flash = 260; for (let i = 0; i < 50; i++) { const a = i / 50 * 6.28, v = .08 + i % 3 * .05; part(x, y, Math.cos(a) * v, Math.sin(a) * v, 620, ['#ffd447', '#ff8ac0', '#7af0e8'][i % 3], 5); } hud(s); await wait(450, t => { m.tint = 1 - t; }); m.tint = 0; await wait(500);
    } else if (e.t === 'form') { m.id = e.id; m.b = e.b; h.n = named(e); hud(s); }
    else if (e.late) { voice(e.txt); await wait(400); fight.n = fight.sum = 0; impact = { b: make(e.late.id, e.late.s, e.late), s: e.late.s, i, n: 0 }; }
    else if (e.hits) { if (e.hits > 1 && fight.sum) { const [x, y] = mid(e.s); nums.push({ s: e.s, t: clock, d: 1400, x, y: Math.max(40, y - 22), txt: '-' + fight.sum, z: 3, big: true, c: '#ffd84a', sub: e.hits + ' COLPI', lab: 'TOTALE', lc: '#ffd84a' }); await say(`${e.txt} Danni totali: ${fight.sum}.`, 900); } else await say(e.txt); }
    else if (e.txt) await say(e.txt);
  }
  let going = false;
  // match = squadre e nomi di uno scontro nato altrove (l'asta); senza, si usano quelle del menu.
  // dice = squadre di uno scontro random.
  let match = null, dice = null; const label = s => (match ? match.names[s] : `la ${team(s)}`), short = s => (match ? match.names[s] : NAMES[s].split(' ')[1]);
  async function start() {
    if (going) return; going = true; setTimeout(() => (going = false), 900);
    const T = JSON.parse(JSON.stringify(match ? match.T : dice || S.T)), L = T.map(t => Object.assign(t.m.map(m => ({ ...m })), { ace: t.ace })), seed = Math.random() * 2 ** 31 | 0; misses.clear(); $('sim').disabled = true; let r = ENG.simulate(L[0], L[1], seed);
    // Se nella cronaca compare un nome non ancora tradotto lo si chiede ora: stesso seme, stesso scontro.
    if (misses.size) { await Promise.race([API.names([...misses.values()]), new Promise(k => setTimeout(k, 4000))]); r = ENG.simulate(L[0], L[1], seed); save(); } $('sim').disabled = !S.T.every(t => t.m.length);
    if (match) r.events.forEach(e => { if (e.txt) e.txt = e.txt.replace(/[Ll]a squadra Kyogre|squadra Kyogre/g, match.names[0]).replace(/[Ll]a squadra Groudon|squadra Groudon/g, match.names[1]).replace(/^Tocca a te, (.*)!$/, `${match.names[0]} manda in campo $1!`); });
    try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); } catch (e) { AC = null; }
    let n; do n = Math.random() * ARENE.list.length | 0; while (n === arena); arena = n; bg = bmp(ARENE.draw(n)); $('arena').textContent = ARENE.list[n].n; $('arena').classList.remove('off');
    run = { id: run.id + 1, sp: run.sp, pause: false, fast: false }; const id = run.id; A = [blank(), blank()]; fx = []; acts = []; nums = []; base = [FX.pose(), FX.pose()]; ease = [0, 0]; wx = ter = impact = null; flash = shake = 0; fight = { ev: r.events, n: 0, sum: 0, T, h: [{}, {}], ko: [new Set(), new Set()], on: [null, null], now: T.map(t => t.m.map(m => { const hp = ENG.stats(D[m.id], 0).hp; return { hp, max: hp, st: null }; })) }; aim(null);
    if (AC) for (const t of T) for (const m of t.m) for (const b of D[m.id].from ? [0, 1] : [0]) SOUND.load(AC, voices(m.id, b));
    SOUND.music('lotta');
    await SCENE.swap(() => {
  $('menu').hidden = $('asta').hidden = true; tell(''); $('say').replaceChildren(); $('back').textContent = match ? 'Torna all’asta' : 'Torna al menu'; $('fight').hidden = false; $('res').hidden = true; $('log').innerHTML = ''; squads(); $('pause').textContent = 'Pausa'; for (const i of ['h0', 'h1']) { $(i).classList.remove('show'); $(i).innerHTML = ''; delete $(i).dataset.k; } $('pause').disabled = $('skip').disabled = false; scrollTo(0, 0);
      place(); last = performance.now(); requestAnimationFrame(frame);
    });
    try { await say('Le squadre entrano in campo!', 700); for (let i = 0; i < r.events.length; i++) await play(r.events[i], i); } catch (x) { if (x === 'stop') return; throw x; }
    if (run.id !== id) return; $('pause').disabled = $('skip').disabled = true; fx = [];
    // Le ripetizioni si calcolano a piccoli gruppi, per non bloccare la pagina.
    const N = 100; let w = 0; for (let i = 0; i < N; i++) { if (!ENG.simulate(L[0], L[1], seed + 1 + i * 7919, 1).win) w++; if (i % 3 === 2) { voice(`${r.draw ? 'Pareggio!' : `Vince ${label(r.win)}!`} Calcolo le probabilità… ${i + 1}%`, true); await new Promise(k => setTimeout(k)); if (run.id !== id) return; } }
    const p = Math.round(w / N * 100); voice(r.events[r.events.length - 1].txt);
    $('res').innerHTML = `<h2>${r.draw ? 'Pareggio' : `Vince ${label(r.win)}`}</h2><p>Turni: ${r.turns}. Pokémon ancora in piedi: ${r.left[r.win]}. Rigiocando lo scontro 100 volte, le vittorie si dividono così:</p><div class="odd"><div class="lag" style="width:${p}%">${p > 14 ? short(0) + ' ' + p + '%' : ''}</div><div class="cor">${p < 86 ? short(1) + ' ' + (100 - p) + '%' : ''}</div></div><div class="acts"><button id="again">Rivincita</button>${dice ? '<button id="more">Altro scontro random</button>' : ''}<button id="edit">${match ? 'Torna all’asta' : dice ? 'Torna al menu' : 'Cambia squadre'}</button></div>`;
    SOUND.music('vittoria'); $('res').hidden = false; $('again').onclick = start; if (dice) $('more').onclick = e => { e.target.disabled = true; gamble(); }; $('edit').onclick = quit; $('res').scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
  }
  const quit = () => { run.id++; run.fast = false; loose(); SFX.hush(); SOUND.music(match ? 'asta' : 'menu'); SCENE.swap(() => { $('fight').hidden = true; $(match ? 'asta' : 'menu').hidden = false; scrollTo(0, 0); }); };
  // ---------- Minigioco aste ----------
  const leave = () => { SOUND.music('menu'); return SCENE.swap(() => { $('asta').hidden = true; $('menu').hidden = false; match = null; draw(); scrollTo(0, 0); }); };
  SCENE.sky($('sky'), gif); SCENE.duel($('duel'), gif);
  const auction = AUCTION_UI({
    D, EL, ICONS, cv, paint, sheet, fit, calm, leave, catalog: () => C, fetch: async L => (await bring(L)).ids,
    fight: (T, names) => { match = { T, names }; dice = null; start(); },
    keep: T => { leave(); change(() => T.forEach((t, s) => { S.T[s].m = t.m; }), 'Squadre dell’asta nel menu.'); S.T.forEach((t, s) => { t.ace = T[s].ace; }); draw(); },
    chime: k => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); } catch (e) { return; } run.fast = false; ({ bid: [[520, 660]], new: [[300, 420], [420, 600]], sold: [[520, 520], [660, 660], [880, 880]], end: [[440, 440], [550, 550], [660, 660], [880, 880]] })[k].forEach(([a, b], i) => beep(a, b, .12, 'square', .04, i * .1)); },
  });
  $('toasta').onclick = () => { if (swap != null) stop(); SOUND.music('asta'); SCENE.swap(() => { tell(''); $('menu').hidden = true; $('asta').hidden = false; auction.render(); scrollTo(0, 0); }); };
  $('sim').onclick = $('sim2').onclick = () => { match = dice = null; start(); }; $('rand').onclick = gamble;
  $('dock').onclick = e => { const b = e.target.closest('[data-side]'); if (b) { const i = e.target.closest('[data-i]'); slot(+b.dataset.side, i ? +i.dataset.i : -1, e.target.closest('.x')); } }; $('top').onclick = () => scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
  // La barra in basso compare quando le squadre escono dallo schermo.
  new IntersectionObserver(e => { const up = !e[e.length - 1].isIntersecting && !$('menu').hidden; $('dock').classList.toggle('up', up); $('dock').inert = !up; }).observe($('vs')); $('back').onclick = quit;
  $('pause').onclick = () => { run.pause = !run.pause; $('pause').textContent = run.pause ? 'Riprendi' : 'Pausa'; };
  $('speed').onclick = () => { run.sp = { 1: 2, 2: 4, 4: 1 }[run.sp]; $('speed').textContent = `Velocità ${run.sp}×`; };
  $('skip').onclick = () => { run.fast = true; run.pause = false; SFX.hush(); acts = []; nums = []; };
  SOUND.music('menu');
  // Impostazioni: valgono subito, anche a scontro in corso.
  const mute = () => { sound = SETTINGS.get('audio'); $('snd').setAttribute('aria-pressed', sound); $('snd').textContent = sound ? 'Suoni attivi' : 'Suoni spenti'; }; mute(); $('snd').onclick = () => SETTINGS.set('audio', !sound);
  SETTINGS.on(k => { if (k === 'audio') { mute(); if (!sound) SFX.hush(); } if (k === 'numbers' && !SETTINGS.get(k)) nums = []; if (k === 'anim') { calm = SETTINGS.calm; $('lugia').src = gif(249, calm); if (calm) { acts = []; fx = []; base = [FX.pose(), FX.pose()]; ease = [0, 0]; shake = flash = 0; } } });
  RADIAL({
    // Una finestra aperta mette in pausa lo scontro; chi l'aveva già in pausa la ritrova così.
    pause: () => { if ($('fight').hidden || run.pause || run.fast || $('pause').disabled) return null; run.pause = true; const id = run.id; return () => { if (run.id === id) run.pause = false; }; },
    test: k => { if (SETTINGS.TUNE.includes(k)) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); } catch (e) { return; } if (k === 'cries') SOUND.cry(AC, [D[S.look] ? DEX.species.get(D[S.look].species).num : 25], false, () => sound); else if (sound) SFX.play(AC, SFX.CUE.super); },
  });
  addEventListener('claude:export', e => e.detail.setRows('#grid', D.map(s => ({ Pokémon: s.n, Tipi: s.els.map(x => EL[x].n).join(', '), Set: s.builds.map(b => b.n).join(', '), Descrizione: s.d }))));
  const boot = d => { try { load(d); } catch (e) { /* si tiene ciò che c'è */ } if (!cur()) S.sel = null; else S.look = cur().id; draw(); };
  stock(); document.querySelector('h1').innerHTML = [...'Brumaluna'].map((c, i) => `<span aria-hidden="true" style="--i:${i}">${c}</span>`).join('');
  SCENE.init($('scene'), $('hero')); Promise.race([document.fonts.ready, new Promise(k => setTimeout(k, 700))]).then(SCENE.open);
  const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => S);
  if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
}
