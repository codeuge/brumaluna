// Schermata del minigioco ad aste. Le regole stanno in js/auction.js; app.js presta immagini, schede e scontro.
window.AUCTION_UI = ({ D, EL, ICONS, cv, paint, sheet, fit, catalog, fetch, fight, keep, leave, chime, calm }) => {
  const { create, pool, kinds, draw, REGIONS, LOTS, EACH, CREDITS } = AUCTION, root = document.getElementById('board'), WHO = ['Player 1', 'Player 2'], KEY = 'brumaluna-asta';
  const ALL = { gen: [1, 2, 3, 4, 5, 6, 7, 8, 9], region: REGIONS.map(r => r[0]), type: Object.keys(EL) };
  let o = { gen: [], region: [], type: [], mega: false, tera: false, base: false, legend: false, strong: false, final: false }, g = null, bid = 1, ace = [-1, -1], load = null, oops = '', fresh = true;
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) for (const k in o) if (ALL[k]) o[k] = ALL[k].filter(v => [].concat(s[k]).includes(v)); else if (typeof s[k] === 'boolean') o[k] = s[k]; } catch (e) { /* memoria assente */ }
  // Con «Solo forme base» mega e ultime evoluzioni non possono uscire: si spengono.
  const NOT = ['mega', 'final'], tidy = () => { if (o.base) NOT.forEach(k => (o[k] = false)); }; tidy();
  const cr = n => `${n} ${n === 1 ? 'credito' : 'crediti'}`, coin = '<i class="coin"></i>';
  const FLAGS = [['mega', 'Megaevoluzioni', 'Possono uscire anche mega e forme primordiali'], ['tera', 'Teracristallizzazione', 'A fine asta ogni giocatore sceglie chi la usa'], ['base', 'Solo forme base', 'Solo il primo stadio di chi si evolve'], ['legend', 'Solo leggendari', 'Leggendari e misteriosi'], ['strong', 'Solo BST 500+', 'Statistiche base da 500 in su'], ['final', 'Solo ultime evoluzioni', 'Chi non può più evolversi']];

  // Clic: aggiunge o toglie. Doppio clic: prende dal primo fino a quello cliccato; se era già così, svuota. I pulsanti si ridisegnano a ogni clic, quindi il doppio clic si riconosce qui.
  let tap = null;
  function choose(k, v) {
    const L = ALL[k], now = performance.now(), upto = L.slice(0, L.indexOf(v) + 1);
    if (tap && tap.k === k && tap.v === v && now - tap.t < 400) { o[k] = String(tap.was) === String(upto) ? [] : upto; tap = null; return; }
    tap = { k, v, t: now, was: o[k] }; o[k] = L.filter(x => (x === v) !== o[k].includes(x));
  }
  function setup() {
    const L = pool(catalog(), o), n = kinds(L), ok = n >= LOTS, chip = (k, v, t, on, more = '') => `<button data-k="${k}" data-v="${v}" aria-pressed="${on}" ${more}>${t}</button>`;
    return `<section class="card setup"><div class="cap"><h2>Asta al buio</h2><button data-a="leave">Torna al menu</button></div>
      <details class="law" ${rules || !slim.matches ? 'open' : ''}><summary>Regole</summary><ul class="rules"><li>${LOTS} Pokémon a sorpresa, ${CREDITS} crediti a testa: alla fine ognuno ne ha ${EACH}.</li><li>A turno si fa la prima offerta. <b>+3</b> vuol dire «pago 3 e lo prendo io», <b>−3</b> «lo prendi tu e ti do 3 crediti».</li><li>L’altro rilancia nello stesso verso o passa. Paga solo chi ha fatto l’ultima offerta: con <b>−</b> i crediti vanno all’avversario.</li><li>Se passate entrambi, va gratis a chi ha meno Pokémon (a parità, a chi doveva iniziare).</li></ul></details>
      <p class="how">Puoi sceglierne più di uno. Doppio clic: prendi o togli anche tutti quelli prima. Nessuna scelta: tutti.</p>
      <div class="opt"><h3>Generazione</h3><div class="chips sq">${Array.from({ length: 9 }, (_, i) => chip('gen', i + 1, i + 1, o.gen.includes(i + 1), `aria-label="Generazione ${i + 1}"`)).join('')}</div></div>
      <div class="opt"><h3>Regione</h3><div class="chips">${REGIONS.map(([r]) => chip('region', r, r, o.region.includes(r))).join('')}</div></div>
      <div class="opt"><h3>Tipo</h3><div class="chips ty${o.type.length ? ' some' : ''}">${Object.keys(EL).map(k => chip('type', k, `<img src="${ICONS}${EL[k].i}.png" alt="">`, o.type.includes(k), `style="--t:${EL[k].c}" aria-label="${EL[k].n}" title="${EL[k].n}"`)).join('')}</div></div>
      <div class="flags">${FLAGS.map(([k, t, d]) => `<button role="switch" data-flag="${k}" aria-checked="${o[k]}" ${o.base && NOT.includes(k) ? 'disabled' : ''}><i></i><b>${t}</b><small>${d}</small></button>`).join('')}</div>
      <div class="go2"><p role="status">${load ? `Preparo i Pokémon, senza sbirciare… ${load.n} di ${LOTS}` : oops || (!catalog().length ? 'Aspetto l’elenco dei Pokémon…' : ok ? `${n} Pokémon possibili` : `Solo ${n} Pokémon possibili: ne servono almeno ${LOTS}. Togli qualche filtro.`)}</p><button class="add" data-a="begin" ${ok && !load ? '' : 'disabled'}>${load ? 'Un attimo…' : 'Inizia l’asta'}</button></div></section>`;
  }
  // Sul telefono le regole si aprono con un tocco; altrove si vedono sempre. La schermata si ridisegna a ogni scelta: si ricorda se erano aperte.
  const slim = matchMedia('(max-width:760px)'); let rules = false; slim.addEventListener('change', () => { if (!g && root.querySelector('.law')) render(); });
  root.addEventListener('toggle', e => { if (e.target.matches('.law') && slim.matches) rules = e.target.open; }, true);
  // Colonna di un giocatore: crediti e squadra.
  function side(s) {
    const end = g.phase === 'end', turn = g.phase === 'bid' && g.who === s, new_ = g.phase === 'sold' && g.sold.to === s;
    return `<section class="team ${s ? 'cor' : 'lag'}${turn ? ' on' : ''}" aria-label="${WHO[s]}"><div class="top"><h2>${WHO[s]}</h2></div><p class="cash">${coin}<b>${g.cr[s]}</b><span>${turn ? 'Tocca a te' : g.cr[s] === 1 ? 'credito' : 'crediti'}</span></p><div class="slots">${Array.from({ length: EACH }, (_, i) => {
      const id = g.T[s][i]; if (id == null) return '<div class="slot empty"></div>'; const z = ace[s] === i, can = end && o.tera && !D[id].from;
      return `<button class="slot full${new_ && i === g.T[s].length - 1 && fresh ? ' pop' : ''}${z ? ' sel' : ''}" data-s="${s}" data-i="${i}" ${can ? `aria-pressed="${z}"` : 'disabled'} aria-label="${D[id].n}">${z ? '<i>Tera</i>' : ''}${cv(id, z, D[id].builds[0].tera)}<span>${D[id].n}</span></button>`; }).join('')}</div></section>`;
  }
  function table() {
    const q = g.phase, b = g.bid, w = g.who, r = 1 - w, id = q === 'end' ? null : g.lots[g.n], lo = g.min(); bid = Math.max(lo, Math.min(bid, g.cr[w]));
    const balls = `<ol class="lots" aria-label="Pokémon all’asta">${g.lots.map((_, i) => `<li class="${g.owner[i] === 0 ? 'lag' : g.owner[i] === 1 ? 'cor' : ''}${i === g.n && q !== 'end' ? ' now' : ''}"></li>`).join('')}</ol>`;
    let act;
    if (q === 'bid') {
      const say = !b ? (g.passed ? `${WHO[r]} passa. ${WHO[w]}, vuoi fare un’offerta?` : `${WHO[w]}, a te la prima offerta.`) : b.sign > 0 ? `${WHO[r]} offre <b>+${b.x}</b> per prenderlo.` : `${WHO[r]} offre <b>−${b.x}</b> per darlo a ${WHO[w]}, che incassa i crediti.`;
      act = `<p class="say" role="status">${say}</p><div class="bid ${w ? 'cor' : 'lag'}"><span class="turn">${WHO[w]}</span><div class="step"><button data-a="less" aria-label="Un credito in meno" ${bid <= lo ? 'disabled' : ''}>−</button><output>${coin}${bid}</output><button data-a="more" aria-label="Un credito in più" ${bid >= g.cr[w] ? 'disabled' : ''}>+</button></div>
        ${!b || b.sign > 0 ? `<button class="plus" data-a="plus"><b>+${bid}</b>${b ? 'Rilancia' : 'Lo prendo io'}</button>` : ''}${!b || b.sign < 0 ? `<button class="minus" data-a="minus"><b>−${bid}</b>${b ? 'Rilancia' : `A ${WHO[r]}`}</button>` : ''}<button data-a="pass"><b>Passo</b>${!b ? (g.passed ? 'Va gratis' : 'Decide l’altro') : b.sign > 0 ? `Va a ${WHO[r]}` : `Lo prendo e incasso ${b.x}`}</button></div>`;
    } else if (q === 'sold') {
      const s = g.sold, n = D[s.id].n; act = `<p class="say big" role="status">${s.by == null ? `Nessuna offerta: ${n} va gratis a ${WHO[s.to]}.` : s.sign > 0 ? `${WHO[s.to]} prende ${n} per ${cr(s.x)}!` : `${WHO[s.to]} prende ${n} e riceve ${cr(s.x)} da ${WHO[s.by]}!`}</p><div class="bid"><button class="add" data-a="next">${g.n + 1 < LOTS ? 'Prossimo Pokémon' : 'Vedi le squadre'}</button></div>`;
    }
    const mid = q === 'end' ? `<section class="card done"><h2>Asta finita!</h2>${g.gifts.length ? `<p>Una squadra era già completa: ${g.gifts.map(i => D[i].n).join(', ')} ${g.gifts.length > 1 ? 'sono andati' : 'è andato'} gratis all’altra.</p>` : ''}<p>${o.tera ? 'Se volete, cliccate nella vostra squadra il Pokémon che userà la Tera, uno a testa. Chi megaevolve non può.' : 'Le squadre sono pronte.'}</p><button class="add" data-a="fight">Combattete!</button><button data-a="keep">Porta le squadre nel menu</button><button data-a="new">Nuova asta</button></section>`
      : `<section class="card"><div id="lot" class="${fresh && q === 'bid' && !b && !g.passed ? 'new' : ''}">${(h => `<div>${h.head}${h.pair}${h.note}</div><div>${h.moves}${h.data}${h.stats}</div>`)(sheet(D[id], { tera: o.tera }))}</div>${act}</section>`;
    return `${balls}<div class="table">${side(0)}${mid}${side(1)}</div>`;
  }
  function render() {
    const f = document.activeElement, at = f && root.contains(f) && (f.dataset.a ? `[data-a="${f.dataset.a}"]` : f.dataset.flag ? `[data-flag="${f.dataset.flag}"]` : f.dataset.k ? `[data-k="${f.dataset.k}"][data-v="${f.dataset.v}"]` : f.dataset.s ? `[data-s="${f.dataset.s}"][data-i="${f.dataset.i}"]` : '');
    root.innerHTML = `<header class="bar2">${g ? '<button data-a="leave">Torna al menu</button>' : '<span></span>'}<h1>Minigioco aste</h1>${g ? '<button data-a="new">Ricomincia</button>' : '<span></span>'}</header>${g ? table() : setup()}`; paint(root); const lot = document.getElementById('lot'); if (lot) fit(lot);
    const b = at && root.querySelector(at + ':not(:disabled)') || at && g && root.querySelector('.bid button:not(:disabled),.done .add'); if (b) b.focus({ preventScroll: true }); fresh = false;
  }
  // Scarica i Pokémon sorteggiati. Se qualcuno non arriva si passa ai successivi, senza dirne il nome.
  async function begin() {
    const line = draw(pool(catalog(), o)), job = load = { n: 0, bad: 0 }, got = []; oops = ''; render();
    try {
      while (got.length < LOTS && line.length) { const L = line.splice(0, Math.min(4, LOTS - got.length)).map(x => x.name), ids = await fetch(L).catch(() => []); if (load !== job) return; got.push(...ids.filter(i => !got.includes(i))); job.n = got.length; render(); if (!ids.length && ++job.bad > 2) break; }
    } finally { if (load === job) load = null; }
    if (got.length < LOTS) { oops = 'Non riesco a scaricare i Pokémon. Controlla la connessione e riprova.'; render(); return; }
    g = create(got); ace = [-1, -1]; bid = 1; fresh = true; render(); scrollTo(0, 0); chime('new');
  }
  const teams = () => g.T.map((t, s) => ({ m: t.map(id => ({ id, b: 0 })), ace: ace[s] }));
  root.onclick = e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; const a = b.dataset.a;
    if (b.dataset.k) choose(b.dataset.k, b.dataset.k === 'gen' ? +b.dataset.v : b.dataset.v);
    else if (b.dataset.flag) { const k = b.dataset.flag; o[k] = !o[k]; tidy(); }
    else if (b.dataset.i) { const s = +b.dataset.s, i = +b.dataset.i; ace[s] = ace[s] === i ? -1 : i; }
    else if (a === 'begin') { begin(); return; } else if (a === 'leave') { leave(); return; } else if (a === 'fight') { fight(teams(), WHO); return; } else if (a === 'keep') { keep(teams()); return; }
    else if (a === 'less') bid--; else if (a === 'more') bid++;
    else if (a === 'new') { g = null; load = null; } else if (a === 'next') { g.next(); bid = 1; fresh = true; chime(g.phase === 'end' ? 'end' : 'new'); }
    else { const ok = a === 'plus' ? g.offer(1, bid) : a === 'minus' ? g.offer(-1, bid) : a === 'pass' && g.pass(); if (ok) { fresh = g.phase === 'sold'; bid = g.min(); chime(fresh ? 'sold' : 'bid'); } }
    oops = ''; if (!g) try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (x) { /* idem */ } render();
  };
  return { render: () => { fresh = false; render(); }, idle: () => !g && !load };
};
