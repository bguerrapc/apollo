'use strict';
/* The Today, Piano Academy, Scales, Chords and Styles views: daily plan, lesson map, lessons, explorers, exercises and progress.
   academy.js adds what surrounds the lessons: dashboard, levels, planner, repertoire, library and teacher. */
{
const { $, el, store, nameOf, spell, key } = Apolo, S = window.ApoloScales, C = window.ApolloChords, G = window.ApolloGenres, R = window.ApolloSources, AC = window.ApolloCourse, COURSES = { ...AC.lessonsOf, scales: S.lessons, chords: C.lessons, ...G.lessonsOf }, ALL = [...new Set(Object.values(COURSES).flat())], X = () => window.ApolloAcademy;
let course = store.get('view', '') in COURSES ? store.get('view', '') : AC.modules[0].id, LESSONS = COURSES[course];
const W = {
  en: { map: 'Learning to read', next: 'Suggested next', choices: { learn: 'Learn', review: 'Review', known: 'I know this', later: 'Later' }, dims: { name: 'Recognise', quiz: 'Understand', play: 'Play' },
    ex: { name: 'Name the notes', look: 'Recognise it', play: 'Play the notes', rhythm: 'Play the rhythm', quiz: 'Quick questions', missing: 'Find the missing note', see: 'Name the interval', ear: 'By ear', scale: 'Play a scale', tempo: 'Play in tempo', sign: 'Name the key', chord: 'Name the chord', degree: 'Find the chord', tunes: 'Listen and tell', drill: 'Train with the metronome', build: 'Build it on the keyboard', echo: 'Echo from memory', exam: 'Module exam' }, midi: 'MIDI keyboard', noMidi: 'No MIDI keyboard was found. Connect it and try again, or choose another way to answer.', guided: 'With help', guidedDone: 'Done with help. Now try it on your own, so that it counts.', free: 'On your own', guidedHow: 'The key to play is marked below. This round is for learning and is not counted.', notYet: 'Not that one yet. Try again, or press Show me.', echoHow: n => `Listen, then play the same notes from memory. It starts on ${n}.`, echoNow: 'Your turn. Play what you heard.', hearAgain: 'Hear it again', buildScale: n => `Build ${n}, going up from the marked key.`, buildChord: n => `Build ${n}. The root is marked.`, buildUp: (n, v) => `From ${n}, play a ${v} higher.`, buildStart: n => `Play ${n}, the first note.`, speed: ms => `About ${(ms / 1000).toFixed(1)} s per right answer`, bpmNow: (a, b) => `Now ♩ = ${a}. Target ♩ = ${b}.`, drillUp: n => ` Good. Next time at ♩ = ${n}.`, drillHit: n => n >= 2 ? ' Target tempo reached again: this exercise is mastered.' : ' Target tempo reached. Do it once more to master it.', drillDown: n => ` Aim for 9 in 10. Try it at ♩ = ${n}.`, practise: 'Practise this one', drillRule: 'Apollo raises or lowers the speed after each try.', drillFacts: (a, b, c) => `Starts at ♩ = ${a}. Target ♩ = ${b}.` + (c ? ` Your best so far: ♩ = ${c}.` : ''), drillCount: (a, n) => `${a} of ${n} exercises mastered`, reviewOn: d => `Next review: ${d}`, mins: n => `${n} min`, check: 'Check it in 6 questions', checkHint: 'You marked this as known. A short check is optional.',
    back: 'Back to the lesson', hear: 'Hear it', quiet: 'Stop', skip: 'Show me', more: 'Another round', again: 'Try it again', other: 'Another rhythm', begin: 'Start', input: 'Answer with', mic: 'My piano', screen: 'The screen', bpm: 'Speed', tap: 'Tap here, or press the space bar',
    which: 'Which note is this?', playThis: 'Play the marked note.', right: 'Right.', notRight: n => `Not quite. This is ${n}.`, played: (a, b) => `You played ${a}. This note is ${b}. Play it to go on.`, octave: n => `Right name, but another octave. Find this ${n}.`, unsure: 'I could not hear that clearly. Play it once more.', shown: n => `It is ${n}. The key is marked below. Play it to go on.`,
    done: (a, b) => `${a} of ${b} right the first time.`, checked: (a, b) => a === b ? `All ${b} right. You know this one.` : a >= b - 1 ? `${a} of ${b} right. You know most of this.` : `${a} of ${b} right. A review could help. You decide.`,
    opening: 'Waiting for the microphone. Allow it if your browser asks.', denied: 'The microphone is not available here. Choose "The screen" to answer without it.',
    rhythmHow: 'You hear one bar of clicks. Then play the rhythm on any key. The clicks go silent so the microphone hears only you.', ready: 'Listen to the count.', go: 'Play now.', rhythm: r => `On time: ${r.right}. Early or late: ${r.wrong}. Missed: ${r.missed}.` + (r.extra ? ` Extra: ${r.extra}.` : ''), nothing: 'No notes were heard. Try again, closer to the piano.',
    mastered: 'You can do this reliably.', stat: (n, of) => of ? `${n} right in ${of} so far` : 'Not tried yet', early: 'early', late: 'late', state: { right: 'right', wrong: 'wrong', missed: 'missed', next: 'next' },
    backup: 'Backup', backupText: 'Your progress lives in this browser. Save a file to keep it safe or move it to another device. Your sheet music, songs and practice sessions are included.', tooLarge: n => `Too large for the file, so keep your own copy: ${n}.`, save: 'Save a backup file', load: 'Open a backup file', saved: 'Backup saved.', notSaved: 'The file was not saved.', loaded: 'Backup opened. Your progress is up to date.', badBackup: 'This is not an Apollo backup file.',
    metro: 'Metronome', start: 'Start', beats: 'Beats in a bar', volume: 'Volume', accent: 'Accent the first beat', ramp: 'Change speed little by little', rampTo: 'until', rampEvery: 'every', rampBars: 'bars', phones: 'I am using headphones (keep clicking while Apollo listens)', learn: 'Piano Academy', scales: 'Scales', practice: 'Practise',
    from: 'First note', kind: 'Scale', hands: { r: 'Right hand', l: 'Left hand', b: 'Both' }, playIt: 'Play it on my piano', inTempo: 'Play it in tempo', offline: 'Offline', offReady: 'Saved on this device. Apollo opens without internet from now on.', offSaving: 'Saving Apollo on this device, so it opens without internet.', offIos: 'To put it on your Home Screen, tap Share and then Add to Home Screen.', install: 'Install Apollo', silent: n => `I did not hear ${n}. Play all the notes together to go on.`, fingerNote: 'The numbers are a common fingering, 1 is the thumb. Teachers vary, so use yours if it differs.', bothNote: 'With both hands an octave apart, the microphone can miss a note that only one hand played wrong.',
    chords: 'Chords', today: 'Today', playChord: 'Play the marked chord, all notes together.', tempoHow: 'You hear one bar of clicks. Then play one note on each beat.', tempo: r => `Right and on time: ${r.right}. Early or late: ${r.off}. Wrong or missed: ${r.bad}.` + (r.unsure ? ` Unsure: ${r.unsure}.` : ''),
    root: 'Root', type: 'Chord', notes: 'Notes', symbol: 'Symbol', position: 'Position', positions: ['Root position', 'First inversion', 'Second inversion', 'Third inversion'], size: 'Size', sizes: ['Three notes', 'Four notes'], progression: 'Progression', keyOf: 'Key', chordsOf: n => `Chords of ${n}`,
    whichKey: k => `Which ${k} key has this signature?`, whichChord: 'Which chord is this?', whichPosition: 'Which position is it in?', whichDegree: (r, k) => `Which chord is ${r} in ${k}?`, noSigns: 'no sharps or flats', signature: 'Signature', relative: 'Relative minor', circle: 'Circle of fifths. Tap a key.', hearScale: 'Hear the scale',
    planTitle: "Today's plan", planDone: 'Everything on today\'s plan is done. Anything more is a bonus.', planHint: 'Built from what you practised, what you missed and what comes next. Do any part of it, in any order.', newPlan: 'Suggest something else', go: 'Start', doneMark: 'done', toToday: "Back to today's plan",
    task: { review: t => `Review: ${t}`, fresh: t => `Next lesson: ${t}`, scale: t => `Scale of the day: ${t}`, bars: (p, b) => `${p}, bar ${b}`, piece: p => `Play a few bars of ${p}`, drill: t => `Technique: ${t}`, ear: t => `By ear: ${t}`, focus: t => `Strengthen: ${t}` }, why: { review: 'You have worked on this before, and it is time to bring it back.', weak: 'You missed some of these last time.', fresh: 'This comes next in the course.', scale: 'One scale a day, up and down, slowly.', bars: 'The bar that needs the most work.', piece: 'Keep your piece moving.', drill: 'A few calm minutes of technique.', ear: 'Train your ear and your memory.', focus: 'The area that needs the most attention now.' },
    past: 'Last four weeks', pastText: (d, n, p) => d ? `You practised on ${d} ${d === 1 ? 'day' : 'days'}, with ${n} answers, ${p}% right the first time.` : 'Nothing yet. Each day you practise adds a bar here.', dayBar: (d, n, p) => n ? `${d}: ${n} answers, ${p}% right` : `${d}: no practice`, bars: 'Answers for each day', where: 'Where you are', reliable: (a, n) => `${a} of ${n} topics reliable`, courses: { learn: 'Reading', scales: 'Scales', chords: 'Chords' }, name: (n, k) => `${n} ${k}`, pattern: 'Steps', half: 'half', whole: 'whole', wide: 'whole + half', degrees: 'Degrees', same: 'Same notes as', versus: 'Compare with', differs: (d, a, b) => `${d}: ${a} here, ${b} there`, ord: ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th'], goingUp: 'going up',
    styles: 'Styles', songs: 'Songs', readIt: 'I read this lesson', wasRead: 'Read. This is separate from what you can do.', nextQ: 'Next', debate: 'Accounts differ', byEar: 'Do it and judge for yourself', byEarText: 'Only you can judge these, so they never count as mastered.', doneIt: 'I did this', didIt: 'Done, by your own judgement', learnMore: 'Read and listen', outside: 'These pages were written by others and open in a new tab. Apollo did not write them.', checkedOn: d => `Checked on ${d}`, foundOn: (f, d) => `Found through ${f} on ${d}. Apollo has not reviewed it.`, noBy: 'Author not stated', own: 'The lesson above is Apollo’s own text, written from these sources.', findMore: 'Search for more', about2: 'About', words: 'Words to add (optional)', level: 'Level', levels: ['Beginner', 'Intermediate', 'Advanced'], topics: { history: 'History and culture', rhythm: 'Rhythm', harmony: 'Harmony', piano: 'Piano', listening: 'Listening', form: 'Forms' }, search: 'Search', searching: 'Searching. This can take a minute.', noResults: 'Nothing suitable was found. Try other words.', searchFailed: 'The search did not work. Check your connection and try again.', noSearch: 'Online search is not available here. The checked sources above still work.', order: 'The order says nothing about accuracy. Look at who wrote each page and when.', elsewhere: 'Search these collections yourself:', keepIt: 'Keep', keptIt: 'Kept. Remove', kept: 'Kept by you', types: { article: 'Article', lesson: 'Lesson', reference: 'Reference', video: 'Video', audio: 'Audio', course: 'Course', book: 'Book', thesis: 'Thesis', other: 'Page' }, use: 'Use it in songs', useText: n => `Your ${n} songs`, noSongs: n => `No ${n} songs in your library yet. Add one in Songs and give it this genre.`, tryChart: 'Practice charts for this lesson', addChart: 'Add to my songs', openChart: 'Open in Songs',
    whichMissing: n => `Which note is missing from ${n}?`, whichInterval: 'Which interval is this?', whichHeard: 'Which one do you hear?', slower: 'Slower', faster: 'Faster' },
  pt: { map: 'Aprendendo a ler', next: 'Sugestão', choices: { learn: 'Aprender', review: 'Revisar', known: 'Já sei', later: 'Depois' }, dims: { name: 'Reconhecer', quiz: 'Entender', play: 'Tocar' },
    ex: { name: 'Dizer as notas', look: 'Reconhecer', play: 'Tocar as notas', rhythm: 'Tocar o ritmo', quiz: 'Perguntas rápidas', missing: 'Achar a nota que falta', see: 'Dizer o intervalo', ear: 'De ouvido', scale: 'Tocar uma escala', tempo: 'Tocar no tempo', sign: 'Dizer o tom', chord: 'Dizer o acorde', degree: 'Achar o acorde', tunes: 'Ouvir e responder', drill: 'Treinar com o metrônomo', build: 'Construir no teclado', echo: 'Eco de memória', exam: 'Avaliação do módulo' }, midi: 'Teclado MIDI', noMidi: 'Nenhum teclado MIDI foi encontrado. Conecte e tente de novo, ou escolha outra forma de responder.', guided: 'Com ajuda', guidedDone: 'Feito com ajuda. Agora tente por conta própria, para contar.', free: 'Por conta própria', guidedHow: 'A tecla certa está marcada abaixo. Esta rodada é para aprender e não conta.', notYet: 'Ainda não é essa. Tente de novo ou aperte Mostrar.', echoHow: n => `Ouça e toque as mesmas notas de memória. Começa em ${n}.`, echoNow: 'Sua vez. Toque o que ouviu.', hearAgain: 'Ouvir de novo', buildScale: n => `Construa ${n}, subindo a partir da tecla marcada.`, buildChord: n => `Construa ${n}. A fundamental está marcada.`, buildUp: (n, v) => `A partir de ${n}, toque uma ${v} acima.`, buildStart: n => `Toque ${n}, a primeira nota.`, speed: ms => `Cerca de ${(ms / 1000).toFixed(1).replace('.', ',')} s por resposta certa`, bpmNow: (a, b) => `Agora ♩ = ${a}. Meta ♩ = ${b}.`, drillUp: n => ` Muito bom. Na próxima, ♩ = ${n}.`, drillHit: n => n >= 2 ? ' Você chegou de novo ao andamento da meta: exercício dominado.' : ' Você chegou ao andamento da meta. Faça mais uma vez para dominar.', drillDown: n => ` Busque 9 em cada 10. Tente com ♩ = ${n}.`, practise: 'Praticar este', drillRule: 'O Apollo aumenta ou diminui a velocidade depois de cada tentativa.', drillFacts: (a, b, c) => `Começa em ♩ = ${a}. Meta ♩ = ${b}.` + (c ? ` Seu melhor até agora: ♩ = ${c}.` : ''), drillCount: (a, n) => `${a} de ${n} exercícios dominados`, reviewOn: d => `Próxima revisão: ${d}`, mins: n => `${n} min`, check: 'Conferir em 6 perguntas', checkHint: 'Você marcou que já sabe. Uma verificação curta é opcional.',
    back: 'Voltar à lição', hear: 'Ouvir', quiet: 'Parar', skip: 'Mostrar', more: 'Mais uma rodada', again: 'Tentar de novo', other: 'Outro ritmo', begin: 'Começar', input: 'Responder com', mic: 'Meu piano', screen: 'A tela', bpm: 'Velocidade', tap: 'Toque aqui ou aperte a barra de espaço',
    which: 'Que nota é esta?', playThis: 'Toque a nota marcada.', right: 'Certo.', notRight: n => `Quase. Esta é ${n}.`, played: (a, b) => `Você tocou ${a}. Esta nota é ${b}. Toque para continuar.`, octave: n => `O nome está certo, mas a oitava é outra. Encontre este ${n}.`, unsure: 'Não ouvi com clareza. Toque mais uma vez.', shown: n => `É ${n}. A tecla está marcada abaixo. Toque para continuar.`,
    done: (a, b) => `${a} de ${b} certas na primeira tentativa.`, checked: (a, b) => a === b ? `Todas as ${b} certas. Você sabe este assunto.` : a >= b - 1 ? `${a} de ${b} certas. Você sabe quase tudo.` : `${a} de ${b} certas. Uma revisão pode ajudar. Você decide.`,
    opening: 'Aguardando o microfone. Permita o acesso se o navegador pedir.', denied: 'O microfone não está disponível aqui. Escolha "A tela" para responder sem ele.',
    rhythmHow: 'Você ouve um compasso de cliques. Depois, toque o ritmo em qualquer tecla. Os cliques param para o microfone ouvir só você.', ready: 'Ouça a contagem.', go: 'Toque agora.', rhythm: r => `No tempo: ${r.right}. Adiantadas ou atrasadas: ${r.wrong}. Não tocadas: ${r.missed}.` + (r.extra ? ` A mais: ${r.extra}.` : ''), nothing: 'Nenhuma nota foi ouvida. Tente de novo, mais perto do piano.',
    mastered: 'Você já faz isto com segurança.', stat: (n, of) => of ? `${n} certas em ${of} até agora` : 'Ainda não praticado', early: 'adiantada', late: 'atrasada', state: { right: 'certa', wrong: 'errada', missed: 'não tocada', next: 'próxima' },
    backup: 'Cópia de segurança', backupText: 'Seu progresso fica neste navegador. Salve um arquivo para guardar ou levar para outro aparelho. Suas partituras, músicas e sessões de prática vão junto.', tooLarge: n => `Grande demais para o arquivo, então guarde sua própria cópia: ${n}.`, save: 'Salvar cópia', load: 'Abrir cópia', saved: 'Cópia salva.', notSaved: 'O arquivo não foi salvo.', loaded: 'Cópia aberta. Seu progresso está em dia.', badBackup: 'Este arquivo não é uma cópia do Apollo.',
    metro: 'Metrônomo', start: 'Começar', beats: 'Tempos por compasso', volume: 'Volume', accent: 'Acentuar o primeiro tempo', ramp: 'Mudar a velocidade aos poucos', rampTo: 'até', rampEvery: 'a cada', rampBars: 'compassos', phones: 'Estou com fones (manter os cliques enquanto o Apollo ouve)', learn: 'Piano Academy', scales: 'Escalas', practice: 'Praticar',
    from: 'Primeira nota', kind: 'Escala', hands: { r: 'Mão direita', l: 'Mão esquerda', b: 'As duas' }, playIt: 'Tocar no meu piano', inTempo: 'Tocar no tempo', offline: 'Sem internet', offReady: 'Salvo neste aparelho. A partir de agora, o Apollo abre sem internet.', offSaving: 'Salvando o Apollo neste aparelho, para abrir sem internet.', offIos: 'Para colocar na Tela de Início, toque em Compartilhar e depois em Adicionar à Tela de Início.', install: 'Instalar o Apollo', silent: n => `Não ouvi ${n}. Toque todas as notas juntas para continuar.`, fingerNote: 'Os números são um dedilhado comum, 1 é o polegar. Professores variam, então use o seu se for diferente.', bothNote: 'Com as duas mãos em oitavas, o microfone pode não perceber uma nota que só uma das mãos errou.',
    chords: 'Acordes', today: 'Hoje', playChord: 'Toque o acorde marcado, todas as notas juntas.', tempoHow: 'Você ouve um compasso de cliques. Depois, toque uma nota em cada tempo.', tempo: r => `Certas e no tempo: ${r.right}. Adiantadas ou atrasadas: ${r.off}. Erradas ou não tocadas: ${r.bad}.` + (r.unsure ? ` Incertas: ${r.unsure}.` : ''),
    root: 'Fundamental', type: 'Acorde', notes: 'Notas', symbol: 'Cifra', position: 'Posição', positions: ['Estado fundamental', 'Primeira inversão', 'Segunda inversão', 'Terceira inversão'], size: 'Tamanho', sizes: ['Três notas', 'Quatro notas'], progression: 'Progressão', keyOf: 'Tom', chordsOf: n => `Acordes de ${n}`,
    whichKey: k => `Qual tom ${k} tem esta armadura?`, whichChord: 'Que acorde é este?', whichPosition: 'Em que posição ele está?', whichDegree: (r, k) => `Qual é o acorde ${r} em ${k}?`, noSigns: 'sem sustenidos nem bemóis', signature: 'Armadura', relative: 'Relativa menor', circle: 'Ciclo das quintas. Toque em um tom.', hearScale: 'Ouvir a escala',
    planTitle: 'Plano de hoje', planDone: 'Tudo do plano de hoje está feito. O que vier a mais é bônus.', planHint: 'Montado com o que você praticou, o que errou e o que vem a seguir. Faça qualquer parte, em qualquer ordem.', newPlan: 'Sugerir outra coisa', go: 'Começar', doneMark: 'feito', toToday: 'Voltar ao plano de hoje',
    task: { review: t => `Revisar: ${t}`, fresh: t => `Próxima lição: ${t}`, scale: t => `Escala do dia: ${t}`, bars: (p, b) => `${p}, compasso ${b}`, piece: p => `Toque alguns compassos de ${p}`, drill: t => `Técnica: ${t}`, ear: t => `De ouvido: ${t}`, focus: t => `Reforçar: ${t}` }, why: { review: 'Você já trabalhou nisto, e é hora de retomar.', weak: 'Você errou algumas destas da última vez.', fresh: 'É o que vem a seguir no curso.', scale: 'Uma escala por dia, subindo e descendo, devagar.', bars: 'O compasso que mais precisa de trabalho.', piece: 'Mantenha sua peça andando.', drill: 'Alguns minutos calmos de técnica.', ear: 'Treine o ouvido e a memória.', focus: 'A área que mais precisa de atenção agora.' },
    past: 'Últimas quatro semanas', pastText: (d, n, p) => d ? `Você praticou em ${d} ${d === 1 ? 'dia' : 'dias'}, com ${n} respostas, ${p}% certas na primeira tentativa.` : 'Nada ainda. Cada dia de prática acrescenta uma barra aqui.', dayBar: (d, n, p) => n ? `${d}: ${n} respostas, ${p}% certas` : `${d}: sem prática`, bars: 'Respostas em cada dia', where: 'Onde você está', reliable: (a, n) => `${a} de ${n} assuntos com segurança`, courses: { learn: 'Leitura', scales: 'Escalas', chords: 'Acordes' }, name: (n, k) => `${n} ${k}`, pattern: 'Distâncias', half: 'semitom', whole: 'tom', wide: 'tom e meio', degrees: 'Graus', same: 'Mesmas notas de', versus: 'Comparar com', differs: (d, a, b) => `${d}: ${a} aqui, ${b} lá`, ord: ['1º', '2º', '3º', '4º', '5º', '6º', '7º'], goingUp: 'na subida',
    styles: 'Estilos', songs: 'Músicas', readIt: 'Li esta lição', wasRead: 'Lida. Isto é separado do que você sabe fazer.', nextQ: 'Próxima', debate: 'Os relatos divergem', byEar: 'Faça e avalie você', byEarText: 'Só você pode avaliar estas, então elas nunca contam como domínio.', doneIt: 'Fiz isto', didIt: 'Feito, na sua própria avaliação', learnMore: 'Ler e ouvir', outside: 'Estas páginas foram escritas por outras pessoas e abrem em outra aba. Não são do Apollo.', checkedOn: d => `Conferida em ${d}`, foundOn: (f, d) => `Encontrada por ${f} em ${d}. O Apollo não a avaliou.`, noBy: 'Autoria não informada', own: 'A lição acima é um texto do próprio Apollo, escrito a partir destas fontes.', findMore: 'Buscar mais', about2: 'Sobre', words: 'Palavras a acrescentar (opcional)', level: 'Nível', levels: ['Iniciante', 'Intermediário', 'Avançado'], topics: { history: 'História e cultura', rhythm: 'Ritmo', harmony: 'Harmonia', piano: 'Piano', listening: 'Escuta', form: 'Formas' }, search: 'Buscar', searching: 'Buscando. Pode levar um minuto.', noResults: 'Nada adequado foi encontrado. Tente outras palavras.', searchFailed: 'A busca não funcionou. Confira a conexão e tente de novo.', noSearch: 'A busca na internet não está disponível aqui. As fontes conferidas acima continuam funcionando.', order: 'A ordem não diz nada sobre a exatidão. Veja quem escreveu cada página e quando.', elsewhere: 'Busque você nestes acervos:', keepIt: 'Guardar', keptIt: 'Guardada. Remover', kept: 'Guardadas por você', types: { article: 'Artigo', lesson: 'Aula', reference: 'Referência', video: 'Vídeo', audio: 'Áudio', course: 'Curso', book: 'Livro', thesis: 'Tese', other: 'Página' }, use: 'Use em músicas', useText: n => `Suas músicas de ${n}`, noSongs: n => `Ainda não há músicas de ${n} na sua biblioteca. Adicione uma em Músicas e escolha este gênero.`, tryChart: 'Cifras de estudo desta lição', addChart: 'Adicionar às minhas músicas', openChart: 'Abrir em Músicas',
    whichMissing: n => `Qual nota falta em ${n}?`, whichInterval: 'Que intervalo é este?', whichHeard: 'Qual delas você ouve?', slower: 'Mais lento', faster: 'Mais rápido' }
};
const w = () => W[Apolo.lang], tx = pair => pair[Apolo.lang === 'pt' ? 1 : 0];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---------- progress ----------
// For each topic: what the learner chose, the latest answers for each skill (1 right the first time, 0 not), and misses for each note.
const NEED = { name: 20, play: 20, quiz: 10 };
const needOf = (l, d) => l.kinds ? { name: 16, play: 45, quiz: 10 }[d] : l.drills ? { name: 10, play: 45, quiz: 10 }[d] : l.rhythms ? { name: l.tunes ? 8 : 12, play: 5, quiz: 10 }[d] : l.tunes || l.moves ? { name: l.tunes ? 8 : 16, play: 16, quiz: 10 }[d] : l.circle || l.chords || l.harmony || l.paths ? { name: 16, play: 12, quiz: 10 }[d] : NEED[d];
/** The exercises of a topic, best first, each with the skill it trains. */
const exOf = l => [
  l.drills && ['drill', 'play'],  l.notes && ['name', 'name'], l.look && ['look', 'name'], l.kinds && ['scale', 'play'], l.kinds && ['tempo', 'play'], l.intervals && ['see', 'name'], l.circle && ['sign', 'name'], l.chords && ['chord', 'name'], l.harmony && ['degree', 'name'], l.kinds && ['missing', 'name'],
  (l.among || l.intervals) && ['ear', 'name'], l.tunes && ['tunes', 'name'], l.rhythms && ['rhythm', 'play'], (l.notes || l.intervals || l.melody || l.chords || l.harmony || l.paths || l.moves) && !l.kinds && !l.rhythms && !l.circle && ['play', 'play'], l.echo && ['echo', 'play'], l.build && ['build', 'play'], l.quiz && ['quiz', 'quiz']].filter(Boolean);
let progress = store.get('learn', {});
const of = id => progress[id] || (progress[id] = { choice: null, name: [], play: [], quiz: [], miss: {} });
const dimsOf = l => ['name', 'quiz', 'play'].filter(d => exOf(l).some(e => e[1] === d));
/** How far each technique exercise is: its best tempo, and how many times the target was reached. Two are needed. */
const drillOf = (l, i) => (of(l.id).drill || {})[i] || { best: 0, hits: 0 };
const share = (l, d) => l.drills && d === 'play' ? l.drills.reduce((a, q, i) => { const g = drillOf(l, i); return a + Math.min(1, g.best / q.to) * .6 + Math.min(2, g.hits) * .2; }, 0) / l.drills.length : of(l.id)[d].slice(-needOf(l, d)).reduce((a, b) => a + b, 0) / needOf(l, d);
const mastered = (l, d) => l.drills && d === 'play' ? l.drills.every((q, i) => drillOf(l, i).hits > 1) : of(l.id)[d].length >= needOf(l, d) && share(l, d) >= .9;
/** Good enough to go on to the next lesson. Reliable needs more, and reviews bring it there. */
const ready = l => of(l.id).choice === 'known' || dimsOf(l).every(d => { if (l.drills && d === 'play') return share(l, d) >= .5; const a = of(l.id)[d], n = Math.min(10, Math.ceil(needOf(l, d) / 2)); return a.length >= n && a.slice(-n).reduce((x, y) => x + y, 0) >= n * .8; });
/** Spaced reviews: 1, 3, 7, 14, 30 and 60 days. A good day moves a topic one step further, a weak one brings it back to tomorrow. */
const GAPS = [1, 3, 7, 14, 30, 60], DAY = 864e5;
const dueOf = l => { const p = of(l.id), box = p.rev ? p.rev.box : dimsOf(l).every(d => mastered(l, d)) || p.choice === 'known' ? 1 : 0, at = new Date(p.when || 0); at.setHours(0, 0, 0, 0); return +at + GAPS[box] * DAY; };
const level = l => dimsOf(l).reduce((a, d) => a + share(l, d), 0) / dimsOf(l).length;
const saveProgress = () => store.set('learn', progress);
function record(l, d, ok, item, ms) {
  const p = of(l.id), day = dayOf(); if (!p.rev || p.rev.day !== day) p.rev = { day, n: 0, good: 0, base: p.rev ? p.rev.box : 0, box: p.rev ? p.rev.box : 0 };
  const v = p.rev; v.n++; if (ok) v.good++; v.box = v.n < 5 ? v.base : v.good / v.n >= .9 ? Math.min(GAPS.length - 1, v.base + 1) : v.good / v.n < .7 ? 0 : v.base;
  if (ok && ms > 200 && ms < 6e4) p.ms = Math.round(p.ms ? p.ms * .8 + ms * .2 : ms);
  p[d].push(ok ? 1 : 0); p[d] = p[d].slice(-40);
  if (item) p.miss[item] = Math.max(0, Math.min(4, (p.miss[item] || 0) + (ok ? -1 : 2)));
  p.when = Date.now(); saveProgress(); logDay(ok);
}
const dayOf = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
let log = store.get('log', {});
/** Count one answer of today: [answers, right the first time]. */
function logDay(ok, right = ok ? 1 : 0, all = 1) { const d = log[dayOf()] || (log[dayOf()] = [0, 0]); d[0] += all; d[1] += right; store.set('log', log); }
const nextTopic = (list = LESSONS) => list.find(l => of(l.id).choice !== 'later' && !ready(l)) || list.find(l => !['known', 'later'].includes(of(l.id).choice) && !dimsOf(l).every(d => mastered(l, d)));

const lastTopic = () => LESSONS.find(l => l.id === store.get('topic.' + course, '')) || LESSONS.find(l => l.id === store.get('topic', '')) || nextTopic() || LESSONS[0];
let topic = lastTopic(), run = null, tone = null, keys = null, input = store.get('input', 'mic'), bpm = store.get('bpm', 60), note = null;
const say = f => { note = f; $('l-status').textContent = f ? f() : ''; };

// ---------- topic map: the course written as a rising scale ----------
function drawMap() {
  const box = $('l-sheet'); box.textContent = ''; box.className = 'wide';
  const inner = el('div', 'map'); inner.style.minWidth = Math.max(560, LESSONS.length * 100) + 'px'; box.append(inner);
  for (let i = 0; i < 5; i++) { const s = el('i', 'staffline'); s.style.top = 62 + i * 20 + 'px'; inner.append(s); }
  const sug = nextTopic();
  LESSONS.forEach((l, i) => {
    const p = of(l.id), b = el('button', 'topic' + (l === topic ? ' on' : '') + (p.choice ? ' ' + p.choice : '')), h = el('span', 'head'), full = Math.round(level(l) * 100);
    b.style.left = (i + .5) / LESSONS.length * 100 + '%'; h.style.top = 142 - i * Math.min(10, 100 / (LESSONS.length - 1)) + 'px'; b.style.width = 99 / LESSONS.length + '%'; h.style.setProperty('--full', (p.choice === 'known' ? 100 : full) + '%');
    if (p.choice === 'known') h.textContent = '✓';
    b.append(h, el('span', 'label', tx(l.title))); if (l === sug) b.append(el('span', 'sug', w().next));
    b.setAttribute('aria-pressed', l === topic); b.onclick = () => { topic = l; store.set('topic.' + course, l.id); if (l.kinds) { look.kind = l.kinds[0]; look.vs = S.KINDS[look.kind].vs; } show(); };
    inner.append(b);
  });
  const on = inner.querySelector('.on'); if (on && box.scrollWidth > box.clientWidth) box.scrollLeft = on.offsetLeft - box.clientWidth / 2;
}

// ---------- the lesson ----------
const figOpts = p => p.open || p.time === '8/4' ? { showTime: false, barWidth: 400, time: p.time || '4/4', keySig: p.keySig } : { time: p.time || '4/4' };
function button(text, f, cls) { const b = el('button', cls || '', text); b.onclick = f; return b; }
function show() {
  halt(); run = null; say(null); $('l-keys').hidden = true; $('l-tools').replaceChildren(); $('l-answers').replaceChildren(); $('l-run').hidden = true; $('l-lesson').hidden = false;
  drawMap();
  const l = topic, p = of(l.id), box = $('l-lesson'), own7 = AC.lessonsOf[course]; box.textContent = ''; if (own7) X().modules(box, course);
  const style = G.list.find(g => g.id === course); if (style) box.append(stylePicker(style));
  const head = el('div', 'lessonhead'); head.append(el('h2', '', tx(l.title)));
  const pick = el('div', 'take'); pick.setAttribute('role', 'group');
  for (const [c, label] of Object.entries(w().choices)) { const b = button(label, () => { p.choice = p.choice === c ? null : c; saveProgress(); show(); }); b.setAttribute('aria-pressed', p.choice === c); pick.append(b); }
  head.append(pick); box.append(head); X().intro(box, l, course);
  const ex = el('div', 'bar'), kinds = exOf(l); kinds.forEach(([kind], i) => ex.append(button(w().ex[kind], () => start(kind), i ? '' : 'main'))); if (own7 && kinds.some(e => e[0] === 'play')) ex.prepend(button(w().guided, () => start('play', undefined, true)));
  if (p.choice === 'known' && l.quiz) { box.append(el('p', '', w().checkHint)); ex.append(button(w().check, () => start('check'))); }
  const skills = el('div', 'skills');
  for (const d of dimsOf(l)) {
    const n = needOf(l, d), got = Math.round(share(l, d) * n), s = el('div'), bar = el('div', 'meter'), fill = el('i'); fill.style.width = got / n * 100 + '%'; bar.append(fill);
    s.append(el('strong', '', w().dims[d]), bar, el('span', '', mastered(l, d) ? w().mastered : l.drills && d === 'play' ? w().drillCount(l.drills.filter((q, i) => drillOf(l, i).hits > 1).length, l.drills.length) : w().stat(got, Math.min(n, p[d].length)))); skills.append(s);
  }
  if (p.when && (p.rev || p.ms)) skills.append(el('p', 'small', [p.rev && w().reviewOn(new Date(dueOf(l)).toLocaleDateString(Apolo.lang === 'pt' ? 'pt-BR' : 'en-GB', { day: 'numeric', month: 'short' })), p.ms && w().speed(p.ms)].filter(Boolean).join(' · ')));
  const own = l.free ? X().freePiano : l.kinds ? explore : l.circle ? exploreCircle : l.harmony ? exploreHarmony : l.paths ? explorePaths : l.chords ? exploreChords : null; if (own) { const x = el('div', 'explorer'); box.append(x); own(x); }
  if (p.choice === 'known' || p.choice === 'review') box.append(ex, skills);
  for (const page of l.pages) {
    const sec = el('section', 'page'), fig = el('div', 'fig'), side = el('div'); if (page.kind === 'debate') side.append(el('strong', 'tag', w().debate)); side.append(el('p', '', tx(page.text))); sec.append(side); box.append(sec); if (!page.fig && !page.board) continue; sec.append(fig);
    if (page.board) { fig.classList.add('keys'); Apolo.keyboard(fig, { lo: 48, hi: 84, onKey: pressKey }).paint(page.board); continue; }
    const steps = Apolo.staff(fig, page.fig, figOpts(page));
    if (steps && steps.length) { const h = button(w().hear, () => listen(Apolo.warp(steps, page.bend), h, w().hear, page.pace || paceOf(page.time))); side.append(h); }
  }
  if (style || own7) box.append(readMark(l)); if (!style && l.self) selfCheck(box, l);
  if (p.choice !== 'known' && p.choice !== 'review') box.append(ex, skills);
  if (style) styleExtras(box, style, l);
  if (l.drills) drawDrills(box, l);
  if (own7) X().outro(box, l, course);
}
/** Seconds for a quarter note. In 12/8 the beat is a dotted quarter, so quarters go by faster. */
const paceOf = time => time === '12/8' ? .42 : .7;
async function listen(steps, b, idle = w().hear, pace = .7) {
  if (tone) { const was = tone; tone.stop(); if (was.button === b) return; }
  const me = { button: b, stop: () => {} }; tone = me; b.textContent = w().quiet;
  const player = await Apolo.play(steps, pace, { onStep: i => steps.forEach((s, k) => s.heads.forEach(h => h.classList.toggle('now', k === i))), onEnd: () => { b.textContent = idle; steps.forEach(s => s.heads.forEach(h => h.classList.remove('now'))); if (tone === me) tone = null; } });
  me.stop = player.stop; if (tone !== me) player.stop();
}

// ---------- musical styles ----------
const courseName = c => { const m = AC.modules.find(x => x.id === c); if (m) return tx(m.title); const g = G.list.find(x => x.id === c); return g ? tx(g.name) : w().courses[c]; };
function stylePicker(style) {
  const d = el('div', 'styles'), g = el('div', 'take'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', w().styles);
  for (const x of G.list) { const b = button(tx(x.name), () => view(x.id)); b.setAttribute('aria-pressed', x === style); g.append(b); }
  d.append(g, el('p', '', tx(style.about))); return d;
}
/** Reading a lesson is noted by itself. It never counts as being able to do it. */
function readMark(l) {
  const p = of(l.id), d = el('p', 'readmark'), b = button(p.read ? '✓ ' + w().wasRead : w().readIt, () => { p.read = p.read ? 0 : Date.now(); if (p.read) p.when = p.when || Date.now(); saveProgress(); d.replaceWith(readMark(l)); }, p.read ? 'plainlink' : ''); b.setAttribute('aria-pressed', !!p.read); d.append(b); return d;
}
function sourceCard(r) {
  const li = el('li'), a = el('a', '', r.title), lang = Apolo.lang === 'pt' ? 1 : 0, kept = R.kept.some(k => k.url === r.url), nice = d => new Date(d + 'T12:00').toLocaleDateString(lang ? 'pt-BR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  a.href = r.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; li.append(el('strong', '', '')); li.firstChild.append(a);
  li.append(el('span', '', [r.by || (r.found ? w().noBy : ''), r.publisher, r.year].filter(Boolean).join(', ')), el('span', 'when', [w().types[r.type] || w().types.other, r.lang && r.lang.toUpperCase(), r.access === 'Free to read' && lang ? 'Leitura livre' : r.access].filter(Boolean).join(' · ')));
  if (r.about) li.append(el('span', '', r.about[lang])); li.append(el('span', 'when', r.found ? w().foundOn(r.found, nice(r.checked)) : w().checkedOn(nice(r.checked))));
  if (r.found) { const b = button(kept ? w().keptIt : w().keepIt, () => { if (R.kept.some(k => k.url === r.url)) R.drop(r); else R.save(r); li.replaceWith(sourceCard(r)); }, 'plainlink'); b.setAttribute('aria-label', `${b.textContent}: ${r.title}`); li.append(b); }
  return li;
}
const cards = list => { const ul = el('ul', 'sources'); ul.append(...list.map(sourceCard)); return ul; };
/** What only the learner can judge. */
function selfCheck(box, l) {
  const p = of(l.id);
  const s = el('section', 'extra'), ul = el('ul', 'self'); s.append(el('h3', '', w().byEar), el('p', 'small', w().byEarText), ul); box.append(s);
    l.self.forEach((q, i) => { const li = el('li'), id = 'self-' + i, c = el('label', 'check'), k = el('input'); k.type = 'checkbox'; k.checked = !!(p.self && p.self[i]); const say = el('span', '', k.checked ? w().didIt : w().doneIt); k.onchange = () => { p.self = p.self || {}; if (k.checked) p.self[i] = Date.now(); else delete p.self[i]; p.when = p.when || Date.now(); saveProgress(); say.textContent = k.checked ? w().didIt : w().doneIt; }; const text = el('p', '', tx(q)); text.id = id; k.setAttribute('aria-describedby', id); c.append(k, say); li.append(text, c); ul.append(li); });
}
const hunt = { topic: 'history', words: '', level: 1, results: {} };
function styleExtras(box, style, l) {
  const name = tx(style.name); if (l.self) selfCheck(box, l);
  const songs = el('section', 'extra'); box.append(songs);
  const fill = () => {
    const mine = ApolloSongs.ofGenre(style); songs.replaceChildren(el('h3', '', w().use));
    if (l.charts) { songs.append(el('p', '', w().tryChart)); const ul = el('ul', 'songs'); for (const c of l.charts) { const old = ApolloSongs.has(c.text), li = el('li', 'two'), b = button(old ? w().openChart : w().addChart, async () => { if (old) return openSong(old.id); b.disabled = true; await ApolloSongs.addChart(c, tx(style.name)); fill(); }); b.setAttribute('aria-label', `${b.textContent}: ${c.title}`); li.append(el('strong', '', c.title), b); ul.append(li); } songs.append(ul); }
    if (mine.length) { songs.append(el('p', '', w().useText(name))); const d = el('div', 'bar'); d.append(...mine.slice(0, 12).map(s => button(s.title || '…', () => openSong(s.id)))); songs.append(d); } else songs.append(el('p', 'small', w().noSongs(name)));
  };
  fill(); ApolloSongs.ready.then(() => { if (songs.isConnected) fill(); });
  const src = el('section', 'extra'); src.append(el('h3', '', w().learnMore), el('p', 'small', w().own + ' ' + w().outside), cards((l.sources || []).map(R.byId).filter(Boolean)));
  const kept = R.kept.filter(r => (r.genres || []).includes(name) || (r.genres || []).includes(style.id) || style.name.some(n => (r.genres || []).includes(n))); if (kept.length) src.append(el('h4', '', w().kept), cards(kept));
  const found = hunt.results[style.id], out = el('div'), say2 = el('p', 'small', ''), form = el('form', 'bar filters'), topicBox = el('label', '', w().about2 + ' '), what = el('select'), words = el('input'), levelBox = el('label', '', w().level + ' '), lv = el('select'), send = el('button', '', w().search); send.type = 'submit'; say2.setAttribute('role', 'status');
  for (const [k, n] of Object.entries(w().topics)) { const o = el('option', '', n); o.value = k; what.append(o); } w().levels.forEach((n, i) => { const o = el('option', '', n); o.value = i + 1; lv.append(o); });
  what.value = hunt.topic; lv.value = hunt.level; words.type = 'search'; words.value = hunt.words; words.placeholder = w().words; words.setAttribute('aria-label', w().words); what.onchange = () => { hunt.topic = what.value; }; lv.onchange = () => { hunt.level = +lv.value; }; words.oninput = () => { hunt.words = words.value; };
  topicBox.append(what); levelBox.append(lv); form.append(topicBox, levelBox, words, send);
  const show = list => { say2.textContent = list.length ? w().order : w().noResults; out.replaceChildren(cards(list)); }; if (found) show(found);
  form.onsubmit = async e => { e.preventDefault(); send.disabled = true; out.replaceChildren(); say2.textContent = w().searching; try { const list = await R.search(style.name[0], hunt.topic, hunt.words.trim(), Apolo.lang, hunt.level); if (list) { hunt.results[style.id] = list; show(list); } else say2.textContent = w().noSearch; } catch (err) { console.error(err); say2.textContent = w().searchFailed; } send.disabled = false; };
  const more = el('p', 'small', w().elsewhere + ' '); R.places(style.name[0], '', Apolo.lang).forEach(([n, url], i) => { const a = el('a', '', n); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; if (i) more.append(', '); more.append(a); });
  src.append(el('h4', '', w().findMore), form, say2, out, more); box.append(src);
}
function openSong(id) { ApolloSongs.open(id); view('songs'); scrollTo(0, 0); }
Apolo.openCourse = id => { view(id); scrollTo(0, 0); };
/** From a chord in a song to the lesson that teaches it. */
Apolo.openChord = (type, pc) => { const l = C.lessons.find(x => x.chords && x.chords.includes(type)); if (!l) return; Object.assign(chordLook, { type, pc, inv: 0 }); store.set('topic.chords', l.id); view('chords'); scrollTo(0, 0); };
Apolo.onSong = (id, right, all) => logDay(true, right, all);

function halt() { if (tone) tone.stop(); Apolo.mic.stop(); if (run) { clearTimeout(run.timer); if (run.beat) run.beat.stop(); run.over = true; } if (metro) stopMetro(); }

// ---------- scale explorer ----------
const look = { pc: 0, kind: 'major', vs: 'minor', hand: 'r', ...store.get('scale', {}) };
if (!S.KINDS[look.kind]) look.kind = 'major'; if (!S.KINDS[look.vs]) look.vs = 'minor';
const tonicName = n => spell(n + 4), scaleName = (n, kind) => w().name(tonicName(n), tx(S.KINDS[kind].name)), keyName = (n, kind) => scaleName(n, kind).replace(/ natural$|natural (?=minor)/, ''), cap = t => t[0].toUpperCase() + t.slice(1);
const row = notes => notes.map(n => n + ':q').join(' ');
/** Draw a scale. Melodic minor differs on the way down, so it is shown both ways; others only going up, unless `both`. */
const handsOf = h => h === 'b' ? ['r', 'l'] : [h];
/** Finger numbers for the notes of a scale, in the order they are drawn. */
const fingersFor = (name, kind, hand, down) => { const out = {}; for (const h of handsOf(hand)) { const f = S.fingers(name, kind, h); if (f) out[h] = down ? [...f.up, ...f.down] : f.up; } return Object.keys(out).length ? out : null; };
function drawScale(box, name, kind, hand, both) {
  const parts = handsOf(hand).map(h => [h, S.build(name, kind, h)]), two = both || !!S.KINDS[kind].down;
  return Apolo.staff(box, (two ? ['up', 'down'] : ['up']).map(way => Object.fromEntries(parts.map(([h, b]) => [h, row(b[way])]))), { under: fingersFor(name, kind, hand, two), time: '8/4', showTime: false, barWidth: 300 }) || [];
}
/** Choices that redraw their panel keep the keyboard focus where it was. */
function controls(box) {
  const pick = (label, list, now, f) => { const g = el('div', 'take'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', label); for (const [v, text] of list) { const b = button(text, () => { const i = [...g.children].indexOf(b), at = [...box.querySelectorAll('.take')].indexOf(g); f(v); box.querySelectorAll('.take')[at].children[i].focus(); }); b.setAttribute('aria-pressed', v === now); g.append(b); } return g; };
  const menu = (label, list, now, f) => { const l = el('label', '', label + ' '), s = el('select'); for (const [k, text] of list) { const o = el('option', '', text); o.value = k; s.append(o); } s.value = now; s.onchange = () => { const at = [...box.querySelectorAll('select')].indexOf(s); f(s.value); box.querySelectorAll('select')[at].focus(); }; l.append(s); return l; };
  return { pick, menu };
}
const pressKey = async m => { const c = await Apolo.sound(); Apolo.strike(c.destination, m, c.currentTime, .6); };
function explore(box) {
  if (tone) tone.stop(); store.set('scale', look); box.textContent = '';
  const again = change => { Object.assign(look, change); explore(box); }, K = S.KINDS[look.kind], name = S.tonic(look.pc, look.kind), { pick, menu: pull } = controls(box);
  const menu = (label, now, not, f) => pull(label, Object.entries(S.KINDS).filter(([k]) => k !== not).map(([k, q]) => [k, tx(q.long)]), now, f);
  const top = el('div', 'bar'); top.append(menu(w().kind, look.kind, '', k => again({ kind: k, vs: S.KINDS[k].vs })), pick(w().from, Array.from({ length: 12 }, (_, i) => [i, tonicName(S.tonic(i, look.kind))]), look.pc, pc => again({ pc })));
  const title = el('h3', '', cap(scaleName(name, look.kind))), fig = el('div', 'fig'), board = el('div', 'keys'); box.append(top, title, fig, board);
  const steps = drawScale(fig, name, look.kind, look.hand);
  const kb = Apolo.keyboard(board, { lo: look.hand === 'r' ? 60 : 36, hi: look.hand === 'l' ? 65 : 84, onKey: pressKey }); kb.paint(handsOf(look.hand).flatMap(h => S.build(name, look.kind, h).up.map(n => key(n).midi)));
  const act = el('div', 'bar'), hear = button(w().hear, () => listen(steps, hear)); act.append(hear, button(w().playIt, () => start('scale', { name, kind: look.kind }), 'main'), button(w().inTempo, () => start('tempo', { name, kind: look.kind })), pick(w().input, Object.entries(w().hands), look.hand, hand => again({ hand }))); box.append(act);
  box.append(el('p', '', tx(K.about))); const small = [S.fingers(name, look.kind, 'r') && w().fingerNote, look.hand === 'b' && w().bothNote].filter(Boolean); if (small.length) box.append(el('p', 'small', small.join(' ')));
  const facts = el('dl', 'facts'), fact = (a, b) => facts.append(el('dt', '', a), el('dd', '', b));
  fact(w().degrees, S.formula(K.semis).join('  ') + (K.down ? ` (${w().goingUp})` : '')); fact(w().pattern, S.steps(K.semis).map(s => [w().half, w().whole, w().wide][s - 1]).join(', ') + (K.down ? ` (${w().goingUp})` : ''));
  const p = S.parent(name, look.kind); if (p) fact(w().same, scaleName(p, 'major')); box.append(facts);
  // the comparison keeps the first note, so only the colour changes
  const vs = el('div', 'bar'), fig2 = el('div', 'fig'), V = S.KINDS[look.vs]; vs.append(menu(w().versus, look.vs, look.kind, k => again({ vs: k }))); box.append(vs, fig2);
  const other = drawScale(fig2, name, look.vs, look.hand === 'b' ? 'r' : look.hand), hear2 = button(w().hear, () => listen(other, hear2)); vs.append(hear2);
  const a = S.build(name, look.kind).up, b = S.build(name, look.vs).up, diff = a.map((n, i) => i).filter(i => key(a[i]).midi !== key(b[i]).midi);
  for (const i of diff) for (const s of [steps[i], other[i]]) if (s) s.heads.forEach(h => h.classList.add('differs'));
  box.append(el('p', '', cap(diff.map(i => w().differs(w().ord[i], spell(a[i]), spell(b[i]))).join('. ')) + '.' + (K.down || V.down ? ` (${cap(w().goingUp)}.)` : '')));
}

// ---------- circle of fifths ----------
const near = { sign: 0, ...store.get('circle', {}) };
const inBoth = f => ['en', 'pt'].map(l => { const was = Apolo.lang; Apolo.lang = l; try { return f(W[l], l === 'pt' ? 1 : 0); } finally { Apolo.lang = was; } });
const vexKey = n => n[0].toUpperCase() + n.slice(1);
function exploreCircle(box) {
  if (tone) tone.stop(); store.set('circle', near); box.textContent = '';
  const at = S.CIRCLE[near.sign] || S.CIRCLE[0], ring = el('div', 'circle'), side = el('div'), both = el('div', 'page'); ring.setAttribute('role', 'group'); ring.setAttribute('aria-label', w().circle);
  S.CIRCLE.forEach((c, i) => {
    const a = i * Math.PI / 6 - Math.PI / 2, b = button('', () => { near.sign = i; exploreCircle(box); box.querySelectorAll('.circle button')[i].focus(); }); b.append(el('strong', '', tonicName(c.major)), el('span', '', scaleName(c.minor, 'minor').split(' ')[0] + ' m'));
    b.setAttribute('aria-label', `${scaleName(c.major, 'major')}, ${keyName(c.minor, 'minor')}`); b.setAttribute('aria-pressed', c === at); b.style.left = 50 + 40 * Math.cos(a) + '%'; b.style.top = 50 + 40 * Math.sin(a) + '%'; ring.append(b);
  });
  ring.append(el('p', 'mid', at.sharps ? Math.abs(at.sharps) + (at.sharps > 0 ? ' ♯' : ' ♭') : '0'));
  side.append(el('h3', '', cap(scaleName(at.major, 'major')))); const fig = el('div', 'fig'); side.append(fig);
  const steps = Apolo.staff(fig, [{ r: row(S.build(at.major, 'major').up.map(k => k[0] + k.at(-1))) }], { time: '8/4', showTime: false, barWidth: 300, keySig: vexKey(at.major) }) || [];
  const real = S.build(at.major, 'major').up; steps.forEach((s, i) => { s.sounds = [[key(real[i]).midi, 1]]; s.midis = [key(real[i]).midi]; });
  const hear = button(w().hearScale, () => listen(steps, hear, w().hearScale)), facts = el('dl', 'facts'), fact = (a, b) => facts.append(el('dt', '', a), el('dd', '', b));
  fact(w().signature, at.signs.length ? at.signs.map(n => spell(n + 4)).join(', ') : w().noSigns); fact(w().relative, cap(keyName(at.minor, 'minor'))); side.append(facts, hear); both.append(ring, side); box.append(both);
}

// ---------- chords ----------
const chordLook = { pc: 0, type: 'maj', inv: 0, hand: 'r', key: 0, kind: 'major', size: 0, path: 0, ...store.get('chord', {}) };
if (!C.TYPES[chordLook.type]) chordLook.type = 'maj'; if (!S.KINDS[chordLook.kind]) chordLook.kind = 'major'; if (!C.PATHS[chordLook.path]) chordLook.path = 0;
const chordName = (n, type) => w().name(tonicName(n), tx(C.TYPES[type].name)), chordSign = (n, type) => vexKey(n).replace('b', '♭').replace('#', '♯') + C.TYPES[type].sign;
const stack = keys => keys.join('+'), tagOf = h => h === 'l' ? 'b:' : 't:';
const roots = type => Array.from({ length: 12 }, (_, i) => [i, tonicName(C.root(i, type))]), handPick = (pick, now, f) => pick(w().input, Object.entries(w().hands).slice(0, 2), now, f);
function exploreChords(box) {
  if (tone) tone.stop(); const l = topic, types = l.chords; if (!types.includes(chordLook.type)) chordLook.type = types[0]; const T = C.TYPES[chordLook.type]; if (chordLook.inv >= T.semis.length) chordLook.inv = 0;
  store.set('chord', chordLook); box.textContent = ''; const { pick, menu } = controls(box), again = c => { Object.assign(chordLook, c); exploreChords(box); }, { type, inv, hand } = chordLook, name = C.root(chordLook.pc, type), keys = C.build(name, type, inv, hand);
  const top = el('div', 'bar'), fig = el('div', 'fig'), board = el('div', 'keys'), act = el('div', 'bar');
  top.append(menu(w().type, types.map(k => [k, cap(tx(C.TYPES[k].name))]), type, v => again({ type: v })), pick(w().root, roots(type), chordLook.pc, pc => again({ pc })), pick(w().position, T.semis.map((_, i) => [i, w().positions[i]]), inv, v => again({ inv: v })));
  box.append(top, el('h3', '', cap(chordName(name, type)) + (inv ? `, ${w().positions[inv].toLowerCase()}` : '')), fig, board, act);
  const steps = Apolo.staff(fig, [{ [hand]: row(keys) + ` x:q ${stack(keys)}:h` }], { time: keys.length + 3 + '/4', showTime: false, barWidth: 300 }) || [];
  Apolo.keyboard(board, { lo: hand === 'r' ? 53 : 41, hi: hand === 'r' ? 89 : 77, onKey: pressKey }).paint(keys.map(k => key(k).midi));
  const hear = button(w().hear, () => listen(steps, hear)); act.append(hear, button(w().playIt, () => start('play', { title: cap(chordName(name, type)), items: [...T.semis.keys(), 0].map((i, n, all) => tagOf(hand) + stack(n === all.length - 1 ? C.build(name, type, 0, hand) : C.build(name, type, i, hand))) }), 'main'), handPick(pick, hand, v => again({ hand: v })));
  box.append(el('p', '', tx(T.about))); const facts = el('dl', 'facts'), fact = (a, b) => facts.append(el('dt', '', a), el('dd', '', b));
  fact(w().notes, keys.map(spell).join(', ')); fact(w().symbol, chordSign(name, type) + (inv ? '/' + vexKey(keys[0].slice(0, -1)).replace('b', '♭').replace('#', '♯') : '')); box.append(facts);
}
/** A row of chords with their names, a way to hear each one, and one to play them all. */
function chordRow(box, list, hand, title, pick, again) {
  const fig = el('div', 'fig'), names = el('div', 'bar chords'), act = el('div', 'bar'), dur = ':q'; box.append(el('h3', '', title), fig, names, act);
  const steps = Apolo.staff(fig, [{ [hand]: list.map(c => stack(c.keys) + dur).join(' ') }], { time: '8/4', showTime: false, barWidth: 300, under: { [hand]: list.map(c => c.roman) } }) || [];
  list.forEach((c, i) => { const b = button('', () => { listen([{ ...steps[i], sounds: steps[i].sounds.map(q => [q[0], 2]) }], b, ''); label(); }), label = () => b.replaceChildren(el('span', '', c.roman), el('strong', '', chordSign(c.root, c.type))); label(); b.setAttribute('aria-label', `${c.roman}, ${chordName(c.root, c.type)}`); b.addEventListener('click', () => setTimeout(label, 1900)); names.append(b); });
  const hear = button(w().hear, () => listen(steps.map((s, i) => ({ ...s, at: i * 2, sounds: s.sounds.map(q => [q[0], 2]) })), hear)); act.append(hear, button(w().playIt, () => start('play', { title, items: list.map(c => tagOf(hand) + stack(c.keys)), under: list.map(c => c.roman) }), 'main'), handPick(pick, hand, v => again({ hand: v })));
}
function exploreHarmony(box) {
  if (tone) tone.stop(); store.set('chord', chordLook); box.textContent = ''; const { pick, menu } = controls(box), again = c => { Object.assign(chordLook, c); exploreHarmony(box); }, { kind, hand } = chordLook, name = S.tonic(chordLook.key, kind), top = el('div', 'bar');
  top.append(menu(w().kind, Object.entries(S.KINDS).map(([k, q]) => [k, tx(q.long)]), kind, v => again({ kind: v })), pick(w().from, Array.from({ length: 12 }, (_, i) => [i, tonicName(S.tonic(i, kind))]), chordLook.key, v => again({ key: v })), pick(w().size, w().sizes.map((x, i) => [i, x]), chordLook.size, v => again({ size: v }))); box.append(top);
  chordRow(box, C.inScale(name, kind, !!chordLook.size, hand), hand, w().chordsOf(scaleName(name, kind)), pick, again);
}
function explorePaths(box) {
  if (tone) tone.stop(); store.set('chord', chordLook); box.textContent = ''; const { pick, menu } = controls(box), again = c => { Object.assign(chordLook, c); explorePaths(box); }, p = C.PATHS[chordLook.path], name = S.tonic(chordLook.key, p.kind), top = el('div', 'bar');
  top.append(menu(w().progression, C.PATHS.map((x, i) => [i, x.name]), chordLook.path, v => again({ path: +v })), pick(w().keyOf, Array.from({ length: 12 }, (_, i) => [i, tonicName(S.tonic(i, p.kind))]), chordLook.key, v => again({ key: v }))); box.append(top);
  chordRow(box, C.path(name, p, chordLook.hand), chordLook.hand, `${p.name}, ${keyName(name, p.kind === 'harmonic' ? 'minor' : 'major')}`, pick, again); box.append(el('p', '', tx(p.about)));
}
/** Chords for the "play" exercise of a chord topic. */
function chordRound(l) {
  const h = chordLook.hand, tag = tagOf(h);
  if (l.moves) { const old = l.lastMove, m = choose(l.moves.filter(x => x !== old)); l.lastMove = m; return { title: tx(m.title), items: m.items, under: m.under }; }
  if (l.harmony) { const n = S.tonic(rnd(12), 'major'), list = C.inScale(n, 'major', false, h); return { title: w().chordsOf(scaleName(n, 'major')), items: list.map(c => tag + stack(c.keys)), under: list.map(c => c.roman) }; }
  if (l.paths) { const p = choose(C.PATHS), n = S.tonic(rnd(12), p.kind), list = C.path(n, p, h); return { title: `${p.name}, ${keyName(n, p.kind === 'harmonic' ? 'minor' : 'major')}`, items: list.map(c => tag + stack(c.keys)), under: list.map(c => c.roman) }; }
  const items = []; while (items.length < 5) { const type = choose(l.chords), q = tag + stack(C.build(C.root(rnd(12), type), type, l.inversions ? rnd(3) : 0, h)); if (q !== items.at(-1)) items.push(q); }
  return { items };
}

// ---------- exercises ----------
const rnd = n => Math.floor(Math.random() * n);
function start(kind, given, guided) {
  halt(); input = store.get('input', 'mic'); run = { fixed: !!given, guided, veil: kind === 'echo' || kind === 'build', told: kind, kind: ['scale', 'echo', 'build', 'drill'].includes(kind) ? 'play' : kind, scale: kind === 'scale' || kind === 'tempo', given, topic, i: 0, first: true, good: 0, over: false };
  $('l-lesson').hidden = true; $('l-run').hidden = false; $('l-answers').replaceChildren(); $('l-keys').hidden = true; $('l-meter').hidden = true; say(null); scrollTo(0, 0);
  $('l-title').textContent = tx(topic.title) + ': ' + (kind === 'check' ? w().check : w().ex[kind]);
  if (run.scale) { const k = given ? given.kind : choose(topic.kinds); run.given = given || { kind: k, name: S.tonic(Math.floor(Math.random() * 12), k) }; $('l-title').textContent = cap(scaleName(run.given.name, run.given.kind)); }
  if (kind === 'play' && (topic.chords || topic.harmony || topic.paths || topic.moves)) { if (!given) run.given = chordRound(topic); if (run.given.title) $('l-title').textContent = run.given.title; }
  if (kind === 'exam') $('l-title').textContent = `${courseName(course)}: ${w().ex.exam}`;
  if (kind === 'drill') { const at = given ? given.at : Math.max(0, topic.drills.findIndex((q, i) => drillOf(topic, i).hits < 2)), d = topic.drills[at]; run.given = { at }; run.drill = d; run.bpm = given && given.bpm || Math.min(d.to, drillOf(topic, at).now || d.bpm); $('l-title').textContent = tx(d.title); }
  if (kind === 'build') { Object.assign(run, buildRound(topic)); } if (kind === 'echo') run.made = echoRound(topic);
  if (kind === 'tempo' || kind === 'drill') readyTempo(); else if (run.kind === 'name' || run.kind === 'play') startNotes(); else if (kind === 'rhythm') newRhythm(); else startQuestions();
}
function tools(...list) { $('l-tools').replaceChildren(button(w().back, show), ...list); }
function chooseInput(again) {
  const g = el('div', 'take'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', w().input);
  for (const [k, label] of [['mic', w().mic], ...(Apolo.midi.can ? [['midi', w().midi]] : []), ['screen', w().screen]]) { const b = button(label, () => { if (input === k) return; input = k; store.set('input', k); again(); }); b.setAttribute('aria-pressed', input === k); g.append(b); }
  return g;
}
function chooseHand(again) {
  const g = el('div', 'take'); g.setAttribute('role', 'group');
  const box = run.scale ? look : chordLook, save = run.scale ? 'scale' : 'chord';
  for (const [k, label] of Object.entries(w().hands).slice(0, run.scale ? 3 : 2)) { const b = button(label, () => { if (box.hand === k) return; box.hand = k; store.set(save, box); again(); }); b.setAttribute('aria-pressed', box.hand === k); g.append(b); }
  return g;
}
async function openMic(f) {
  const me = run; $('l-meter').hidden = false; $('l-meter').firstElementChild.style.width = 0; say(() => w().opening);
  try { const ok = await Apolo.mic.start(ev => { if (run === me && !me.over) f(ev); }, { onLevel: v => { $('l-meter').firstElementChild.style.width = v + '%'; } }); return ok && run === me && !me.over; }
  catch (e) { if (run === me) say(() => e.message === 'NoMidiError' || e.name === 'NoMidiError' || input === 'midi' ? w().noMidi : w().denied); return false; }
}
/** What to build on the keyboard with no score to read: intervals, scales or chords of this topic. */
function buildRound(l) {
  const made = [], prompts = [], open = [], roots = [];
  const add = (q, f, seen, root) => { if (seen) open.push(made.length); roots.push(root ? key(root).midi : null); made.push(q); prompts.push(f); };
  if (l.intervals) for (let i = 0; i < 4; i++) { const [a, b, v] = makeInterval(); add('t:' + a, () => w().buildStart(spell(a)), true); add('t:' + b, () => w().buildUp(spell(a), tx(v.name).toLowerCase())); }
  else if (l.kinds) { const k = choose(l.kinds), n = S.tonic(rnd(12), k); S.build(n, k).up.forEach((x, i) => add('t:' + x, () => w().buildScale(scaleName(n, k)), !i, i ? null : x)); }
  else while (made.length < 5) { const type = choose(l.chords), n = C.root(rnd(12), type), inv = l.inversions ? rnd(3) : 0, keys = C.build(n, type, inv), q = 't:' + stack(keys); if (q !== made.at(-1)) add(q, () => w().buildChord(chordName(n, type) + (inv ? `, ${w().positions[inv].toLowerCase()}` : '')), false, keys[(keys.length - inv) % keys.length]); }
  return { made, prompts, open, roots };
}
/** A short pattern under five fingers, longer as the learner gets reliable. */
function echoRound(l) { const row = l.echo, n = 3 + Math.round(share(l, 'play') * 2); let i = rnd(row.length); const out = [row[i]]; while (out.length < n) { let d; do { d = choose([-2, -1, -1, 0, 1, 1, 2]); } while (i + d < 0 || i + d >= row.length); i += d; out.push(row[i]); } return out.map(k => (key(k).midi < 60 ? 'b:' : 't:') + k); }
async function playEcho() {
  const me = run; Apolo.mic.stop(); if (tone) tone.stop(); say(() => w().echoHow(saidOf(me.items[0])));
  await new Promise(done => Apolo.play(me.steps.map((s, i) => ({ at: i, sounds: s.sounds })), .6, { onEnd: done }).then(p => { tone = { button: null, stop: p.stop }; if (run !== me) p.stop(); })); tone = null;
  if (run !== me || me.over) return; if (input !== 'screen' && !await openMic(hearNote)) return; say(() => w().echoNow);
}
const choose = list => list[Math.floor(Math.random() * list.length)];
// An item is what is played at one moment: "t:c4", a chord "t:c4+e4+g4", or both hands "t:c4&b:c3".
const partsOf = q => q.split('&').map(p => ({ clef: p[0], keys: p.slice(2).split('+') })), midisOf = q => partsOf(q).flatMap(p => p.keys.map(k => key(k).midi));
const midiOf = q => midisOf(q)[0], saidOf = q => partsOf(q)[0].keys.map(spell).join(' – ');

/** Eight notes. Notes that were missed before come up more often, and the same note never comes twice in a row. */
function pickNotes(l) {
  const miss = of(l.id).miss, out = [];
  if (run && run.scale) { const rows = handsOf(look.hand).map(h => { const { up, down } = S.build(run.given.name, run.given.kind, h); return [...up, ...down].map(n => tagOf(h) + n); }); return rows[0].map((_, i) => rows.map(x => x[i]).join('&')); }
  if (run && run.drill) return run.drill.items; if (run && run.made) return run.made;
  if (run && run.given && run.given.items) return run.given.items;
  if (l.intervals) { while (out.length < 8) { const p = makeInterval(); if (p[0] !== out.at(-1)) out.push('t:' + p[0], 't:' + p[1]); } return out; }
  if (l.melody) {
    // steps and small skips, half on each staff, the way a simple piece moves
    const low = ['g2', 'a2', 'b2', 'c3', 'd3', 'e3', 'f3', 'g3', 'a3', 'b3', 'c4'], high = ['c4', 'd4', 'e4', 'f4', 'g4', 'a4', 'b4', 'c5', 'd5', 'e5', 'f5', 'g5'];
    const walk = (row, p, tag) => { let i = 2 + Math.floor(Math.random() * (row.length - 4)); return Array.from({ length: 4 }, () => { const n = tag + row[i]; let d; do { d = [-2, -1, -1, 1, 1, 2][Math.floor(Math.random() * 6)]; } while (i + d < 0 || i + d >= row.length); i += d; return n; }); };
    const parts = [walk(high, 0, 't:'), walk(low, 0, 'b:')]; return (Math.random() < .5 ? parts : parts.reverse()).flat();
  }
  // one staff per round keeps the page easy to read
  const clefs = [...new Set(l.notes.map(n => n[0]))], weight = c => l.notes.filter(n => n[0] === c).reduce((a, n) => a + 1 + (miss[n] || 0), 0) / l.notes.filter(n => n[0] === c).length;
  const c = clefs.length < 2 ? clefs[0] : Math.random() * (weight(clefs[0]) + weight(clefs[1])) < weight(clefs[0]) ? clefs[0] : clefs[1], pool = l.notes.filter(n => n[0] === c);
  while (out.length < 8) {
    const can = pool.filter(n => n !== out.at(-1)), sum = can.reduce((a, n) => a + 1 + (miss[n] || 0), 0); let r = Math.random() * sum;
    out.push(can.find(n => (r -= 1 + (miss[n] || 0)) <= 0) || can[0]);
  }
  return out;
}
function barsOf(items, per) {
  const dur = ':' + ({ 2: '8', 3: '8t', 4: '16' }[per] || 'q'), part = (q, c) => partsOf(q).find(p => p.clef === c), hand = (c, some) => some.map(q => part(q, c) ? part(q, c).keys.join('+') + dur : 'x' + dur).join(' '), bars = [], has = c => items.some(q => part(q, c));
  for (let i = 0; i < items.length; i += 8) { const some = items.slice(i, i + 8), bar = {}; if (has('t')) bar.r = hand('t', some); if (has('b')) bar.l = hand('b', some); bars.push(bar); }
  return bars;
}
/** The technique exercises of a lesson: what each is for, the score with its fingers, and the speeds. */
function drawDrills(box, l) {
  const s = el('section', 'extra drills'); s.append(el('h3', '', w().ex.drill), el('p', 'small', w().drillRule)); box.append(s);
  l.drills.forEach((d, i) => {
    const g = drillOf(l, i), fig = el('div', 'fig'), line = el('p', 'small', w().drillFacts(d.bpm, d.to, g.best)); s.append(el('h4', '', (g.hits > 1 ? '✓ ' : '') + tx(d.title)), el('p', '', tx(d.goal)), fig, line, button(w().practise, () => start('drill', { at: i })));
    Apolo.staff(fig, barsOf(d.items, d.per), { time: '8/4', showTime: false, barWidth: 300, under: d.under || null });
  });
}
function drawRow() {
  const box = $('l-sheet'); box.textContent = ''; box.className = '';
  const has = c => run.items.some(q => partsOf(q).some(p => p.clef === c)), bars = barsOf(run.items, run.drill && run.drill.per);
  const under = run.drill ? run.drill.under || null : run.scale ? fingersFor(run.given.name, run.given.kind, look.hand, true) : run.given && run.given.under ? { [has('t') ? 'r' : 'l']: run.given.under } : null;
  run.steps = Apolo.staff(box, bars, { time: '8/4', showTime: false, barWidth: 300, under }) || [];
  addMarks(box); if (run.veil && !run.over) run.steps.forEach((s, i) => { if (i >= run.i && !(run.open || [0]).includes(i)) s.heads.forEach(h => { h.style.opacity = 0; }); });
}
function addMarks(box) { run.steps.forEach(s => { s.mark = el('span', 'mark'); s.mark.style.left = s.x + 'px'; s.mark.style.top = s.top + 'px'; box.append(s.mark); }); }
const GLYPH = { right: '✓', wrong: '✕', next: '▾', missed: '–', unsure: '?', early: '‹', late: '›' };
function setMark(s, state, sign) {
  s.state = state; s.sign = sign; s.mark.className = 'mark ' + (state || ''); s.mark.textContent = GLYPH[sign || state] || '';
  if (state) { s.mark.setAttribute('role', 'img'); s.mark.setAttribute('aria-label', sign ? w()[sign] : w().state[state]); }
  s.heads.forEach(h => h.setAttribute('class', 'vf-stavenote ' + (['right', 'wrong', 'missed', 'unsure'].includes(state) ? state : '')));
}
async function startNotes() {
  const me = run; me.i = 0; me.good = 0; me.first = true; me.wait = 0; me.items = pickNotes(me.topic); drawRow();
  if (me.kind === 'name') { tools(); ask(); return; }
  const redo = () => me.veil ? start(me.told) : me.scale ? start('scale', me.given) : start('play', me.given && me.fixed ? me.given : undefined, me.guided);
  tools(chooseInput(redo), ...(me.scale || me.given && !me.fixed && !me.topic.moves ? [chooseHand(redo)] : []), ...(me.told === 'echo' ? [button(w().hearAgain, playEcho)] : []), button(w().skip, reveal));
  showKeys(m => { if (run === me && input === 'screen') answer(m); });
  if (input !== 'screen' && me.told !== 'echo' && !await openMic(hearNote)) return;
  ask(); if (me.told === 'echo') playEcho();
}
function showKeys(f) {
  const all = run.items.flatMap(midisOf); $('l-keys').hidden = false;
  keys = Apolo.keyboard($('l-keys'), { lo: Math.min(48, ...all.map(m => m - m % 12)), hi: Math.max(84, ...all.map(m => m + (12 - m % 12) % 12)), onKey: m => { f(m); if (!Apolo.mic.on) pressKey(m); } });
}
function ask() {
  const me = run; if (me.i >= me.items.length) return endNotes();
  me.first = true; me.shown = false; me.held = new Set(); me.vague = 0; setMark(me.steps[me.i], 'next'); if (keys) keys.paint(me.guided ? midisOf(me.items[me.i]) : me.roots && me.roots[me.i] !== null ? [me.roots[me.i]] : []);
  const s = me.steps[me.i]; me.asked = performance.now(); if (me.guided) { me.first = false; say(() => w().guidedHow); return; } if (me.prompts) { say(me.prompts[me.i]); return; } if (me.told === 'echo') { if (me.i) say(() => w().echoNow); return; } if (me.kind === 'play') { const many = partsOf(me.items[me.i])[0].keys.length > 1; say(() => many ? w().playChord : w().playThis); return; }
  say(() => w().which);
  const q = me.items[me.i].slice(2), k = key(q); let options;
  if (me.topic.notes.some(n => /:[a-g][#b]\d$/.test(n))) {
    // nearby names: same letter with another sign, and the neighbours
    const letters = 'cdefgab', at = letters.indexOf(k.letter), plain = k.letter, others = [plain, plain + '#', plain + 'b', letters[(at + 1) % 7], letters[(at + 6) % 7]].map(x => x + '4').filter(x => spell(x) !== spell(q));
    options = shuffle([q, ...shuffle(others).slice(0, 3)]);
  } else options = [...'cdefgab'].map(x => x + '4');
  $('l-answers').replaceChildren(...options.map(o => button(spell(o), () => { if (me.wait > performance.now()) return; if (spell(o) === spell(q)) accept(); else miss(); })));
}
function hearNote(ev) {
  const me = run; if (me.i >= me.items.length || Apolo.now() - (me.last || 0) < .12) return;
  const want = midisOf(me.items[me.i]), j = ApoloListen.judgeChord(ev, want);
  if (j.status === 'right') return accept();
  // what was just accepted can be heard twice while it rings; that is not a try at the next one
  if (me.i && Apolo.now() - (me.last || 0) < .6 && ApoloListen.judgeChord(ev, midisOf(me.items[me.i - 1])).status === 'right') return;
  if (j.status === 'unsure') { if (want.length > 1 && ++me.vague > 1) return accept(true); say(() => w().unsure); return; }   // thick chords can stay unclear: go on, without counting it
  if (want.length > 1 && !j.extra.length && j.missing.length && j.missing.length < want.length) return miss([], j.missing);
  miss(want.length > 1 ? ev.notes.filter(n => n.s > .5 || want.includes(n.midi)).map(n => n.midi) : [ev.notes[0].midi]);
}
/** A key pressed on the screen. The notes of a chord can come one by one. */
function answer(m) {
  const me = run; if (me.over || me.i >= me.items.length) return; const want = midisOf(me.items[me.i]);
  if (!want.includes(m)) return miss([m]);
  me.held.add(m); if (want.every(x => me.held.has(x))) accept(); else keys.paint([...(me.shown || me.guided ? want : me.roots && me.roots[me.i] !== null ? [me.roots[me.i]] : []), ...me.held]);
}
function accept(vague) {
  const me = run; if (me.over || me.i >= me.items.length) return; const item = me.items[me.i];
  if (me.first && !vague) { record(me.topic, me.kind, true, me.topic.notes && item, performance.now() - me.asked); me.good++; }
  me.steps[me.i].heads.forEach(h => { h.style.opacity = ''; }); if (me.guided) me.good++;
  setMark(me.steps[me.i], vague && me.first ? 'unsure' : me.first || me.guided ? 'right' : 'wrong'); me.last = me.kind === 'play' && Apolo.mic.on ? Apolo.now() : 0; me.i++; say(() => w().right); ask();
}
function miss(heard, silent) {
  const me = run; if (me.over || me.i >= me.items.length) return; const item = me.items[me.i], want = midisOf(item);
  if (me.first) { record(me.topic, me.kind, false, me.topic.notes && item); me.first = false; }
  if (me.kind === 'name') { setMark(me.steps[me.i], 'wrong'); say(() => w().notRight(saidOf(item))); me.wait = performance.now() + 1400; me.i++; me.timer = setTimeout(() => { if (run === me && !me.over) ask(); }, 1400); return; }
  if (keys) keys.paint([...(me.shown || me.guided ? want : []), ...me.held], heard.filter(m => !want.includes(m)));
  if (me.veil && !me.shown) return say(() => w().notYet);
  if (silent) return say(() => w().silent(silent.map(nameOf).join(', ')));
  heard = [...heard].sort((a, b) => a - b); say(() => want.length === 1 && (heard[0] - want[0]) % 12 === 0 ? w().octave(saidOf(item)) : w().played([...new Set(heard.map(nameOf))].join(' – '), saidOf(item)));
}
function reveal() {
  const me = run; if (!me.items || me.i >= me.items.length) return;
  if (me.first) { record(me.topic, me.kind, false, me.topic.notes && me.items[me.i]); me.first = false; }
  me.shown = true; const q = me.items[me.i]; keys.paint(midisOf(q)); me.steps[me.i].heads.forEach(h => { h.style.opacity = ''; }); say(() => w().shown(saidOf(q)));
}
function endNotes() {
  const me = run; Apolo.mic.stop(); $('l-meter').hidden = true; $('l-answers').replaceChildren(); if (keys) keys.paint(); say(() => me.guided ? w().guidedDone : w().done(me.good, me.items.length)); finished();
  if (me.guided) return tools(...today(), button(w().guided, () => start('play', undefined, true)), button(w().free, () => start('play'), 'main')); if (me.veil) return tools(...today(), ...next(), button(w().more, () => start(me.told), 'main'));
  if (me.scale || me.fixed) tools(...today(), button(w().again, () => start(me.scale ? 'scale' : me.kind, me.given)), button(me.scale ? w().ex.scale : w().more, () => start(me.scale ? 'scale' : me.kind), 'main')); else tools(...today(), ...next(), button(w().more, () => start(me.kind), 'main'));
}

// ---------- a scale in tempo ----------
let pace = store.get('pace', 80);
function readyTempo() { const me = run; me.items = pickNotes(me.topic); drawRow(); showKeys(m => tapTempo(m)); say(() => w().tempoHow); if (me.drill) say(() => tx(me.drill.goal) + ' ' + w().bpmNow(me.bpm, me.drill.to)); tempoTools(button(w().begin, playTempo, 'main')); }
function tempoTools(...first) {
  const me = run, D = me.drill;
  if (D) {
    const again = (at, bpm) => start('drill', { at, bpm }), menu = (label, list, now, f) => { const l = el('label', '', label + ' '), s = el('select'); for (const [v, text] of list) { const o = el('option', '', text); o.value = v; s.append(o); } s.value = now; s.onchange = () => f(+s.value); l.append(s); return l; }, steps = [...new Set([...Array.from({ length: 40 }, (_, i) => 40 + i * 4).filter(b => b <= D.to), me.bpm, D.to])].sort((a, b) => a - b);
    const hear = button(w().hear, () => listen(me.steps.map((s, i) => ({ ...s, at: i, sounds: s.sounds.map(q => [q[0], 1]) })), hear, w().hear, 60 / me.bpm / (D.per || 1)));
    return tools(...first, hear, menu(w().bpm, steps.map(b => [b, '♩ = ' + b]), me.bpm, b => again(me.given.at, b)), ...(me.topic.drills.length > 1 ? [menu(w().ex.drill, me.topic.drills.map((q, i) => [i, (drillOf(me.topic, i).hits > 1 ? '✓ ' : '') + tx(q.title)]), me.given.at, i => again(i))] : []), chooseInput(() => again(me.given.at, me.bpm)));
  }
  const speed = el('label', '', w().bpm + ' '), pick = el('select'); for (const b of [50, 60, 72, 80, 92, 104, 120, 144, 168]) { const o = el('option', '', '♩ = ' + b); o.value = b; pick.append(o); } pick.value = pace; pick.onchange = () => { pace = +pick.value; store.set('pace', pace); }; speed.append(pick);
  const redo = () => start('tempo', me.given); tools(...first, speed, chooseInput(redo), chooseHand(redo));
}
/** A key on the screen counts as a perfectly clear strike. */
function tapTempo(m) { const me = run; if (!me || !me.strikes || input !== 'screen') return; const strength = new Float32Array(128); strength[m] = 1; me.strikes.push({ notes: [{ midi: m, s: 1 }], strength, at: Apolo.now(), time: Apolo.now() }); }
async function playTempo() {
  const old = run; halt(); const me = run = { ...old, over: false, strikes: [] }, per = me.drill && me.drill.per || 1, unit = 60 / (me.drill ? me.bpm : pace) / per, bar = (me.drill && me.drill.bar || 4) * per, count = bar, total = me.items.length; drawRow(); tools(); $('l-answers').replaceChildren();
  const lamp = el('div', 'lamps'); for (let i = 0; i < bar / per; i++) lamp.append(el('i')); $('l-answers').append(lamp);
  if (input !== 'screen' && !await openMic(ev => me.strikes.push(ev))) { if (run === me) tempoTools(button(w().begin, playTempo, 'main')); return; }
  await Apolo.sound(); say(() => w().ready);
  me.beat = await Apolo.beat({ seconds: unit, lead: .5, strong: i => i % bar === 0, sound: i => i % per === 0 && (i < count || (phones || input !== 'mic') && i < count + total), onBeat: i => {
    if (run !== me || me.over) return; [...lamp.children].forEach((d, k) => d.classList.toggle('lit', k === Math.floor(i % bar / per))); if (i === count) say(() => w().go);
    me.steps.forEach((s, k) => { s.mark.className = 'mark' + (k === i - count ? ' next' : ''); s.mark.textContent = k === i - count ? '▾' : ''; });
  } });
  if (run !== me || me.over) { me.beat.stop(); return; }
  me.zero = me.beat.t0 + count * unit; me.timer = setTimeout(() => { if (run === me && !me.over) endTempo(unit); }, (me.zero + total * unit + .45 - Apolo.now()) * 1000);
}
function endTempo(unit) {
  const me = run; me.beat.stop(); Apolo.mic.flush(); Apolo.mic.stop(); $('l-meter').hidden = true; $('l-answers').replaceChildren(); me.steps.forEach(s => setMark(s, null));
  const strikes = me.strikes.filter(e => e.at > me.zero - unit * .5); me.strikes = null; tempoTools(button(w().again, playTempo, 'main'), ...today()); if (!strikes.length) return say(() => w().nothing);
  const { marks } = ApoloListen.align(strikes, me.items.map(q => { const m = midisOf(q); m.octaves = m.length > 1; return m; }), true), late = marks.map((m, i) => m.event < 0 ? null : strikes[m.event].at - me.zero - i * unit), known = late.filter(x => x !== null).sort((a, b) => a - b);
  // the device adds a steady delay, so timing is measured from the middle of all the gaps
  const shift = Math.max(-.12, Math.min(.35, known[known.length >> 1] || 0)), slack = Math.max(.08, Math.min(.16, unit * .2)), n = { right: 0, off: 0, bad: 0, unsure: 0 };
  marks.forEach((m, i) => {
    const s = me.steps[i], gap = late[i] === null ? 0 : late[i] - shift;
    if (m.status === 'wrong' || m.status === 'missed') { n.bad++; setMark(s, m.status); } else if (Math.abs(gap) > slack) { n.off++; setMark(s, 'wrong', gap < 0 ? 'early' : 'late'); } else if (m.status === 'unsure') { n.unsure++; setMark(s, 'unsure'); return; } else { n.right++; setMark(s, 'right'); }
    record(me.topic, 'play', s.state === 'right');
  });
  let more = () => '';
  if (me.drill) {
    const all = of(me.topic.id).drill || (of(me.topic.id).drill = {}), g = all[me.given.at] || (all[me.given.at] = { best: 0, hits: 0 }), D = me.drill, good = n.right >= (me.items.length - n.unsure) * .9 && n.unsure < me.items.length * .25;
    if (good) { g.best = Math.max(g.best, me.bpm); if (me.bpm >= D.to) { g.hits++; g.now = D.to; const h = g.hits; more = () => w().drillHit(h); } else { g.now = Math.min(D.to, me.bpm + Math.max(4, Math.round((D.to - D.bpm) / 6))); const b = g.now; more = () => w().drillUp(b); } } else { g.now = Math.max(40, me.bpm - 6); const b = g.now; more = () => w().drillDown(b); }
    saveProgress(); const was = run; tempoTools(button(w().again, () => start('drill', { at: was.given.at }), 'main'), ...today());
  }
  say(() => w().tempo(n) + more()); finished();
}

// ---------- questions ----------
const makeInterval = () => { let a, b; do { a = choose([...'cdefgab']) + 4; const v = choose(S.INTERVALS); b = S.above(a, v.size, v.semis); if (b) return [a, b, v]; } while (true); };
/** Eight made-up questions for the scales course. Text answers are [English, Portuguese]; `tune` is what is heard. */
function makeQuestions(l, kind) {
  const out = [], seen = new Set();
  while (out.length < 8) {
    if (kind === 'sign') {
      const c = choose(S.CIRCLE), small = Math.random() < .4, of = small ? 'minor' : 'major', id = c.major + of; if (seen.has(id)) continue; seen.add(id); const i = S.CIRCLE.indexOf(c);
      const other = shuffle([1, 2, 3, 9, 10, 11]).slice(0, 3).map(d => S.CIRCLE[(i + d) % 12]); out.push({ dim: 'name', q: inBoth((t, p) => t.whichKey(S.KINDS[of].name[p].replace('natural ', '').replace(' natural', ''))), fig: [{ r: 'x:w' }], keySig: vexKey(c.major), time: '4/4', a: [c, ...other].map(x => inBoth(() => cap(keyName(x[of], of)))) }); continue;
    }
    if (kind === 'degree') {
      const mode = choose(['major', 'major', 'harmonic']), n = S.tonic(rnd(12), mode), all = C.inScale(n, mode), c = all[1 + rnd(6)], id = n + mode + c.degree; if (seen.has(id)) continue; seen.add(id);
      out.push({ dim: 'name', q: inBoth(t => t.whichDegree(c.roman, scaleName(n, mode))), a: [c, ...shuffle(all.filter(x => x !== c)).slice(0, 3)].map(x => inBoth(() => cap(chordName(x.root, x.type)))) }); continue;
    }
    if (l.chords) {
      const type = choose(kind === 'ear' ? l.among : l.chords), n = C.root(rnd(12), type), inv = l.inversions ? rnd(3) : 0, h = kind === 'ear' || Math.random() < .6 ? 'r' : 'l', keys = C.build(n, type, inv, h), id = n + type + inv; if (seen.has(id)) continue; seen.add(id);
      if (kind === 'ear') { out.push({ dim: 'name', q: inBoth(t => t.whichHeard), tune: [{ r: row(keys) + ` x:q ${stack(keys)}:h` }], time: keys.length + 3 + '/4', a: [type, ...shuffle(l.among.filter(x => x !== type)).slice(0, 3)].map(x => C.TYPES[x].name.map(cap)) }); continue; }
      const fig = [{ [h]: stack(keys) + ':w' }];
      if (l.inversions) out.push({ dim: 'name', q: inBoth(t => t.whichPosition), fig, time: '4/4', a: [inv, ...[0, 1, 2].filter(x => x !== inv)].map(x => inBoth(t => t.positions[x])) });
      else { const like = Object.keys(C.TYPES).filter(x => x !== type && C.TYPES[x].semis.length === keys.length && l.id !== 'c-triads' || l.id === 'c-triads' && x !== type && ['maj', 'min'].includes(x)), o = shuffle(like).slice(0, 2).map(x => [n, x]), r2 = C.root((key(n + 4).midi + choose([2, 5, 7, 9])) % 12, type); out.push({ dim: 'name', q: inBoth(t => t.whichChord), fig, time: '4/4', a: [[n, type], ...o, [r2, type]].map(([a, b]) => inBoth(() => `${cap(chordName(a, b))} (${chordSign(a, b)})`)) }); }
      continue;
    }
    if (l.intervals) {
      const [a, b, v] = makeInterval(), near = S.INTERVALS.filter(i => i !== v && Math.abs(i.semis - v.semis) <= 3), id = a + b; if (seen.has(id)) continue; seen.add(id);
      const fig = [{ r: row([a, b]) }]; out.push({ dim: 'name', q: kind === 'ear' ? [W.en.whichHeard, W.pt.whichHeard] : [W.en.whichInterval, W.pt.whichInterval], ...(kind === 'ear' ? { tune: fig } : { fig }), a: [v.name, ...shuffle(near).slice(0, 3).map(i => i.name)] }); continue;
    }
    const k = choose(kind === 'ear' ? l.among : l.kinds), pc = Math.floor(Math.random() * 12), name = S.tonic(pc, k), { up, down } = S.build(name, k), full = [{ r: row(up) }];
    if (kind === 'ear') { out.push({ dim: 'name', q: [W.en.whichHeard, W.pt.whichHeard], tune: S.KINDS[k].down ? [...full, { r: row(down) }] : full, a: [k, ...shuffle(l.among.filter(o => o !== k)).slice(0, 3)].map(o => S.KINDS[o].long) }); continue; }
    const i = (Math.random() < .5 ? choose(S.KINDS[k].mark) : 2 + Math.floor(Math.random() * 6)) - 1, id = name + k + i; if (seen.has(id)) continue; seen.add(id);
    const n = up[i], m = key(n), signs = m.sign === '##' ? ['', '#'] : m.sign === 'bb' ? ['', 'b'] : ['', '#', 'b'].filter(x => x !== m.sign), said = lang => { const was = Apolo.lang; Apolo.lang = lang; const t = W[lang].whichMissing(scaleName(name, k)); Apolo.lang = was; return t; };
    out.push({ dim: 'name', q: [said('en'), said('pt')], fig: [{ r: up.map((x, j) => (j === i ? 'x' : x) + ':q').join(' ') }], full, names: [n, ...signs.map(x => m.letter + x + m.octave)] });
  }
  return out;
}
function startQuestions() {
  const me = run, l = me.topic, quiz = (l.quiz || []).map(q => ({ ...q, dim: 'quiz' })), look = (l.look || []).map(q => ({ ...q, dim: 'name' })), tunes = (l.tunes || []).map(q => ({ ...q, dim: 'name' }));
  const noteQs = () => pickNotes(l).slice(0, 3).map(n => { const q = n.slice(2), others = shuffle([...'cdefgab'].map(x => x + '4').filter(x => spell(x) !== spell(q)).concat(/^[a-g][#b]\d$/.test(q) ? [q[0] + '4'] : [])).slice(0, 2); return { dim: 'name', item: n, q: [W.en.which, W.pt.which], fig: [n[0] === 't' ? { r: q + ':q' } : { l: q + ':q' }], names: [q, ...others] }; });
  if (me.kind === 'exam') {
    const pool = shuffle(LESSONS).flatMap((l, i) => { const own = [...shuffle((l.look || []).concat(l.tunes || [])).slice(0, 1).map(q => ({ ...q, dim: 'name', of: l })), ...shuffle(l.quiz || []).slice(0, 3).map(q => ({ ...q, dim: 'quiz', of: l }))], made = exOf(l).find(e => ['see', 'missing', 'sign', 'chord', 'degree'].includes(e[0])); if (made) own.unshift({ ...makeQuestions(l, made[0])[0], of: l }); return own.map((q, k) => ({ q, k: k * 100 + i })); });
    me.items = pool.sort((a, b) => a.k - b.k).slice(0, 12).map(x => x.q); tools(); return question();
  }
  me.items = ['see', 'ear', 'missing', 'sign', 'chord', 'degree'].includes(me.kind) ? makeQuestions(l, me.kind) : me.kind === 'quiz' ? shuffle(quiz) : me.kind === 'look' ? shuffle(look) : me.kind === 'tunes' ? shuffle(tunes) : [...(l.look ? shuffle(look).slice(0, 3) : l.notes ? noteQs() : l.tunes ? shuffle(tunes).slice(0, 3) : l.paths || !dimsOf(l).includes('name') ? [] : makeQuestions(l, exOf(l).find(e => e[1] === 'name' && e[0] !== 'ear')[0]).slice(0, 3)), ...shuffle(quiz)].slice(0, 6);
  tools(); question();
}
function question() {
  const me = run, q = me.items[me.i], box = $('l-sheet');
  if (!q) { box.textContent = ''; $('l-answers').replaceChildren(); drawMap(); say(() => me.kind === 'exam' ? X().examText(me.good, me.items.length) : me.kind === 'check' ? w().checked(me.good, me.items.length) : w().done(me.good, me.items.length)); if (me.kind === 'exam') X().examDone(course, me.good, me.items.length); finished(); tools(...today(), ...(me.kind === 'exam' ? X().examTools(course, me.good / me.items.length) : next()), button(me.kind === 'exam' ? w().again : w().more, () => start(me.kind), 'main')); return; }
  box.textContent = ''; box.className = q.fig ? '' : 'plain';
  const draw = fig => { box.textContent = ''; box.className = q.fig && (q.keySig || q.time) ? 'narrow' : ''; return Apolo.staff(box, fig, { time: q.time || '8/4', showTime: false, barWidth: 300, keySig: q.keySig }); };
  if (tone) tone.stop();
  if (q.tune) {
    const steps = draw(q.tune), b = button(w().hear, () => listen(steps, b, w().hear, paceOf(q.time)), 'main'); box.textContent = ''; box.className = 'plain'; box.append(b); listen(steps, b, w().hear, paceOf(q.time));
  } else if (q.fig) draw(q.fig); else box.append(el('p', 'ask', tx(q.q)));
  say(() => q.fig || q.tune ? tx(q.q) : `${me.i + 1} / ${me.items.length}`);
  me.asked = performance.now(); const list = q.names ? q.names.map(n => [spell(n), spell(n)]) : q.a;
  const made = shuffle(list.map((a, i) => ({ a, ok: i === 0 }))).map(o => { const b = button(tx(o.a), () => {
    if (me.locked) return; me.locked = true; record(q.of || me.topic, q.dim, o.ok, q.item, performance.now() - me.asked); me.slipped = me.slipped || []; if (!o.ok) me.slipped.push(q); if (o.ok) me.good++; if (q.tune || q.full) draw(q.tune || q.full);
    b.classList.add(o.ok ? 'good' : 'bad'); b.prepend(o.ok ? '✓ ' : '✕ '); if (!o.ok) { const g = made.find(m => m.ok); g.b.classList.add('good'); g.b.prepend('✓ '); }
    say(() => (o.ok ? w().right : w().notRight(tx(list[0]))) + (q.why ? ' ' + tx(q.why) : ''));
    const on = () => { if (run !== me || me.over) return; me.locked = false; me.i++; question(); };
    if (q.why) { const next = button(w().nextQ, on, 'main'); $('l-answers').append(next); next.focus({ preventScroll: true }); } else me.timer = setTimeout(on, o.ok ? 800 : 2200);
  }); return { b, ok: o.ok }; });
  $('l-answers').replaceChildren(...made.map(m => m.b));
}

// ---------- rhythm ----------
const spellRhythm = bar => ({ r: bar.split(' ').map(x => x.includes(':') ? x : 'b4:' + x).join(' ') });
function newRhythm() {
  const all = run.topic.rhythms, old = run.topic.lastRhythm; let i; do { i = Math.floor(Math.random() * all.length); } while (all.length > 1 && i === old);
  run.topic.lastRhythm = i; run.pattern = all[i]; readyRhythm();
}
function drawRhythm() { const box = $('l-sheet'); box.textContent = ''; box.className = ''; run.steps = Apolo.staff(box, run.pattern.slice(1).map(spellRhythm), { time: run.pattern[0] }) || []; addMarks(box); }
function readyRhythm() {
  const me = run; me.playing = false; drawRhythm(); $('l-answers').replaceChildren(); say(() => w().rhythmHow);
  rhythmTools(button(w().begin, playRhythm, 'main'));
}
function rhythmTools(...first) {
  const me = run, speed = el('label', '', w().bpm + ' '), pick = el('select'); for (const b of [50, 60, 72, 88]) { const o = el('option', '', '♩ = ' + b); o.value = b; pick.append(o); } pick.value = bpm; pick.onchange = () => { bpm = +pick.value; store.set('bpm', bpm); }; speed.append(pick);
  const hear = button(w().hear, () => listenRhythm(hear));
  tools(...first, hear, button(w().other, () => { halt(); start('rhythm'); }), speed, chooseInput(() => { if (run === me) { halt(); const p = me.pattern; run = { ...me, over: false, pattern: p }; readyRhythm(); } }));
}
function listenRhythm(b) { if (!run.playing) listen(run.steps, b); }
async function playRhythm() {
  const old = run; halt(); const me = run = { kind: 'rhythm', topic: old.topic, pattern: old.pattern, over: false, playing: true, hits: [] }; drawRhythm();
  const [num, den] = me.pattern[0].split('/').map(Number), unit = 60 / bpm * 4 / den, quarter = 60 / bpm, strong = i => i % num === 0 || den === 8 && i % 3 === 0, count = num === 2 ? 4 : num;
  tools(); $('l-answers').replaceChildren();
  const lamp = el('div', 'lamps'); for (let i = 0; i < num; i++) lamp.append(el('i')); $('l-answers').append(lamp);
  if (input !== 'screen') { if (!await openMic(ev => me.hits.push(ev.at))) { if (run === me) rhythmTools(button(w().begin, playRhythm, 'main')); return; } }
  else { const pad = el('button', 'pad', w().tap); pad.onpointerdown = e => { e.preventDefault(); me.hits.push(Apolo.now()); }; pad.onkeydown = e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); me.hits.push(Apolo.now()); } }; $('l-answers').append(pad); pad.focus(); }
  await Apolo.audio(); say(() => w().ready);
  const total = me.steps.beats * den / 4;
  me.beat = await Apolo.beat({ seconds: unit, lead: .5, strong, sound: i => i < count || phones && i < count + total, onBeat: i => {
    if (run !== me || me.over) return;
    [...lamp.children].forEach((d, k) => d.classList.toggle('lit', k === i % num));
    if (i === count) say(() => w().go);
    const at = (i - count) * 4 / den; me.steps.forEach(s => { if (i >= count && !s.state && s.at <= at + 1e-6 && s.at > at - 4 / den) { s.mark.className = 'mark next'; s.mark.textContent = '▾'; me.steps.forEach(q => { if (q !== s) { q.mark.textContent = ''; } }); } });
  } });
  if (run !== me || me.over) { me.beat.stop(); return; }
  me.zero = me.beat.t0 + count * unit;
  me.timer = setTimeout(() => { if (run === me && !me.over) endRhythm(quarter); }, (me.zero + total * unit + .45 - Apolo.now()) * 1000);
}
/** Compare strikes with the written rhythm. A steady delay comes from the device and the room, so the best single shift is taken out first. */
function judgeRhythm(want, hits, quarter) {
  const cost = s => want.reduce((a, t) => a + Math.min(.25, ...hits.map(h => Math.abs(h - s - t))), 0);
  let shift = 0, best = Infinity; for (let s = -.12; s <= .32; s += .01) { const c = cost(s) + Math.abs(s - .05) * .02; if (c < best - 1e-9) { best = c; shift = s; } }
  const gap = Math.min(...want.slice(1).map((t, i) => t - want[i]), 1), reach = Math.min(.3, gap * .48), good = Math.max(.075, Math.min(.13, quarter * .13)), used = new Set();
  const marks = want.map(t => { let k = -1; hits.forEach((h, i) => { if (!used.has(i) && Math.abs(h - shift - t) <= reach && (k < 0 || Math.abs(h - shift - t) < Math.abs(hits[k] - shift - t))) k = i; }); if (k < 0) return { state: 'missed' }; used.add(k); const d = hits[k] - shift - t; return Math.abs(d) <= good ? { state: 'right', d } : { state: 'wrong', sign: d < 0 ? 'early' : 'late', d }; });
  return { marks, extra: hits.length - used.size, shift };
}
function endRhythm(quarter) {
  const me = run; me.beat.stop(); Apolo.mic.flush(); Apolo.mic.stop(); $('l-meter').hidden = true; me.playing = false; $('l-answers').replaceChildren();
  const want = me.steps.map(s => me.zero + s.at * quarter), end = want.at(-1) + quarter, inside = me.hits.filter(h => h > me.zero - quarter * .45 && h < end + .3);
  // A second onset much sooner than the rhythm's shortest note is the same strike heard twice, such as after a gap in the sound.
  const echo = Math.min(...want.slice(1).map((t, i) => t - want[i]), 1) * .48, hits = inside.filter((h, i) => !i || h - inside[i - 1] > echo);
  me.steps.forEach(s => setMark(s, null));
  rhythmTools(button(w().again, playRhythm, 'main'));
  if (!hits.length) return say(() => w().nothing);
  const r = judgeRhythm(want, hits, quarter), n = { right: 0, wrong: 0, missed: 0, extra: r.extra };
  r.marks.forEach((m, i) => { n[m.state]++; setMark(me.steps[i], m.state, m.sign); });
  record(me.topic, 'play', n.right === want.length && !n.extra); say(() => w().rhythm(n)); me.items = [1]; finished();
}

// ---------- metronome ----------
let metro = null, phones = store.get('phones', false), metroBpm = store.get('metro', 72), metroBeats = store.get('metroBeats', 4); const ramp = { on: false, to: 120, by: 4, bars: 4, accent: true, ...store.get('ramp', {}) };
let metroNow = 0;
function stopMetro() { if (metro) { metro.stop(); metro = null; } $('m-go').textContent = w().start; $('m-lamps').querySelectorAll('i').forEach(i => i.classList.remove('lit')); }
async function goMetro() {
  if (metro) stopMetro();
  const me = metro = { stop() {} }; $('m-go').textContent = w().quiet;
  const first = metroBpm, way = Math.sign(ramp.to - first), tempo = i => ramp.on ? (way < 0 ? Math.max : Math.min)(ramp.to, first + way * ramp.by * Math.floor(i / metroBeats / ramp.bars)) : first;
  const b = await Apolo.beat({ seconds: i => 60 / tempo(i), strong: i => ramp.accent && (i % metroBeats === 0), sound: () => !Apolo.mic.on || phones, onBeat: i => { if (metro === me || metro === b) { metroNow = tempo(i); $('m-bpm').textContent = '♩ = ' + metroNow; } [...$('m-lamps').children].forEach((d, k) => d.classList.toggle('lit', k === i % metroBeats)); } });
  if (metro !== me) b.stop(); else metro = b;
}
function drawMetro() {
  $('m-volume').value = Math.round(Apolo.clickVolume * 100); $('m-accent').checked = ramp.accent; $('m-ramp').checked = ramp.on; $('m-rampbox').hidden = !ramp.on; $('m-to').value = ramp.to; $('m-by').value = ramp.by; $('m-every').value = ramp.bars;
  $('m-bpm').textContent = '♩ = ' + metroBpm; $('m-beats').value = metroBeats; $('m-phones').checked = phones; $('m-lamps').replaceChildren(...Array.from({ length: metroBeats }, () => el('i'))); $('m-go').textContent = metro ? w().quiet : w().start;
}
const setBpm = v => { metroBpm = Math.max(40, Math.min(208, v)); store.set('metro', metroBpm); drawMetro(); if (metro) goMetro(); };
$('m-go').onclick = () => metro ? stopMetro() : goMetro();
$('m-slow').onclick = () => setBpm(metroBpm - 4); $('m-fast').onclick = () => setBpm(metroBpm + 4);
$('m-beats').onchange = () => { metroBeats = +$('m-beats').value; store.set('metroBeats', metroBeats); drawMetro(); if (metro) goMetro(); };
$('m-volume').oninput = () => { Apolo.clickVolume = +$('m-volume').value / 100; store.set('clickVolume', Apolo.clickVolume); };
const setRamp = c => { Object.assign(ramp, c); store.set('ramp', ramp); drawMetro(); if (metro) goMetro(); }, num = (id, lo, hi, d) => Math.max(lo, Math.min(hi, Math.round(+$(id).value) || d));
$('m-accent').onchange = () => setRamp({ accent: $('m-accent').checked }); $('m-ramp').onchange = () => setRamp({ on: $('m-ramp').checked });
$('m-to').onchange = () => setRamp({ to: num('m-to', 40, 208, 120) }); $('m-by').onchange = () => setRamp({ by: num('m-by', 1, 30, 4) }); $('m-every').onchange = () => setRamp({ bars: num('m-every', 1, 32, 4) });
$('m-phones').onchange = () => { phones = $('m-phones').checked; store.set('phones', phones); };

// ---------- backup ----------
let backupNote = null; const tell = f => { backupNote = f; $('b-status').textContent = f ? f() : ''; };
/** Everything the learner has done or added, as one file. `left` names the sheet music that was too large for it. */
Apolo.makeBackup = async () => { const { left, ...practice } = await Apolo.practiceBackup.save(); return { text: JSON.stringify({ apoloBackup: 1, saved: Date.now(), cents: Apolo.cents, learn: progress, log, practice, songs: await ApolloSongs.backup(), sources: R.kept, academy: await X().backup() }), left: [...left, ...X().left()] }; };
Apolo.readBackup = text => { const d = JSON.parse(text); if (!d || d.apoloBackup !== 1 || !d.learn || typeof d.learn !== 'object') throw new Error('not a backup'); return d; };
const redraw = () => { if (!$('learn').hidden) show(); if (!$('today').hidden) drawToday(); };
/** Add what a backup holds to what is here. The newer of the two wins. */
Apolo.openBackup = async d => {
  const bits = a => Array.isArray(a) ? a.filter(x => x === 0 || x === 1).slice(-40) : [];
  for (const l of ALL) { const a = d.learn[l.id], b = of(l.id); if (!a || typeof a !== 'object' || (b.when || 0) > (a.when || 0)) continue; const num = (o, ...names) => Object.fromEntries(names.filter(n => Number.isFinite(o[n])).map(n => [n, o[n]])), extra = {}; if (Number.isFinite(a.ms)) extra.ms = a.ms; if (a.rev && /^\d{4}-\d\d-\d\d$/.test(a.rev.day) && GAPS[a.rev.box] && GAPS[a.rev.base]) extra.rev = { day: a.rev.day, ...num(a.rev, 'n', 'good', 'base', 'box') }; if (l.drills && a.drill && typeof a.drill === 'object') { extra.drill = {}; l.drills.forEach((_, i) => { const q = a.drill[i], o = (b.drill || {})[i] || { best: 0, hits: 0 }; if (q && Number.isFinite(q.best) && Number.isFinite(q.hits)) extra.drill[i] = { ...num(q, 'now'), best: Math.max(q.best, o.best), hits: Math.max(q.hits, o.hits) }; else if (b.drill && b.drill[i]) extra.drill[i] = o; }); }
    const miss = {}; for (const n of l.notes || []) if (a.miss && Number.isFinite(a.miss[n])) miss[n] = a.miss[n]; progress[l.id] = { choice: b.choice && (b.when || 0) === (a.when || 0) ? b.choice : a.choice in w().choices ? a.choice : b.choice, name: bits(a.name), play: bits(a.play), quiz: bits(a.quiz), miss, when: a.when || 0, ...extra, ...(Number.isFinite(a.read) ? { read: a.read } : {}), ...(a.self && typeof a.self === 'object' ? { self: Object.fromEntries((l.self || []).map((_, i) => [i, a.self[i] || (b.self && b.self[i])]).filter(x => Number.isFinite(x[1]))) } : {}) }; }
  if (d.log && typeof d.log === 'object') for (const [k, v] of Object.entries(d.log)) if (/^\d{4}-\d\d-\d\d$/.test(k) && Array.isArray(v) && v.every(Number.isFinite) && (!log[k] || v[0] > log[k][0])) log[k] = v.slice(0, 2); store.set('log', log);
  saveProgress(); if (Number.isFinite(d.cents) && !Apolo.cents) { Apolo.cents = d.cents; store.set('cents', d.cents); }
  if (d.practice) await Apolo.practiceBackup.load(d.practice); if (Array.isArray(d.sources)) R.merge(d.sources); if (d.songs) await ApolloSongs.restore(d.songs); if (d.academy && typeof d.academy === 'object') await X().restore(d.academy); redraw();
};
Apolo.clearWork = async () => { halt(); run = null; progress = {}; log = {}; plan = null; Apolo.cents = 0; for (const [k, v] of [['learn', progress], ['log', log], ['plan', null], ['cents', 0]]) store.set(k, v); R.clear(); await Apolo.practiceBackup.clear(); await ApolloSongs.clear(); await X().clear(); redraw(); };
Apolo.anyWork = async () => { await ApolloSongs.ready; await Apolo.practiceBackup.ready; return !!(Object.values(progress).some(p => p.when || p.read || p.choice || p.self) || Object.keys(log).length || Apolo.cents || R.kept.length || ApolloSongs.count() || Apolo.practiceBackup.any() || await X().any()); };
Apolo.backupName = () => { const d = new Date(); return `apollo-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`; };
$('b-save').onclick = async () => { try { const b = await Apolo.makeBackup(); await Apolo.saveFile(Apolo.backupName(), b.text); tell(() => w().saved + (b.left.length ? ' ' + w().tooLarge(b.left.join(', ')) : '')); } catch { tell(() => w().notSaved); } };
$('b-load').onclick = () => $('b-file').click();
$('b-file').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try { await Apolo.openBackup(Apolo.readBackup(await f.text())); tell(() => w().loaded); } catch { tell(() => w().badBackup); }
};

// ---------- today ----------
let plan = store.get('plan', null);
const courseOf = l => Object.keys(COURSES).find(c => COURSES[c].includes(l)), findTopic = id => ALL.find(l => l.id === id), tries = l => dimsOf(l).reduce((a, d) => a + of(l.id)[d].length, 0);
/** The exercise that trains this topic's weakest skill. */
const weakest = l => { const d = dimsOf(l).reduce((a, b) => share(l, b) < share(l, a) ? b : a); return exOf(l).find(e => e[1] === d)[0]; };
function makePlan(turn = 0) {
  const now = Date.now(), study = X().study(), begun = ALL.filter(l => (tries(l) || of(l.id).choice === 'known' && of(l.id).when) && of(l.id).choice !== 'later'), queue = [], used = new Set(), add = (k, m) => { if (!k || k.id && used.has(k.id)) return; if (k.id) used.add(k.id); queue.push({ ...k, m }); };
  // Reviews: each topic has its own date. The longest overdue and the weakest first.
  const due = begun.filter(l => dayOf(of(l.id).when || 0) !== dayOf() && tries(l)).map(l => ({ l, late: (now - dueOf(l)) / DAY, weak: 1 - level(l) })).filter(x => x.late >= 0).sort((a, b) => b.late * .1 + b.weak - a.late * .1 - a.weak);
  const review = i => { const x = due.length && i < due.length && due[(i + turn * 2) % due.length]; return x && { t: 'review', id: x.l.id, ex: weakest(x.l), why: x.weak > .4 ? 'weak' : 'review' }; };
  // The next lesson: the path through the seven modules, the modules the learner gives priority to, and styles already begun.
  const mine = study.modules.filter(m => COURSES[m] && nextTopic(COURSES[m])), ways = [...(mine.length ? mine.map(m => COURSES[m]) : [AC.path]), ...G.list.filter(g => g.lessons.some(l => tries(l) || of(l.id).read)).map(g => g.lessons)].filter(ls => nextTopic(ls));
  const fresh = i => { const ls = ways.length && ways[(new Date().getDate() + turn + i) % ways.length], l = ls && nextTopic(ls); return l && !used.has(l.id) && { t: 'fresh', id: l.id, why: 'fresh' }; };
  // A scale a day, going round the circle of fifths, in the kinds already met.
  const met = COURSES.scales.filter(l => l.kinds && l.id !== 's-all' && (tries(l) || of(l.id).choice === 'known')).flatMap(l => l.kinds), kinds = met.length ? met : ['major'], n = Math.floor(now / DAY) + turn, kind = kinds[n % kinds.length], reach = met.length ? 12 : 3;
  const p = Apolo.practiceInfo(study.pieces), drills = AC.lessonsOf.m6.concat(AC.lessonsOf.m4).filter(l => l.drills && of(l.id).choice !== 'known' && !mastered(l, 'play')), drill = drills.find(l => tries(l)) || ready(AC.path[3]) && drills[0], ears = begun.filter(l => exOf(l).some(e => ['ear', 'echo', 'tunes'].includes(e[0]))), ear = ears.length ? ears[n % ears.length] : null, low = X().weakLesson();
  add(review(0), 4); add(fresh(0), 8); if (p) add(p.bar ? { t: 'bars', piece: p.piece, bar: p.bar, why: 'bars' } : { t: 'piece', piece: p.piece, why: 'piece' }, 8);
  add({ t: 'scale', kind, name: S.tonic(n * 7 % 12 * (reach === 12) || [0, 7, 5][n % 3], kind), why: 'scale' }, 4); add(review(1), 4); if (drill) add({ t: 'drill', id: drill.id, ex: 'drill', why: 'drill' }, 5); if (low) add({ t: 'focus', id: low.id, ex: weakest(low), why: 'focus' }, 5);
  if (ear) add({ t: 'ear', id: ear.id, ex: exOf(ear).find(e => ['ear', 'echo', 'tunes'].includes(e[0]))[0], why: 'ear' }, 3); add(review(2), 4); add(fresh(1), 8);
  // as much as fits the time the learner has, then the spare minutes go to the piece or the lesson
  const tasks = []; let sum = 0; for (const k of queue) { if (tasks.length && sum + k.m > study.min + 2) continue; tasks.push(k); sum += k.m; }
  const big = tasks.find(k => k.piece) || tasks.find(k => k.t === 'fresh') || tasks[0]; if (sum < study.min) big.m += Math.min(20, study.min - sum);
  plan = { day: dayOf(), turn, tasks }; store.set('plan', plan);
}
const taskName = k => k.t === 'scale' ? w().task.scale(scaleName(k.name, k.kind)) : k.t === 'bars' ? w().task.bars(k.piece, k.bar) : k.t === 'piece' ? w().task.piece(k.piece) : w().task[k.t](tx(findTopic(k.id).title));
function openTask(k) {
  if (k.t === 'bars' || k.t === 'piece') { view('practice'); Apolo.openPiece(k.piece, k.bar); return; }
  const l = k.t === 'scale' ? COURSES.scales.find(x => x.kinds && x.kinds.includes(k.kind)) : findTopic(k.id); store.set('topic.' + courseOf(l), l.id); view(courseOf(l));
  if (k.t === 'scale') { const pc = key(k.name + 4).midi % 12; Object.assign(look, { pc, kind: k.kind, vs: S.KINDS[k.kind].vs }); start('scale', { name: k.name, kind: k.kind }); } else if (k.ex) start(k.ex); else scrollTo(0, 0);
}
const settle = test => { if (!plan || plan.day !== dayOf()) return; const k = plan.tasks.find(x => !x.done && test(x)); if (k) { k.done = 1; store.set('plan', plan); } };
/** Called when an exercise ends: tick it off the plan. */
function finished() { const me = run; settle(k => me.scale && me.given ? k.t === 'scale' && k.kind === me.given.kind && k.name === me.given.name : false); settle(k => k.id && !(k.t === 'drill' && !me.drill) && k.id === me.topic.id); X().after(me); }
const next = () => { if (!AC.lessonsOf[course] || !ready(topic)) return []; const l = nextTopic(AC.path); return l && l !== topic ? [button(w().nextQ + ': ' + tx(l.title), () => openLesson(l))] : []; };
function openLesson(l, c = courseOf(l)) { store.set('topic.' + c, l.id); view(c); scrollTo(0, 0); }
const today = () => plan && plan.day === dayOf() ? [button(w().toToday, () => view('today'))] : [];
Apolo.onPiece = (piece, bars, right, all) => { logDay(true, right, all); settle(k => k.piece === piece && (k.t === 'piece' || bars.includes(k.bar))); X().after({ piece }); };
function drawToday() {
  if (!plan || plan.day !== dayOf() || plan.tasks.some(k => k.id && !findTopic(k.id))) makePlan();
  const known = plan.tasks.some(k => k.piece), p = Apolo.practiceInfo(); if (!known && p) { const { turn } = plan, done = plan.tasks; makePlan(turn); for (const k of plan.tasks) if (done.some(d => d.done && d.t === k.t && d.id === k.id)) k.done = 1; store.set('plan', plan); }
  const list = $('t-list'); list.replaceChildren(...plan.tasks.map(k => {
    const li = el('li', k.done ? 'done' : ''), text = el('div'), tick = el('span', 'tick', k.done ? '✓' : ''); if (k.done) { tick.setAttribute('role', 'img'); tick.setAttribute('aria-label', w().doneMark); } else tick.setAttribute('aria-hidden', 'true');
    text.append(el('strong', '', taskName(k)), el('span', '', w().why[k.why] + (k.m ? ' ' + w().mins(k.m) + '.' : ''))); const b = button(k.done ? w().again : w().go, () => openTask(k), k.done || plan.tasks.find(x => !x.done) !== k ? '' : 'main'); b.setAttribute('aria-label', `${b.textContent}: ${taskName(k)}`); li.append(tick, text, b); return li;
  }));
  $('t-hint').textContent = plan.tasks.every(k => k.done) ? w().planDone : X().planHint() || w().planHint; X().dash();
  // four weeks of practice, one bar a day
  const days = Array.from({ length: 28 }, (_, i) => { const at = new Date(); at.setHours(12, 0, 0, 0); at.setDate(at.getDate() - 27 + i); return { at, n: (log[dayOf(+at)] || [0, 0])[0], right: (log[dayOf(+at)] || [0, 0])[1] }; }), top = Math.max(20, ...days.map(d => d.n)), pct = (a, b) => Math.round(100 * a / Math.max(1, b)), said = d => d.at.toLocaleDateString(Apolo.lang === 'pt' ? 'pt-BR' : 'en-GB', { day: 'numeric', month: 'short' }), n = days.reduce((a, d) => a + d.n, 0), right = days.reduce((a, d) => a + d.right, 0);
  $('t-past').textContent = w().pastText(days.filter(d => d.n).length, n, pct(right, n)); $('t-chart').hidden = !n; const bars = $('t-bars'); bars.setAttribute('aria-label', w().bars);
  bars.replaceChildren(...days.map(d => { const b = el('span', d.n ? '' : 'none'), i = el('i'); i.style.height = d.n / top * 100 + '%'; b.append(i); b.setAttribute('role', 'img'); b.tabIndex = d.n ? 0 : -1; b.setAttribute('aria-label', w().dayBar(said(d), d.n, pct(d.right, d.n))); const tellDay = () => { $('t-day').textContent = w().dayBar(said(d), d.n, pct(d.right, d.n)); }; b.onpointerenter = b.onfocus = b.onclick = tellDay; return b; }));
  $('t-from').textContent = said(days[0]); $('t-to').textContent = w().today; $('t-top').textContent = top; $('t-day').textContent = w().bars;
  $('t-where').replaceChildren(...Object.entries(COURSES).filter(([c, ls]) => AC.lessonsOf[c] || ls.some(l => !AC.path.includes(l) && (tries(l) || of(l.id).choice))).map(([c, ls]) => { const ok = ls.filter(l => of(l.id).choice === 'known' || dimsOf(l).every(d => mastered(l, d))).length, d = el('div'), m = el('div', 'meter'), f = el('i'); f.style.width = ls.reduce((a, l) => a + (of(l.id).choice === 'known' ? 1 : level(l)), 0) / ls.length * 100 + '%'; m.append(f); d.append(el('strong', '', courseName(c)), m, el('span', '', w().reliable(ok, ls.length))); return d; }));
}
$('t-new').onclick = () => { makePlan((plan ? plan.turn : 0) + 1); drawToday(); };

// ---------- offline ----------
// Only on its own site: inside another page (a preview, for example) the browser may not allow it.
const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
let saved = false, installer = null;
function drawOffline() { $('off-text').textContent = (saved ? w().offReady : w().offSaving) + (navigator.standalone === false ? ' ' + w().offIos : ''); $('install').hidden = !installer; }
if ('serviceWorker' in navigator && isSecureContext && top === self) navigator.serviceWorker.register('sw.js').then(async () => { $('offline').hidden = false; drawOffline(); await navigator.serviceWorker.ready; saved = true; drawOffline(); }).catch(() => {});
addEventListener('beforeinstallprompt', e => { e.preventDefault(); if (!installed) { installer = e; drawOffline(); } });
$('install').onclick = async () => { const p = installer; installer = null; drawOffline(); await p.prompt(); };

// ---------- page ----------
const VIEWS = ['today', 'learn', 'scales', 'chords', 'styles', 'songs', 'practice'], ROOMS = ['repertoire', 'library', 'feats'];
function view(v) {
  if (v === 'styles') v = store.get('style', G.list[0].id); if (v === 'learn') v = store.get('module', AC.modules[0].id); if (!VIEWS.includes(v) && !(v in COURSES) && !ROOMS.includes(v)) v = 'today';
  const style = v in G.lessonsOf, mod = v in AC.lessonsOf, room = ROOMS.includes(v), tab = style ? 'styles' : mod || room ? 'learn' : v; if (mod) store.set('module', v); if (style) store.set('style', v);
  halt(); Apolo.leave.practice(); Apolo.leave.songs(); for (const k of VIEWS) $('v-' + k).setAttribute('aria-pressed', k === tab); $('v-' + tab).scrollIntoView({ block: 'nearest', inline: 'center' });
  $('practice').hidden = $('pieces').hidden = v !== 'practice'; $('today').hidden = v !== 'today'; $('learn').hidden = !(v in COURSES); $('songs').hidden = v !== 'songs'; $('a-nav').hidden = tab !== 'learn'; $('academy').hidden = !room; store.set('view', v); X().nav(v);
  if (v in COURSES) { course = v; LESSONS = COURSES[v]; topic = lastTopic(); show(); } else if (v === 'today') { run = null; drawToday(); } else if (room) { run = null; X().room(v); } else if (v === 'songs') { run = null; ApolloSongs.show(); } else dispatchEvent(new Event('apolo-practice'));
}
addEventListener('apolo-pieces', () => { if (!$('today').hidden) drawToday(); });
for (const k of VIEWS) $('v-' + k).onclick = () => { if (k === 'songs') ApolloSongs.home(); view(k); scrollTo(0, 0); };
$('en').onclick = () => Apolo.setLang('en'); $('pt').onclick = () => Apolo.setLang('pt');
Apolo.langHooks.push(() => { document.querySelectorAll('[data-w]').forEach(e => e.textContent = w()[e.dataset.w]); document.querySelectorAll('[data-wl]').forEach(e => e.setAttribute('aria-label', w()[e.dataset.wl])); drawMetro(); if (backupNote) tell(backupNote); if (!$('learn').hidden) show(); if (!$('today').hidden) drawToday(); if (!$('a-nav').hidden) { X().nav(store.get('view', '')); if (!$('academy').hidden) X().room(store.get('view', '')); } if (!$('songs').hidden) { Apolo.leave.songs(); ApolloSongs.show(); } drawOffline(); });
let lastWidth = 0;
new ResizeObserver(() => { const x = $('l-sheet').clientWidth; if (!x || x === lastWidth) return; const was = lastWidth; lastWidth = x; if (was && !run) show(); else if (was && run && run.steps && run.items && ['name', 'play'].includes(run.kind)) { const keep = run.steps.map(s => s.state); drawRow(); run.steps.forEach((s, i) => keep[i] && setMark(s, keep[i])); } }).observe($('l-sheet'));
window.ApolloLearn = { W, w, tx, of, level, ready, mastered, dimsOf, exOf, tries, dueOf, ALL, COURSES, findTopic, courseOf, courseName, view, openLesson, start, button, pressKey, dayOf, get log() { return log; }, get topic() { return topic; }, get run() { return run; }, saveProgress, drawToday, newPlan: () => { makePlan(); drawToday(); }, begin() { Apolo.setLang(Apolo.lang); view(store.get('view', 'today')); } };
window.ApoloRhythm = judgeRhythm;
}
