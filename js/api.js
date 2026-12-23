// Richieste a PokéAPI (https://pokeapi.co): Pokémon, elenco dei nomi e testi in italiano.
(function (G) {
  const { DEX, EL, NOMI, misses } = G.DATA, BASE = 'https://pokeapi.co/api/v2/', LIMIT = 12;
  const slug = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/♀/g, '-f').replace(/♂/g, '-m').replace(/[’'.:%]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  // Al massimo 12 richieste insieme, per non affaticare il servizio.
  let busy = 0; const queue = [];
  const turn = () => new Promise(ok => { const go = () => { busy++; ok(); }; busy < LIMIT ? go() : queue.push(go); }), free = () => { busy--; if (queue.length) queue.shift()(); };
  async function get(path) {
    await turn();
    try {
      let r; try { r = await fetch(path.startsWith('http') ? path : BASE + path, { signal: AbortSignal.timeout(15000), credentials: 'omit' }); } catch (e) { throw new Error('PokéAPI non risponde, controlla la connessione'); }
      if (!r.ok) throw Object.assign(new Error(r.status === 404 ? 'Pokémon non trovato' : `PokéAPI ha risposto con errore ${r.status}`), { status: r.status }); try { return await r.json(); } catch (e) { throw new Error('PokéAPI ha dato una risposta non valida'); }
    } finally { free(); }
  }
  const clean = (v, max) => String(v || '').replace(/\u00ad/g, '').replace(/[<>"`&]/g, '').replace(/'/g, '’').replace(/\s+/g, ' ').trim().slice(0, max);
  const italian = (list, key) => { const L = (Array.isArray(list) ? list : []).filter(x => x && x.language && x.language.name === 'it'); return L.length ? L[L.length - 1][key] : ''; };

  // Nomi italiani: PATH è la sezione di PokéAPI. Quelli che non esistono restano in inglese e non si chiedono più.
  const OTHER = { Leek: 'stick' }, path = n => OTHER[n] || slug(n) + (/ Z$/.test(n) ? '--held' : ''); // nomi che su PokéAPI sono diversi
  const PATH = { moves: 'move/', abilities: 'ability/', items: 'item/' };
  const names = list => Promise.all(list.filter(([k, id]) => id && !NOMI[k][id]).map(async ([k, id]) => {
    const n = DEX[k].get(id).name; try { NOMI[k][id] = clean(italian((await get(PATH[k] + path(n) + '/')).names, 'name'), 40) || n; } catch (e) { if (e.status === 404) NOMI[k][id] = n; } misses.delete(k + '/' + id);
  }));
  // Descrizione ufficiale in italiano (o, se manca, l'effetto in inglese). Si chiede solo quando serve e resta in memoria finché la pagina è aperta.
  const TEXT = new Map();
  function text(k, id) {
    const key = k + '/' + id; if (!TEXT.has(key)) TEXT.set(key, get(PATH[k] + path(DEX[k].get(id).name) + '/').then(j => { const L = j.flavor_text_entries, d = clean(italian(L, 'flavor_text') || italian(L, 'text'), 400).replace(/^Strumento da dare a un Pokémon\. /, ''), en = (j.effect_entries || []).find(x => x.language && x.language.name === 'en'); return d || (en ? 'In inglese: ' + clean(en.short_effect, 400) : ''); }).catch(e => { if (e.status === 404) return ''; TEXT.delete(key); throw e; }));
    return TEXT.get(key);
  }
  // Elenco completo: nome, numero su PokéAPI, numero della specie e tipi. Bastano 19 richieste leggere, una volta al giorno.
  // Le forme stanno accanto alla loro specie.
  const SPRITES = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/', DAY = 864e5, SAVED = 'brumaluna-elenco';
  const specie = name => { const w = name.split('-'); for (let n = w.length; n; n--) { const s = DEX.species.get(w.slice(0, n).join('')); if (s.exists && s.num > 0) return s.num; } return 0; };
  const idOf = u => +(/\/(\d+)\/$/.exec(u) || [])[1];
  // L'elenco salvato si usa solo se ogni voce ha la forma giusta: finisce nella pagina, e uno rovinato bloccherebbe il sito.
  const whole = v => Number.isInteger(v) && v >= 0;
  const sane = o => !!o && whole(o.t) && Array.isArray(o.L) && o.L.length > 0 && o.L.every(x => x && typeof x.name === 'string' && /^[a-z0-9-]+$/.test(x.name) && whole(x.id) && x.id > 0 && whole(x.num) && Array.isArray(x.types) && x.types.length > 0 && x.types.every(t => typeof t === 'string' && Object.prototype.hasOwnProperty.call(EL, t)));
  async function catalog(step = () => {}) {
    let old = null; try { old = JSON.parse(localStorage.getItem(SAVED)); } catch (e) { /* memoria assente */ }
    if (sane(old)) { if (Date.now() - old.t < DAY) return old.L; } else old = null;
    try {
      let n = 0; const part = u => get(u).then(j => { step(++n / 19); return j; }), [all, ...types] = await Promise.all([part('pokemon?limit=5000'), ...Object.values(EL).map(t => part(`type/${t.i}/`))]), T = {};
      Object.keys(EL).forEach((k, i) => types[i].pokemon.forEach(p => (T[p.pokemon.name] = T[p.pokemon.name] || []).push([p.slot, k])));
      const L = all.results.filter(x => T[x.name] && /^[a-z0-9-]+$/.test(x.name)).map(x => { const id = idOf(x.url); return { name: x.name, id, num: id < 10000 ? id : specie(x.name), types: T[x.name].sort((a, b) => a[0] - b[0]).map(t => t[1]) }; }).sort((a, b) => (a.num || 1e6) - (b.num || 1e6) || a.id - b.id);
      try { localStorage.setItem(SAVED, JSON.stringify({ t: Date.now(), L })); } catch (e) { /* idem */ } return L;
    } catch (e) { if (old) return old.L; throw e; }
  }
  const title = name => name.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  G.API = { BASE, SPRITES, DAY, slug, title, get, clean, italian, names, text, catalog, sane };
})(typeof window === 'undefined' ? globalThis : window);
