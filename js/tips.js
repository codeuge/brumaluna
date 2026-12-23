// Spiegazioni al passaggio del mouse nella scheda di un Pokémon. Ogni voce porta data-tip="cosa:valore:numero del Pokémon".
// I testi di mosse, abilità e strumenti sono quelli ufficiali presi da PokéAPI; il resto si ricava dai dati del motore.
(function (G) {
  const { D, DEX, EL, TERA, ST, KEYS, NATURE, nome } = G.DATA, TYPES = Object.keys(EL);
  const list = a => a.map(t => TERA[t].n).join(', '), pc = ([a, b]) => Math.round(a / b * 100) + '%', num = x => String(x).replace('.', ',');
  // Quanto un tipo che attacca fa male a chi ha questi tipi.
  const hit = (atk, def) => def.reduce((k, t) => k * [1, 2, .5, 0][DEX.types.get(t).damageTaken[atk] || 0], 1);
  const rows = R => R.filter(r => r[1]).map(([k, x]) => `<span><i>${k}</i> ${x}</span>`).join('');
  function type(t, m) {
    if (t === 'Stellar') return ['Tipo Astrale', 'Potenzia una volta sola le mosse di ogni tipo. In difesa il Pokémon conserva i suoi tipi originali.'];
    const to = k => list(TYPES.filter(d => hit(t, [d]) === k)), own = D[m] && D[m].els.length > 1 ? D[m].els : [t], by = k => list(TYPES.filter(a => hit(a, own) === k));
    const O = [['Superefficace su', to(2)], ['Poco efficace su', to(.5)], ['Senza effetto su', to(0)]];
    return [`Tipo ${TERA[t].n}`, rows(m == null ? O : [...O, ...(own.length > 1 ? [['In difesa,', 'insieme al tipo ' + list(own.filter(x => x !== t)) + ':']] : []), ['Danni ×4 da', by(4)], ['Danni ×2 da', by(2)], ['Metà danni da', by(.5)], ['Un quarto da', by(.25)], ['Immune a', by(0)]])];
  }
  const BAD = { brn: 'scottare', par: 'paralizzare', psn: 'avvelenare', tox: 'iperavvelenare', slp: 'addormentare', frz: 'congelare', flinch: 'far tentennare', confusion: 'confondere' };
  // Ciò che la descrizione ufficiale non quantifica.
  function facts(x) {
    const F = [], L = x.secondaries || (x.secondary ? [x.secondary] : []);
    if (x.priority) F.push(`Priorità ${x.priority > 0 ? '+' : '−'}${Math.abs(x.priority)}: agisce ${x.priority > 0 ? 'prima' : 'dopo'} delle mosse normali.`);
    if (x.multihit) F.push(Array.isArray(x.multihit) ? `Colpisce da ${x.multihit[0]} a ${x.multihit[1]} volte.` : `Colpisce ${x.multihit} volte.`);
    if (x.drain) F.push(`Recupera il ${pc(x.drain)} del danno inflitto.`); if (x.heal) F.push(`Recupera il ${pc(x.heal)} dei PS massimi.`); if (x.recoil) F.push(`Contraccolpo: ${pc(x.recoil)} del danno inflitto.`);
    if (x.willCrit) F.push('È sempre un brutto colpo.'); else if (x.critRatio > 1) F.push('Brutto colpo più probabile.');
    for (const s of L) { const w = BAD[s.status || s.volatileStatus]; if (s.chance) F.push(w ? `${s.chance}% di probabilità di ${w}.` : `Effetto aggiuntivo: ${s.chance}% di probabilità.`); }
    if (x.flags && x.flags.contact) F.push('Mossa a contatto.'); return F.join(' ');
  }
  const KIND = { Physical: ['Mossa fisica', 'Il danno dipende dall’Attacco di chi la usa e dalla Difesa di chi la subisce.'], Special: ['Mossa speciale', 'Il danno dipende dall’Attacco Speciale di chi la usa e dalla Difesa Speciale di chi la subisce.'], Status: ['Mossa di stato', 'Non infligge danni diretti: cambia statistiche, condizioni o campo.'] };
  const WHAT = { hp: 'Quanti danni può subire prima di andare al tappeto.', atk: 'Rende più forti le sue mosse fisiche.', def: 'Riduce i danni delle mosse fisiche.', spa: 'Rende più forti le sue mosse speciali.', spd: 'Riduce i danni delle mosse speciali.', spe: 'Il più veloce agisce per primo, a parità di priorità.' };
  const GO = { sim: ['Simula scontro', 'Fa combattere da sole le due squadre che hai scelto. Alla fine vedi chi vince e con che probabilità.'], rand: ['Scontro random', 'Sorteggia due squadre da 6 Pokémon e le fa combattere subito. Le tue squadre restano come sono.'], asta: ['Minigioco aste', 'Per due giocatori: 12 Pokémon a sorpresa e 20 crediti a testa. A colpi di offerte ognuno si fa la squadra, poi si combatte.'] };
  // -> [titolo, testo, richiesta a PokéAPI]
  function about(key) {
    const [k, v, i] = key.split(':'), m = i ? +i : null, s = D[m];
    if (k === 'type') return type(v, m);
    if (k === 'tera') return [`Tera ${TERA[v].n}`, `Se usa la Teracristallizzazione diventa di tipo ${TERA[v].n} fino alla fine e le sue mosse di quel tipo fanno più danni. Una sola volta a scontro per squadra.`];
    if (k === 'move') { const x = DEX.moves.get(v); return [nome('moves', x.id), facts(x), ['moves', x.id]]; }
    if (k === 'cat') return KIND[v]; if (k === 'go') return GO[v];
    if (k === 'pow') { const x = DEX.moves.get(v); return x.category === 'Status' ? ['Potenza', 'Le mosse di stato non hanno potenza.'] : x.basePower > 1 ? [`Potenza ${x.basePower}`, `Più è alta, più danni fa.${s && s.els.includes(x.type) ? ' È dello stesso tipo del Pokémon: danni ×1,5.' : ''}`] : ['Potenza variabile', 'I danni seguono una regola propria della mossa.']; }
    if (k === 'acc') { const x = DEX.moves.get(v); return x.accuracy === true ? ['Precisione', 'Non può mancare il bersaglio per via della precisione.'] : [`Precisione ${x.accuracy}%`, x.accuracy === 100 ? 'Colpisce sempre, se precisione ed elusione non sono cambiate.' : `In media va a segno ${num(x.accuracy / 10)} volte su 10.`]; }
    if (k === 'abil') return [nome('abilities', v), '', ['abilities', v]];
    if (k === 'item') { if (!v) return ['Nessuno strumento', 'Questo Pokémon combatte senza strumento.']; return [nome('items', v), s && s.from ? turn(s) : '', ['items', v]]; }
    if (k === 'nature') { const n = DEX.natures.get(v); return [`Natura ${NATURE[v] || v}`, n.plus ? `${ST[n.plus]} +10%, ${ST[n.minus]} −10%.` : 'Non cambia nessuna statistica.']; }
    if (k === 'stat') { const B = s.builds[0], n = DEX.natures.get(B.nature); return [ST[v], WHAT[v] + rows([['Base', String(s.st[KEYS.indexOf(v)])], ['EV', String(B.evs[v] || 0)], ['Natura', n.plus === v ? '+10%' : n.minus === v ? '−10%' : '']])]; }
    if (k === 'bst') return ['BST', 'La somma delle sei statistiche base: dà un’idea della forza complessiva della specie.'];
    if (k === 'src') return v === 'smogon' ? ['Set da Smogon', 'Mosse, abilità, strumento, natura ed EV consigliati dalla comunità competitiva di Smogon.'] : ['Nessun set su Smogon', 'Le mosse sono scelte fra quelle che il Pokémon può imparare.'];
    if (k === 'iv') return ['Livello e IV', 'Tutti combattono al livello 50. Gli IV sono i valori innati, da 0 a 31: qui sono sempre al massimo.'];
    if (k === 'ev') return ['EV', 'Punti di allenamento: al massimo 252 per statistica e 510 in tutto. Al livello 50, ogni 8 EV valgono circa 1 punto.'];
    if (k === 'form') return v === 'from' ? [s.from.n, 'La forma con cui entra in campo.'] : v === 'now' ? [s.n, turn(s)] : [s.n, 'Il suo aspetto normale, senza Teracristallizzazione.'];
    return null;
  }
  const turn = s => `Entra in campo come ${s.from.n} e si trasforma ${/Primal/.test(s.species) ? 'appena entra.' : `${s.from.mid ? 'solo dopo essere sceso sotto metà PS e aver raggiunto la Forma Perfetta' : 'alla prima mossa'}. Ogni squadra può farlo una sola volta a scontro.`}`;
  G.TIPS = { about, hit };
  if (typeof document === 'undefined') return;

  const box = document.createElement('div'); box.id = 'tip'; box.setAttribute('role', 'tooltip'); box.hidden = true; document.body.append(box);
  let at = null, late = 0;
  const hide = () => { clearTimeout(late); if (at) at.removeAttribute('aria-describedby'); at = null; box.hidden = true; next = null; };
  // Sopra la lente, centrato sul puntatore; con tastiera o tocco, sopra la voce. Se in alto non c'è posto, sotto.
  let mouse = null;
  function place() {
    const r = at.getBoundingClientRect(), w = box.offsetWidth, h = box.offsetHeight, [x, top, low] = mouse ? [mouse[0], mouse[1] - 20, mouse[1] + 30] : [r.left + Math.min(r.width, 260) / 2, r.top - 8, r.bottom + 8], fix = (v, m) => Math.round(Math.max(8, Math.min(m, v)));
    box.style.transform = `translate(${fix(x - w / 2, innerWidth - w - 8)}px,${fix(top - h >= 8 ? top - h : low, innerHeight - h - 8)}px)`;
  }
  function show(e) {
    if (at === e) return; hide(); const a = about(e.dataset.tip); if (!a) return; at = e; e.removeAttribute('title'); e.setAttribute('aria-describedby', 'tip');
    const [t, x, ask] = a, draw = d => { box.innerHTML = `<b>${t}</b>${d ? `<p>${d}</p>` : ''}${x ? `<p${ask ? ' class="more"' : ''}>${x}</p>` : ''}`; box.hidden = false; place(); };
    if (!ask) { draw(''); return; } draw('Cerco la descrizione…'); G.API.text(...ask).then(d => { if (at === e) draw(d || 'Descrizione non disponibile.'); }, () => { if (at === e) draw('Non riesco a scaricare la descrizione. Controlla la connessione.'); });
  }
  // Sulle immagini conta solo il Pokémon, non il vuoto attorno: si guarda se vicino al puntatore c'è un punto disegnato.
  function solid(c, e) { const r = c.getBoundingClientRect(), k = c.width / Math.min(r.width, r.height), z = 3, x = Math.round((e.clientX - r.left - r.width / 2) * k + c.width / 2), y = Math.round((e.clientY - r.top - r.height / 2) * k + c.height / 2), d = c.getContext('2d').getImageData(x - z, y - z, z * 2 + 1, z * 2 + 1).data; for (let i = 3; i < d.length; i += 4) if (d[i] > 20) return true; return false; }
  const of = e => { const t = e.target.closest && e.target.closest('#info [data-tip],#lot [data-tip],#peek.pin [data-tip],.go [data-tip]:not(:disabled)'); return t && t.matches('canvas') && !solid(t, e) ? null : t; };
  let next = null; const lit = t => { for (const c of document.querySelectorAll('.pair .hit')) if (c !== t) c.classList.remove('hit'); if (t && t.closest('.pair')) t.classList.add('hit'); };
  const over = e => { if (e.pointerType !== 'mouse') return; mouse = [e.clientX, e.clientY]; const t = of(e) || null; if (t && t === next) return; if (t && t.closest('.go')) hide(); next = t; lit(t); clearTimeout(late); if (!t) hide(); else if (t !== at) late = setTimeout(() => t.offsetParent && !t.disabled && show(t), t.closest('.go') ? 1000 : at ? 0 : 120); }; // sui pulsanti del menu solo se ci si ferma 1 secondo
  document.addEventListener('pointerover', over); document.addEventListener('pointermove', e => { over(e); if (at && e.pointerType === 'mouse') { mouse = [e.clientX, e.clientY]; place(); } }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { hide(); lit(null); });
  document.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') { mouse = null; if (of(e) !== at) hide(); } else if (e.target.closest('.go')) hide(); }); document.addEventListener('click', e => { const t = of(e); if (t && !e.target.closest('a,.go')) show(t); }); // sul telefono si apre toccando
  document.addEventListener('focusin', e => { const t = of(e); if (t && !t.closest('.go') && e.target.matches(':focus-visible')) { mouse = null; show(t); } }); document.addEventListener('focusout', hide);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); }); addEventListener('scroll', hide, { passive: true }); addEventListener('resize', hide);
  for (const i of ['info', 'board', 'peek']) new MutationObserver(() => { if (at && !at.isConnected) hide(); }).observe(document.getElementById(i), { childList: true, subtree: true });
})(typeof window === 'undefined' ? globalThis : window);
