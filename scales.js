'use strict';
/* Scales and modes: the theory, and the second course. Text is [English, Portuguese]; in every question the first answer is the right one. */
window.ApoloScales = (() => {
  const LETTERS = 'cdefgab', { key } = Apolo;
  /** semis: distance of each degree from the first note. down: the way back, when it differs. mode: place among the modes of the major scale. vs: the scale worth comparing it with. */
  const KINDS = {
    major: { name: ['major', 'maior'], long: ['Major (Ionian)', 'Maior (jônio)'], semis: [0, 2, 4, 5, 7, 9, 11], mode: 0, vs: 'minor', mark: [3, 7], about: ['The reference for all the others: every degree is written 1 to 7 with no signs. Its 7th sits a half step below the top note and pulls towards it.', 'A referência de todas as outras: os graus são escritos de 1 a 7, sem sinais. O 7º fica a um semitom da nota de cima e puxa para ela.'] },
    minor: { name: ['natural minor', 'menor natural'], long: ['Natural minor (Aeolian)', 'Menor natural (eólio)'], semis: [0, 2, 3, 5, 7, 8, 10], mode: 5, vs: 'major', mark: [3, 6, 7], about: ['The lowered 3rd makes it minor. The 6th and 7th are lowered too, so the top note is approached by a whole step and sounds less final.', 'O 3º abaixado faz dela uma escala menor. O 6º e o 7º também são abaixados, então se chega à nota de cima por um tom, com um final mais suave.'] },
    harmonic: { name: ['harmonic minor', 'menor harmônica'], long: ['Harmonic minor', 'Menor harmônica'], semis: [0, 2, 3, 5, 7, 8, 11], vs: 'minor', mark: [6, 7], about: ['Natural minor with a raised 7th, which pulls to the top note as in major. That leaves a wide gap of a step and a half between 6 and 7: its signature sound.', 'É a menor natural com o 7º elevado, que puxa para a nota de cima como na maior. Entre o 6º e o 7º fica um salto de um tom e meio: a sua marca.'] },
    melodic: { name: ['melodic minor', 'menor melódica'], long: ['Melodic minor', 'Menor melódica'], semis: [0, 2, 3, 5, 7, 9, 11], down: [0, 2, 3, 5, 7, 8, 10], vs: 'harmonic', mark: [6, 7], about: ['Going up, the 6th and 7th are raised, which removes the wide gap. Going down, it returns to natural minor.', 'Subindo, o 6º e o 7º são elevados, o que elimina o salto largo. Descendo, ela volta a ser menor natural.'] },
    dorian: { name: ['Dorian', 'dórico'], long: ['Dorian', 'Dórico'], semis: [0, 2, 3, 5, 7, 9, 10], mode: 1, vs: 'minor', mark: [6], about: ['Natural minor with a raised 6th. It is minor, but brighter.', 'É a menor natural com o 6º elevado. É menor, porém mais claro.'] },
    phrygian: { name: ['Phrygian', 'frígio'], long: ['Phrygian', 'Frígio'], semis: [0, 1, 3, 5, 7, 8, 10], mode: 2, vs: 'minor', mark: [2], about: ['Natural minor with a lowered 2nd. The half step right at the start gives it a dark, Spanish colour.', 'É a menor natural com o 2º abaixado. O semitom logo no começo dá a ele uma cor escura, espanhola.'] },
    lydian: { name: ['Lydian', 'lídio'], long: ['Lydian', 'Lídio'], semis: [0, 2, 4, 6, 7, 9, 11], mode: 3, vs: 'major', mark: [4], about: ['Major with a raised 4th. It is the brightest of the seven modes and seems to float.', 'É a maior com o 4º elevado. É o mais claro dos sete modos e parece flutuar.'] },
    mixolydian: { name: ['Mixolydian', 'mixolídio'], long: ['Mixolydian', 'Mixolídio'], semis: [0, 2, 4, 5, 7, 9, 10], mode: 4, vs: 'major', mark: [7], about: ['Major with a lowered 7th. Common in blues, rock and Brazilian baião.', 'É a maior com o 7º abaixado. Comum no blues, no rock e no baião.'] },
    locrian: { name: ['Locrian', 'lócrio'], long: ['Locrian', 'Lócrio'], semis: [0, 1, 3, 5, 6, 8, 10], mode: 6, vs: 'phrygian', mark: [2, 5], about: ['Phrygian with a lowered 5th. Without a steady 5th it never feels at rest, so it is rare.', 'É o frígio com o 5º abaixado. Sem um 5º firme ele nunca parece em repouso, por isso é raro.'] }
  };
  const INTERVALS = [
    [2, 1, 'Minor second', 'Segunda menor'], [2, 2, 'Major second', 'Segunda maior'], [3, 3, 'Minor third', 'Terça menor'], [3, 4, 'Major third', 'Terça maior'], [4, 5, 'Perfect fourth', 'Quarta justa'], [4, 6, 'Augmented fourth', 'Quarta aumentada'],
    [5, 7, 'Perfect fifth', 'Quinta justa'], [6, 8, 'Minor sixth', 'Sexta menor'], [6, 9, 'Major sixth', 'Sexta maior'], [7, 10, 'Minor seventh', 'Sétima menor'], [7, 11, 'Major seventh', 'Sétima maior'], [8, 12, 'Octave', 'Oitava']
  ].map(([size, semis, en, pt]) => ({ size, semis, name: [en, pt] }));
  const SIGNS = { '-2': 'bb', '-1': 'b', 0: '', 1: '#', 2: '##' };
  /** The note `size` letters above `from` (1 is the same letter) and `semis` half steps higher, spelled correctly. */
  const above = (from, size, semis) => {
    const k = key(from), i = LETTERS.indexOf(k.letter) + size - 1, letter = LETTERS[i % 7], octave = k.octave + Math.floor(i / 7), sign = SIGNS[k.midi + semis - key(letter + octave).midi];
    return sign === undefined ? null : letter + sign + octave;
  };
  const degrees = (root, semis) => semis.map((s, i) => above(root, i + 1, s));
  const signsIn = notes => notes.reduce((a, n) => a + (n ? Math.abs(key(n).midi - key(n[0] + n.at(-1)).midi) : 9), 0);
  const START = [['c'], ['c#', 'db'], ['d'], ['eb', 'd#'], ['e'], ['f'], ['f#', 'gb'], ['g'], ['g#', 'ab'], ['a'], ['bb', 'a#'], ['b']];
  /** The usual spelling of a first note: the one that needs the fewest sharps or flats. All three minors share it, because they share a key signature. */
  const tonic = (pc, kind) => { const semis = KINDS[/harmonic|melodic/.test(kind) ? 'minor' : kind].semis; return START[pc].reduce((a, b) => signsIn(degrees(b + 4, semis)) < signsIn(degrees(a + 4, semis)) ? b : a); };
  /** { up, down }: the notes from the first one to its octave, and back down to it. */
  const build = (name, kind, hand = 'r') => {
    const root = name + (hand === 'r' ? 4 : 'gab'.includes(name[0]) ? 2 : 3), K = KINDS[kind], up = [...degrees(root, K.semis), above(root, 8, 12)], back = degrees(root, K.down || K.semis);
    // On the way down, a natural sign shows that a raised note has been cancelled.
    const down = back.map((n, i) => K.down && !key(n).sign && key(up[i]).sign ? n[0] + 'n' + n.at(-1) : n).reverse();
    return { up, down };
  };
  // Common fingerings for one octave going up, 1 is the thumb. Teachers vary, mostly on scales that start on a black key.
  const plain = ['12312345', '54321321'], FINGERS = {
    major: { c: plain, g: plain, d: plain, a: plain, e: plain, b: ['12312345', '43214321'], f: ['12341234', '54321321'], bb: ['21231234', '32143213'], eb: ['31234123', '32143213'], ab: ['34123123', '32143213'], db: ['23123412', '32143213'], 'f#': ['23412312', '43213214'] },
    minor: { c: plain, d: plain, e: plain, g: plain, a: plain, b: ['12312345', '43214321'], f: ['12341234', '54321321'], 'c#': ['34123123', '32143213'], 'f#': ['34123123', '43213214'], 'g#': ['34123123', '32132143'], eb: ['31234123', '21432132'], bb: ['21231234', '21321432'] }
  };
  FINGERS.harmonic = { ...FINGERS.minor, 'g#': ['34123123', '32143213'] };
  FINGERS.melodic = { ...FINGERS.harmonic, 'c#': ['34123412', '32143213'], 'f#': ['34123412', '43213214'] };
  /** { up, down } finger numbers for a hand, or null for the modes, which have no settled fingering. */
  const fingers = (name, kind, hand) => { const f = FINGERS[kind] && FINGERS[kind][name]; if (!f) return null; const i = hand === 'r' ? 0 : 1, back = (KINDS[kind].down ? FINGERS.minor[name] : f)[i]; return { up: [...f[i]], down: [...back].slice(0, 7).reverse() }; };
  // The circle of fifths, clockwise from C. sharps below zero are flats.
  const CIRCLE = [['c', 'a', 0], ['g', 'e', 1], ['d', 'b', 2], ['a', 'f#', 3], ['e', 'c#', 4], ['b', 'g#', 5], ['f#', 'd#', 6], ['db', 'bb', -5], ['ab', 'f', -4], ['eb', 'c', -3], ['bb', 'g', -2], ['f', 'd', -1]].map(([major, minor, sharps]) => ({ major, minor, sharps, signs: sharps > 0 ? [...'fcgdaeb'].slice(0, sharps).map(x => x + '#') : [...'beadgcf'].slice(0, -sharps).map(x => x + 'b') }));
  /** The major scale with the same notes, for the modes. */
  const parent = (name, kind) => { const m = KINDS[kind].mode; return m ? degrees(name + 4, KINDS[kind].semis)[7 - m].slice(0, -1) : null; };
  const steps = semis => [...semis, 12].slice(1).map((s, i) => s - semis[i]);
  const formula = semis => semis.map((s, i) => ({ '-1': '♭', 0: '', 1: '♯' })[s - KINDS.major.semis[i]] + (i + 1));

  const lessons = [
    {
      id: 'intervals', title: ['Intervals', 'Intervalos'], intervals: true,
      pages: [
        { text: ['An interval is the distance between two notes. Its number counts the letters, including both ends: C to E is C, D, E, so it is a third.', 'Um intervalo é a distância entre duas notas. O número conta os nomes, incluindo as duas pontas: de Dó a Mi temos Dó, Ré, Mi, então é uma terça.'], fig: [{ r: 'c4:q d4:q x:q c4:q e4:q x:q c4:q g4:q' }], time: '8/4' },
        { text: ['The smallest distance on the piano is a half step: from one key to the very next, black or white. Two half steps make a whole step. E to F and B to C are half steps with no black key between them.', 'A menor distância no piano é o semitom: de uma tecla para a vizinha, preta ou branca. Dois semitons formam um tom. De Mi a Fá e de Si a Dó há só um semitom, sem tecla preta no meio.'], fig: [{ r: 'e4:q f4:q x:q b4:q c5:q x:q c4:q d4:q' }], time: '8/4' },
        { text: ['Two thirds can differ. A major third has four half steps, a minor third has three. Seconds, sixths and sevenths also come in major and minor.', 'Duas terças podem ser diferentes. A terça maior tem quatro semitons, a menor tem três. Segundas, sextas e sétimas também são maiores ou menores.'], fig: [{ r: 'c4:q e4:q x:q c4:q eb4:q' }], open: true, time: '8/4' },
        { text: ['Fourths, fifths and octaves are called perfect. They have 5, 7 and 12 half steps. A fourth with 6 half steps is augmented.', 'Quartas, quintas e oitavas são chamadas de justas. Elas têm 5, 7 e 12 semitons. A quarta com 6 semitons é aumentada.'], fig: [{ r: 'c4:q f4:q x:q c4:q g4:q x:q c4:q c5:q' }], time: '8/4' }
      ],
      quiz: [
        { q: ['Which interval is C to G?', 'Que intervalo é de Dó a Sol?'], a: [['A fifth', 'Uma quinta'], ['A fourth', 'Uma quarta'], ['A sixth', 'Uma sexta']] },
        { q: ['How many half steps are in a major third?', 'Quantos semitons tem uma terça maior?'], a: [['Four', 'Quatro'], ['Three', 'Três'], ['Five', 'Cinco']] },
        { q: ['Which pair is only a half step apart?', 'Qual par está a só um semitom de distância?'], a: [['E and F', 'Mi e Fá'], ['D and E', 'Ré e Mi'], ['F and G', 'Fá e Sol']] },
        { q: ['What do two half steps make?', 'O que dois semitons formam?'], a: [['A whole step', 'Um tom'], ['A minor third', 'Uma terça menor'], ['An octave', 'Uma oitava']] },
        { q: ['Which of these is called perfect?', 'Qual destes é chamado de justo?'], a: [['The fifth', 'A quinta'], ['The third', 'A terça'], ['The seventh', 'A sétima']] }
      ]
    },
    {
      id: 's-major', title: ['Major', 'Maior'], kinds: ['major'],
      pages: [
        { text: ['A scale is a path of steps from a note to its octave. The major scale uses each letter once, with half steps only between 3 and 4 and between 7 and 8.', 'Uma escala é um caminho de graus de uma nota até a sua oitava. A escala maior usa cada nome uma vez, com semitons só entre o 3º e o 4º e entre o 7º e o 8º.'] },
        { text: ['Starting from C, that pattern falls on the white keys. From any other note you need sharps or flats to keep the same pattern. From G, one: F♯.', 'A partir do Dó, esse padrão cai nas teclas brancas. A partir de qualquer outra nota, é preciso usar sustenidos ou bemóis para manter o padrão. Em Sol, um só: Fá♯.'], fig: [{ r: 'g4:q a4:q b4:q c5:q d5:q e5:q f#5:q g5:q' }], time: '8/4' }
      ],
      quiz: [
        { q: ['Where are the half steps in a major scale?', 'Onde ficam os semitons na escala maior?'], a: [['3 to 4 and 7 to 8', '3 a 4 e 7 a 8'], ['2 to 3 and 5 to 6', '2 a 3 e 5 a 6'], ['1 to 2 and 4 to 5', '1 a 2 e 4 a 5']] },
        { q: ['Which major scale has no sharps or flats?', 'Qual escala maior não tem sustenidos nem bemóis?'], a: [['C', 'Dó'], ['G', 'Sol'], ['F', 'Fá']] },
        { q: ['Which note is sharp in G major?', 'Qual nota é sustenida em Sol maior?'], a: [['F', 'Fá'], ['C', 'Dó'], ['B', 'Si']] },
        { q: ['Which note is flat in F major?', 'Qual nota é bemol em Fá maior?'], a: [['B', 'Si'], ['E', 'Mi'], ['A', 'Lá']] },
        { q: ['Which degree pulls most strongly to the top note?', 'Qual grau puxa mais para a nota de cima?'], a: [['The 7th', 'O 7º'], ['The 4th', 'O 4º'], ['The 2nd', 'O 2º']] }
      ]
    },
    {
      id: 's-keys', title: ['Key signatures', 'Armaduras de clave'], circle: true,
      pages: [
        { text: ['Instead of writing the same sharps or flats beside every note, music puts them once at the start of each line. That is the key signature, and it holds for every octave.', 'Em vez de escrever os mesmos sustenidos ou bemóis ao lado de cada nota, a música os coloca uma vez no começo de cada linha. É a armadura de clave, e ela vale para todas as oitavas.'], fig: [{ r: 'd4:q e4:q f4:q g4:q a4:q b4:q c5:q d5:q' }], time: '8/4', keySig: 'D' },
        { text: ['Sharps always arrive in the order F, C, G, D, A, E, B. The last one is the 7th of the major key, so the key is a half step above it. Flats arrive in the opposite order, and the second to last flat names the major key.', 'Os sustenidos aparecem sempre na ordem Fá, Dó, Sol, Ré, Lá, Mi, Si. O último é o 7º grau do tom maior, então o tom fica um semitom acima dele. Os bemóis aparecem na ordem inversa, e o penúltimo dá nome ao tom maior.'] },
        { text: ['Go up a fifth and the key gains one sharp. Go down a fifth and it gains one flat. After twelve fifths you are back where you started: this is the circle of fifths. Neighbours on it share all but one note.', 'Suba uma quinta e o tom ganha um sustenido. Desça uma quinta e ele ganha um bemol. Depois de doze quintas você volta ao começo: é o ciclo das quintas. Vizinhos no ciclo têm todas as notas em comum, menos uma.'] }
      ],
      quiz: [
        { q: ['Which sharp comes first in a key signature?', 'Qual sustenido vem primeiro na armadura?'], a: [['F', 'Fá'], ['C', 'Dó'], ['B', 'Si']] },
        { q: ['Which flat comes first in a key signature?', 'Qual bemol vem primeiro na armadura?'], a: [['B', 'Si'], ['E', 'Mi'], ['F', 'Fá']] },
        { q: ['The last sharp is C♯. Which major key is it?', 'O último sustenido é Dó♯. Qual é o tom maior?'], a: [['D', 'Ré'], ['C', 'Dó'], ['G', 'Sol']] },
        { q: ['Which key has no sharps or flats besides C major?', 'Além de Dó maior, qual tom não tem sustenidos nem bemóis?'], a: [['A minor', 'Lá menor'], ['G major', 'Sol maior'], ['E minor', 'Mi menor']] },
        { q: ['What happens when you go up a fifth from a key?', 'O que acontece quando se sobe uma quinta a partir de um tom?'], a: [['It gains a sharp or loses a flat', 'Ganha um sustenido ou perde um bemol'], ['It becomes minor', 'Vira menor'], ['Nothing changes', 'Nada muda']] },
        { q: ['The flats are B♭, E♭ and A♭. Which major key is it?', 'Os bemóis são Si♭, Mi♭ e Lá♭. Qual é o tom maior?'], a: [['E♭', 'Mi♭'], ['A♭', 'Lá♭'], ['B♭', 'Si♭']] }
      ]
    },
    {
      id: 's-minor', title: ['Natural minor', 'Menor natural'], kinds: ['minor'], among: ['major', 'minor'],
      pages: [
        { text: ['Every major scale has a relative minor with exactly the same notes. It starts on the 6th degree: from C major, that is A.', 'Toda escala maior tem uma relativa menor com exatamente as mesmas notas. Ela começa no 6º grau: em Dó maior, é Lá.'], fig: [{ r: 'a4:q b4:q c5:q d5:q e5:q f5:q g5:q a5:q' }], time: '8/4' },
        { text: ['To hear the difference, keep the same first note. Compared with C major, C minor lowers the 3rd, 6th and 7th.', 'Para ouvir a diferença, mantenha a mesma primeira nota. Em relação a Dó maior, Dó menor abaixa o 3º, o 6º e o 7º.'] }
      ],
      quiz: [
        { q: ['Which minor scale shares its notes with C major?', 'Qual escala menor tem as mesmas notas de Dó maior?'], a: [['A minor', 'Lá menor'], ['C minor', 'Dó menor'], ['E minor', 'Mi menor']] },
        { q: ['Which degrees are lower than in the major scale?', 'Quais graus são mais baixos que na escala maior?'], a: [['3, 6 and 7', '3, 6 e 7'], ['2, 4 and 5', '2, 4 e 5'], ['Only 3', 'Só o 3']] },
        { q: ['On which degree of a major scale does its relative minor start?', 'Em qual grau da escala maior começa a relativa menor?'], a: [['The 6th', 'No 6º'], ['The 3rd', 'No 3º'], ['The 5th', 'No 5º']] },
        { q: ['Which degree decides whether a scale sounds major or minor?', 'Qual grau decide se a escala soa maior ou menor?'], a: [['The 3rd', 'O 3º'], ['The 5th', 'O 5º'], ['The 4th', 'O 4º']] },
        { q: ['What is another name for natural minor?', 'Qual é outro nome da menor natural?'], a: [['Aeolian', 'Eólio'], ['Ionian', 'Jônio'], ['Lydian', 'Lídio']] }
      ]
    },
    {
      id: 's-harmonic', title: ['Harmonic minor', 'Menor harmônica'], kinds: ['harmonic'], among: ['minor', 'harmonic', 'major'],
      pages: [
        { text: ['Raise the 7th of natural minor by a half step. In A minor, G becomes G♯. The sign is written beside the note, because the key signature stays the same.', 'Eleve em um semitom o 7º da menor natural. Em Lá menor, o Sol vira Sol♯. O sinal é escrito ao lado da nota, porque a armadura continua a mesma.'], fig: [{ r: 'e5:q f5:q g5:q a5:q e5:q f5:q g#5:q a5:q' }], time: '8/4' },
        { text: ['It is called harmonic because it comes from chords: the raised 7th makes the chord on the 5th degree major, and that chord leads home.', 'Ela se chama harmônica porque vem dos acordes: o 7º elevado torna maior o acorde do 5º grau, e esse acorde conduz ao repouso.'], fig: [{ r: 'e4+g#4+b4:h a4+c5+e5:h' }], open: true }
      ],
      quiz: [
        { q: ['Which degree is raised in harmonic minor?', 'Qual grau é elevado na menor harmônica?'], a: [['The 7th', 'O 7º'], ['The 6th', 'O 6º'], ['The 3rd', 'O 3º']] },
        { q: ['How wide is the gap between 6 and 7?', 'Qual é a distância entre o 6º e o 7º?'], a: [['A step and a half', 'Um tom e meio'], ['A whole step', 'Um tom'], ['A half step', 'Um semitom']] },
        { q: ['What is the 7th note of A harmonic minor?', 'Qual é a 7ª nota de Lá menor harmônica?'], a: [['G♯', 'Sol♯'], ['G', 'Sol'], ['A♭', 'Lá♭']] },
        { q: ['How is the raised 7th written?', 'Como se escreve o 7º elevado?'], a: [['With a sign beside the note', 'Com um sinal ao lado da nota'], ['In the key signature', 'Na armadura de clave'], ['It is not written', 'Não se escreve']] },
        { q: ['Why raise the 7th?', 'Por que elevar o 7º?'], a: [['To pull towards the first note', 'Para puxar para a primeira nota'], ['To sound major', 'Para soar maior'], ['To avoid black keys', 'Para evitar teclas pretas']] }
      ]
    },
    {
      id: 's-melodic', title: ['Melodic minor', 'Menor melódica'], kinds: ['melodic'], among: ['minor', 'harmonic', 'melodic'],
      pages: [
        { text: ['The wide gap in harmonic minor is awkward in a melody. Raising the 6th as well makes the way up smooth.', 'O salto largo da menor harmônica é incômodo em uma melodia. Elevar também o 6º deixa a subida suave.'], fig: [{ r: 'e5:q f5:q g#5:q a5:q e5:q f#5:q g#5:q a5:q' }], time: '8/4' },
        { text: ['On the way down nothing needs to pull upwards, so the classical form goes back to natural minor. Jazz often keeps the raised notes both ways.', 'Na descida nada precisa puxar para cima, então a forma clássica volta à menor natural. No jazz, as notas elevadas costumam ficar nos dois sentidos.'] }
      ],
      quiz: [
        { q: ['Which degrees are raised on the way up?', 'Quais graus são elevados na subida?'], a: [['6 and 7', '6 e 7'], ['Only 7', 'Só o 7'], ['3 and 6', '3 e 6']] },
        { q: ['What does classical melodic minor become on the way down?', 'Como fica a menor melódica clássica na descida?'], a: [['Natural minor', 'Menor natural'], ['Harmonic minor', 'Menor harmônica'], ['Major', 'Maior']] },
        { q: ['Going up, which degree still makes it minor?', 'Na subida, qual grau ainda faz dela uma escala menor?'], a: [['The 3rd', 'O 3º'], ['The 6th', 'O 6º'], ['The 7th', 'O 7º']] },
        { q: ['What problem does it solve?', 'Que problema ela resolve?'], a: [['The wide gap from 6 to 7', 'O salto largo do 6º ao 7º'], ['Too many flats', 'Bemóis demais'], ['A missing 5th', 'A falta do 5º']] },
        { q: ['Which notes are sharp going up in A melodic minor?', 'Quais notas são sustenidas na subida de Lá menor melódica?'], a: [['F and G', 'Fá e Sol'], ['Only G', 'Só o Sol'], ['C and G', 'Dó e Sol']] }
      ]
    },
    {
      id: 's-bright', title: ['Lydian, Mixolydian', 'Lídio, mixolídio'], kinds: ['lydian', 'mixolydian'], among: ['major', 'lydian', 'mixolydian'],
      pages: [
        { text: ['Often called Greek modes: play only white keys, but start on a different note each time. C to C is Ionian, the major scale. F to F is Lydian and G to G is Mixolydian.', 'São os chamados modos gregos: toque só teclas brancas, mas comece cada vez em uma nota. De Dó a Dó é o jônio, a escala maior. De Fá a Fá é o lídio e de Sol a Sol é o mixolídio.'], fig: [{ r: 'f4:q g4:q a4:q b4:q c5:q d5:q e5:q f5:q' }], time: '8/4' },
        { text: ['To know a mode by its own sound, compare it with major from the same first note. Lydian changes one note, the 4th. Mixolydian changes one note, the 7th.', 'Para conhecer o som de cada modo, compare-o com a escala maior a partir da mesma nota. O lídio muda uma só nota, o 4º. O mixolídio muda uma só nota, o 7º.'] }
      ],
      quiz: [
        { q: ['Which mode is major with a raised 4th?', 'Qual modo é a maior com o 4º elevado?'], a: [['Lydian', 'Lídio'], ['Mixolydian', 'Mixolídio'], ['Ionian', 'Jônio']] },
        { q: ['Which mode is major with a lowered 7th?', 'Qual modo é a maior com o 7º abaixado?'], a: [['Mixolydian', 'Mixolídio'], ['Lydian', 'Lídio'], ['Dorian', 'Dórico']] },
        { q: ['White keys from G to G give which mode?', 'Teclas brancas de Sol a Sol dão qual modo?'], a: [['Mixolydian', 'Mixolídio'], ['Lydian', 'Lídio'], ['Phrygian', 'Frígio']] },
        { q: ['What is the other name of Ionian?', 'Qual é o outro nome do jônio?'], a: [['Major', 'Maior'], ['Natural minor', 'Menor natural'], ['Harmonic minor', 'Menor harmônica']] },
        { q: ['Which major scale has the same notes as F Lydian?', 'Qual escala maior tem as mesmas notas de Fá lídio?'], a: [['C major', 'Dó maior'], ['F major', 'Fá maior'], ['B♭ major', 'Si♭ maior']] }
      ]
    },
    {
      id: 's-dark', title: ['Dorian, Phrygian, Locrian', 'Dórico, frígio, lócrio'], kinds: ['dorian', 'phrygian', 'locrian'], among: ['minor', 'dorian', 'phrygian', 'locrian'],
      pages: [
        { text: ['On the white keys, D to D is Dorian, E to E is Phrygian, A to A is Aeolian and B to B is Locrian. All four have a minor 3rd.', 'Nas teclas brancas, de Ré a Ré é o dórico, de Mi a Mi é o frígio, de Lá a Lá é o eólio e de Si a Si é o lócrio. Os quatro têm terça menor.'], fig: [{ r: 'd4:q e4:q f4:q g4:q a4:q b4:q c5:q d5:q' }], time: '8/4' },
        { text: ['Compare them with natural minor, which is Aeolian. Dorian raises the 6th. Phrygian lowers the 2nd. Locrian lowers the 2nd and the 5th.', 'Compare-os com a menor natural, que é o eólio. O dórico eleva o 6º. O frígio abaixa o 2º. O lócrio abaixa o 2º e o 5º.'] },
        { text: ['From brightest to darkest: Lydian, Ionian, Mixolydian, Dorian, Aeolian, Phrygian, Locrian. Each one lowers one more note than the one before it.', 'Do mais claro ao mais escuro: lídio, jônio, mixolídio, dórico, eólio, frígio, lócrio. Cada um abaixa uma nota a mais que o anterior.'] }
      ],
      quiz: [
        { q: ['Which mode is natural minor with a raised 6th?', 'Qual modo é a menor natural com o 6º elevado?'], a: [['Dorian', 'Dórico'], ['Phrygian', 'Frígio'], ['Locrian', 'Lócrio']] },
        { q: ['Which mode starts with a half step and keeps a perfect 5th?', 'Qual modo começa com um semitom e mantém a quinta justa?'], a: [['Phrygian', 'Frígio'], ['Dorian', 'Dórico'], ['Locrian', 'Lócrio']] },
        { q: ['Which mode has a lowered 5th?', 'Qual modo tem o 5º abaixado?'], a: [['Locrian', 'Lócrio'], ['Phrygian', 'Frígio'], ['Aeolian', 'Eólio']] },
        { q: ['White keys from D to D give which mode?', 'Teclas brancas de Ré a Ré dão qual modo?'], a: [['Dorian', 'Dórico'], ['Phrygian', 'Frígio'], ['Aeolian', 'Eólio']] },
        { q: ['Which is the brightest of these?', 'Qual destes é o mais claro?'], a: [['Dorian', 'Dórico'], ['Aeolian', 'Eólio'], ['Phrygian', 'Frígio']] }
      ]
    },
    {
      id: 's-all', title: ['All together', 'Tudo junto'], kinds: Object.keys(KINDS), among: Object.keys(KINDS),
      pages: [{ text: ['Every scale from every note, mixed. Listen first for the 3rd: major or minor. Then for the 7th, and last for the note that gives the scale its colour.', 'Todas as escalas, a partir de todas as notas, misturadas. Ouça primeiro o 3º: maior ou menor. Depois o 7º e, por fim, a nota que dá cor à escala.'] }]
    }
  ];
  return { KINDS, INTERVALS, CIRCLE, fingers, lessons, above, tonic, build, parent, steps, formula };
})();
