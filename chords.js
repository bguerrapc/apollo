'use strict';
/* Chords and harmony: the theory, and the third course. Text is [English, Portuguese]; in every question the first answer is the right one. */
window.ApolloChords = (() => {
  const S = window.ApoloScales, { key } = Apolo;
  /** semis: distances from the root. sizes: which letters they fall on, counted from the root. */
  const TYPES = {
    maj: { name: ['major', 'maior'], sign: '', semis: [0, 4, 7], about: ['A major third with a minor third on top. Stable and bright.', 'Uma terça maior com uma terça menor em cima. Estável e clara.'] },
    min: { name: ['minor', 'menor'], sign: 'm', semis: [0, 3, 7], about: ['A minor third with a major third on top. Stable and darker.', 'Uma terça menor com uma terça maior em cima. Estável e mais escura.'] },
    dim: { name: ['diminished', 'diminuto'], sign: '°', semis: [0, 3, 6], about: ['Two minor thirds. The narrow fifth makes it tense: it wants to move.', 'Duas terças menores. A quinta estreita cria tensão: ele quer se mover.'] },
    aug: { name: ['augmented', 'aumentado'], sign: '+', semis: [0, 4, 8], about: ['Two major thirds. The wide fifth makes it float without a clear home.', 'Duas terças maiores. A quinta larga faz o acorde flutuar, sem repouso claro.'] },
    maj7: { name: ['major seventh', 'maior com sétima maior'], sign: 'maj7', semis: [0, 4, 7, 11], about: ['A major chord with a major seventh. Soft and open.', 'Um acorde maior com sétima maior. Suave e aberto.'] },
    dom7: { name: ['seventh', 'com sétima'], sign: '7', semis: [0, 4, 7, 10], about: ['A major chord with a minor seventh. Found on the 5th degree, it pulls strongly home.', 'Um acorde maior com sétima menor. Aparece no 5º grau e puxa com força para o repouso.'] },
    min7: { name: ['minor seventh', 'menor com sétima'], sign: 'm7', semis: [0, 3, 7, 10], about: ['A minor chord with a minor seventh. Mellow, common in jazz and bossa nova.', 'Um acorde menor com sétima menor. Macio, comum no jazz e na bossa nova.'] },
    half: { name: ['half-diminished', 'meio-diminuto'], sign: 'm7(♭5)', semis: [0, 3, 6, 10], about: ['A diminished chord with a minor seventh. Found on the 7th degree of major and the 2nd of minor.', 'Um acorde diminuto com sétima menor. Aparece no 7º grau da maior e no 2º da menor.'] },
    dim7: { name: ['diminished seventh', 'diminuto com sétima'], sign: '°7', semis: [0, 3, 6, 9], about: ['Minor thirds all the way. Found on the 7th degree of harmonic minor.', 'Só terças menores. Aparece no 7º grau da menor harmônica.'] },
    minmaj: { name: ['minor with a major seventh', 'menor com sétima maior'], sign: 'm(maj7)', semis: [0, 3, 7, 11], about: ['A minor chord with a major seventh, from harmonic and melodic minor.', 'Um acorde menor com sétima maior, das menores harmônica e melódica.'] },
    augmaj: { name: ['augmented with a major seventh', 'aumentado com sétima maior'], sign: 'maj7(♯5)', semis: [0, 4, 8, 11], about: ['An augmented chord with a major seventh, on the 3rd degree of harmonic minor.', 'Um acorde aumentado com sétima maior, no 3º grau da menor harmônica.'] }
  };
  const TRIADS = ['maj', 'min', 'dim', 'aug'], SEVENTHS = ['maj7', 'dom7', 'min7', 'half', 'dim7'];
  const up = k => k.slice(0, -1) + (+k.at(-1) + 1);
  /** Notes from low to high. inv: how many notes moved from the bottom to the top. */
  const build = (name, type, inv = 0, hand = 'r') => {
    const high = 'gab'.includes(name[0]), root = name + (hand === 'r' ? (high ? 3 : 4) : high ? 2 : 3); let notes = TYPES[type].semis.map((s, i) => S.above(root, 2 * i + 1, s));
    for (let i = 0; i < inv; i++) notes = [...notes.slice(1), up(notes[0])];
    return notes;
  };
  const ROOTS = [['c'], ['db', 'c#'], ['d'], ['eb', 'd#'], ['e'], ['f'], ['f#', 'gb'], ['g'], ['ab', 'g#'], ['a'], ['bb', 'a#'], ['b']];
  const signs = n => n.reduce((a, k) => a + (k ? key(k).sign.length : 9), 0);
  /** The spelling of a root that needs the fewest signs in this chord. */
  const root = (pc, type) => ROOTS[pc].reduce((a, b) => { const n = r => signs(TYPES[type].semis.map((s, i) => S.above(r + 4, 2 * i + 1, s))); return n(b) < n(a) ? b : a; });
  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
  /** The chord on each degree of a scale: thirds stacked with the notes of that scale only. */
  const inScale = (name, kind, seventh = false, hand = 'r') => {
    const { up: one } = S.build(name, kind, hand), notes = [...one.slice(0, 7), ...one.slice(0, 7).map(up)];
    return ROMAN.map((r, d) => {
      const keys = [0, 2, 4, 6].slice(0, seventh ? 4 : 3).map(i => d + i < 14 ? notes[d + i] : up(notes[d + i - 7])), low = key(keys[0]).midi, semis = keys.map(k => key(k).midi - low).join();
      const type = Object.keys(TYPES).find(t => TYPES[t].semis.join() === semis), small = /^(min|dim|half)/.test(type);
      return { degree: d, keys, root: keys[0].slice(0, -1), type, roman: (small ? r.toLowerCase() : r) + ({ dim: '°', aug: '+', half: 'ø7', dim7: '°7', maj7: 'maj7', augmaj: '+maj7', minmaj: '(maj7)' }[type] || (seventh ? '7' : '')) };
    });
  };
  /** Chord paths, as degrees of a major or minor key, voiced so that the hand moves little. inv: inversion of each chord. */
  const PATHS = [
    { name: 'I – IV – V – I', kind: 'major', degrees: [0, 3, 4, 0], inv: [0, 2, 1, 0], about: ['The three major chords of a key. V to I is the strongest way home.', 'Os três acordes maiores do tom. De V para I é o caminho mais forte para o repouso.'] },
    { name: 'I – V – vi – IV', kind: 'major', degrees: [0, 4, 5, 3], inv: [0, 1, 1, 2], about: ['Behind hundreds of pop songs. It keeps turning without a firm ending.', 'Está em centenas de canções pop. Ele gira sem um final firme.'] },
    { name: 'ii – V – I', kind: 'major', degrees: [1, 4, 0], inv: [0, 2, 0], about: ['The basic move of jazz and bossa nova.', 'O movimento básico do jazz e da bossa nova.'] },
    { name: 'i – iv – V – i', kind: 'harmonic', degrees: [0, 3, 4, 0], inv: [0, 2, 1, 0], about: ['In minor, the raised 7th makes V major, so it pulls home as in major.', 'No tom menor, o 7º elevado torna o V maior, e ele puxa para o repouso como no maior.'] }
  ];
  const path = (name, p, hand = 'r') => { const all = inScale(name, p.kind, false, hand); return p.degrees.map((d, i) => {
    let keys = all[d].keys; for (let n = 0; n < p.inv[i]; n++) keys = [...keys.slice(1), up(keys[0])];
    const home = key(all[0].keys[0]).midi; while (key(keys[0]).midi - home > 6) keys = keys.map(k => k.slice(0, -1) + (+k.at(-1) - 1));
    return { ...all[d], keys }; }); };

  const lessons = [
    {
      id: 'c-triads', title: ['Major and minor', 'Maior e menor'], chords: ['maj', 'min'], among: ['maj', 'min'],
      pages: [
        { text: ['A chord is several notes at once. The basic one, a triad, stacks two thirds: root, third and fifth. On the staff they sit on three lines in a row, or three spaces.', 'Um acorde são várias notas ao mesmo tempo. O mais básico, a tríade, empilha duas terças: fundamental, terça e quinta. Na pauta, elas ficam em três linhas seguidas ou em três espaços.'], fig: [{ r: 'c4:q e4:q g4:q x:q c4+e4+g4:h' }], time: '6/4', open: true },
        { text: ['Only the middle note decides between major and minor. Lower it by a half step and C major becomes C minor.', 'Só a nota do meio decide entre maior e menor. Abaixe-a um semitom e Dó maior vira Dó menor.'], fig: [{ r: 'c4+e4+g4:h c4+eb4+g4:h' }], open: true }
      ],
      quiz: [
        { q: ['Which notes make a C major chord?', 'Quais notas formam o acorde de Dó maior?'], a: [['C, E, G', 'Dó, Mi, Sol'], ['C, D, E', 'Dó, Ré, Mi'], ['C, F, A', 'Dó, Fá, Lá']] },
        { q: ['Which note changes between C major and C minor?', 'Qual nota muda entre Dó maior e Dó menor?'], a: [['The third', 'A terça'], ['The root', 'A fundamental'], ['The fifth', 'A quinta']] },
        { q: ['How many half steps are in the lower third of a minor chord?', 'Quantos semitons tem a terça de baixo de um acorde menor?'], a: [['Three', 'Três'], ['Four', 'Quatro'], ['Five', 'Cinco']] },
        { q: ['What does the symbol Am mean?', 'O que significa a cifra Am?'], a: [['A minor', 'Lá menor'], ['A major', 'Lá maior'], ['A diminished', 'Lá diminuto']] },
        { q: ['What is the note that names a chord called?', 'Como se chama a nota que dá nome ao acorde?'], a: [['The root', 'Fundamental'], ['The third', 'Terça'], ['The bass', 'Baixo']] }
      ]
    },
    {
      id: 'c-tense', title: ['Diminished, augmented', 'Diminuto, aumentado'], chords: ['dim', 'aug'], among: TRIADS,
      pages: [{ text: ['Major and minor share a perfect fifth, which sounds settled. Narrow it by a half step and the chord is diminished. Widen it and the chord is augmented.', 'Maior e menor têm a quinta justa, que soa firme. Diminua-a em um semitom e o acorde é diminuto. Aumente-a e o acorde é aumentado.'], fig: [{ r: 'c4+eb4+gb4:h c4+e4+g4:h' }, { r: 'c4+e4+g#4:h c4+e4+g4:h' }], open: true }],
      quiz: [
        { q: ['Which chord is made of two minor thirds?', 'Qual acorde é feito de duas terças menores?'], a: [['Diminished', 'Diminuto'], ['Augmented', 'Aumentado'], ['Minor', 'Menor']] },
        { q: ['Which chord is made of two major thirds?', 'Qual acorde é feito de duas terças maiores?'], a: [['Augmented', 'Aumentado'], ['Major', 'Maior'], ['Diminished', 'Diminuto']] },
        { q: ['What do major and minor chords have in common?', 'O que os acordes maior e menor têm em comum?'], a: [['A perfect fifth', 'A quinta justa'], ['The same third', 'A mesma terça'], ['A seventh', 'Uma sétima']] },
        { q: ['What does the symbol B° mean?', 'O que significa a cifra B°?'], a: [['B diminished', 'Si diminuto'], ['B augmented', 'Si aumentado'], ['B major', 'Si maior']] },
        { q: ['Which degree of a major scale carries a diminished chord?', 'Qual grau da escala maior tem um acorde diminuto?'], a: [['The 7th', 'O 7º'], ['The 2nd', 'O 2º'], ['The 5th', 'O 5º']] }
      ]
    },
    {
      id: 'c-inv', title: ['Inversions', 'Inversões'], chords: ['maj', 'min'], inversions: true,
      pages: [
        { text: ['The same three notes can be stacked in another order. If the lowest note is the root, the chord is in root position. With the third lowest, it is the first inversion. With the fifth lowest, the second.', 'As mesmas três notas podem ser empilhadas em outra ordem. Se a mais grave é a fundamental, o acorde está no estado fundamental. Com a terça embaixo, é a primeira inversão. Com a quinta embaixo, a segunda.'], fig: [{ r: 'c4+e4+g4:q e4+g4+c5:q g4+c5+e5:q' }], open: true },
        { text: ['Look for the gap: inverted triads contain a fourth. The upper note of that fourth is the root. Inversions let your hand move from chord to chord with little travel.', 'Procure o espaço maior: tríades invertidas contêm uma quarta. A nota de cima dessa quarta é a fundamental. As inversões deixam a mão ir de um acorde a outro com pouco movimento.'], fig: [{ r: 'c4+e4+g4:h c4+f4+a4:h' }], open: true }
      ],
      quiz: [
        { q: ['Which note is lowest in the first inversion?', 'Qual nota fica embaixo na primeira inversão?'], a: [['The third', 'A terça'], ['The root', 'A fundamental'], ['The fifth', 'A quinta']] },
        { q: ['G, C, E from low to high: which position of C major is it?', 'Sol, Dó, Mi do grave ao agudo: que posição de Dó maior é?'], a: [['Second inversion', 'Segunda inversão'], ['First inversion', 'Primeira inversão'], ['Root position', 'Estado fundamental']] },
        { q: ['Which interval gives away an inverted triad?', 'Que intervalo denuncia uma tríade invertida?'], a: [['A fourth', 'Uma quarta'], ['A second', 'Uma segunda'], ['An octave', 'Uma oitava']] },
        { q: ['What does C/E mean?', 'O que significa C/E?'], a: [['C major with E lowest', 'Dó maior com Mi no baixo'], ['C or E', 'Dó ou Mi'], ['E major with C lowest', 'Mi maior com Dó no baixo']] }
      ]
    },
    {
      id: 'c-seventh', title: ['Seventh chords', 'Acordes com sétima'], chords: SEVENTHS, among: SEVENTHS,
      pages: [
        { text: ['Add one more third on top and you have a seventh chord, with four notes. The triad and the size of the seventh give it its name.', 'Acrescente mais uma terça em cima e você tem um acorde com sétima, de quatro notas. A tríade e o tamanho da sétima dão o nome.'], fig: [{ r: 'c4+e4+g4+b4:h c4+e4+g4+bb4:h' }], open: true },
        { text: ['C7 is a major triad with a minor seventh, also called a dominant seventh. Cmaj7 has the major seventh. Cm7 is a minor triad with a minor seventh.', 'C7 é uma tríade maior com sétima menor, também chamada de sétima da dominante. Cmaj7 (ou C7M) tem a sétima maior. Cm7 é uma tríade menor com sétima menor.'], fig: [{ r: 'c4+eb4+g4+bb4:h c4+eb4+gb4+bb4:h' }], open: true }
      ],
      quiz: [
        { q: ['How many different notes does a seventh chord have?', 'Quantas notas diferentes tem um acorde com sétima?'], a: [['Four', 'Quatro'], ['Three', 'Três'], ['Seven', 'Sete']] },
        { q: ['Which chord is C, E, G, B♭?', 'Qual acorde é Dó, Mi, Sol, Si♭?'], a: [['C7', 'C7'], ['Cmaj7', 'Cmaj7'], ['Cm7', 'Cm7']] },
        { q: ['Which chord is C, E, G, B?', 'Qual acorde é Dó, Mi, Sol, Si?'], a: [['Cmaj7', 'Cmaj7'], ['C7', 'C7'], ['Cm7', 'Cm7']] },
        { q: ['Which seventh chord pulls most strongly home?', 'Qual acorde com sétima puxa mais para o repouso?'], a: [['The one on the 5th degree', 'O do 5º grau'], ['The one on the 1st degree', 'O do 1º grau'], ['The one on the 4th degree', 'O do 4º grau']] },
        { q: ['Which triad is inside Dm7?', 'Qual tríade está dentro de Dm7?'], a: [['D minor', 'Ré menor'], ['D major', 'Ré maior'], ['D diminished', 'Ré diminuto']] }
      ]
    },
    {
      id: 'c-scale', title: ['Chords in a scale', 'Acordes da escala'], harmony: true,
      pages: [
        { text: ['Build a triad on each degree of a scale, using only its own notes, and you get the seven chords that belong together. Roman numerals name them by degree: capitals for major, small letters for minor.', 'Construa uma tríade em cada grau da escala, só com as notas dela, e você terá os sete acordes que combinam entre si. Os números romanos indicam o grau: maiúsculas para maior, minúsculas para menor.'] },
        { text: ['In every major key the order is the same: major on I, IV and V, minor on ii, iii and vi, diminished on vii.', 'Em todo tom maior a ordem é a mesma: maiores em I, IV e V, menores em ii, iii e vi, diminuto em vii.'] },
        { text: ['Modes show their colour in their chords. Dorian has a major IV, Mixolydian a minor v, Lydian a major II and Phrygian a major II a half step above home.', 'Os modos mostram sua cor nos acordes. O dórico tem o IV maior, o mixolídio tem o v menor, o lídio tem o II maior e o frígio tem um II maior a um semitom do repouso.'] }
      ],
      quiz: [
        { q: ['Which chords are major in a major key?', 'Quais acordes são maiores em um tom maior?'], a: [['I, IV, V', 'I, IV, V'], ['ii, iii, vi', 'ii, iii, vi'], ['I, ii, V', 'I, ii, V']] },
        { q: ['What is the V chord of C major?', 'Qual é o acorde V de Dó maior?'], a: [['G major', 'Sol maior'], ['F major', 'Fá maior'], ['A minor', 'Lá menor']] },
        { q: ['What is the vi chord of C major?', 'Qual é o acorde vi de Dó maior?'], a: [['A minor', 'Lá menor'], ['A major', 'Lá maior'], ['E minor', 'Mi menor']] },
        { q: ['Which chord gives Dorian its colour?', 'Qual acorde dá a cor do dórico?'], a: [['A major IV', 'IV maior'], ['A minor iv', 'iv menor'], ['A major V', 'V maior']] },
        { q: ['Why is V major in harmonic minor?', 'Por que o V é maior na menor harmônica?'], a: [['The 7th is raised', 'O 7º é elevado'], ['The 3rd is raised', 'O 3º é elevado'], ['The 5th is lowered', 'O 5º é abaixado']] }
      ]
    },
    {
      id: 'c-paths', title: ['Chord progressions', 'Progressões'], paths: true,
      pages: [
        { text: ['Chords make sense in order. I is home. IV moves away. V creates tension that resolves to I. This return is called a cadence.', 'Os acordes fazem sentido em sequência. O I é o repouso. O IV se afasta. O V cria tensão, que se resolve no I. Esse retorno se chama cadência.'] },
        { text: ['Keep notes that two chords share and move the others by step. That is why the progressions here use inversions.', 'Mantenha as notas comuns entre dois acordes e mova as outras por grau. É por isso que as progressões aqui usam inversões.'] }
      ],
      quiz: [
        { q: ['Which chord is home?', 'Qual acorde é o repouso?'], a: [['I', 'I'], ['IV', 'IV'], ['V', 'V']] },
        { q: ['Which move is the strongest ending?', 'Qual movimento é o final mais forte?'], a: [['V to I', 'V para I'], ['I to IV', 'I para IV'], ['vi to IV', 'vi para IV']] },
        { q: ['Which chords are ii, V, I in C major?', 'Quais são ii, V, I em Dó maior?'], a: [['Dm, G, C', 'Dm, G, C'], ['Em, A, D', 'Em, A, D'], ['Dm, F, C', 'Dm, F, C']] },
        { q: ['Which note do C major and F major share?', 'Que nota Dó maior e Fá maior têm em comum?'], a: [['C', 'Dó'], ['E', 'Mi'], ['A', 'Lá']] }
      ]
    },
    {
      id: 'c-all', title: ['All together', 'Tudo junto'], chords: [...TRIADS, ...SEVENTHS], among: [...TRIADS, ...SEVENTHS],
      pages: [{ text: ['Every chord from every root, mixed. By ear, ask first whether it is settled or tense, then whether the third is major or minor, and last whether there is a seventh.', 'Todos os acordes, a partir de todas as fundamentais, misturados. De ouvido, pergunte primeiro se ele é firme ou tenso, depois se a terça é maior ou menor e, por fim, se há uma sétima.'] }]
    }
  ];
  return { TYPES, TRIADS, SEVENTHS, PATHS, lessons, build, root, inScale, path };
})();
