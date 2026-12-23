// Brani originali in stile 8 bit. Nessun file audio: si sintetizzano qui.
// Spartito: un accordo per battuta; nella melodia ogni nota è "nome:durata in sedicesimi", il punto è una pausa, | separa le battute.
(function (G) {
  const T = {
    menu: { bpm: 92, scale: 'g a b c d e f#', style: 'calm', order: 'A B', parts: {
      A: ['G Em C D G Em Am D', 'd5:4 b4:2 d5:2 g5:6 f#5:2 | e5:8 b4:4 e5:4 | g5:6 e5:2 c5:4 e5:4 | d5:12 .:4 | d5:4 b4:2 d5:2 g5:4 b5:4 | b5:6 a5:2 g5:4 e5:4 | c5:4 e5:4 a5:6 g5:2 | f#5:12 .:4'],
      B: ['C D Bm Em C D G G', 'e5:4 g5:4 c6:6 b5:2 | a5:8 f#5:4 d5:4 | d5:4 f#5:4 b5:6 a5:2 | g5:12 f#5:2 e5:2 | c5:4 e5:4 g5:4 e5:4 | f#5:6 g5:2 a5:8 | g5:8 d5:4 b4:4 | g4:8 .:8'] } },
    asta: { bpm: 126, swing: .6, scale: 'c d eb f g ab bb b f#', style: 'sneaky', order: 'A A+ B', parts: {
      A: ['Cm Cm Fm G Cm Ab Fm G', 'c5:2 .:2 eb5:2 c5:2 g5:2 .:2 eb5:2 .:2 | g5:2 f#5:2 g5:4 eb5:2 d5:2 c5:4 | f5:2 .:2 ab5:2 f5:2 c6:2 .:2 ab5:2 .:2 | b5:2 .:2 g5:2 .:2 d5:4 .:4 | c5:2 .:2 eb5:2 c5:2 g5:2 .:2 c6:4 | c6:2 bb5:2 ab5:4 eb5:4 c5:4 | f5:2 g5:2 ab5:4 c6:4 ab5:4 | g5:4 f5:2 d5:2 b4:4 .:4'],
      B: ['Eb Bb Ab G Eb Bb G Cm', 'g5:6 f5:2 eb5:4 g5:4 | f5:6 eb5:2 d5:4 bb4:4 | c5:4 eb5:4 ab5:6 g5:2 | g5:4 .:4 b4:2 d5:2 g5:4 | bb5:6 g5:2 eb5:4 g5:4 | d6:6 c6:2 bb5:4 f5:4 | g5:2 ab5:2 b5:4 d6:4 b5:4 | c6:4 g5:4 c5:4 .:4'] } },
    lotta1: { bpm: 168, scale: 'e f# g a b c d d#', style: 'battle', order: 'I / A A+ B+ C', parts: {
      I: ['Em Em C B', 'e4:2 e4:2 b4:2 e4:2 g4:2 e4:2 b4:4 | e5:2 e5:2 b5:2 e5:2 g5:2 e5:2 b5:4 | c6:3 g5:3 e5:2 c6:3 g5:3 e5:2 | b5:4 f#5:4 d#5:4 b4:4'],
      A: ['Em Em C D Em Em C B', 'e5:3 b4:3 e5:2 g5:4 f#5:2 e5:2 | b5:6 a5:2 g5:4 f#5:4 | e5:3 g5:3 c6:6 b5:4 | a5:6 f#5:2 d5:4 e5:2 f#5:2 | g5:3 e5:3 b4:2 e5:4 g5:2 a5:2 | b5:4 d6:4 e6:4 b5:4 | c6:6 b5:2 g5:4 e5:4 | f#5:6 d#5:2 b4:8'],
      B: ['G D Em C G D B B', 'd6:8 b5:4 g5:4 | a5:6 b5:2 a5:4 f#5:4 | g5:8 b5:4 e6:4 | e6:6 d6:2 c6:8 | b5:4 d6:4 g6:6 f#6:2 | f#6:6 e6:2 d6:4 a5:4 | b5:3 d#6:3 f#6:6 d#6:4 | b5:2 .:2 b5:2 .:2 b5:2 c6:2 d#6:2 f#6:2'],
      C: ['Am Em Am B Am Em C B', 'a4:2 c5:2 e5:2 a5:4 g5:2 e5:4 | g5:2 f#5:2 e5:2 b4:4 e5:2 g5:4 | a5:2 g5:2 e5:2 c5:4 e5:2 a5:4 | b5:4 a5:4 f#5:4 d#5:4 | c6:6 b5:2 a5:4 e5:4 | b5:6 a5:2 g5:4 e5:4 | c5:2 e5:2 g5:2 c6:4 g5:2 e5:4 | d#5:4 f#5:4 b5:4 a5:4'] } },
    lotta2: { bpm: 152, scale: 'd e f g a bb c c#', style: 'march', order: 'I / A A+ B+ C', parts: {
      I: ['Dm A', 'd4:2 f4:2 a4:2 d5:2 f5:2 a5:2 d6:4 | c#6:4 a5:4 e5:4 c#5:4'],
      A: ['Dm Bb C A Dm Bb Gm A', 'd5:2 .:1 d5:1 f5:2 a5:4 g5:2 f5:2 e5:2 | d5:6 f5:2 bb5:6 a5:2 | g5:4 e5:4 c5:4 e5:4 | a5:6 g5:2 e5:4 c#5:4 | d5:2 .:1 d5:1 f5:2 a5:4 bb5:2 a5:4 | d6:6 c6:2 bb5:4 f5:4 | g5:4 bb5:4 d6:4 bb5:4 | a5:4 c#6:4 e6:8'],
      B: ['F C Dm Bb F C Gm A', 'c6:6 a5:2 f5:4 a5:4 | g5:6 a5:2 g5:4 e5:4 | f5:4 a5:4 d6:6 c6:2 | bb5:12 a5:2 bb5:2 | c6:4 f6:6 e6:2 c6:4 | e6:6 d6:2 c6:4 g5:4 | bb5:4 d6:4 g6:6 f6:2 | e6:6 c#6:2 a5:8'],
      C: ['Bb C Dm Dm Bb C A A', 'f5:8 d5:4 f5:4 | g5:8 e5:4 g5:4 | a5:12 g5:2 f5:2 | d5:4 f5:4 a5:4 d6:4 | d6:8 bb5:4 f5:4 | e6:8 c6:4 g5:4 | c#6:4 e6:4 a6:8 | a5:2 c#6:2 e6:2 c#6:2 a5:2 c#6:2 e6:4'] } },
    lotta3: { bpm: 176, scale: 'a b c d e f g g#', style: 'gallop', order: 'I / A A+ B+ C', parts: {
      I: ['Am Am F E', 'a5:2 e5:2 a5:2 b5:2 c6:4 b5:4 | a5:2 e5:2 a5:2 b5:2 c6:4 e6:4 | f6:4 e6:2 c6:2 a5:4 c6:4 | b5:4 g#5:4 e5:8'],
      A: ['Am F C G Am F Dm E', 'a5:6 e5:2 c6:4 b5:2 a5:2 | c6:6 a5:2 f5:4 a5:4 | g5:6 a5:2 g5:4 e5:4 | d5:4 g5:4 b5:8 | a5:4 c6:2 e6:8 d6:2 | c6:4 d6:2 c6:2 a5:4 f5:4 | d6:6 c6:2 a5:4 f5:4 | e5:4 g#5:4 b5:4 e6:4'],
      B: ['F G Am Em F G E E', 'f6:6 e6:2 c6:4 a5:4 | d6:6 e6:2 d6:4 b5:4 | c6:4 e6:4 a6:8 | g6:6 e6:2 b5:4 g5:4 | a5:4 c6:4 f6:6 e6:2 | d6:4 g6:4 b5:4 d6:4 | e6:3 d6:3 b5:2 g#5:4 b5:4 | e5:2 g#5:2 b5:2 d6:2 e6:8'],
      C: ['Dm Am Dm Am F C E E', 'd5:2 .:2 f5:2 .:2 a5:4 g5:2 f5:2 | e5:2 .:2 a5:2 .:2 c6:4 b5:2 a5:2 | d6:2 .:2 a5:2 .:2 f5:4 a5:4 | c6:2 .:2 a5:2 .:2 e5:8 | f5:4 g5:4 a5:4 c6:4 | e6:6 d6:2 c6:4 g5:4 | b5:4 .:4 g#5:4 .:4 | e6:2 d6:2 b5:2 g#5:2 b5:4 e5:4'] } },
    lotta4: { bpm: 140, scale: 'c d eb f g ab bb b', style: 'dark', order: 'I / A A+ C B+', parts: {
      I: ['Cm Ab', 'c5:4 .:4 g5:4 .:4 | ab5:6 g5:2 eb5:4 c5:4'],
      A: ['Cm Cm Ab G Cm Fm Ab G', 'c5:4 eb5:2 d5:2 c5:4 g5:4 | g5:6 f5:2 eb5:4 d5:4 | c5:4 eb5:4 ab5:6 g5:2 | g5:8 b4:4 d5:4 | c6:4 bb5:2 g5:2 eb5:4 g5:4 | ab5:6 g5:2 f5:4 c5:4 | eb5:4 ab5:4 c6:4 eb6:4 | d6:6 c6:2 b5:8'],
      B: ['Fm Cm Bb Eb Ab Fm G G', 'f5:4 ab5:4 c6:6 bb5:2 | g5:6 c6:2 eb6:8 | d6:6 c6:2 bb5:4 f5:4 | g5:4 bb5:4 eb6:8 | c6:6 bb5:2 ab5:4 eb5:4 | f5:4 ab5:4 c6:4 f6:4 | d6:3 b5:3 g5:2 d6:4 f6:4 | g6:8 d6:4 b5:4'],
      C: ['Cm Bb Ab G Cm Bb Ab G', 'c5:2 c5:2 .:2 c5:2 eb5:2 .:2 g5:4 | bb4:2 bb4:2 .:2 bb4:2 d5:2 .:2 f5:4 | ab4:2 ab4:2 .:2 ab4:2 c5:2 .:2 eb5:4 | g4:2 g4:2 .:2 b4:2 d5:2 .:2 g5:4 | g5:2 .:2 eb6:4 c6:4 g5:4 | f5:2 .:2 d6:4 bb5:4 f5:4 | eb5:2 .:2 c6:4 ab5:4 eb5:4 | d5:4 g5:4 b5:4 d6:4'] } },
    lotta5: { bpm: 160, swing: .4, scale: 'g a b c d e f# f', style: 'bounce', order: 'I / A A+ B+ C', parts: {
      I: ['G F', 'g5:2 .:1 g5:1 b5:2 d6:2 g6:4 d6:4 | c6:4 a5:4 f5:4 a5:4'],
      A: ['G F C G G F C D', 'b5:3 g5:3 d5:2 g5:4 b5:4 | a5:3 f5:3 c5:2 f5:4 a5:4 | g5:3 c6:3 e6:2 c6:4 g5:4 | b5:6 a5:2 g5:8 | d6:3 b5:3 g5:2 b5:4 d6:4 | c6:3 a5:3 f5:2 a5:4 c6:4 | e6:4 c6:2 d6:2 e6:4 g6:4 | f#6:4 d6:4 a5:8'],
      B: ['Em C G D Em C D D', 'e6:6 d6:2 b5:4 g5:4 | c6:6 b5:2 g5:4 e5:4 | d5:4 g5:4 b5:6 a5:2 | a5:4 d6:4 f#6:8 | g6:6 f#6:2 e6:4 b5:4 | e6:4 d6:2 c6:2 g5:4 c6:4 | d6:2 .:2 d6:2 .:2 a5:2 b5:2 c6:2 a5:2 | d6:4 f#6:4 a6:8'],
      C: ['C G C D C G Am D', 'e5:2 g5:2 c6:4 e6:2 d6:2 c6:4 | d6:4 b5:4 g5:4 b5:4 | c6:2 e6:2 g6:4 e6:4 c6:4 | a5:4 d6:4 f#5:8 | g5:4 e5:4 c5:4 e5:4 | b4:4 d5:4 g5:8 | c6:4 a5:4 e5:4 a5:4 | f#5:4 a5:4 d6:4 c6:4'] } },
    lotta6: { bpm: 184, scale: 'f# g# a b c# d e f', style: 'rush', order: 'I / A A+ C B+', parts: {
      I: ['F#m F#m', 'f#5:1 .:1 f#5:1 .:1 a5:2 f#5:2 c#6:4 a5:4 | f#5:1 .:1 f#5:1 .:1 a5:2 c#6:2 f#6:8'],
      A: ['F#m D E C# F#m D Bm C#', 'c#6:6 b5:2 a5:4 f#5:4 | a5:6 b5:2 a5:4 d5:4 | g#5:4 b5:4 e6:6 d6:2 | c#6:12 b5:2 g#5:2 | f#5:2 a5:2 c#6:4 f#6:6 e6:2 | d6:4 a5:4 f#5:4 a5:4 | b5:4 d6:4 f#6:4 d6:4 | c#6:4 f5:4 g#5:4 c#6:4'],
      B: ['D E F#m A D E C# C#', 'd6:8 f#6:4 a6:4 | g#6:6 f#6:2 e6:4 b5:4 | c#6:4 f#6:4 a6:8 | e6:6 c#6:2 a5:4 c#6:4 | f#6:6 e6:2 d6:4 a5:4 | b5:4 e6:4 g#6:6 f#6:2 | f6:4 c#6:4 g#5:4 c#6:4 | c#6:2 .:2 c#6:2 .:2 f6:4 g#6:4'],
      C: ['Bm F#m Bm F#m D A C# C#', 'b4:2 d5:2 f#5:2 b5:2 d6:4 b5:4 | c#5:2 f#5:2 a5:2 c#6:2 a5:4 f#5:4 | d6:2 b5:2 f#5:2 d5:2 f#5:4 b5:4 | a5:2 f#5:2 c#5:2 a4:2 c#5:8 | f#5:4 a5:4 d6:4 f#6:4 | e6:6 c#6:2 a5:4 e5:4 | g#5:8 f5:8 | c#5:2 f5:2 g#5:2 c#6:2 f6:4 g#6:4'] } },
    lotta7: { bpm: 132, scale: 'g a bb c d eb f f#', style: 'epic', order: 'I / A+ B+ C A+', parts: {
      I: ['Gm Eb F D', 'g4:4 bb4:4 d5:8 | eb5:6 d5:2 bb4:4 g4:4 | f5:4 a5:4 c6:8 | d6:4 a5:4 f#5:4 d5:4'],
      A: ['Gm F Eb D Gm F Eb D', 'd6:6 c6:2 bb5:4 g5:4 | a5:6 bb5:2 c6:4 a5:4 | g5:4 bb5:4 eb6:6 d6:2 | d6:8 f#5:4 a5:4 | bb5:4 d6:4 g6:8 | f6:6 eb6:2 c6:4 a5:4 | bb5:6 c6:2 bb5:4 g5:4 | a5:4 f#5:4 d5:8'],
      B: ['Eb F Gm Bb Cm Gm D D', 'g6:8 eb6:4 bb5:4 | f6:6 eb6:2 c6:4 f6:4 | d6:12 c6:2 bb5:2 | f6:6 d6:2 bb5:8 | c6:4 eb6:4 g6:6 f6:2 | d6:6 bb5:2 g5:4 bb5:4 | a5:4 d6:4 f#6:8 | a6:4 f#6:4 d6:4 a5:4'],
      C: ['Gm Cm Gm D Eb F D D', 'g5:2 a5:2 bb5:4 d5:4 g5:4 | eb5:2 g5:2 c6:4 g5:4 eb5:4 | d5:2 g5:2 bb5:4 d6:4 bb5:4 | a5:6 bb5:2 a5:4 f#5:4 | g5:4 bb5:4 eb6:8 | a5:4 c6:4 f6:8 | f#6:3 d6:3 a5:2 d6:4 f#6:4 | d6:2 a5:2 f#5:2 a5:2 d5:8'] } },
    vittoria: { bpm: 150, scale: 'c d e f g a b ab bb eb', style: 'triumph', order: 'I+ / A+ B+', parts: {
      I: ['C Ab Bb C', 'g5:1 .:1 g5:1 g5:1 c6:4 g5:2 c6:2 e6:4 | ab6:6 g6:2 eb6:4 c6:4 | bb5:4 d6:4 f6:6 g6:2 | g6:12 .:4'],
      A: ['C G Am F C F G C', 'e6:3 d6:1 c6:4 g5:4 c6:4 | d6:3 e6:1 d6:4 b5:4 g5:4 | c6:3 d6:1 e6:4 a6:6 g6:2 | f6:4 e6:2 d6:2 c6:8 | e6:3 d6:1 c6:4 g6:6 e6:2 | a6:4 g6:2 f6:2 c6:4 f6:4 | g6:4 f6:2 d6:2 b5:4 d6:4 | c6:4 c6:2 c6:2 c6:8'],
      B: ['Ab Bb C C F G Ab Bb', 'c6:6 eb6:2 ab6:6 g6:2 | f6:6 d6:2 bb5:4 d6:4 | e6:6 f6:2 g6:8 | e6:4 c6:4 g5:4 c6:4 | a5:3 c6:1 f6:4 a6:6 g6:2 | g6:3 f6:1 d6:4 b5:4 d6:4 | eb6:4 c6:4 ab6:8 | f6:4 bb5:4 d6:4 f6:4'] } },
  };
  // Accompagnamento: b basso (posizione, durata, grado: 0 fondamentale, 2 quinta, 3 ottava), a arpeggio (indici dell'accordo, uno ogni "ogni" sedicesimi), k s h batteria.
  const STYLE = {
    calm: { duty: .5, lead: .2, echo: .4, arp: .07, bass: .24, every: 2, a: [0, 1, 2, 3, 4, 3, 2, 1], b: [[0, 7, 0], [8, 7, 2]], k: [], s: [], h: [4, 12] },
    sneaky: { duty: .25, lead: .17, echo: .25, arp: .06, bass: .3, every: 4, a: [-1, 2, -1, 3], b: [[0, 2, 0], [4, 2, 2], [8, 2, 3], [12, 2, 2]], k: [0, 8], s: [4, 12], h: [2, 6, 10, 14] },
    battle: { duty: .25, lead: .17, echo: .28, arp: .05, bass: .3, every: 1, a: [0, 1, 2, 3, 2, 1, 2, 3], b: [[0, 2, 0], [2, 1, 0], [3, 1, 0], [4, 2, 3], [6, 2, 0], [8, 2, 0], [10, 1, 0], [11, 1, 0], [12, 2, 3], [14, 2, 2]], k: [0, 6, 8, 11], s: [4, 12], h: [0, 2, 4, 6, 8, 10, 12, 14] },
    march: { duty: .25, lead: .17, echo: .28, arp: .055, bass: .3, every: 2, a: [0, 2, 3, 2, 4, 2, 3, 2], b: [[0, 2, 0], [2, 2, 0], [4, 2, 0], [6, 2, 2], [8, 2, 3], [10, 2, 0], [12, 2, 2], [14, 2, 0]], k: [0, 3, 8, 10], s: [4, 12, 15], h: [0, 2, 4, 6, 8, 10, 12, 14] },
    gallop: { duty: .25, lead: .17, echo: .25, arp: .045, bass: .3, every: 2, a: [0, 2, 3, 4, 3, 2, 3, 2], b: [0, 4, 8, 12].flatMap(p => [[p, 2, 0], [p + 2, 1, 0], [p + 3, 1, p === 12 ? 2 : 0]]), k: [0, 8, 10], s: [4, 12], h: [0, 2, 3, 6, 8, 10, 11, 14] },
    dark: { duty: .125, lead: .22, echo: .4, arp: .05, bass: .34, stab: .035, crash: true, st: [[0, 2], [6, 2], [10, 2]], every: 4, a: [3, 2, 1, 2], b: [[0, 4, 0], [6, 2, 0], [8, 2, 3], [10, 4, 0], [14, 2, 2]], k: [0, 6, 10], s: [8], h: [0, 4, 8, 12, 14] },
    bounce: { duty: .5, lead: .15, echo: .22, arp: .055, bass: .3, every: 4, a: [-1, 3, -1, 4], b: [[0, 2, 0], [4, 2, 2], [6, 1, 2], [8, 2, 3], [12, 2, 2]], k: [0, 6, 8], s: [4, 12], h: [2, 6, 10, 14] },
    rush: { duty: .125, lead: .21, echo: .3, arp: .055, bass: .28, every: 1, a: [0, 2, 3, 4, 0, 2, 3, 4], b: [2, 6, 10, 14].map(p => [p, 2, 0]), k: [0, 4, 8, 12], s: [4, 12], h: [2, 6, 10, 14, 15] },
    epic: { duty: .25, lead: .18, echo: .35, arp: .045, bass: .32, stab: .04, crash: true, st: [[0, 6], [6, 2], [8, 8]], every: 2, a: [0, 1, 2, 3, 4, 3, 2, 1], b: [[0, 6, 0], [6, 2, 0], [8, 6, 3], [14, 2, 2]], k: [0, 6, 7], s: [8, 15], h: [0, 4, 8, 12] },
    // "stab" sono accordi pieni, come una sezione di ottoni; "crash" il piatto all'inizio di ogni parte.
    triumph: { duty: .25, lead: .19, echo: .22, arp: .035, bass: .3, stab: .05, crash: true, st: [[0, 3], [3, 1], [4, 4], [8, 3], [11, 1], [12, 4]], every: 2, a: [0, 2, 3, 2, 4, 2, 3, 2], b: [[0, 3, 0], [3, 1, 0], [4, 4, 2], [8, 3, 3], [11, 1, 0], [12, 4, 2]], k: [0, 3, 8, 11], s: [4, 7, 12, 14, 15], h: [0, 2, 6, 8, 10] },
  };
  const PC = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }, AC = { '': 0, '#': 1, b: -1 };
  const midi = s => { const m = /^([a-g])([#b]?)(\d)$/.exec(s); if (!m) throw new Error('nota ' + s); return PC[m[1]] + AC[m[2]] + 12 * (+m[3] + 1); }, hz = n => 440 * 2 ** ((n - 69) / 12);
  const chord = s => { const m = /^([A-G])([#b]?)(m?)$/.exec(s); if (!m) throw new Error('accordo ' + s); const r = (PC[m[1].toLowerCase()] + AC[m[2]] + 12) % 12; return [r, r + (m[3] ? 3 : 4), r + 7]; };
  const melody = s => s.split('|').map(b => b.trim().split(/\s+/).map(x => { const [n, d] = x.split(':'); return { n: n === '.' ? null : midi(n), d: +d }; }));

  // Dallo spartito alle note da suonare: { v voce, n nota, p inizio e d durata in sedicesimi }.
  function score(id) {
    const t = T[id], y = STYLE[t.style], N = []; let bar = 0, loop = 0;
    for (const o of t.order.split(' ')) {
      if (o === '/') { loop = bar; continue; } const [ch, tx] = t.parts[o[0]], C = ch.split(' ').map(chord), L = melody(tx);
      C.forEach((c, i) => {
        const at = (bar + i) * 16, last = i === C.length - 1, root = c[0] + (c[0] > 7 ? 24 : 36), up = [...c, c[0] + 12, c[1] + 12].map(x => x + 60); let p = at;
        for (const { n, d } of L[i]) { if (n != null) { N.push({ v: 'lead', n, p, d }); if (o[1] && d > 1) { let h = n - 3; while (!c.some(x => (h - x) % 12 === 0)) h--; N.push({ v: 'harm', n: h, p, d }); } } p += d; }
        for (const [q, d, g] of y.b) N.push({ v: 'bass', n: root + [0, 0, 7, 12][g], p: at + q, d });
        for (let q = 0, j = 0; q < 16; q += y.every, j++) { const g = y.a[j % y.a.length]; if (g >= 0) N.push({ v: 'arp', n: up[g], p: at + q, d: y.every }); }
        for (const v of ['k', 's', 'h']) for (const q of y[v]) N.push({ v, p: at + q, d: 1 });
        for (const [q, d] of y.st || []) for (const x of c) N.push({ v: 'stab', n: x + 60, p: at + q, d }); if (y.crash && !(i % 4)) N.push({ v: 'c', p: at, d: 1, z: i ? .5 : 1 });
        if (last && y.s.length) for (const q of [13, 14, 15]) if (!y.s.includes(q)) N.push({ v: 's', p: at + q, d: 1, z: .6 });
      }); bar += C.length;
    }
    return { N, bars: bar, loop, t, y };
  }

  const ready = {};
  // Restituisce { l, r, rate, start, end }: due canali e il tratto che gira all'infinito. Lavora a pezzi, per non bloccare la pagina.
  async function render(id, rate = 32000) {
    const { N, bars, loop, t, y } = score(id), six = 60 / t.bpm / 4, sw = t.swing || 0, beat = p => { const b = Math.floor(p / 4) * 4, r = p - b; return (b + (r < 2 ? r * (2 + sw) / 2 : 2 + sw + (r - 2) * (2 - sw) / 2)) * six; };
    const len = Math.round(bars * 16 * six * rate), a = Math.round(loop * 16 * six * rate), l = new Float32Array(len), r = new Float32Array(len); let seed = 1, work = 0;
    const rnd = () => (seed = seed * 16807 % 2147483647) / 1073741824 - 1, blep = (p, d) => (p < d ? (p /= d, p + p - p * p - 1) : p > 1 - d ? (p = (p - 1) / d, p * p + p + p + 1) : 0);
    // Le code che superano la fine rientrano all'inizio del giro: così la ripetizione non ha stacchi.
    const add = (i, x, gl, gr) => { if (i >= len) { i = a + (i - len) % (len - a); } l[i] += x * gl; r[i] += x * gr; };
    const lag = Math.round(3 * six * rate);
    for (const q of N) {
      const i0 = Math.round(beat(q.p) * rate), dur = beat(q.p + q.d) - beat(q.p);
      if (q.n == null) {
        const D = q.v === 'k' ? .13 : q.v === 's' ? .12 : q.v === 'c' ? 1.1 : .035, n = Math.round(D * rate), z = q.z || 1; let ph = 0, prev = 0;
        for (let i = 0; i < n; i++) { const e = (1 - i / n) ** 2; let x; if (q.v === 'k') { ph += (45 + 130 * (1 - i / n) ** 4) / rate; x = Math.sin(ph * 6.2832) * .42; } else { const w = rnd(), hp = w - prev; prev = w; if (q.v === 's') { ph += 190 / rate; x = w * .15 + Math.sin(ph * 6.2832) * .1; } else x = hp * (q.v === 'c' ? .07 : .035); } add(i0 + i, x * e * z, q.v === 'h' ? .7 : 1, q.v === 'h' ? 1.1 : 1); }
        work += n;
      } else {
        const f = hz(q.n), tri = q.v === 'bass' || t.style === 'calm' && q.v === 'arp', duty = q.v === 'arp' ? .125 : q.v === 'harm' ? .5 : y.duty, g = q.v === 'harm' ? y.lead * .42 : y[q.v] * (tri && q.v === 'arp' ? 1.8 : 1), D = q.v === 'bass' ? dur * .92 : dur * .96, rel = .02, n = Math.round((D + rel) * rate); let ph = 0;
        const sus = q.v === 'arp' ? .25 : t.style === 'calm' ? .55 : .7, fall = q.v === 'arp' ? .09 : .25, [gl, gr] = { lead: [1, 1], harm: [.65, 1.1], arp: [1.15, .6], stab: [1, .85], bass: [1, 1] }[q.v];
        for (let i = 0; i < n; i++) {
          const s = i / rate, vib = q.v === 'lead' && s > .16 ? 1 + .006 * Math.min(1, (s - .16) * 6) * Math.sin(s * 36) : 1, d = f * vib / rate; ph += d; if (ph >= 1) ph -= 1;
          let x; if (tri) x = 4 * Math.abs(ph - .5) - 1; else { let p2 = ph - duty; if (p2 < 0) p2 += 1; x = (ph < duty ? 1 : -1) + blep(ph, d) - blep(p2, d) + 1 - 2 * duty; }
          x *= g * Math.min(1, s / .004) * (sus + (1 - sus) * Math.exp(-s / fall)) * (s > D ? 1 - (s - D) / rel : 1); add(i0 + i, x, gl, gr);
          if (q.v === 'lead') { add(i0 + i + lag, x * y.echo, .4, 1); add(i0 + i + 2 * lag, x * y.echo * .45, 1, .4); }
        }
        work += n * (q.v === 'lead' ? 3 : 1);
      }
      if (work > 250000) { work = 0; await new Promise(k => setTimeout(k)); }
    }
    // Volume come quello dei brani registrati, con i picchi arrotondati.
    let s = 0; for (let i = 0; i < len; i++) s += l[i] * l[i] + r[i] * r[i]; const k = (t.style === 'calm' ? .11 : t.style === 'triumph' ? .19 : .16) / Math.sqrt(s / len / 2); for (const c of [l, r]) for (let i = 0; i < len; i++) c[i] = Math.tanh(c[i] * k);
    return { l, r, rate, start: a / rate, end: len / rate };
  }
  const PICK = { menu: ['menu'], asta: ['asta'], lotta: Object.keys(T).filter(k => k.startsWith('lotta')), vittoria: ['vittoria'] }, bag = {}, prev = {};
  // Il brano per un momento del gioco. Con più scelte si sorteggia come da un mazzo: prima di risentirne uno si sentono tutti gli altri.
  function pick(k) {
    if (!PICK[k]) return null; if (!bag[k] || !bag[k].length) { bag[k] = PICK[k].map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]); const B = bag[k]; if (B.length > 1 && B[B.length - 1] === prev[k]) B.unshift(B.pop()); }
    const n = prev[k] = bag[k].pop(); return ready[n] = ready[n] || { n, tune: n };
  }
  // In memoria restano solo gli ultimi quattro brani: gli altri si risintetizzano quando servono.
  let kept = [];
  async function buffer(ac, f) {
    if (!f.b) { const x = await render(f.tune), b = ac.createBuffer(2, x.l.length, x.rate); b.copyToChannel(x.l, 0); b.copyToChannel(x.r, 1); f.b = b; f.loop = { start: x.start, end: x.end }; }
    kept = [...kept.filter(x => x !== f), f]; while (kept.length > 4) kept.shift().b = null; return f.b;
  }
  G.TUNES = { T, score, render, pick, buffer, chord, melody, PC, AC };
})(typeof window === 'undefined' ? globalThis : window);
