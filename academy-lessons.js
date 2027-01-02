'use strict';
/* Piano Academy, modules 1 to 4: the lessons that the older courses did not have. academy-course.js holds modules 5 to 7 and puts the course in order.
   Text is [English, Portuguese]; in every question the first answer is the right one. P is a page, Q a question, D a technique exercise.
   goals: what the learner will be able to do. tags: the skills it builds. drills: technique with the metronome, from `bpm` to `to`, `per` notes a beat.
   echo: the keys used for playing back from memory. build: has an exercise of building on the keyboard. */
window.ApolloCourse = (() => {
  const P = (en, pt, fig, more) => ({ text: [en, pt], ...(fig ? { fig } : {}), ...more }), Q = (en, pt, a, why, more) => ({ q: [en, pt], a: a.map(x => Array.isArray(x) ? x : [x, x]), ...(why ? { why } : {}), ...more });
  const free = { open: true }, r = (...bars) => bars.map(x => ({ r: x })), both = (...bars) => bars.map(([a, b]) => ({ r: a, l: b }));
  const list = s => s.split(' '), T = s => list(s).map(n => 't:' + n), B = s => list(s).map(n => 'b:' + n), TB = (a, b) => T(a).map((x, i) => x + '&' + B(b)[i]), F = s => [...s.replace(/ /g, '')];
  const D = (title, goal, items, under, bpm, to, per = 1) => ({ title, goal, items, under, bpm, to, per }), hands = (title, items) => ({ title, items });
  const lessons = {}, add = l => { lessons[l.id] = l; };

  // ---------- Module 1: musical literacy ----------
  add({ id: 'a-sound', title: ['Sound', 'O som'], tags: ['ear', 'theory'],
    goals: [['Tell pitch, duration, loudness and tone colour apart', 'Distinguir altura, duração, intensidade e timbre'], ['Hear whether a melody goes up, down or repeats', 'Ouvir se uma melodia sobe, desce ou repete']],
    pages: [
      P('Every musical sound has four qualities. Pitch: how high or low it is. Duration: how long it lasts. Loudness: how strong it is. Tone colour, or timbre: what makes a piano sound different from a voice.', 'Todo som musical tem quatro qualidades. Altura: se é agudo ou grave. Duração: quanto tempo dura. Intensidade: se é forte ou fraco. Timbre: o que faz um piano soar diferente de uma voz.'),
      P('Pitch on the piano follows the keys: low sounds on the left, high sounds on the right. Listen to the same note in three places.', 'No piano, a altura segue as teclas: sons graves à esquerda, agudos à direita. Ouça a mesma nota em três lugares.', both(['x:h c5:q c6:q', 'c2:q c3:q x:h']), free),
      P('The same note can be short or long, soft or loud. Here it is soft and then loud.', 'A mesma nota pode ser curta ou longa, fraca ou forte. Aqui ela soa fraca e depois forte.', r('g4:q!p g4:q g4:q!f g4:q'), free)
    ],
    echo: ['c4', 'd4', 'e4', 'f4', 'g4'],
    tunes: [
      Q('Where does this melody go?', 'Para onde vai esta melodia?', [['Up', 'Sobe'], ['Down', 'Desce'], ['It stays on one note', 'Fica na mesma nota']], ['Each note is higher than the one before.', 'Cada nota é mais aguda que a anterior.'], { tune: r('c4:q d4:q e4:q g4:q') }),
      Q('Where does this melody go?', 'Para onde vai esta melodia?', [['Down', 'Desce'], ['Up', 'Sobe'], ['It stays on one note', 'Fica na mesma nota']], ['Each note is lower than the one before.', 'Cada nota é mais grave que a anterior.'], { tune: r('c5:q a4:q f4:q d4:q') }),
      Q('Where does this melody go?', 'Para onde vai esta melodia?', [['It stays on one note', 'Fica na mesma nota'], ['Up', 'Sobe'], ['Down', 'Desce']], ['Only the key was repeated. Pitch did not change.', 'A tecla só foi repetida. A altura não mudou.'], { tune: r('e4:q e4:q e4:q e4:q') }),
      Q('What changed between the two halves?', 'O que mudou entre as duas metades?', [['Loudness', 'A intensidade'], ['Pitch', 'A altura'], ['Duration', 'A duração']], ['The note and its length are the same. It was soft and became loud.', 'A nota e a duração são as mesmas. Era fraca e ficou forte.'], { tune: r('g4:q!p g4:q g4:q!ff g4:q') }),
      Q('What changed between the first two notes and the others?', 'O que mudou entre as duas primeiras notas e as outras?', [['Duration', 'A duração'], ['Pitch', 'A altura'], ['Loudness', 'A intensidade']], ['Two long notes, then four short ones on the same key.', 'Duas notas longas e depois quatro curtas, na mesma tecla.'], { tune: r('a4:h a4:h a4:8 a4:8 a4:8 a4:8') }),
      Q('How does this melody move?', 'Como esta melodia se move?', [['Up and then down', 'Sobe e depois desce'], ['Down and then up', 'Desce e depois sobe'], ['Only up', 'Só sobe']], ['The third note is the top.', 'A terceira nota é a mais aguda.'], { tune: r('c4:q e4:q g4:q e4:q c4:q') })
    ],
    quiz: [
      Q('Which quality tells a violin from a piano playing the same note?', 'Que qualidade distingue um violino de um piano tocando a mesma nota?', [['Timbre', 'Timbre'], ['Pitch', 'Altura'], ['Duration', 'Duração']], ['Pitch, length and loudness can all be equal. The colour of the sound is what differs.', 'Altura, duração e intensidade podem ser iguais. O que muda é a cor do som.']),
      Q('On the piano, where are the lowest sounds?', 'No piano, onde ficam os sons mais graves?', [['On the left', 'À esquerda'], ['On the right', 'À direita'], ['On the black keys', 'Nas teclas pretas']], ['The strings on the left are longer and thicker, so they vibrate more slowly.', 'As cordas da esquerda são mais longas e grossas, então vibram mais devagar.']),
      Q('You strike the same key harder. What changes most?', 'Você toca a mesma tecla com mais força. O que mais muda?', [['Loudness', 'A intensidade'], ['Pitch', 'A altura'], ['The name of the note', 'O nome da nota']], ['The key fixes the pitch. Your touch decides the loudness.', 'A tecla fixa a altura. O seu toque decide a intensidade.']),
      Q('What is silence in music?', 'O que é o silêncio na música?', [['Part of the music, written with rests', 'Parte da música, escrita com pausas'], ['A mistake', 'Um erro'], ['The end of the piece', 'O fim da peça']], ['Rests are counted exactly like notes.', 'As pausas são contadas exatamente como as notas.'])
    ] });

  add({ id: 'a-names', title: ['Names of the notes', 'Nomes das notas'], tags: ['reading', 'theory'],
    goals: [['Say the seven notes forwards and backwards', 'Dizer as sete notas para a frente e para trás'], ['Find any white key by the groups of black keys', 'Achar qualquer tecla branca pelos grupos de teclas pretas']],
    pages: [
      P('There are seven note names, and then they start again: C, D, E, F, G, A, B. In many countries they are sung as Do, Re, Mi, Fa, Sol, La, Si. Both systems name the same keys. From one name to the same name again is an octave.', 'São sete nomes de notas, que depois recomeçam: Dó, Ré, Mi, Fá, Sol, Lá, Si. Nas cifras, as mesmas notas são C, D, E, F, G, A, B. De um nome até ele de novo temos uma oitava.', r('c4:q d4:q e4:q f4:q g4:q a4:q b4:q c5:q'), free),
      P('The black keys come in groups of two and three. C is the white key just to the left of a group of two. F is just to the left of a group of three. The marked keys are all C.', 'As teclas pretas vêm em grupos de duas e de três. O Dó é a tecla branca logo à esquerda de um grupo de duas. O Fá fica logo à esquerda de um grupo de três. As teclas marcadas são todas Dó.', null, { board: [48, 60, 72, 84] }),
      P('D sits between the two black keys. Here are all the D keys: use them as a second landmark.', 'O Ré fica entre as duas teclas pretas. Aqui estão todos os Rés: use-os como segunda referência.', null, { board: [50, 62, 74] })
    ],
    notes: T('c4 d4 e4 f4 g4 a4 b4 c5'),
    quiz: [
      Q('Which note comes right after E?', 'Que nota vem logo depois do Mi?', [['F', 'Fá'], ['G', 'Sol'], ['D', 'Ré']], ['There is no black key between E and F.', 'Entre Mi e Fá não há tecla preta.']),
      Q('Which note comes right before C?', 'Que nota vem logo antes do Dó?', [['B', 'Si'], ['D', 'Ré'], ['A', 'Lá']], ['The seven names go round in a circle, so B leads back to C.', 'Os sete nomes formam um círculo, então o Si leva de volta ao Dó.']),
      Q('Where is C on the keyboard?', 'Onde fica o Dó no teclado?', [['Left of two black keys', 'À esquerda de duas teclas pretas'], ['Left of three black keys', 'À esquerda de três teclas pretas'], ['Between two black keys', 'Entre duas teclas pretas']], ['Left of three black keys is F. Between two is D.', 'À esquerda de três fica o Fá. Entre duas fica o Ré.']),
      Q('In chord symbols, which letter is Sol?', 'Nas cifras, que letra é o Sol?', ['G', 'S', 'F'], ['A is La, and the letters follow from there: B Si, C Do, D Re, E Mi, F Fa, G Sol.', 'A é Lá, e as letras seguem a partir dele: B Si, C Dó, D Ré, E Mi, F Fá, G Sol.']),
      Q('What is an octave?', 'O que é uma oitava?', [['The distance from a note to the next one with the same name', 'A distância de uma nota até a próxima com o mesmo nome'], ['A group of eight black keys', 'Um grupo de oito teclas pretas'], ['The top note of the piano', 'A nota mais aguda do piano']], ['Counting both ends there are eight names, and that gives the word.', 'Contando as duas pontas são oito nomes, e daí vem a palavra.'])
    ] });

  add({ id: 'a-steps', title: ['Half steps and whole steps', 'Semitom e tom'], tags: ['theory'],
    goals: [['Find a half step and a whole step from any key', 'Achar um semitom e um tom a partir de qualquer tecla'], ['Explain why one key can have two names', 'Explicar por que uma tecla pode ter dois nomes']],
    pages: [
      P('A half step is the distance from one key to the very next, black or white. Two half steps make a whole step. C to D is a whole step, because there is a black key between them. E to F and B to C are half steps.', 'Semitom é a distância de uma tecla até a vizinha mais próxima, preta ou branca. Dois semitons formam um tom. De Dó a Ré há um tom, porque existe uma tecla preta entre eles. De Mi a Fá e de Si a Dó há um semitom.', r('c4:q d4:q x:q e4:q f4:q x:q b4:q c5:q'), free),
      P('A sharp raises a note by a half step and a flat lowers it by one. The black key between C and D is C sharp or D flat: same key, two names. These are called enharmonic notes.', 'O sustenido sobe a nota um semitom e o bemol desce um semitom. A tecla preta entre Dó e Ré é Dó sustenido ou Ré bemol: a mesma tecla com dois nomes. São notas enarmônicas.', r('c4:q c#4:q d4:q db4:q'), free),
      P('This distance builds everything that comes later. A major scale is the pattern whole, whole, half, whole, whole, whole, half.', 'Essa distância constrói tudo o que vem depois. A escala maior é o padrão tom, tom, semitom, tom, tom, tom, semitom.', r('c4:q d4:q e4:q f4:q g4:q a4:q b4:q c5:q'), free)
    ],
    look: [
      Q('How far apart are these notes?', 'Qual é a distância entre estas notas?', [['A half step', 'Um semitom'], ['A whole step', 'Um tom'], ['More than a whole step', 'Mais de um tom']], null, { fig: r('e4:q f4:q') }),
      Q('How far apart are these notes?', 'Qual é a distância entre estas notas?', [['A whole step', 'Um tom'], ['A half step', 'Um semitom'], ['More than a whole step', 'Mais de um tom']], null, { fig: r('g4:q a4:q') }),
      Q('How far apart are these notes?', 'Qual é a distância entre estas notas?', [['A half step', 'Um semitom'], ['A whole step', 'Um tom'], ['The same key', 'A mesma tecla']], null, { fig: r('f4:q f#4:q') }),
      Q('How far apart are these notes?', 'Qual é a distância entre estas notas?', [['The same key', 'A mesma tecla'], ['A half step', 'Um semitom'], ['A whole step', 'Um tom']], null, { fig: r('g#4:q ab4:q') }),
      Q('How far apart are these notes?', 'Qual é a distância entre estas notas?', [['A whole step', 'Um tom'], ['A half step', 'Um semitom'], ['More than a whole step', 'Mais de um tom']], null, { fig: r('e4:q f#4:q') }),
      Q('How far apart are these notes?', 'Qual é a distância entre estas notas?', [['A half step', 'Um semitom'], ['A whole step', 'Um tom'], ['The same key', 'A mesma tecla']], null, { fig: r('b4:q c5:q') })
    ],
    echo: ['c4', 'c#4', 'd4', 'eb4', 'e4'],
    quiz: [
      Q('Between which white keys is there no black key?', 'Entre quais teclas brancas não há tecla preta?', [['E and F, B and C', 'Mi e Fá, Si e Dó'], ['C and D, F and G', 'Dó e Ré, Fá e Sol'], ['A and B, D and E', 'Lá e Si, Ré e Mi']], ['Those are the two natural half steps.', 'São os dois semitons naturais.']),
      Q('How many half steps are there in an octave?', 'Quantos semitons há em uma oitava?', ['12', '8', '7'], ['Seven white keys and five black ones, back to the first.', 'Sete teclas brancas e cinco pretas, até voltar à primeira.']),
      Q('Which note is the same key as F sharp?', 'Que nota é a mesma tecla de Fá sustenido?', [['G flat', 'Sol bemol'], ['E sharp', 'Mi sustenido'], ['F flat', 'Fá bemol']], ['A half step above F is a half step below G.', 'Um semitom acima de Fá é um semitom abaixo de Sol.']),
      Q('What is a whole step above E?', 'Qual nota está um tom acima de Mi?', [['F sharp', 'Fá sustenido'], ['F', 'Fá'], ['G', 'Sol']], ['E to F is only a half step, so one more is needed.', 'De Mi a Fá é só um semitom, então falta mais um.'])
    ] });

  // ---------- Module 2: rhythm ----------
  add({ id: 'a-pulse', title: ['Pulse and tempo', 'Pulso e andamento'], tags: ['rhythm'],
    goals: [['Keep a steady beat with the metronome', 'Manter o pulso firme com o metrônomo'], ['Tell beat, rhythm and tempo apart', 'Distinguir pulso, ritmo e andamento']],
    pages: [
      P('The pulse is the steady beat you tap with your foot. Rhythm is what the notes do over that beat: some last one beat, some more, some less.', 'O pulso é a batida regular que você marca com o pé. O ritmo é o que as notas fazem sobre essa batida: umas duram um tempo, outras mais, outras menos.', r('b4:q b4:q b4:q b4:q', 'b4:h b4:q b4:q')),
      P('Tempo is the speed of the pulse. It is measured in beats per minute, or BPM. At ♩ = 60 each beat lasts one second. At ♩ = 120 there are two beats in a second.', 'Andamento é a velocidade do pulso. Mede-se em batidas por minuto, ou BPM. Com ♩ = 60, cada tempo dura um segundo. Com ♩ = 120, são dois tempos por segundo.'),
      P('Start below the speed you can manage and raise it little by little. The metronome at the bottom of this page can do that by itself: turn on "Change speed little by little".', 'Comece abaixo da velocidade que você consegue e suba aos poucos. O metrônomo no fim desta página faz isso sozinho: ligue "Mudar a velocidade aos poucos".')
    ],
    rhythms: [['4/4', 'q q q q'], ['4/4', 'h h', 'q q q q'], ['4/4', 'q q h'], ['3/4', 'q q q', 'hd'], ['4/4', 'h q q', 'w']],
    quiz: [
      Q('What is the pulse?', 'O que é o pulso?', [['The steady beat under the music', 'A batida regular por baixo da música'], ['The loudest notes', 'As notas mais fortes'], ['The melody', 'A melodia']], ['It goes on even while you hold a long note or count a rest.', 'Ele continua mesmo quando você segura uma nota longa ou conta uma pausa.']),
      Q('At ♩ = 60, how long is one beat?', 'Com ♩ = 60, quanto dura um tempo?', [['One second', 'Um segundo'], ['Half a second', 'Meio segundo'], ['Two seconds', 'Dois segundos']], ['Sixty beats fill one minute.', 'Sessenta tempos completam um minuto.']),
      Q('Which tempo is faster?', 'Qual andamento é mais rápido?', ['♩ = 132', '♩ = 92', '♩ = 60'], ['More beats in a minute means a faster pulse.', 'Mais tempos por minuto significam um pulso mais rápido.']),
      Q('You keep tripping over one bar. What helps most?', 'Você tropeça sempre no mesmo compasso. O que mais ajuda?', [['Play it slower, in time, and speed up later', 'Tocar mais devagar, no tempo, e acelerar depois'], ['Play it faster to get past it', 'Tocar mais rápido para passar logo'], ['Stop the metronome at that bar', 'Parar o metrônomo nesse compasso']], ['The hands repeat what they practise, mistakes included.', 'As mãos repetem o que praticam, inclusive os erros.'])
    ] });

  add({ id: 'a-rests', title: ['Rests', 'Pausas'], tags: ['rhythm', 'reading'],
    goals: [['Recognise the rest for each note value', 'Reconhecer a pausa de cada figura'], ['Count silence as exactly as sound', 'Contar o silêncio com a mesma exatidão do som']],
    pages: [
      P('Each note value has a rest of the same length. The whole rest hangs from the fourth line. The half rest sits on the third line.', 'Cada figura tem uma pausa de mesma duração. A pausa de semibreve fica pendurada na quarta linha. A de mínima fica apoiada na terceira linha.', r('b4:w', 'r:w', 'b4:h r:h')),
      P('The quarter rest looks like a zigzag and lasts one beat. The eighth rest has one flag and lasts half a beat. The sixteenth rest has two flags.', 'A pausa de semínima parece um ziguezague e dura um tempo. A de colcheia tem um gancho e dura meio tempo. A de semicolcheia tem dois ganchos.', r('b4:q r:q b4:8 r:8 b4:q', 'b4:16 r:16 b4:8 r:q b4:h')),
      P('During a rest lift the hand gently and keep counting. Silence at the right moment gives a phrase its shape.', 'Durante a pausa, levante a mão com suavidade e continue contando. O silêncio na hora certa dá forma à frase.')
    ],
    rhythms: [['4/4', 'q r:q q r:q'], ['4/4', 'q q r:q q'], ['4/4', 'h r:h', 'q r:q h'], ['3/4', 'q r:q q', 'q q r:q'], ['4/4', 'q 8 r:8 q q'], ['4/4', 'r:q q q q']],
    look: [
      Q('How long is this rest?', 'Quanto dura esta pausa?', [['One beat', 'Um tempo'], ['Two beats', 'Dois tempos'], ['Half a beat', 'Meio tempo']], null, { fig: r('r:q') }),
      Q('How long is this rest?', 'Quanto dura esta pausa?', [['Two beats', 'Dois tempos'], ['Four beats', 'Quatro tempos'], ['One beat', 'Um tempo']], null, { fig: r('r:h') }),
      Q('How long is this rest?', 'Quanto dura esta pausa?', [['Four beats', 'Quatro tempos'], ['Two beats', 'Dois tempos'], ['One beat', 'Um tempo']], null, { fig: r('r:w') }),
      Q('How long is this rest?', 'Quanto dura esta pausa?', [['Half a beat', 'Meio tempo'], ['One beat', 'Um tempo'], ['A quarter of a beat', 'Um quarto de tempo']], null, { fig: r('r:8') }),
      Q('How long is this rest?', 'Quanto dura esta pausa?', [['A quarter of a beat', 'Um quarto de tempo'], ['Half a beat', 'Meio tempo'], ['One beat', 'Um tempo']], null, { fig: r('r:16') })
    ],
    quiz: [
      Q('What do you do during a rest?', 'O que você faz durante uma pausa?', [['Release the key and keep counting', 'Solta a tecla e continua contando'], ['Hold the last note', 'Segura a última nota'], ['Stop the count', 'Para de contar']], ['The pulse never stops, even in silence.', 'O pulso nunca para, nem no silêncio.']),
      Q('Where does the whole rest sit?', 'Onde fica a pausa de semibreve?', [['It hangs from the fourth line', 'Pendurada na quarta linha'], ['It sits on the third line', 'Apoiada na terceira linha'], ['Below the staff', 'Abaixo da pauta']], ['The half rest is the one that sits on the third line.', 'A que fica apoiada na terceira linha é a pausa de mínima.']),
      Q('Which rest completes this 4/4 bar: two quarter notes and …?', 'Que pausa completa este compasso 4/4: duas semínimas e …?', [['A half rest', 'Uma pausa de mínima'], ['A quarter rest', 'Uma pausa de semínima'], ['A whole rest', 'Uma pausa de semibreve']], ['Two beats are missing.', 'Faltam dois tempos.']),
      Q('What else can a whole rest mean?', 'O que mais a pausa de semibreve pode indicar?', [['A whole bar of silence, in any meter', 'Um compasso inteiro de silêncio, em qualquer fórmula'], ['The end of the piece', 'O fim da peça'], ['A repeat', 'Uma repetição']], ['By custom it fills the bar, even in 3/4.', 'Por convenção ela preenche o compasso, mesmo em 3/4.'])
    ] });

  add({ id: 'a-short', title: ['Sixteenths and shorter', 'Semicolcheia, fusa e semifusa'], tags: ['rhythm'],
    goals: [['Divide a beat into four, eight and sixteen', 'Dividir o tempo em quatro, oito e dezesseis'], ['Play the common sixteenth-note groups in time', 'Tocar no tempo os grupos mais comuns de semicolcheias']],
    pages: [
      P('Each extra beam halves the note. A quarter note holds two eighths, four sixteenths, eight thirty-seconds or sixteen sixty-fourths.', 'Cada barra a mais divide a figura pela metade. Uma semínima contém duas colcheias, quatro semicolcheias, oito fusas ou dezesseis semifusas.', r('b4:q b4:8 b4:8 b4:16 b4:16 b4:16 b4:16 b4:32 b4:32 b4:32 b4:32 b4:32 b4:32 b4:32 b4:32'), { pace: 1 }),
      P('Count sixteenths "one e and a". Common groups are an eighth with two sixteenths, two sixteenths with an eighth, and a dotted eighth with a sixteenth.', 'Conte as semicolcheias em quatro partes iguais dentro do tempo. Os grupos mais comuns são colcheia com duas semicolcheias, duas semicolcheias com colcheia e colcheia pontuada com semicolcheia.', r('b4:8 b4:16 b4:16 b4:16 b4:16 b4:8 b4:8d b4:16 b4:q'), { pace: 1 }),
      P('Sixty-fourths appear in slow music and ornaments. They look frightening, but the music is slow, so there is time. Count the smallest unit first, then join them.', 'As semifusas aparecem em músicas lentas e ornamentos. Assustam no papel, mas a música é lenta e há tempo. Conte primeiro pela menor unidade e depois junte.', r('b4:q b4:64 b4:64 b4:64 b4:64 b4:64 b4:64 b4:64 b4:64 b4:8 b4:h'), { pace: 1.6 })
    ],
    rhythms: [['2/4', '16 16 16 16 q'], ['2/4', '8 16 16 q'], ['2/4', '16 16 8 q'], ['2/4', '8 16 16 8 8'], ['2/4', '8d 16 q'], ['2/4', '16 16 8 8 8'], ['4/4', 'q 8 16 16 q q']],
    look: [
      Q('Which note value is this?', 'Que figura é esta?', [['Sixteenth note', 'Semicolcheia'], ['Eighth note', 'Colcheia'], ['Thirty-second note', 'Fusa']], null, { fig: r('b4:16') }),
      Q('Which note value is this?', 'Que figura é esta?', [['Thirty-second note', 'Fusa'], ['Sixteenth note', 'Semicolcheia'], ['Sixty-fourth note', 'Semifusa']], null, { fig: r('b4:32') }),
      Q('Which note value is this?', 'Que figura é esta?', [['Sixty-fourth note', 'Semifusa'], ['Thirty-second note', 'Fusa'], ['Sixteenth note', 'Semicolcheia']], null, { fig: r('b4:64') }),
      Q('How long is this group?', 'Quanto dura este grupo?', [['One beat', 'Um tempo'], ['Two beats', 'Dois tempos'], ['Half a beat', 'Meio tempo']], null, { fig: r('b4:8 b4:16 b4:16') }),
      Q('How long is this group?', 'Quanto dura este grupo?', [['Half a beat', 'Meio tempo'], ['One beat', 'Um tempo'], ['A quarter of a beat', 'Um quarto de tempo']], null, { fig: r('b4:32 b4:32 b4:32 b4:32') })
    ],
    quiz: [
      Q('How many sixteenths fit in a quarter note?', 'Quantas semicolcheias cabem em uma semínima?', ['4', '2', '8'], ['Two eighths, and two sixteenths in each.', 'Duas colcheias, com duas semicolcheias em cada uma.']),
      Q('How many thirty-seconds fit in an eighth note?', 'Quantas fusas cabem em uma colcheia?', ['4', '2', '8'], ['An eighth is two sixteenths, and each is two thirty-seconds.', 'A colcheia tem duas semicolcheias, e cada uma tem duas fusas.']),
      Q('Which note fills the beat after a dotted eighth?', 'Que figura completa o tempo depois de uma colcheia pontuada?', [['A sixteenth', 'Uma semicolcheia'], ['An eighth', 'Uma colcheia'], ['A thirty-second', 'Uma fusa']], ['Three sixteenths plus one make four.', 'Três semicolcheias mais uma dão quatro.']),
      Q('What tells a thirty-second note from a sixteenth?', 'O que diferencia a fusa da semicolcheia?', [['One more flag or beam', 'Um colchete ou barra a mais'], ['A white head', 'A cabeça branca'], ['A dot', 'Um ponto']], ['The sixteenth has two and the thirty-second has three.', 'A semicolcheia tem dois e a fusa tem três.'])
    ] });

  add({ id: 'a-compound', title: ['Compound time and triplets', 'Compasso composto e tercinas'], tags: ['rhythm'],
    goals: [['Feel 6/8 as two beats of three', 'Sentir o 6/8 como dois tempos de três'], ['Tell simple from compound time', 'Distinguir compasso simples de composto'], ['Play a triplet inside one beat', 'Tocar uma tercina dentro de um tempo']],
    pages: [
      P('In simple time the beat divides in two. In compound time it divides in three, and the beat is a dotted note. In 6/8 there are six eighths, felt as two beats.', 'No compasso simples, o tempo se divide em dois. No composto, divide-se em três, e a unidade de tempo é uma figura pontuada. No 6/8 há seis colcheias, sentidas como dois tempos.', r('b4:8!a b4:8 b4:8 b4:8!a b4:8 b4:8', 'b4:qd b4:qd'), { time: '6/8', pace: .8 }),
      P('To find the beats of a compound meter, divide the top number by three: 6/8 has two, 9/8 has three, 12/8 has four.', 'Para achar os tempos de um compasso composto, divida o número de cima por três: 6/8 tem dois, 9/8 tem três, 12/8 tem quatro.', r('b4:qd b4:qd b4:qd', 'b4:8 b4:8 b4:8 b4:q b4:8 b4:qd'), { time: '9/8', pace: .8 }),
      P('A triplet puts three equal notes where two would be, marked with a 3. It borrows the division of compound time for one beat.', 'A tercina coloca três notas iguais no lugar de duas, com um 3 marcado. Ela empresta a divisão do compasso composto por um tempo.', r('b4:8 b4:8 b4:8t b4:8t b4:8t b4:8 b4:8 b4:q'))
    ],
    rhythms: [['6/8', 'qd qd', '8 8 8 qd'], ['6/8', 'q 8 qd'], ['6/8', 'q 8 q 8'], ['6/8', '8 8 8 8 8 8'], ['2/4', '8t 8t 8t q'], ['2/4', 'q 8t 8t 8t'], ['9/8', 'qd q 8 qd']],
    look: [
      Q('How many beats do you feel in this bar?', 'Quantos tempos você sente neste compasso?', [['Two', 'Dois'], ['Six', 'Seis'], ['Three', 'Três']], null, { fig: r('b4:8 b4:8 b4:8 b4:8 b4:8 b4:8'), time: '6/8' }),
      Q('How many beats do you feel in this bar?', 'Quantos tempos você sente neste compasso?', [['Three', 'Três'], ['Nine', 'Nove'], ['Two', 'Dois']], null, { fig: r('b4:qd b4:qd b4:qd'), time: '9/8' }),
      Q('How long do these three notes last together?', 'Quanto duram juntas estas três notas?', [['One beat', 'Um tempo'], ['A beat and a half', 'Um tempo e meio'], ['Three beats', 'Três tempos']], null, { fig: r('b4:8t b4:8t b4:8t') }),
      Q('This bar is in 6/8. Which value is the beat?', 'Este compasso é 6/8. Qual figura é a unidade de tempo?', [['The dotted quarter', 'A semínima pontuada'], ['The quarter note', 'A semínima'], ['The eighth note', 'A colcheia']], null, { fig: r('b4:qd b4:qd'), time: '6/8' })
    ],
    quiz: [
      Q('What is the difference between 3/4 and 6/8?', 'Qual é a diferença entre 3/4 e 6/8?', [['3/4 has three beats in two parts, 6/8 two beats in three parts', '3/4 tem três tempos divididos em dois; 6/8 tem dois tempos divididos em três'], ['6/8 is twice as long', '6/8 dura o dobro'], ['There is none', 'Nenhuma']], ['Both hold six eighths. The accents fall in different places.', 'Os dois têm seis colcheias. Os acentos caem em lugares diferentes.']),
      Q('Which of these is compound time?', 'Qual destes é compasso composto?', ['12/8', '4/4', '3/4'], ['Twelve divided by three gives four beats of three eighths.', 'Doze dividido por três dá quatro tempos de três colcheias.']),
      Q('A triplet of eighths takes the time of …', 'Uma tercina de colcheias ocupa o tempo de …', [['Two eighths', 'Duas colcheias'], ['Three eighths', 'Três colcheias'], ['Four eighths', 'Quatro colcheias']], ['Three in the time of two.', 'Três no tempo de duas.']),
      Q('Which eighths are stressed in 6/8?', 'Quais colcheias são apoiadas no 6/8?', [['The first and the fourth', 'A primeira e a quarta'], ['The first and the third', 'A primeira e a terceira'], ['All of them', 'Todas']], ['They begin each of the two beats.', 'Elas iniciam cada um dos dois tempos.'])
    ] });

  add({ id: 'a-synco', title: ['Accents, syncopation, offbeats', 'Apoios, síncope e contratempo'], tags: ['rhythm'],
    goals: [['Know the strong and weak beats of each meter', 'Conhecer os tempos fortes e fracos de cada compasso'], ['Tell a syncopation from an offbeat', 'Diferenciar síncope de contratempo']],
    pages: [
      P('Beats do not weigh the same. In 2/4: strong, weak. In 3/4: strong, weak, weak. In 4/4: strong, weak, medium, weak.', 'Os tempos não têm o mesmo peso. Em 2/4: forte, fraco. Em 3/4: forte, fraco, fraco. Em 4/4: forte, fraco, meio-forte, fraco.', r('b4:q!a b4:q b4:q!t b4:q')),
      P('A syncopation starts on a weak beat or weak part and holds over the strong one. The accent moves ahead of its place.', 'A síncope começa em um tempo fraco, ou em uma parte fraca, e se prolonga sobre o forte. O acento se adianta.', r('b4:8 b4:q!a b4:8 b4:q b4:q', 'b4:q b4:h!a b4:q')),
      P('In an offbeat rhythm the strong part is silent and the note comes after it. Nothing is held over: there is a rest on the beat.', 'No contratempo, a parte forte fica em silêncio e a nota vem depois dela. Nada se prolonga: há uma pausa no apoio.', r('r:8 b4:8 r:8 b4:8 r:8 b4:8 r:8 b4:8'))
    ],
    rhythms: [['4/4', '8 q 8 q q'], ['4/4', 'q h q'], ['2/4', '8 q 8'], ['4/4', 'r:8 8 r:8 8 r:8 8 r:8 8'], ['2/4', '16 8 16 q'], ['4/4', '8 q q q 8'], ['2/4', 'r:8 8 q']],
    look: [
      Q('What is this rhythm?', 'Que ritmo é este?', [['Syncopation', 'Síncope'], ['Offbeat', 'Contratempo'], ['Neither', 'Nenhum dos dois']], null, { fig: r('b4:8 b4:q b4:8') }),
      Q('What is this rhythm?', 'Que ritmo é este?', [['Offbeat', 'Contratempo'], ['Syncopation', 'Síncope'], ['Neither', 'Nenhum dos dois']], null, { fig: r('r:8 b4:8 r:8 b4:8') }),
      Q('What is this rhythm?', 'Que ritmo é este?', [['Neither', 'Nenhum dos dois'], ['Syncopation', 'Síncope'], ['Offbeat', 'Contratempo']], null, { fig: r('b4:q b4:8 b4:8') }),
      Q('What is this rhythm?', 'Que ritmo é este?', [['Syncopation', 'Síncope'], ['Offbeat', 'Contratempo'], ['Neither', 'Nenhum dos dois']], null, { fig: r('b4:16 b4:8 b4:16') }),
      Q('What is this rhythm?', 'Que ritmo é este?', [['Syncopation', 'Síncope'], ['Offbeat', 'Contratempo'], ['Neither', 'Nenhum dos dois']], null, { fig: r('b4:q b4:h b4:q') })
    ],
    quiz: [
      Q('Which is the strongest beat of any bar?', 'Qual é o tempo mais forte de qualquer compasso?', [['The first', 'O primeiro'], ['The last', 'O último'], ['The second', 'O segundo']], ['The bar line marks where the weight falls.', 'A barra de compasso mostra onde cai o apoio.']),
      Q('What makes a syncopation?', 'O que caracteriza uma síncope?', [['A weak note held over a strong beat', 'Uma nota fraca prolongada sobre um tempo forte'], ['A rest on every strong beat', 'Uma pausa em todo tempo forte'], ['Playing louder', 'Tocar mais forte']], ['With a rest in place of the hold it would be an offbeat.', 'Com uma pausa no lugar da prolongação, seria contratempo.']),
      Q('How do you practise a syncopation safely?', 'Como estudar uma síncope com segurança?', [['Count the smallest division aloud', 'Contando em voz alta a menor divisão'], ['Play it from memory of the song', 'Tocando de memória da música'], ['Ignore the beat', 'Ignorando o tempo']], ['The count shows exactly where the held note crosses the beat.', 'A contagem mostra exatamente onde a nota longa atravessa o tempo.']),
      Q('In 3/4, how are the beats weighted?', 'Em 3/4, como são os apoios?', [['Strong, weak, weak', 'Forte, fraco, fraco'], ['Strong, weak, strong', 'Forte, fraco, forte'], ['All equal', 'Todos iguais']], ['That is the swing of a waltz or a minuet.', 'É o balanço da valsa e do minueto.'])
    ] });

  // ---------- Module 3: reading for the piano ----------
  add({ id: 'a-grand', title: ['The grand staff', 'A grande pauta'], tags: ['reading', 'hands'],
    goals: [['Read both staves as one map of the keyboard', 'Ler as duas pautas como um só mapa do teclado'], ['Find middle C from either clef', 'Achar o Dó central pelas duas claves']],
    pages: [
      P('Piano music uses two staves joined by a brace. The upper one usually belongs to the right hand, the lower one to the left. What is aligned vertically sounds together.', 'A música para piano usa duas pautas unidas por uma chave. A de cima costuma ser da mão direita e a de baixo, da esquerda. O que está alinhado na vertical soa junto.', both(['c5:q b4:q g4:h', 'c3:h e3:h'])),
      P('Middle C lies between the two staves: one ledger line below the treble or one above the bass. From there the notes go out like a mirror.', 'O Dó central fica entre as duas pautas: uma linha suplementar abaixo da clave de sol ou acima da clave de fá. A partir dele as notas se afastam como em um espelho.', both(['c4:q d4:q e4:q f4:q', 'c4:q b3:q a3:q g3:q'])),
      P('Three landmarks place you quickly: F on the fourth line of the bass, middle C, and G on the second line of the treble. Each is a fifth from the next.', 'Três referências situam você rapidamente: Fá na quarta linha da clave de fá, Dó central e Sol na segunda linha da clave de sol. De uma à outra há uma quinta.', both(['x:q c4:q g4:q x:q', 'f3:q x:q x:q f3:q']))
    ],
    notes: [...T('c4 e4 g4 b4 d5 f5'), ...B('c4 a3 f3 d3 b2 g2')],
    quiz: [
      Q('Notes aligned vertically on the two staves are played …', 'Notas alinhadas na vertical nas duas pautas são tocadas …', [['Together', 'Juntas'], ['Top first, then bottom', 'Primeiro a de cima, depois a de baixo'], ['By the same hand', 'Pela mesma mão']], ['Across the page is time. Down the page is what sounds at that moment.', 'Na horizontal está o tempo. Na vertical, o que soa naquele momento.']),
      Q('Which hand plays notes written on the lower staff?', 'Que mão toca as notas escritas na pauta de baixo?', [['Usually the left', 'Geralmente a esquerda'], ['Always the right', 'Sempre a direita'], ['The one that is free', 'A que estiver livre']], ['The score says so when a hand crosses.', 'A partitura avisa quando uma mão cruza.']),
      Q('What is the distance between the landmark F in the bass and middle C?', 'Qual é a distância do Fá de referência ao Dó central?', [['A fifth', 'Uma quinta'], ['A third', 'Uma terça'], ['An octave', 'Uma oitava']], ['F, G, A, B, C: five names.', 'Fá, Sol, Lá, Si, Dó: cinco nomes.']),
      Q('What does the brace at the left tell you?', 'O que indica a chave à esquerda?', [['Both staves belong to one instrument', 'As duas pautas são do mesmo instrumento'], ['Play the staves one after the other', 'Tocar uma pauta depois da outra'], ['Repeat the line', 'Repetir a linha']], ['That is why the bar lines cross both staves.', 'Por isso as barras de compasso atravessam as duas pautas.'])
    ] });

  add({ id: 'a-hands', title: ['One hand, then the other', 'Uma mão e depois a outra'], tags: ['reading', 'hands'],
    goals: [['Read a melody that passes from hand to hand', 'Ler uma melodia que passa de uma mão para a outra'], ['Keep five fingers over five keys', 'Manter cinco dedos sobre cinco teclas']],
    pages: [
      P('Put the right thumb on middle C and the left fifth finger on the C below. Each finger has one key. This is the C position.', 'Coloque o polegar direito no Dó central e o quinto dedo esquerdo no Dó abaixo. Cada dedo tem uma tecla. Esta é a posição de Dó.', both(['c4:q d4:q e4:q f4:q g4:w', 'c3:q d3:q e3:q f3:q g3:w']), free),
      P('When a melody passes from one staff to the other, keep the line going as if one hand were playing. Look ahead to where the other hand enters.', 'Quando a melodia passa de uma pauta para a outra, mantenha a linha como se uma só mão tocasse. Olhe adiante para ver onde a outra mão entra.', both(['x:h e4:q d4:q', 'c3:q e3:q x:h'], ['c4:h x:h', 'x:h g3:h']))
    ],
    moves: [hands(['From left to right', 'Da esquerda para a direita'], [...B('c3 d3 e3 g3'), ...T('c4 d4 e4 g4')]), hands(['From right to left', 'Da direita para a esquerda'], [...T('g4 e4 d4 c4'), ...B('g3 e3 d3 c3')]), hands(['Question and answer', 'Pergunta e resposta'], [...T('e4 g4 e4'), ...B('c3 e3 g3'), ...T('d4 c4')]), hands(['Passing the tune', 'Passando o tema'], [...B('e3 f3 g3'), ...T('e4 f4 g4'), 'b:g3', 't:c4'])],
    quiz: [
      Q('In C position, which finger of the right hand plays G?', 'Na posição de Dó, que dedo da mão direita toca o Sol?', ['5', '4', '1'], ['C 1, D 2, E 3, F 4, G 5.', 'Dó 1, Ré 2, Mi 3, Fá 4, Sol 5.']),
      Q('And which finger of the left hand plays the G of its own position?', 'E que dedo da mão esquerda toca o Sol da posição dela?', ['1', '5', '3'], ['The hands are mirrors: the left starts with 5 on C.', 'As mãos são espelhadas: a esquerda começa com o 5 no Dó.']),
      Q('The melody is about to move to the other hand. Where do you look?', 'A melodia vai passar para a outra mão. Para onde você olha?', [['Ahead, at the entry', 'Adiante, para a entrada'], ['At your hands', 'Para as mãos'], ['At the note now sounding', 'Para a nota que está soando']], ['The ear takes care of the present while the eye prepares what comes.', 'O ouvido cuida do presente enquanto o olho prepara o que vem.'])
    ] });

  add({ id: 'a-leaps', title: ['Steps, skips and leaps', 'Graus, saltos e direção'], tags: ['reading'],
    goals: [['Read by distance instead of naming every note', 'Ler pela distância em vez de nomear cada nota'], ['Recognise thirds, fifths and octaves by their shape', 'Reconhecer terças, quintas e oitavas pelo desenho']],
    pages: [
      P('Good readers see shapes. Line to next space is a step. Line to next line is a third. Line to line skipping one is a fifth.', 'Quem lê bem enxerga desenhos. Linha para o espaço seguinte é um grau conjunto. Linha para a linha seguinte é uma terça. Linha para linha pulando uma é uma quinta.', r('e4:q f4:q x:q e4:q g4:q x:q e4:q b4:q'), free),
      P('Odd intervals (third, fifth, seventh) go from line to line or space to space. Even ones (second, fourth, sixth, octave) go from line to space or space to line.', 'Intervalos ímpares (terça, quinta, sétima) vão de linha a linha ou de espaço a espaço. Os pares (segunda, quarta, sexta, oitava) vão de linha a espaço ou de espaço a linha.', r('e4:q a4:q x:q e4:q c5:q x:q e4:q e5:q'), free),
      P('The stem changes side on the middle line: below it the stem goes up, above it the stem goes down. That does not change how the notes are played.', 'A haste muda de lado na linha do meio: abaixo dela, haste para cima; acima dela, haste para baixo. Isso não muda o modo de tocar.', r('g4:q a4:q c5:q d5:q'), free)
    ],
    look: [
      Q('How does this move?', 'Como é este movimento?', [['By step', 'Grau conjunto'], ['A third', 'Uma terça'], ['A fifth', 'Uma quinta']], null, { fig: r('g4:q a4:q') }),
      Q('How does this move?', 'Como é este movimento?', [['A third', 'Uma terça'], ['By step', 'Grau conjunto'], ['A fourth', 'Uma quarta']], null, { fig: r('f4:q a4:q') }),
      Q('How does this move?', 'Como é este movimento?', [['A fifth', 'Uma quinta'], ['A third', 'Uma terça'], ['A sixth', 'Uma sexta']], null, { fig: r('g4:q d5:q') }),
      Q('How does this move?', 'Como é este movimento?', [['A fourth', 'Uma quarta'], ['A fifth', 'Uma quinta'], ['A third', 'Uma terça']], null, { fig: r('a4:q d5:q') }),
      Q('How does this move?', 'Como é este movimento?', [['An octave', 'Uma oitava'], ['A sixth', 'Uma sexta'], ['A seventh', 'Uma sétima']], null, { fig: r('d4:q d5:q') }),
      Q('How does this move?', 'Como é este movimento?', [['A third', 'Uma terça'], ['A fifth', 'Uma quinta'], ['By step', 'Grau conjunto']], null, { fig: [{ l: 'b2:q d3:q' }] })
    ],
    moves: [hands(['Thirds', 'Terças'], T('c4 e4 d4 f4 e4 g4 f4 d4')), hands(['Fifths', 'Quintas'], T('c4 g4 d4 a4 e4 b4 f4 c5')), hands(['Octaves and steps', 'Oitavas e graus'], T('c4 c5 b4 a4 a4 g4 f4 e4')), hands(['Left-hand leaps', 'Saltos na mão esquerda'], B('c3 g3 e3 c4 g3 c3 f3 c3'))],
    quiz: [
      Q('Both notes sit on lines. What can the interval be?', 'As duas notas estão em linhas. Qual pode ser o intervalo?', [['A third or a fifth', 'Terça ou quinta'], ['A second or a fourth', 'Segunda ou quarta'], ['An octave', 'Oitava']], ['Line to line is always an odd number.', 'De linha para linha o número é sempre ímpar.']),
      Q('What matters most when reading at speed?', 'O que mais importa ao ler com fluência?', [['Direction and distance', 'Direção e distância'], ['Saying every name aloud', 'Dizer todos os nomes'], ['Counting lines from the bottom each time', 'Contar as linhas desde baixo a cada nota']], ['Name one note and follow the shape from there.', 'Nomeie uma nota e siga o desenho a partir dela.']),
      Q('Does the direction of the stem change the sound?', 'A direção da haste muda o som?', [['No, it only keeps the page tidy', 'Não, só organiza a escrita'], ['Yes, up is louder', 'Sim, para cima é mais forte'], ['Yes, down is longer', 'Sim, para baixo é mais longa']], ['When two voices share a staff, stems tell them apart.', 'Quando duas vozes dividem a pauta, as hastes separam uma da outra.'])
    ] });

  add({ id: 'a-vertical', title: ['Reading both staves together', 'Leitura vertical e horizontal'], tags: ['reading', 'hands'],
    goals: [['Play two notes that are written together', 'Tocar juntas duas notas escritas juntas'], ['Read chords from the bottom up', 'Ler acordes de baixo para cima']],
    pages: [
      P('Horizontal reading follows each melody through time. Vertical reading takes everything that sounds at once. Read each column from the bottom up: bass first, then what stands over it.', 'A leitura horizontal acompanha cada melodia no tempo. A vertical junta tudo o que soa ao mesmo tempo. Leia cada coluna de baixo para cima: primeiro o baixo, depois o que está sobre ele.', both(['e4:q f4:q g4:h', 'c3:h e3:h'])),
      P('In a chord, name the lowest note and read the others by distance. Three notes line on line, or space on space, make a triad in root position.', 'Em um acorde, nomeie a nota mais grave e leia as outras pela distância. Três notas de linha em linha, ou de espaço em espaço, formam uma tríade em posição fundamental.', r('c4+e4+g4:h f4+a4+c5:h'))
    ],
    moves: [hands(['In contrary motion', 'Em movimento contrário'], TB('c4 d4 e4 f4 e4 d4 c4', 'c4 b3 a3 g3 a3 b3 c4')), hands(['In parallel motion', 'Em movimento paralelo'], TB('e4 f4 g4 a4 g4 f4 e4', 'c3 d3 e3 f3 e3 d3 c3')), hands(['Over the same bass', 'Sobre o mesmo baixo'], TB('e4 g4 f4 d4 e4 c4', 'c3 c3 g3 g3 c3 c3')), hands(['Chord and bass', 'Acorde e baixo'], TB('e4+g4 f4+a4 d4+g4 e4+g4', 'c3 f3 g3 c3'))],
    quiz: [
      Q('In which order do you read a chord?', 'Em que ordem se lê um acorde?', [['From the bottom up', 'De baixo para cima'], ['From the top down', 'De cima para baixo'], ['The middle note first', 'Primeiro a nota do meio']], ['The bass carries the harmony, and the rest stacks on it.', 'O baixo sustenta a harmonia, e o resto se apoia nele.']),
      Q('The right hand holds a half note while the left plays two quarters. What happens?', 'A mão direita segura uma mínima enquanto a esquerda toca duas semínimas. O que acontece?', [['The right finger stays down while the left moves', 'O dedo direito fica na tecla enquanto a esquerda se move'], ['Both hands play twice', 'As duas mãos tocam duas vezes'], ['The left waits', 'A esquerda espera']], ['Each line keeps its own lengths.', 'Cada linha mantém suas próprias durações.']),
      Q('What is contrary motion?', 'O que é movimento contrário?', [['The hands move in opposite directions', 'As mãos vão em direções opostas'], ['The hands play the same notes', 'As mãos tocam as mesmas notas'], ['One hand rests', 'Uma mão descansa']], ['It is the easiest for the body: the same fingers move in both hands.', 'É o mais fácil para o corpo: os mesmos dedos se movem nas duas mãos.'])
    ] });

  // ---------- Module 4: piano basics ----------
  add({ id: 'a-keys', title: ['The keyboard', 'O teclado'], tags: ['hands', 'reading'], free: true,
    goals: [['Move around the whole keyboard by octaves', 'Percorrer o teclado inteiro por oitavas'], ['Name any key by its group of black keys', 'Nomear qualquer tecla pelo grupo de pretas']],
    pages: [
      P('A full piano has 88 keys: 52 white and 36 black. The same pattern of twelve repeats from left to right. Many digital keyboards have 61 keys, which is enough for the first modules.', 'Um piano completo tem 88 teclas: 52 brancas e 36 pretas. O mesmo desenho de doze teclas se repete da esquerda para a direita. Muitos teclados digitais têm 61 teclas, o que basta para os primeiros módulos.'),
      P('Octaves are numbered. Middle C is C4. Going up, the next C is C5; going down, C3. The tuning note is A4, at 440 Hz.', 'As oitavas são numeradas. O Dó central é o Dó 4 na contagem internacional; no Brasil, muitos livros o chamam de Dó 3. O Apollo usa a contagem internacional. A nota de afinação é o Lá 4, com 440 Hz.', both(['x:q c4:q c5:q c6:q', 'c3:q x:q x:q x:q']), free)
    ],
    notes: [...T('c4 f4 b4 c5 e5 f#4 bb4'), ...B('c3 f3 b3 e3 g3')],
    quiz: [
      Q('How many keys does a full piano have?', 'Quantas teclas tem um piano completo?', ['88', '61', '76'], ['52 white and 36 black.', '52 brancas e 36 pretas.']),
      Q('How many different keys are there before the pattern repeats?', 'Quantas teclas diferentes existem antes de o desenho se repetir?', ['12', '7', '8'], ['Seven white and five black.', 'Sete brancas e cinco pretas.']),
      Q('What does the sustain pedal, on the right, do?', 'O que faz o pedal de sustentação, o da direita?', [['Lifts the dampers, so notes keep ringing', 'Levanta os abafadores, e as notas continuam soando'], ['Makes the sound louder', 'Deixa o som mais forte'], ['Moves the hammers to the side', 'Desloca os martelos']], ['That is why it must be changed when the harmony changes.', 'Por isso ele precisa ser trocado quando a harmonia muda.']),
      Q('Middle C is found …', 'O Dó central fica …', [['Left of the two black keys nearest the centre', 'À esquerda do grupo de duas pretas mais próximo do centro'], ['At the far left', 'Na ponta esquerda'], ['Right of three black keys', 'À direita de três teclas pretas']], ['On most pianos it is close to the maker’s name.', 'Na maioria dos pianos ele fica perto do nome da marca.'])
    ] });

  add({ id: 'a-posture', title: ['Posture and hands', 'Postura e mãos'], tags: ['technique'],
    goals: [['Set up bench, back and arms before playing', 'Ajustar banco, costas e braços antes de tocar'], ['Notice tension and let it go', 'Perceber a tensão e soltá-la']],
    pages: [
      P('Sit on the front half of the bench with both feet on the floor. Set the height so that the forearms are level with the keys, and sit far enough back for the elbows to move freely.', 'Sente-se na metade da frente do banco, com os dois pés no chão. Ajuste a altura para que os antebraços fiquem nivelados com as teclas, e a distância para que os cotovelos se movam livres.'),
      P('Let your arm hang, then bring the hand to the keys without changing its shape. That natural curve is your hand position. The wrist stays level and supple. Shoulders stay down.', 'Deixe o braço pender e leve a mão ao teclado sem mudar o formato dela. Essa curva natural é a posição da mão. O punho fica nivelado e flexível. Os ombros ficam baixos.'),
      P('Play with the weight of the arm resting on the fingertip, not by pressing. Pain is never part of practice: stop, rest, and if it comes back, see a health professional. A teacher in the room can correct what an app cannot see.', 'Toque com o peso do braço apoiado na ponta do dedo, sem apertar. Dor nunca faz parte do estudo: pare, descanse e, se ela voltar, procure um profissional de saúde. Um professor presente corrige o que um aplicativo não vê.')
    ],
    self: [['My feet are on the floor and my forearms are level with the keys.', 'Meus pés estão no chão e meus antebraços nivelados com as teclas.'], ['I played five notes and my shoulders stayed down.', 'Toquei cinco notas e os ombros continuaram baixos.'], ['I can move the wrist gently up and down while a finger holds a key.', 'Consigo mover o punho de leve para cima e para baixo com um dedo segurando a tecla.'], ['I take a short break every 20 to 30 minutes.', 'Faço uma pausa curta a cada 20 ou 30 minutos.']],
    quiz: [
      Q('How high should the bench be?', 'Qual deve ser a altura do banco?', [['So that the forearms are level with the keys', 'A que deixa os antebraços nivelados com as teclas'], ['As high as possible', 'A mais alta possível'], ['So that the elbows hang below the keys', 'A que deixa os cotovelos bem abaixo das teclas']], ['Level forearms let the weight reach the fingers without bending the wrist.', 'Com os antebraços nivelados, o peso chega aos dedos sem dobrar o punho.']),
      Q('What should you do if your hand hurts?', 'O que fazer se a mão doer?', [['Stop and rest', 'Parar e descansar'], ['Play through it', 'Continuar tocando'], ['Play louder', 'Tocar mais forte']], ['Pain is a warning, not progress.', 'Dor é aviso, não progresso.']),
      Q('Where does the strength for a loud sound come from?', 'De onde vem a força para um som forte?', [['The weight of the arm', 'Do peso do braço'], ['Stiff fingers', 'De dedos rígidos'], ['Raised shoulders', 'De ombros levantados']], ['A relaxed arm falls freely. A tense one holds back.', 'Um braço solto cai livre. Um braço tenso se segura.'])
    ] });

  add({ id: 'a-fingers', title: ['Finger numbers', 'Números dos dedos'], tags: ['technique', 'hands'],
    goals: [['Use the right finger without thinking', 'Usar o dedo certo sem pensar'], ['Play five keys evenly with each hand', 'Tocar cinco teclas por igual com cada mão']],
    pages: [
      P('Fingers are numbered from 1 to 5 in both hands, starting at the thumb. The numbers over or under the notes are the fingering.', 'Os dedos são numerados de 1 a 5 nas duas mãos, começando pelo polegar. Os números acima ou abaixo das notas são o dedilhado.', r('c4:q d4:q e4:q f4:q g4:q'), { open: true, under: { r: F('12345') } }),
      P('A good fingering keeps the hand quiet and prepares the next notes. Once chosen, always use the same one: the hand learns the path, not only the notes.', 'Um bom dedilhado mantém a mão tranquila e prepara as notas seguintes. Depois de escolher, use sempre o mesmo: a mão aprende o caminho, e não só as notas.')
    ],
    drills: [
      D(['Right hand, five keys', 'Mão direita, cinco teclas'], ['Every note as loud and as long as its neighbours. Mastered when 9 in 10 are in time at the target tempo, twice.', 'Cada nota tão forte e tão longa quanto as vizinhas. Dominado quando 9 em cada 10 saem no tempo, na meta, duas vezes.'], T('c4 d4 e4 f4 g4 f4 e4 d4 c4 d4 e4 f4 g4 f4 e4 c4'), { r: F('1234543212345431') }, 56, 92),
      D(['Left hand, five keys', 'Mão esquerda, cinco teclas'], ['The left hand mirrors the right: 5 is on C. Keep the thumb light.', 'A esquerda é o espelho da direita: o 5 fica no Dó. Mantenha o polegar leve.'], B('c3 d3 e3 f3 g3 f3 e3 d3 c3 d3 e3 f3 g3 f3 e3 c3'), { l: F('5432123454321235') }, 56, 92)
    ],
    quiz: [
      Q('Which finger is number 1?', 'Qual é o dedo número 1?', [['The thumb, in both hands', 'O polegar, nas duas mãos'], ['The little finger of the left hand', 'O mínimo da mão esquerda'], ['The index finger', 'O indicador']], ['Guitar players number differently, which can confuse at first.', 'No violão a numeração é outra, o que pode confundir no começo.']),
      Q('Why keep the same fingering every time?', 'Por que manter sempre o mesmo dedilhado?', [['The hand memorises the movement', 'A mão memoriza o movimento'], ['It sounds louder', 'Soa mais forte'], ['It is the only one possible', 'É o único possível']], ['Changing fingers every time means learning the passage again and again.', 'Mudar os dedos a cada vez é aprender o trecho de novo toda vez.']),
      Q('Which fingers usually need the most care to sound even?', 'Quais dedos costumam pedir mais cuidado para soar por igual?', [['4 and 5', '4 e 5'], ['1 and 2', '1 e 2'], ['2 and 3', '2 e 3']], ['They move less independently. Evenness comes from listening and arm support, not force.', 'Eles se movem com menos independência. A igualdade vem da escuta e do apoio do braço, não da força.'])
    ] });

  add({ id: 'a-touch', title: ['Legato, staccato, loud and soft', 'Legato, staccato, forte e piano'], tags: ['technique', 'expression'],
    goals: [['Join or separate notes on purpose', 'Ligar ou separar notas de propósito'], ['Play the same bar softly and loudly', 'Tocar o mesmo compasso fraco e forte']],
    pages: [
      P('Legato joins the notes: one key goes up as the next goes down. It is shown by a curve over different notes.', 'O legato une as notas: uma tecla sobe enquanto a outra desce. É indicado por uma curva sobre notas diferentes.', r('c4:q!( d4:q e4:q f4:q', 'g4:h!) x:h')),
      P('Staccato separates them: a dot over or under the head asks for a short, light note. Do not confuse it with the dot beside the note, which makes it longer.', 'O staccato separa as notas: um ponto acima ou abaixo da cabeça pede uma nota curta e leve. Não confunda com o ponto ao lado da nota, que aumenta a duração.', r('c4:q!s d4:q!s e4:q!s f4:q!s', 'g4:h x:h')),
      P('The same melody, soft (p, piano) and then loud (f, forte). Loudness comes from how fast the key goes down.', 'A mesma melodia, fraca (p, piano) e depois forte (f, forte). A intensidade vem da velocidade com que a tecla desce.', r('e4:q!p d4:q c4:h', 'e4:q!f d4:q c4:h'))
    ],
    tunes: [
      Q('How was this played?', 'Como isto foi tocado?', ['Legato', 'Staccato'], ['There is no silence between the notes.', 'Não há silêncio entre as notas.'], { tune: r('c4:q!( e4:q g4:q e4:q!)') }),
      Q('How was this played?', 'Como isto foi tocado?', ['Staccato', 'Legato'], ['Each note is cut short, and silence follows it.', 'Cada nota é encurtada e seguida de silêncio.'], { tune: r('c4:q!s e4:q!s g4:q!s e4:q!s') }),
      Q('What happened to the loudness?', 'O que aconteceu com a intensidade?', [['Soft, then loud', 'Fraco e depois forte'], ['Loud, then soft', 'Forte e depois fraco'], ['It did not change', 'Não mudou']], null, { tune: r('g4:q!p e4:q g4:q!f e4:q') }),
      Q('What happened to the loudness?', 'O que aconteceu com a intensidade?', [['Loud, then soft', 'Forte e depois fraco'], ['Soft, then loud', 'Fraco e depois forte'], ['It did not change', 'Não mudou']], null, { tune: r('g4:q!f e4:q g4:q!p e4:q') }),
      Q('How was this played?', 'Como isto foi tocado?', [['First legato, then staccato', 'Primeiro legato, depois staccato'], ['First staccato, then legato', 'Primeiro staccato, depois legato'], ['All legato', 'Tudo legato']], null, { tune: r('c4:q!( d4:q e4:q f4:q!)', 'g4:q!s f4:q!s e4:q!s d4:q!s') })
    ],
    self: [['I played C D E F G legato, with no gap between the notes.', 'Toquei Dó Ré Mi Fá Sol em legato, sem espaço entre as notas.'], ['I played the same five notes staccato, without a stiff wrist.', 'Toquei as mesmas cinco notas em staccato, sem endurecer o punho.'], ['I played the same bar p and f at the same speed.', 'Toquei o mesmo compasso p e f na mesma velocidade.']],
    quiz: [
      Q('A dot under the head of a note means …', 'Um ponto embaixo da cabeça da nota significa …', [['Short and separate', 'Curta e separada'], ['Half as long again', 'Metade a mais de duração'], ['Louder', 'Mais forte']], ['The dot that lengthens goes beside the note.', 'O ponto que aumenta a duração fica ao lado da nota.']),
      Q('What does "p" mean?', 'O que significa "p"?', [['Soft', 'Fraco'], ['Loud', 'Forte'], ['Pause', 'Pausa']], ['From the Italian "piano", which means soft.', 'Do italiano "piano", que quer dizer suave.']),
      Q('When does the finger leave the key in legato?', 'No legato, quando o dedo solta a tecla?', [['As the next key goes down', 'Quando a próxima tecla desce'], ['Before the next one', 'Antes da próxima'], ['At the end of the bar', 'No fim do compasso']], ['Too early leaves a gap. Too late blurs the two notes.', 'Cedo demais deixa um buraco. Tarde demais mistura as duas notas.'])
    ] });

  add({ id: 'a-together', title: ['Two hands together', 'Duas mãos juntas'], tags: ['hands', 'technique'],
    goals: [['Put two hands together one step at a time', 'Juntar as mãos uma etapa de cada vez'], ['Play contrary and parallel motion in time', 'Tocar no tempo em movimento contrário e paralelo']],
    pages: [
      P('Learn each hand alone until it is easy. Then play together very slowly, stopping on every beat to check. Only then join the beats.', 'Aprenda cada mão sozinha até ficar fácil. Depois toque junto, bem devagar, parando em cada tempo para conferir. Só então ligue os tempos.'),
      P('Contrary motion is the best start, because both hands use the same fingers at the same time.', 'O movimento contrário é o melhor começo, porque as duas mãos usam os mesmos dedos ao mesmo tempo.', both(['c4:q d4:q e4:q f4:q', 'c4:q b3:q a3:q g3:q'])),
      P('To gain independence, one hand holds while the other moves. Say the count aloud and listen to both lines.', 'Para ganhar independência, uma mão segura enquanto a outra se move. Conte em voz alta e ouça as duas linhas.', both(['c4:q d4:q e4:q f4:q', 'c3:h g3:h']))
    ],
    drills: [
      D(['Contrary motion', 'Movimento contrário'], ['The thumbs start on middle C and the same fingers go out together.', 'Os polegares começam no Dó central e os mesmos dedos se afastam juntos.'], TB('c4 d4 e4 f4 g4 f4 e4 d4 c4 d4 e4 f4 g4 f4 e4 c4', 'c4 b3 a3 g3 f3 g3 a3 b3 c4 b3 a3 g3 f3 g3 a3 c4'), { r: F('1234543212345431') }, 50, 84),
      D(['Parallel motion', 'Movimento paralelo'], ['Now the fingers differ: 1 in one hand meets 5 in the other.', 'Agora os dedos são diferentes: o 1 de uma mão encontra o 5 da outra.'], TB('e4 f4 g4 a4 b4 a4 g4 f4 e4 f4 g4 a4 b4 a4 g4 e4', 'c3 d3 e3 f3 g3 f3 e3 d3 c3 d3 e3 f3 g3 f3 e3 c3'), { r: F('1234543212345431') }, 46, 80)
    ],
    quiz: [
      Q('What comes first when joining hands?', 'O que vem primeiro ao juntar as mãos?', [['Each hand secure on its own', 'Cada mão segura sozinha'], ['Both at full speed', 'As duas na velocidade final'], ['Memorising the whole piece', 'Decorar a peça inteira']], ['Two uncertain hands add up their doubts.', 'Duas mãos inseguras somam as dúvidas.']),
      Q('Why is contrary motion easier?', 'Por que o movimento contrário é mais fácil?', [['Both hands use the same fingers', 'As duas mãos usam os mesmos dedos'], ['It has fewer notes', 'Tem menos notas'], ['It is slower', 'É mais lento']], ['The body prefers symmetry.', 'O corpo prefere a simetria.']),
      Q('The hands come apart in bar 5. What do you practise?', 'As mãos se desencontram no compasso 5. O que você estuda?', [['That bar, slowly, with the beat before and after', 'Esse compasso, devagar, com o tempo antes e depois'], ['The whole piece again from the start', 'A peça toda desde o começo'], ['Another piece', 'Outra peça']], ['Work on the join, not on what already goes well.', 'Trabalhe a emenda, e não o que já sai bem.'])
    ] });

  return { lessons, add, P, Q, D, T, B, TB, F, r, both, free, hands };
})();
