'use strict';
/* The reading course. Text is [English, Portuguese]. In every question the first answer is the right one; the page shuffles them.
   notes: what the note exercises draw from, "t:" on the treble staff and "b:" on the bass staff.
   rhythms: what the rhythm exercises draw from. look: recognise it on the staff. quiz: understand it. */
window.ApoloLessons = [
  {
    id: 'staff', title: ['The staff', 'A pauta'],
    pages: [
      { text: ['Music is written on five lines and the four spaces between them. Each line and each space is one white key. The higher the note sits, the further right you play on the piano.', 'A música é escrita em cinco linhas e nos quatro espaços entre elas. Cada linha e cada espaço é uma tecla branca. Quanto mais alta a nota na pauta, mais à direita você toca no piano.'], fig: [{ r: 'c4:q d4:q e4:q f4:q g4:q' }], open: true },
      { text: ['Moving from a line to the next space is one step: the very next white key. Moving from a line to the next line skips one white key.', 'Ir de uma linha para o espaço seguinte é um grau: a próxima tecla branca. Ir de uma linha para a linha seguinte pula uma tecla branca.'], fig: [{ r: 'e4:q f4:q g4:q x:q e4:q g4:q b4:q' }], open: true },
      { text: ['The first note here is middle C, the C nearest the middle of the piano. It sits on its own short line below the staff.', 'A primeira nota aqui é o Dó central, o Dó mais próximo do meio do piano. Ela fica em uma linha curta só dela, abaixo da pauta.'], fig: [{ r: 'c4:q e4:q d4:q c4:q' }], open: true }
    ],
    notes: ['t:c4', 't:d4', 't:e4', 't:f4', 't:g4'],
    quiz: [
      { q: ['How many lines does a staff have?', 'Quantas linhas tem uma pauta?'], a: [['Five', 'Cinco'], ['Four', 'Quatro'], ['Six', 'Seis']] },
      { q: ['A note moves up from a line to the next space. How far is that on the white keys?', 'Uma nota sobe de uma linha para o espaço seguinte. Quanto é isso nas teclas brancas?'], a: [['The next white key', 'A próxima tecla branca'], ['It skips one white key', 'Pula uma tecla branca'], ['The same key', 'A mesma tecla']] },
      { q: ['A note moves from a line to the next line. What happens on the white keys?', 'Uma nota vai de uma linha para a linha seguinte. O que acontece nas teclas brancas?'], a: [['You skip one', 'Você pula uma'], ['You play the next one', 'Você toca a próxima'], ['You skip two', 'Você pula duas']] },
      { q: ['Which way do you move on the piano when notes climb the staff?', 'Para que lado você vai no piano quando as notas sobem na pauta?'], a: [['To the right', 'Para a direita'], ['To the left', 'Para a esquerda'], ['It depends on the clef', 'Depende da clave']] },
      { q: ['Which letter comes after G?', 'Qual nota vem depois do Sol?'], a: [['A', 'Lá'], ['B', 'Si'], ['F', 'Fá']] }
    ]
  },
  {
    id: 'treble', title: ['Treble clef', 'Clave de sol'],
    pages: [
      { text: ['The treble clef is usually for the right hand. It curls around the second line from the bottom, and that line is G. This is why it is also called the G clef.', 'A clave de sol costuma ser da mão direita. Ela se enrola na segunda linha de baixo para cima, e essa linha é o Sol. Daí o nome.'], fig: [{ r: 'g4:q g4:q g4:q' }], open: true },
      { text: ['The lines, from bottom to top, are E, G, B, D and F.', 'As linhas, de baixo para cima, são Mi, Sol, Si, Ré e Fá.'], fig: [{ r: 'e4:q g4:q b4:q d5:q f5:q' }], open: true },
      { text: ['The spaces spell F, A, C and E. Learn G and the top-space E as landmarks, and count steps from the nearest one.', 'Os espaços são Fá, Lá, Dó e Mi. Use o Sol da segunda linha e o Mi do último espaço como referência e conte os graus a partir do mais próximo.'], fig: [{ r: 'f4:q a4:q c5:q e5:q' }], open: true }
    ],
    notes: ['d4', 'e4', 'f4', 'g4', 'a4', 'b4', 'c5', 'd5', 'e5', 'f5', 'g5'].map(n => 't:' + n),
    quiz: [
      { q: ['Which note does the treble clef mark?', 'Que nota a clave de sol marca?'], a: [['G, on the second line', 'Sol, na segunda linha'], ['C, on the third line', 'Dó, na terceira linha'], ['F, on the fourth line', 'Fá, na quarta linha']] },
      { q: ['Which notes sit in the four spaces, from the bottom?', 'Quais notas ficam nos quatro espaços, de baixo para cima?'], a: [['F A C E', 'Fá Lá Dó Mi'], ['E G B D', 'Mi Sol Si Ré'], ['G B D F', 'Sol Si Ré Fá']] },
      { q: ['Which note is on the middle line?', 'Que nota fica na linha do meio?'], a: [['B', 'Si'], ['D', 'Ré'], ['G', 'Sol']] },
      { q: ['Which hand usually reads the treble clef?', 'Qual mão costuma ler a clave de sol?'], a: [['The right hand', 'A mão direita'], ['The left hand', 'A mão esquerda'], ['Always both', 'Sempre as duas']] },
      { q: ['Which note is on the top line?', 'Que nota fica na linha de cima?'], a: [['F', 'Fá'], ['E', 'Mi'], ['G', 'Sol']] }
    ]
  },
  {
    id: 'bass', title: ['Bass clef', 'Clave de fá'],
    pages: [
      { text: ['The bass clef is usually for the left hand. Its two dots sit on either side of the fourth line, and that line is F. It is also called the F clef.', 'A clave de fá costuma ser da mão esquerda. Os dois pontos ficam em volta da quarta linha, e essa linha é o Fá.'], fig: [{ l: 'f3:q f3:q f3:q' }], open: true },
      { text: ['The lines, from bottom to top, are G, B, D, F and A.', 'As linhas, de baixo para cima, são Sol, Si, Ré, Fá e Lá.'], fig: [{ l: 'g2:q b2:q d3:q f3:q a3:q' }], open: true },
      { text: ['The spaces are A, C, E and G. The same place on the staff has a different name in each clef, so always look at the clef first.', 'Os espaços são Lá, Dó, Mi e Sol. O mesmo lugar da pauta tem um nome diferente em cada clave, então olhe sempre a clave primeiro.'], fig: [{ l: 'a2:q c3:q e3:q g3:q' }], open: true }
    ],
    notes: ['f2', 'g2', 'a2', 'b2', 'c3', 'd3', 'e3', 'f3', 'g3', 'a3', 'b3'].map(n => 'b:' + n),
    quiz: [
      { q: ['Which line do the two dots of the bass clef surround?', 'Que linha os dois pontos da clave de fá cercam?'], a: [['The F line', 'A linha do Fá'], ['The C line', 'A linha do Dó'], ['The G line', 'A linha do Sol']] },
      { q: ['Which note is on the bottom line in the bass clef?', 'Que nota fica na linha de baixo na clave de fá?'], a: [['G', 'Sol'], ['E', 'Mi'], ['F', 'Fá']] },
      { q: ['The middle line is B in the treble clef. What is it in the bass clef?', 'A linha do meio é Si na clave de sol. E na clave de fá?'], a: [['D', 'Ré'], ['B', 'Si'], ['F', 'Fá']] },
      { q: ['Which notes sit in the four spaces, from the bottom?', 'Quais notas ficam nos quatro espaços, de baixo para cima?'], a: [['A C E G', 'Lá Dó Mi Sol'], ['F A C E', 'Fá Lá Dó Mi'], ['G B D F', 'Sol Si Ré Fá']] },
      { q: ['What should you look at first on a new line of music?', 'O que você deve olhar primeiro em uma nova linha de música?'], a: [['The clef', 'A clave'], ['The last note', 'A última nota'], ['The bar numbers', 'Os números dos compassos']] }
    ]
  },
  {
    id: 'ledger', title: ['Ledger lines', 'Linhas suplementares'],
    pages: [
      { text: ['When a note is too high or too low for the staff, it gets its own short lines, called ledger lines. Keep counting steps exactly as before.', 'Quando uma nota é aguda ou grave demais para a pauta, ela ganha linhas curtas próprias, as linhas suplementares. Continue contando os graus como antes.'], fig: [{ r: 'g5:q a5:q b5:q c6:q' }], open: true },
      { text: ['Middle C is one ledger line below the treble staff and one ledger line above the bass staff. Both are the same key.', 'O Dó central fica uma linha suplementar abaixo da pauta de sol e uma acima da pauta de fá. As duas são a mesma tecla.'], fig: [{ r: 'c4:q x:q', l: 'x:q c4:q' }], open: true },
      { text: ['Useful landmarks: two ledger lines above the treble staff is a high C, and two below the bass staff is a low C.', 'Boas referências: duas linhas acima da pauta de sol é um Dó agudo, e duas abaixo da pauta de fá é um Dó grave.'], fig: [{ r: 'c6:q x:q', l: 'x:q c2:q' }], open: true }
    ],
    notes: ['t:a5', 't:b5', 't:c6', 't:b3', 't:a3', 't:c4', 'b:e2', 'b:d2', 'b:c2', 'b:c4', 'b:d4', 'b:e4'],
    quiz: [
      { q: ['What are ledger lines for?', 'Para que servem as linhas suplementares?'], a: [['Notes above or below the staff', 'Notas acima ou abaixo da pauta'], ['Louder notes', 'Notas mais fortes'], ['Longer notes', 'Notas mais longas']] },
      { q: ['Where is middle C in the bass clef?', 'Onde fica o Dó central na clave de fá?'], a: [['One ledger line above the staff', 'Uma linha suplementar acima da pauta'], ['On the middle line', 'Na linha do meio'], ['Two ledger lines below the staff', 'Duas linhas suplementares abaixo da pauta']] },
      { q: ['Two ledger lines above the treble staff is which note?', 'Duas linhas suplementares acima da pauta de sol é que nota?'], a: [['C', 'Dó'], ['A', 'Lá'], ['E', 'Mi']] },
      { q: ['Middle C can be written in both clefs. Is it the same key on the piano?', 'O Dó central pode ser escrito nas duas claves. É a mesma tecla no piano?'], a: [['Yes, the same key', 'Sim, a mesma tecla'], ['No, one octave apart', 'Não, há uma oitava de diferença'], ['Only in C major', 'Só em Dó maior']] },
      { q: ['The first ledger line above the treble staff is which note?', 'A primeira linha suplementar acima da pauta de sol é que nota?'], a: [['A', 'Lá'], ['G', 'Sol'], ['B', 'Si']] }
    ]
  },
  {
    id: 'signs', title: ['Sharps and flats', 'Sustenidos e bemóis'],
    pages: [
      { text: ['A sharp (♯) raises a note to the very next key on the right, black or white. A flat (♭) lowers it to the very next key on the left.', 'Um sustenido (♯) sobe a nota para a tecla imediatamente à direita, preta ou branca. Um bemol (♭) desce para a tecla imediatamente à esquerda.'], fig: [{ r: 'f4:q f#4:q x:q b4:q bb4:q' }], open: true },
      { text: ['The sign lasts until the end of the bar, for that line or space. A natural (♮) cancels it.', 'O sinal vale até o fim do compasso, para aquela linha ou espaço. O bequadro (♮) cancela o sinal.'], fig: [{ r: 'f#4:q g4:q fn4:q e4:q' }] },
      { text: ['One black key has two names. F♯ and G♭ are the same key, written differently to suit the music around them.', 'Uma tecla preta tem dois nomes. Fá♯ e Sol♭ são a mesma tecla, escrita de formas diferentes conforme a música em volta.'], fig: [{ r: 'f#4:q gb4:q x:q c#5:q db5:q' }], open: true }
    ],
    notes: ['t:f#4', 't:g#4', 't:bb4', 't:c#5', 't:eb5', 't:ab4', 't:d#5', 't:gb4', 't:fn4', 't:bn4', 'b:f#3', 'b:bb2', 'b:c#3', 'b:eb3', 'b:ab3', 'b:g#2'],
    quiz: [
      { q: ['What does a sharp do?', 'O que faz um sustenido?'], a: [['Raises the note by one key', 'Sobe a nota uma tecla'], ['Lowers the note by one key', 'Desce a nota uma tecla'], ['Makes the note longer', 'Deixa a nota mais longa']] },
      { q: ['How long does an accidental last?', 'Quanto tempo dura um acidente?'], a: [['Until the end of the bar', 'Até o fim do compasso'], ['Only for that one note', 'Só para aquela nota'], ['Until the end of the piece', 'Até o fim da peça']] },
      { q: ['Which note is the same key as F♯?', 'Que nota é a mesma tecla que Fá♯?'], a: [['G♭', 'Sol♭'], ['E♯', 'Mi♯'], ['A♭', 'Lá♭']] },
      { q: ['What does a natural sign do?', 'O que faz um bequadro?'], a: [['Cancels a sharp or flat', 'Cancela um sustenido ou bemol'], ['Raises the note', 'Sobe a nota'], ['Repeats the note', 'Repete a nota']] },
      { q: ['Is there a black key between E and F?', 'Existe uma tecla preta entre Mi e Fá?'], a: [['No', 'Não'], ['Yes', 'Sim'], ['Only on large pianos', 'Só em pianos grandes']] }
    ]
  },
  {
    id: 'values', title: ['Note values', 'Figuras e pausas'],
    pages: [
      { text: ['The shape of a note says how long it lasts. A quarter note is one beat here, a half note two and a whole note four.', 'O desenho da nota diz quanto ela dura. Aqui, a semínima vale um tempo, a mínima dois e a semibreve quatro.'], fig: [{ r: 'b4:q b4:q b4:h' }, { r: 'b4:w' }] },
      { text: ['Two eighth notes fill one beat. Joined by a beam, they are easier to see as one beat.', 'Duas colcheias preenchem um tempo. Unidas por uma barra, fica mais fácil ver que formam um tempo.'], fig: [{ r: 'b4:q b4:8 b4:8 b4:q b4:8 b4:8' }] },
      { text: ['Each value has a rest, a silence of the same length. Count rests as carefully as notes.', 'Cada figura tem uma pausa, um silêncio da mesma duração. Conte as pausas com o mesmo cuidado que as notas.'], fig: [{ r: 'b4:q r:q b4:q r:q' }, { r: 'b4:h r:h' }] }
    ],
    rhythms: [['4/4', 'q q q q', 'h h'], ['4/4', 'h q q', 'w'], ['4/4', 'q q h', 'q r:q q r:q'], ['4/4', 'q 8 8 q q', 'h h'], ['4/4', '8 8 q 8 8 q', 'q q h'], ['4/4', 'q r:q h', 'q q q r:q'], ['4/4', '8 8 8 8 q q', 'h r:h'], ['4/4', 'r:q q q q', 'q 8 8 h']],
    look: [
      { fig: [{ r: 'b4:q' }], q: ['What is this note called?', 'Como se chama esta figura?'], a: [['Quarter note', 'Semínima'], ['Half note', 'Mínima'], ['Eighth note', 'Colcheia']] },
      { fig: [{ r: 'b4:h' }], q: ['What is this note called?', 'Como se chama esta figura?'], a: [['Half note', 'Mínima'], ['Whole note', 'Semibreve'], ['Quarter note', 'Semínima']] },
      { fig: [{ r: 'b4:w' }], q: ['What is this note called?', 'Como se chama esta figura?'], a: [['Whole note', 'Semibreve'], ['Half note', 'Mínima'], ['Quarter note', 'Semínima']] },
      { fig: [{ r: 'b4:8' }], q: ['What is this note called?', 'Como se chama esta figura?'], a: [['Eighth note', 'Colcheia'], ['Sixteenth note', 'Semicolcheia'], ['Quarter note', 'Semínima']] },
      { fig: [{ r: 'b4:16' }], q: ['What is this note called?', 'Como se chama esta figura?'], a: [['Sixteenth note', 'Semicolcheia'], ['Eighth note', 'Colcheia'], ['Half note', 'Mínima']] },
      { fig: [{ r: 'r:q' }], q: ['How long is this silence, if a quarter note is one beat?', 'Quanto dura este silêncio, se a semínima vale um tempo?'], a: [['One beat', 'Um tempo'], ['Two beats', 'Dois tempos'], ['Half a beat', 'Meio tempo']] },
      { fig: [{ r: 'r:h' }], q: ['How long is this silence, if a quarter note is one beat?', 'Quanto dura este silêncio, se a semínima vale um tempo?'], a: [['Two beats', 'Dois tempos'], ['Four beats', 'Quatro tempos'], ['One beat', 'Um tempo']] },
      { fig: [{ r: 'r:8' }], q: ['How long is this silence, if a quarter note is one beat?', 'Quanto dura este silêncio, se a semínima vale um tempo?'], a: [['Half a beat', 'Meio tempo'], ['One beat', 'Um tempo'], ['Two beats', 'Dois tempos']] }
    ],
    quiz: [
      { q: ['How many quarter notes fill a whole note?', 'Quantas semínimas cabem em uma semibreve?'], a: [['Four', 'Quatro'], ['Two', 'Duas'], ['Eight', 'Oito']] },
      { q: ['How many eighth notes fill a half note?', 'Quantas colcheias cabem em uma mínima?'], a: [['Four', 'Quatro'], ['Two', 'Duas'], ['Eight', 'Oito']] },
      { q: ['What does a rest tell you?', 'O que uma pausa indica?'], a: [['Stay silent for its length', 'Ficar em silêncio pela duração dela'], ['Stop the piece', 'Parar a peça'], ['Hold the last note', 'Segurar a última nota']] },
      { q: ['Why are eighth notes joined by a beam?', 'Por que as colcheias são unidas por uma barra?'], a: [['To show the beats clearly', 'Para mostrar os tempos com clareza'], ['To play them louder', 'Para tocar mais forte'], ['To join their sound', 'Para ligar o som']] },
      { q: ['Which lasts longer?', 'Qual dura mais?'], a: [['A half note', 'Uma mínima'], ['Three eighth notes', 'Três colcheias'], ['A quarter note', 'Uma semínima']] }
    ]
  },
  {
    id: 'meter', title: ['Time signatures', 'Fórmulas de compasso'],
    pages: [
      { text: ['Bar lines cut the music into bars of equal length. In a time signature, the top number says how many beats are in each bar, and the bottom number says which note is one beat. A 4 means a quarter note.', 'As barras dividem a música em compassos iguais. Na fórmula de compasso, o número de cima diz quantos tempos há em cada compasso e o de baixo diz qual figura vale um tempo. O 4 indica a semínima.'], fig: [{ r: 'b4:q b4:q b4:q b4:q' }, { r: 'b4:h b4:h' }], time: '4/4' },
      { text: ['In 3/4 there are three beats, with the first one a little stronger. Waltzes feel like this.', 'Em 3/4 há três tempos, e o primeiro é um pouco mais forte. As valsas são assim.'], fig: [{ r: 'b4:q b4:q b4:q' }, { r: 'b4:hd' }], time: '3/4' },
      { text: ['In 6/8 there are six eighth notes, felt as two groups of three. This is a compound meter: each main beat divides into three.', 'Em 6/8 há seis colcheias, sentidas como dois grupos de três. É um compasso composto: cada tempo principal se divide em três.'], fig: [{ r: 'b4:8 b4:8 b4:8 b4:8 b4:8 b4:8' }, { r: 'b4:qd b4:qd' }], time: '6/8' }
    ],
    rhythms: [['2/4', 'q q', '8 8 q'], ['2/4', 'q 8 8', 'h'], ['3/4', 'q q q', 'hd'], ['3/4', 'h q', 'q q q'], ['3/4', 'q 8 8 q', 'h q'], ['4/4', 'q q h', '8 8 q q q'], ['6/8', '8 8 8 8 8 8', 'qd qd'], ['6/8', 'qd 8 8 8', 'qd qd'], ['6/8', 'q 8 q 8', 'qd qd']],
    look: [
      { fig: [{ r: 'b4:q b4:q b4:q' }], q: ['Which time signature fits this bar?', 'Que fórmula serve para este compasso?'], a: [['3/4', '3/4'], ['4/4', '4/4'], ['2/4', '2/4']] },
      { fig: [{ r: 'b4:h b4:q b4:q' }], q: ['Which time signature fits this bar?', 'Que fórmula serve para este compasso?'], a: [['4/4', '4/4'], ['3/4', '3/4'], ['6/8', '6/8']] },
      { fig: [{ r: 'b4:q b4:8 b4:8' }], q: ['Which time signature fits this bar?', 'Que fórmula serve para este compasso?'], a: [['2/4', '2/4'], ['3/4', '3/4'], ['4/4', '4/4']] },
      { fig: [{ r: 'b4:qd b4:qd' }], q: ['Which time signature fits this bar best?', 'Que fórmula serve melhor para este compasso?'], a: [['6/8', '6/8'], ['2/4', '2/4'], ['4/4', '4/4']] },
      { fig: [{ r: 'b4:hd' }], q: ['Which time signature does this one note fill?', 'Que compasso esta única nota preenche?'], a: [['3/4', '3/4'], ['2/4', '2/4'], ['4/4', '4/4']] },
      { fig: [{ r: 'b4:h b4:h' }], q: ['Which time signature fits this bar?', 'Que fórmula serve para este compasso?'], a: [['4/4', '4/4'], ['3/4', '3/4'], ['2/4', '2/4']] }
    ],
    quiz: [
      { q: ['What does the top number of a time signature say?', 'O que diz o número de cima da fórmula de compasso?'], a: [['How many beats are in a bar', 'Quantos tempos há no compasso'], ['How fast to play', 'A velocidade'], ['How many bars there are', 'Quantos compassos há']] },
      { q: ['In 3/4, which note is one beat?', 'Em 3/4, que figura vale um tempo?'], a: [['A quarter note', 'A semínima'], ['An eighth note', 'A colcheia'], ['A half note', 'A mínima']] },
      { q: ['How is 6/8 usually felt?', 'Como o 6/8 costuma ser sentido?'], a: [['Two groups of three', 'Dois grupos de três'], ['Three groups of two', 'Três grupos de dois'], ['Six equal strong beats', 'Seis tempos fortes iguais']] },
      { q: ['Which beat is naturally the strongest?', 'Que tempo é naturalmente o mais forte?'], a: [['The first', 'O primeiro'], ['The last', 'O último'], ['The second', 'O segundo']] },
      { q: ['What makes a meter compound?', 'O que torna um compasso composto?'], a: [['Each main beat divides into three', 'Cada tempo principal se divide em três'], ['It changes in the middle', 'Ele muda no meio'], ['It has more than four beats', 'Ele tem mais de quatro tempos']] }
    ]
  },
  {
    id: 'dots', title: ['Dots and ties', 'Pontos e ligaduras'],
    pages: [
      { text: ['A dot after a note adds half of its length. A half note is two beats, so a dotted half note is three.', 'Um ponto depois da nota acrescenta metade da duração dela. A mínima vale dois tempos, então a mínima pontuada vale três.'], fig: [{ r: 'b4:hd b4:q' }] },
      { text: ['A dotted quarter note is one and a half beats. An eighth note often follows to complete two beats.', 'A semínima pontuada vale um tempo e meio. Muitas vezes vem uma colcheia em seguida para completar dois tempos.'], fig: [{ r: 'b4:qd b4:8 b4:qd b4:8' }] },
      { text: ['A tie joins two notes of the same pitch into one longer sound. Play the first one and hold it: do not play the second. A slur looks similar, but it joins different notes and means to play smoothly.', 'A ligadura de prolongamento une duas notas da mesma altura em um som mais longo. Toque a primeira e segure: não toque a segunda. A ligadura de expressão é parecida, mas une notas diferentes e pede para tocar sem interrupção.'], fig: [{ r: 'b4:q b4:q~ b4:q b4:q' }] }
    ],
    rhythms: [['4/4', 'hd q', 'h h'], ['4/4', 'qd 8 h', 'q q h'], ['4/4', 'qd 8 qd 8', 'w'], ['3/4', 'qd 8 q', 'hd'], ['4/4', 'q q~ q q', 'h h'], ['4/4', 'h q q~', 'q q h'], ['3/4', 'hd~', 'q q q'], ['4/4', 'q q 8 8~ q', 'h h']],
    look: [
      { fig: [{ r: 'b4:hd' }], q: ['How many beats does this last?', 'Quantos tempos isto dura?'], a: [['Three', 'Três'], ['Two and a half', 'Dois e meio'], ['Four', 'Quatro']] },
      { fig: [{ r: 'b4:qd' }], q: ['How many beats does this last?', 'Quantos tempos isto dura?'], a: [['One and a half', 'Um e meio'], ['Two', 'Dois'], ['One', 'Um']] },
      { fig: [{ r: 'b4:q~ b4:q' }], q: ['How many beats does this last?', 'Quantos tempos isto dura?'], a: [['Two', 'Dois'], ['One', 'Um'], ['One and a half', 'Um e meio']] },
      { fig: [{ r: 'b4:h~ b4:8' }], q: ['How many beats does this last?', 'Quantos tempos isto dura?'], a: [['Two and a half', 'Dois e meio'], ['Three', 'Três'], ['Two', 'Dois']] },
      { fig: [{ r: 'b4:q~ b4:q' }], q: ['How many times do you strike the key?', 'Quantas vezes você toca a tecla?'], a: [['Once', 'Uma'], ['Twice', 'Duas'], ['Three times', 'Três']] },
      { fig: [{ r: 'b4:8d' }], q: ['How long is this, if a quarter note is one beat?', 'Quanto isto dura, se a semínima vale um tempo?'], a: [['Three quarters of a beat', 'Três quartos de tempo'], ['Half a beat', 'Meio tempo'], ['One and a half beats', 'Um tempo e meio']] }
    ],
    quiz: [
      { q: ['What does a dot add to a note?', 'O que um ponto acrescenta à nota?'], a: [['Half of its length', 'Metade da duração'], ['One beat', 'Um tempo'], ['Double its length', 'O dobro da duração']] },
      { q: ['What do you do with the second note of a tie?', 'O que você faz com a segunda nota de uma ligadura de prolongamento?'], a: [['Hold it without playing again', 'Segura sem tocar de novo'], ['Play it softly', 'Toca mais fraco'], ['Play it an octave higher', 'Toca uma oitava acima']] },
      { q: ['A curve joins two different notes. What is it?', 'Uma curva une duas notas diferentes. O que é?'], a: [['A slur: play smoothly', 'Ligadura de expressão: tocar sem interrupção'], ['A tie: play only once', 'Ligadura de prolongamento: tocar uma vez'], ['A rest', 'Uma pausa']] },
      { q: ['What completes two beats after a dotted quarter note?', 'O que completa dois tempos depois de uma semínima pontuada?'], a: [['An eighth note', 'Uma colcheia'], ['A quarter note', 'Uma semínima'], ['A half note', 'Uma mínima']] },
      { q: ['Which bar does a dotted half note fill by itself?', 'Que compasso uma mínima pontuada preenche sozinha?'], a: [['3/4', '3/4'], ['4/4', '4/4'], ['2/4', '2/4']] }
    ]
  },
  {
    id: 'sight', title: ['Sight reading', 'Leitura à primeira vista'],
    pages: [
      { text: ['Now both clefs together, as in real piano music. Before you play, check the clefs and find your first note.', 'Agora as duas claves juntas, como na música de piano de verdade. Antes de tocar, confira as claves e encontre a primeira nota.'], fig: [{ r: 'c4:q e4:q x:q x:q', l: 'x:q x:q g3:q e3:q' }], open: true },
      { text: ['Read distances more than names: a step goes to the next key, a skip jumps over one. Keep your eyes on the page and go slowly enough not to stop.', 'Leia distâncias mais do que nomes: um grau vai para a tecla seguinte, um salto pula uma. Mantenha os olhos na partitura e vá devagar o bastante para não parar.'], fig: [{ r: 'e4:q f4:q g4:q e4:q g4:q b4:q a4:q g4:q' }], open: true }
    ],
    melody: true,
    quiz: [
      { q: ['What do you check before the first note?', 'O que você confere antes da primeira nota?'], a: [['Clef, time signature and first note', 'Clave, fórmula de compasso e primeira nota'], ['Only the title', 'Só o título'], ['The last bar', 'O último compasso']] },
      { q: ['You make a mistake while sight reading. What is best?', 'Você erra durante a leitura. O que é melhor?'], a: [['Keep going steadily', 'Seguir em frente com regularidade'], ['Start again from the top', 'Voltar ao começo'], ['Speed up', 'Acelerar']] },
      { q: ['Two notes on neighbouring lines are how far apart?', 'Duas notas em linhas vizinhas estão a que distância?'], a: [['A skip: one white key between them', 'Um salto: uma tecla branca entre elas'], ['A step: neighbouring white keys', 'Um grau: teclas brancas vizinhas'], ['An octave', 'Uma oitava']] },
      { q: ['Where should your eyes be?', 'Para onde você deve olhar?'], a: [['On the page, a little ahead', 'Para a partitura, um pouco adiante'], ['On your hands', 'Para as mãos'], ['On the note you just played', 'Para a nota que acabou de tocar']] },
      { q: ['Which speed is best for a new piece?', 'Qual velocidade é melhor para uma peça nova?'], a: [['Slow enough not to stop', 'Devagar o bastante para não parar'], ['The final speed', 'A velocidade final'], ['As fast as you can', 'O mais rápido possível']] }
    ]
  }
];
