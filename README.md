# Brumaluna

Giocalo qui: https://codeuge.github.io/brumaluna/

Simulatore di battaglie Pokémon, in pixel art. Per usarlo in locale apri `index.html` nel browser: non serve installare nulla, ma serve la connessione a Internet.

All’avvio compaiono tutti i Pokémon e le squadre sono vuote. L’elenco si aggiorna una volta al giorno; dettagli e set si scaricano al primo clic. Le fonti sono fisse:

- [PokéAPI](https://pokeapi.co): tipi, statistiche, abilità, mosse che imparano, immagini, simboli dei tipi, testi e nomi italiani
- [Smogon](https://www.smogon.com): set competitivi, letti dalla [copia pubblica aggiornata ogni giorno](https://github.com/pkmn/smogon)

Gli scontri seguono le regole della nona generazione, al livello 50 con IV 31, applicate dal motore di Pokémon Showdown (`vendor/battle-sim.js`, licenza MIT).

## Cosa si può fare

- comporre due squadre dal catalogo, a mano o a caso, e scegliere chi usa la Teracristallizzazione
- guardare lo scontro, con le percentuali di vittoria su 100 ripetizioni; cliccando un Pokémon in campo la sua scheda resta aperta
- giocare in due al minigioco ad aste
- regolare animazioni, danni, disposizione delle squadre, suoni e volumi

## File

- `js/data.js`: tipi, nature, formula delle statistiche
- `js/api.js`: richieste a PokéAPI, elenco completo e nomi italiani
- `js/sets.js`: set di Smogon
- `js/import.js`: unisce le due fonti; per chi non ha un set ne compone due con le mosse che impara
- `js/engine.js`: collega il motore al gioco, con l’IA e la cronaca in italiano
- `js/arenas.js`: arene disegnate dal codice
- `js/duel-art.js`: mare e vulcano dietro lo scontro
- `js/sky-art.js`: mare di notte della homepage e tramonto dell’asta
- `js/tips.js`: spiegazioni al passaggio del mouse nelle schede dei Pokémon e sui pulsanti principali
- `js/scene.js`: scena notturna del menu, cielo dell’asta, animazioni degli sfondi e dissolvenza fra le schermate
- `js/moves-fx.js`: le animazioni, una riga per ogni mossa
- `js/fx.js`: effetti in pixel art, movimenti, meteo, cifre dei danni; in cima c’è la grammatica delle ricette
- `js/sfx.js`: suoni delle mosse, sintetizzati seguendo la stessa ricetta dell’animazione
- `js/tunes.js`: brani originali in stile 8 bit per menu, asta, lotta (sette, sorteggiati) e vittoria (spartiti e sintetizzatore)
- `js/sound.js`: versi dei Pokémon (da PokéAPI) e riproduzione della musica
- `js/settings.js`: preferenze (animazioni, danni, disposizione delle squadre, suoni, volumi), salvate nel browser solo se cambiate
- `js/radial.js`: la Poké Ball in alto a destra, il suo menu e le finestre Informazioni (privacy, crediti) e Impostazioni
- `js/auction.js`: regole del minigioco ad aste (estrazione, filtri, offerte)
- `js/auction-ui.js`: schermata del minigioco
- `js/app.js`: menu e regia dello scontro
- `style.css`: colori, cornici e animazioni (i colori sono in cima al file)
- `tools/serve.py`: server locale (`python3 tools/serve.py`, poi http://127.0.0.1:8791)
- `tools/build-sim.js`: ricrea il file del motore per aggiornarlo
- `tools/make-share.js`: ridisegna `favicon.ico` e le immagini in `img/` (icone e anteprima per WhatsApp e Discord)
- `tools/make-cursors.js`: ridisegna i cursori in `img/cursori/`

## Controlli e pubblicazione

`for f in test/*.test.js; do node "$f"; done` esegue tutti i controlli. Il sito è servito da GitHub Pages: ogni push su `main` lo aggiorna in circa un minuto. Prima di pubblicare aumenta il numero `?v=` in `index.html`, così i browser scaricano i file nuovi.

I dati che arrivano dalle fonti esterne o dal browser si controllano prima di mostrarli: se aggiungi una fonte, passala da `API.clean` o usa `textContent`.

## Licenza

Puoi usare Brumaluna, scaricarlo, studiarlo e modificarlo per te. Non puoi ridistribuirlo, né usarlo come base per qualcosa da distribuire o pubblicare, senza un permesso scritto: le condizioni complete sono in [LICENSE.txt](LICENSE.txt). Motore, caratteri e contenuti di altri seguono le loro licenze.

## Note legali

Progetto amatoriale, gratuito e non ufficiale: non è affiliato, sponsorizzato o approvato da Nintendo, Creatures, GAME FREAK o The Pokémon Company. Pokémon, i personaggi, le immagini e i versi appartengono ai rispettivi titolari. I set competitivi sono © Smogon e dei suoi collaboratori. Il motore degli scontri e la libreria `ts-chacha20` che contiene hanno licenza MIT (`vendor/LICENSE-battle-sim.txt`), i caratteri Jersey licenza OFL (`fonts/OFL-jersey.txt`).

Nessun cookie né statistiche; font e codice sono serviti dal sito. Se cambi i servizi esterni, aggiorna la Content-Security-Policy e l’informativa in `index.html`.
