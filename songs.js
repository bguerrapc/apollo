'use strict';
/* The Songs view: the chord song library, adding songs, charts, practice sessions and played songs.
   A song: { id, title, artist, genre, key, time, bpm, status, notes, added, updated, sessions: [{ id, when, note, right, all }], versions: [{ id, name, text, state, source, file }] }.
   Original files are kept apart, by version id, so that opening the list stays quick. */
window.ApolloSongs = (() => {
  const { $, el, store } = Apolo, K = ApolloCharts, D = ApolloDrive, DB = Apolo.records('apolo-songs', 'songs'), FILES = Apolo.records('apolo-originals', 'files');
  const T = {
    en: {
      title: 'Songs', library: 'Library', played: 'Played songs', device: 'Add from this device', drive: 'Add from Google Drive', type: 'Type or paste a chart', search: 'Search title or artist', genre: 'Genre', artist: 'Artist', key: 'Key', status: 'Status', sort: 'Sort by', all: 'All',
      sorts: { title: 'Title', artist: 'Artist', added: 'Newest first', last: 'Last practised' }, psorts: { last: 'Last played', count: 'Most sessions', title: 'Title', artist: 'Artist' }, states: { new: 'Not started', learning: 'Learning', known: 'I know it' },
      empty: 'Your library is empty. Add a chord sheet as text, PDF, Word, ChordPro or MusicXML, or type one.', none: 'No song matches. Clear the search or the filters.', count: n => `${n} ${n === 1 ? 'song' : 'songs'}`, never: 'not practised yet', lastDay: d => `practised ${d}`, unchecked: 'chart not checked', noArtist: 'Artist not given', untitled: 'Untitled song',
      playedEmpty: 'No sessions yet. Open a song and choose “I practised this song”. It then appears here.', times: n => `${n} ${n === 1 ? 'session' : 'sessions'}`, chart: 'Open chart', history: 'Practice history',
      back: 'Back to the library', edit: 'Edit', reviewNew: 'Check before saving', reviewEdit: 'Edit the song', reviewText: 'Apollo filled in what it found. Correct anything that is wrong. Empty fields are fine.', queue: (a, b) => `File ${a} of ${b}`, fTitle: 'Title', fTime: 'Time', fBpm: 'Beats per minute', fNotes: 'Notes', fVersion: 'Name of this version', fChart: 'Chart', chartHelp: 'Write chords above the words, inside the words like [Am]this, or in bars like | C7 | F7 |. A name in brackets, such as [Chorus], starts a section.', preview: 'How it will look',
      fromName: 'The title comes from the file name.', guess: 'Title and artist were guessed from the top of the page.', doubts: n => n === 1 ? 'One thing to check' : `${n} things to check`, why: { symbol: (l, t) => `Line ${l}: “${t}” is not a chord Apollo knows. It stays in the chart, marked.`, line: (l, t) => `Line ${l}: Apollo did not understand “${t}”, and kept it as text.`, value: (l, t) => `Line ${l}: the value in “${t}” was not understood.` }, more: n => `And ${n} more.`, noDoubts: n => `${n} chords read. Compare them with your original.`,
      saveOk: 'Save, the chart is right', saveLater: 'Save, check later', cancel: 'Cancel', noChords: 'There are no chords yet.', saved: t => `“${t}” is saved.`, notSaved: 'The song could not be saved on this device. The browser may be out of space or in private mode.', noStore: 'This browser is not keeping data, so songs last only until you close the page. Private windows do this.',
      cant: { type: f => `Apollo cannot read “${f}”. It reads text, ChordPro, PDF, Word (.docx), OpenDocument and MusicXML files. Nothing was saved.`, unreadable: f => `“${f}” seems damaged or protected, so Apollo could not open it. Nothing was saved. Try exporting it again.`, picture: f => `“${f}” is a picture, so its chords cannot be read as text. You can keep it with the song and type the chart below while you look at it.`, nochords: f => `Apollo found no chords in “${f}”. Its text is below. Add the chords, or cancel. If it is sheet music, add it in Practise instead.`, big: f => `“${f}” is larger than 30 MB. Nothing was saved.` },
      dupSame: t => `This file is already in your library as “${t}”.`, dupName: t => `You already have “${t}”. What would you like to do?`, dupVersion: 'Add as another version', dupApart: 'Keep as a separate song', dupOpen: 'Open the one I have', dupGo: 'Continue anyway', version: 'Version', versionN: n => `Version ${n}`,
      driveTitle: 'Add from Google Drive', driveFind: 'Part of the file name', find: 'Search', driveHow: 'Apollo looks for file names only when you search, and opens only the file you choose. It never changes anything in your Drive.', driveNone: 'No file has those words in its name.', driveUse: 'Use this file', working: 'One moment…', reading: 'Reading the file…',
      driveErr: { auth: 'Google Drive needs your permission again. Approve it when asked, or reconnect Google Drive in your Claude settings, then try once more.', blocked: 'Your organisation does not allow Google Drive here. Download the file and add it from this device.', connect: 'Google Drive is not connected. Connect it in your Claude settings, or download the file and add it from this device.', gone: 'Apollo could not open that file. It may have been moved, deleted or not shared with you.', large: 'That file is too large to bring over this way. Download it and add it from this device.', type: 'Apollo cannot read that kind of Google file. Google Docs, PDF, Word and text files work.', cancel: 'No file was chosen.', setup: 'Google Drive is not set up on this site yet. Download the file from Drive and add it from this device. The steps for the site owner are in the README.', offline: 'Google Drive did not answer. Check your connection and try again.' }, retry: 'Try again',
      hear: 'Hear the chords', stop: 'Stop', prev: 'Previous chord', next: 'Next chord', check: 'Check my chords', hearOne: 'Hear it', theory: 'Learn this type', strange: 'Apollo does not know this symbol, so it shows no notes for it. You can correct it with Edit.', notes: 'Notes', evenly: 'This chart has no bar lines, so each chord gets two beats.', lookAgain: 'This chart has not been checked against the original.', checkNow: 'Check it now', noChart: 'This song has no chart yet.', course: g => `Learn about ${g}`,
      mic: 'My piano', screen: 'The screen', input: 'Answer with', playThis: c => `Play ${c}. Any position is fine.`, opening: 'Waiting for the microphone. Allow it if your browser asks.', denied: 'The microphone is not available here. Choose “The screen” to answer without it.', right: 'Right.', heard: n => `I heard ${n}. Try again.`, missing: n => `I did not hear ${n}. Play all the notes together.`, unsure: 'I could not hear that clearly. Play it once more.', show: 'Show me', shown: n => `It is ${n}.`, end: 'Finish', result: (a, b) => `${a} of ${b} chords right the first time.`,
      did: 'I practised this song', when: 'When', note: 'Note (optional)', metric: (a, b) => `Chord check: ${a} of ${b} right the first time`, record: 'Save the session', recorded: 'Session saved.', noHistory: 'No sessions yet. Opening a chart does not count as practice.', removeSession: 'Remove', sure: 'Tap again to remove', myNotes: 'My notes', noteSaved: 'Notes are saved as you type.',
      source: 'Where it came from', src: { file: n => `File from your device: ${n}`, drive: n => `Google Drive: ${n}`, typed: () => 'Typed or pasted by you', apollo: () => 'Practice chart written for Apollo' }, link: 'Open it in Google Drive', added: d => `Added ${d}`, original: 'Show the original', hide: 'Hide the original', download: 'Save a copy of the original', noOriginal: 'The original file is not on this device. It was too large for the backup file.', noCopy: 'This kind of file cannot be saved from here.', noPreview: 'This kind of file can be saved, but not shown here.', remove: 'Remove this song', removeVersion: 'Remove this version', mine: 'Songs stay on this device and go into your backup file. Add only charts you are allowed to use.'
    },
    pt: {
      title: 'Músicas', library: 'Biblioteca', played: 'Músicas tocadas', device: 'Adicionar deste aparelho', drive: 'Adicionar do Google Drive', type: 'Digitar ou colar uma cifra', search: 'Buscar título ou artista', genre: 'Gênero', artist: 'Artista', key: 'Tom', status: 'Situação', sort: 'Ordenar por', all: 'Todos',
      sorts: { title: 'Título', artist: 'Artista', added: 'Mais novas primeiro', last: 'Última prática' }, psorts: { last: 'Última vez', count: 'Mais sessões', title: 'Título', artist: 'Artista' }, states: { new: 'Não comecei', learning: 'Aprendendo', known: 'Já sei' },
      empty: 'Sua biblioteca está vazia. Adicione uma cifra em texto, PDF, Word, ChordPro ou MusicXML, ou digite uma.', none: 'Nenhuma música encontrada. Limpe a busca ou os filtros.', count: n => `${n} ${n === 1 ? 'música' : 'músicas'}`, never: 'ainda não praticada', lastDay: d => `praticada em ${d}`, unchecked: 'cifra não conferida', noArtist: 'Artista não informado', untitled: 'Música sem título',
      playedEmpty: 'Nenhuma sessão ainda. Abra uma música e escolha “Pratiquei esta música”. Ela aparece aqui.', times: n => `${n} ${n === 1 ? 'sessão' : 'sessões'}`, chart: 'Abrir cifra', history: 'Histórico de prática',
      back: 'Voltar à biblioteca', edit: 'Editar', reviewNew: 'Confira antes de salvar', reviewEdit: 'Editar a música', reviewText: 'O Apollo preencheu o que encontrou. Corrija o que estiver errado. Campos vazios não são problema.', queue: (a, b) => `Arquivo ${a} de ${b}`, fTitle: 'Título', fTime: 'Compasso', fBpm: 'Batidas por minuto', fNotes: 'Anotações', fVersion: 'Nome desta versão', fChart: 'Cifra', chartHelp: 'Escreva os acordes acima da letra, dentro dela como [Am]assim, ou em compassos como | C7 | F7 |. Um nome entre colchetes, como [Refrão], começa uma parte.', preview: 'Como vai ficar',
      fromName: 'O título veio do nome do arquivo.', guess: 'Título e artista foram deduzidos do alto da página.', doubts: n => n === 1 ? 'Um ponto para conferir' : `${n} pontos para conferir`, why: { symbol: (l, t) => `Linha ${l}: “${t}” não é um acorde que o Apollo conhece. Ele fica na cifra, marcado.`, line: (l, t) => `Linha ${l}: o Apollo não entendeu “${t}” e manteve como texto.`, value: (l, t) => `Linha ${l}: o valor em “${t}” não foi entendido.` }, more: n => `E mais ${n}.`, noDoubts: n => `${n} acordes lidos. Compare com o seu original.`,
      saveOk: 'Salvar, a cifra está certa', saveLater: 'Salvar e conferir depois', cancel: 'Cancelar', noChords: 'Ainda não há acordes.', saved: t => `“${t}” foi salva.`, notSaved: 'Não foi possível salvar a música neste aparelho. O navegador pode estar sem espaço ou em modo privado.', noStore: 'Este navegador não está guardando dados, então as músicas duram só até você fechar a página. Janelas privadas fazem isso.',
      cant: { type: f => `O Apollo não consegue ler “${f}”. Ele lê arquivos de texto, ChordPro, PDF, Word (.docx), OpenDocument e MusicXML. Nada foi salvo.`, unreadable: f => `“${f}” parece danificado ou protegido, e o Apollo não conseguiu abrir. Nada foi salvo. Tente exportar de novo.`, picture: f => `“${f}” é uma imagem, então os acordes não podem ser lidos como texto. Você pode guardá-la com a música e digitar a cifra abaixo enquanto olha para ela.`, nochords: f => `O Apollo não encontrou acordes em “${f}”. O texto está abaixo. Acrescente os acordes ou cancele. Se for partitura, adicione em Praticar.`, big: f => `“${f}” tem mais de 30 MB. Nada foi salvo.` },
      dupSame: t => `Este arquivo já está na sua biblioteca como “${t}”.`, dupName: t => `Você já tem “${t}”. O que prefere fazer?`, dupVersion: 'Adicionar como outra versão', dupApart: 'Manter como música separada', dupOpen: 'Abrir a que já tenho', dupGo: 'Continuar mesmo assim', version: 'Versão', versionN: n => `Versão ${n}`,
      driveTitle: 'Adicionar do Google Drive', driveFind: 'Parte do nome do arquivo', find: 'Buscar', driveHow: 'O Apollo procura nomes de arquivos só quando você busca e abre só o arquivo que você escolher. Ele nunca muda nada no seu Drive.', driveNone: 'Nenhum arquivo tem essas palavras no nome.', driveUse: 'Usar este arquivo', working: 'Um momento…', reading: 'Lendo o arquivo…',
      driveErr: { auth: 'O Google Drive precisa da sua permissão de novo. Aprove quando for pedido, ou reconecte o Google Drive nas configurações do Claude, e tente mais uma vez.', blocked: 'Sua organização não permite o Google Drive aqui. Baixe o arquivo e adicione deste aparelho.', connect: 'O Google Drive não está conectado. Conecte nas configurações do Claude, ou baixe o arquivo e adicione deste aparelho.', gone: 'O Apollo não conseguiu abrir esse arquivo. Ele pode ter sido movido, apagado ou não estar compartilhado com você.', large: 'Esse arquivo é grande demais para vir por aqui. Baixe e adicione deste aparelho.', type: 'O Apollo não lê esse tipo de arquivo do Google. Funcionam Google Docs, PDF, Word e texto.', cancel: 'Nenhum arquivo foi escolhido.', setup: 'O Google Drive ainda não foi configurado neste site. Baixe o arquivo do Drive e adicione deste aparelho. Os passos para o dono do site estão no README.', offline: 'O Google Drive não respondeu. Confira a conexão e tente de novo.' }, retry: 'Tentar de novo',
      hear: 'Ouvir os acordes', stop: 'Parar', prev: 'Acorde anterior', next: 'Próximo acorde', check: 'Conferir meus acordes', hearOne: 'Ouvir', theory: 'Aprender este tipo', strange: 'O Apollo não conhece este símbolo, então não mostra notas para ele. Você pode corrigir em Editar.', notes: 'Notas', evenly: 'Esta cifra não tem barras de compasso, então cada acorde dura dois tempos.', lookAgain: 'Esta cifra ainda não foi conferida com o original.', checkNow: 'Conferir agora', noChart: 'Esta música ainda não tem cifra.', course: g => `Aprender sobre ${g}`,
      mic: 'Meu piano', screen: 'A tela', input: 'Responder com', playThis: c => `Toque ${c}. Qualquer posição serve.`, opening: 'Aguardando o microfone. Permita o acesso se o navegador pedir.', denied: 'O microfone não está disponível aqui. Escolha “A tela” para responder sem ele.', right: 'Certo.', heard: n => `Ouvi ${n}. Tente de novo.`, missing: n => `Não ouvi ${n}. Toque todas as notas juntas.`, unsure: 'Não ouvi com clareza. Toque mais uma vez.', show: 'Mostrar', shown: n => `É ${n}.`, end: 'Terminar', result: (a, b) => `${a} de ${b} acordes certos na primeira tentativa.`,
      did: 'Pratiquei esta música', when: 'Quando', note: 'Observação (opcional)', metric: (a, b) => `Acordes conferidos: ${a} de ${b} certos na primeira tentativa`, record: 'Salvar a sessão', recorded: 'Sessão salva.', noHistory: 'Nenhuma sessão ainda. Abrir a cifra não conta como prática.', removeSession: 'Remover', sure: 'Toque de novo para remover', myNotes: 'Minhas anotações', noteSaved: 'As anotações são salvas enquanto você digita.',
      source: 'De onde veio', src: { file: n => `Arquivo do seu aparelho: ${n}`, drive: n => `Google Drive: ${n}`, typed: () => 'Digitada ou colada por você', apollo: () => 'Cifra de estudo escrita para o Apollo' }, link: 'Abrir no Google Drive', added: d => `Adicionada em ${d}`, original: 'Mostrar o original', hide: 'Esconder o original', download: 'Salvar uma cópia do original', noOriginal: 'O arquivo original não está neste aparelho. Ele era grande demais para a cópia de segurança.', noCopy: 'Este tipo de arquivo não pode ser salvo por aqui.', noPreview: 'Este tipo de arquivo pode ser salvo, mas não mostrado aqui.', remove: 'Remover esta música', removeVersion: 'Remover esta versão', mine: 'As músicas ficam neste aparelho e vão na sua cópia de segurança. Adicione só cifras que você tem permissão de usar.'
    }
  };
  const t = () => T[Apolo.lang], uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8), loc = () => Apolo.lang === 'pt' ? 'pt-BR' : 'en-GB';
  const day = ms => new Date(ms).toLocaleDateString(loc(), { day: 'numeric', month: 'short', year: 'numeric' }), moment = ms => new Date(ms).toLocaleString(loc(), { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const button = (text, f, cls = '') => { const b = el('button', cls, text); b.type = 'button'; b.onclick = f; return b; }, bar = (...x) => { const d = el('div', 'bar'); d.append(...x.filter(Boolean)); return d; };
  const LIMIT = 30e6, STATES = ['new', 'learning', 'known'];

  // ---------- keeping songs ----------
  let songs = [], broken = false;
  const ready = DB.run('readonly', s => s.getAll()).then(all => { songs = (all || []).filter(s => s && Array.isArray(s.versions) && s.versions.length); }).catch(() => { broken = true; });
  const find = id => songs.find(s => s.id === id), last = s => Math.max(0, ...s.sessions.map(x => x.when)), titleOf = s => s.title || t().untitled;
  async function keep(s) { s.updated = Date.now(); if (!songs.includes(s)) songs.push(s); try { await DB.run('readwrite', d => d.put(s)); return true; } catch (e) { console.error(e); return false; } }
  const original = id => FILES.run('readonly', f => f.get(id)).catch(() => null);
  async function forget(s) { songs = songs.filter(x => x !== s); await Promise.all([DB.run('readwrite', d => d.delete(s.id)), ...s.versions.map(v => FILES.run('readwrite', d => d.delete(v.id)))]).catch(() => {}); }
  const sumOf = async b => { try { return [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map(x => x.toString(16).padStart(2, '0')).join(''); } catch { return ''; } };
  const sameText = (a, b) => a.trim() && a.replace(/\s+/g, ' ').trim() === b.replace(/\s+/g, ' ').trim();

  // ---------- the page ----------
  let at = { v: 'list' }, draft = null, queue = null, sound = null, test = null, told = null, chosen = 0;
  const filters = { words: '', genre: '', artist: '', key: '', status: '', sort: 'title', ...store.get('songfilters', {}), words: '' }, seen = { sort: 'last', genre: '', status: '' };
  const box = () => $('songs-box'), hidden = () => $('songs').hidden;
  function quiet() { if (sound) { const s = sound; sound = null; s.stop(); } if (test) { test.over = true; test = null; } Apolo.mic.stop(); }
  function go(next, top = true) { quiet(); at = next; draw(); if (top) scrollTo(0, 0); }
  const tell = f => { told = f; const n = $('songs-say'); if (n) n.textContent = f ? f() : ''; };
  function draw() {
    const b = box(); if (at.v === 'edit' && !draft || ['song'].includes(at.v) && !find(at.id)) at = { v: 'list' };
    b.replaceChildren(); const said = el('p', 'said'); said.id = 'songs-say'; said.setAttribute('role', 'status'); said.setAttribute('aria-live', 'polite');
    if (at.v === 'song') { b.append(said); drawSong(b, find(at.id)); } else if (at.v === 'edit') { b.append(said); drawEdit(b); } else if (at.v === 'drive') { b.append(said); drawDrive(b); }
    else { const tabs = el('div', 'take'); for (const [v, name] of [['list', t().library], ['played', t().played]]) { const x = button(name, () => { told = null; go({ v }); }); x.setAttribute('aria-pressed', v === at.v); tabs.append(x); } const head = el('div', 'lessonhead'); head.append(el('h2', '', t().title), tabs); b.append(head, said); (at.v === 'played' ? drawPlayed : drawList)(b); }
    tell(told);
  }
  /** A labelled menu. */
  function menu(label, list, now, f) { const l = el('label', '', label + ' '), s = el('select'); for (const [v, name] of list) { const o = el('option', '', name); o.value = v; s.append(o); } s.value = now; if (s.selectedIndex < 0) { s.selectedIndex = 0; } s.onchange = () => f(s.value); l.append(s); return l; }
  const values = k => [['', t().all], ...[...new Map(songs.filter(s => s[k]).map(s => [K.plain(s[k]) || s[k], s[k]])).values()].sort((a, b) => a.localeCompare(b, loc())).map(v => [v, v])], states = () => [['', t().all], ...STATES.map(k => [k, t().states[k]])], same = (a, b) => (K.plain(a) || a) === (K.plain(b) || b);

  // ---------- library ----------
  function drawList(b) {
    const pick = el('input'); pick.type = 'file'; pick.multiple = true; pick.hidden = true; pick.id = 'songs-file'; pick.accept = '.txt,.text,.md,.pro,.cho,.crd,.chopro,.chordpro,.pdf,.docx,.odt,.mxl,.xml,.musicxml,image/*,text/plain,application/pdf'; pick.onchange = () => { const list = [...pick.files]; pick.value = ''; if (list.length) take(list.map(f => ({ name: f.name, type: f.type, size: f.size, source: { kind: 'file', name: f.name, when: Date.now() }, load: () => f.arrayBuffer() }))); };
    b.append(bar(button(t().device, () => pick.click(), 'main'), button(t().drive, openDrive), button(t().type, () => { queue = null; draft = blank(); told = null; go({ v: 'edit' }); })), pick);
    if (broken) b.append(el('p', 'warn', t().noStore));
    if (!songs.length) { b.append(el('p', 'big-empty', t().empty), el('p', 'small', t().mine)); return; }
    const list = el('ul', 'songs'), n = el('p', 'small'), set = (k, v) => { filters[k] = v; store.set('songfilters', { ...filters, words: '' }); fill(); };
    const words = el('input'); words.type = 'search'; words.value = filters.words; words.placeholder = t().search; words.setAttribute('aria-label', t().search); words.oninput = () => set('words', words.value);
    const row = bar(words, menu(t().genre, values('genre'), filters.genre, v => set('genre', v)), menu(t().artist, values('artist'), filters.artist, v => set('artist', v)), menu(t().key, values('key'), filters.key, v => set('key', v)), menu(t().status, states(), filters.status, v => set('status', v)), menu(t().sort, Object.entries(t().sorts), filters.sort, v => set('sort', v))); row.classList.add('filters');
    for (const k of ['genre', 'artist', 'key']) if (!values(k).some(([v]) => v === filters[k])) filters[k] = '';
    const fill = () => {
      const q = K.plain(filters.words).split(' ').filter(Boolean), by = { title: (a, c) => titleOf(a).localeCompare(titleOf(c), loc()), artist: (a, c) => !a.artist - !c.artist || a.artist.localeCompare(c.artist, loc()) || by.title(a, c), added: (a, c) => c.added - a.added, last: (a, c) => last(c) - last(a) || by.title(a, c) };
      const some = songs.filter(s => q.every(w => K.plain(s.title + ' ' + s.artist).includes(w)) && ['genre', 'artist', 'key'].every(k => !filters[k] || s[k] && (k === 'key' ? s[k] === filters[k] : same(s[k], filters[k]))) && (!filters.status || s.status === filters.status)).sort(by[filters.sort] || by.title);
      n.textContent = some.length ? t().count(some.length) : t().none;
      list.replaceChildren(...some.map(s => { const li = el('li'), x = button('', () => { told = null; chosen = 0; go({ v: 'song', id: s.id }); }); x.append(el('strong', '', titleOf(s)), el('span', '', [s.artist || t().noArtist, s.genre, s.key].filter(Boolean).join(' · ')), el('span', 'when', [t().states[s.status], last(s) ? t().lastDay(day(last(s))) : t().never, s.versions.some(v => v.state !== 'verified') && t().unchecked].filter(Boolean).join(' · '))); li.append(x); return li; }));
    };
    b.append(row, n, list, el('p', 'small', t().mine)); fill();
  }

  // ---------- played songs ----------
  function drawPlayed(b) {
    const all = songs.filter(s => s.sessions.length); if (!all.length) { b.append(el('p', 'big-empty', t().playedEmpty)); return; }
    const list = el('ul', 'songs'), n = el('p', 'small'), names = values('genre').filter(([v]) => !v || all.some(s => same(s.genre, v))), set = (k, v) => { seen[k] = v; fill(); };
    b.append(Object.assign(bar(menu(t().genre, names, seen.genre, v => set('genre', v)), menu(t().status, states(), seen.status, v => set('status', v)), menu(t().sort, Object.entries(t().psorts), seen.sort, v => set('sort', v))), { className: 'bar filters' }), n, list);
    const fill = () => {
      const title = (a, c) => titleOf(a).localeCompare(titleOf(c), loc()), by = { last: (a, c) => last(c) - last(a), count: (a, c) => c.sessions.length - a.sessions.length || last(c) - last(a), title, artist: (a, c) => !a.artist - !c.artist || a.artist.localeCompare(c.artist, loc()) || title(a, c) }, some = all.filter(s => (!seen.genre || s.genre && same(s.genre, seen.genre)) && (!seen.status || s.status === seen.status)).sort(by[seen.sort]);
      n.textContent = some.length ? t().count(some.length) : t().none;
      list.replaceChildren(...some.map(s => { const li = el('li', 'two'), d = el('div'); d.append(el('strong', '', titleOf(s)), el('span', '', [s.artist || t().noArtist, s.genre].filter(Boolean).join(' · ')), el('span', 'when', [t().psorts.last + ': ' + moment(last(s)), t().times(s.sessions.length), t().states[s.status]].join(' · '))); const open = button(t().chart, () => { told = null; chosen = 0; go({ v: 'song', id: s.id }); }), past = button(t().history, () => { told = null; chosen = 0; go({ v: 'song', id: s.id }, false); $('song-history').scrollIntoView(); }); open.setAttribute('aria-label', `${t().chart}: ${titleOf(s)}`); past.setAttribute('aria-label', `${t().history}: ${titleOf(s)}`); li.append(d, bar(open, past)); return li; }));
    }; fill();
  }

  // ---------- adding ----------
  const blank = () => ({ title: '', artist: '', genre: '', key: '', time: '', bpm: null, status: 'new', notes: '', text: '', source: { kind: 'typed', name: '', url: '', when: Date.now() }, file: null, hints: [] });
  /** Work through the chosen files one at a time. Nothing is saved before the learner says so. */
  function take(list) { queue = { list, i: 0 }; told = null; bring(); }
  async function bring() {
    const me = queue, f = me.list[me.i]; draft = null; if (me.i || at.v === 'list') { quiet(); } tell(() => t().reading);
    let bytes = null, r; if (f.size > LIMIT) r = { why: 'big' }; else { try { bytes = await f.load(); } catch (e) { if (queue !== me) return; if (f.source.kind === 'drive') { queue = null; at = { ...at, error: e.code || 'offline' }; tell(null); return draw(); } r = { why: 'unreadable' }; } }
    if (bytes) r = bytes.byteLength > LIMIT ? { why: 'big' } : bytes.byteLength ? await K.read(bytes, f.name, Apolo.openPdf) : { why: 'unreadable' }; if (queue !== me) return;
    if (['type', 'unreadable', 'big'].includes(r.why)) { me.bad = [...(me.bad || []), [r.why, f.name]]; return step(); }
    const p = K.parse(r.text || ''), title = p.meta.title || f.name.replace(/\.[^.]+$/, '').replace(/[_]+/g, ' ').trim(), sum = await sumOf(bytes);
    draft = { ...blank(), ...p.meta, title, artist: p.meta.artist || '', text: r.text || '', source: f.source, file: { name: f.name, type: f.type || '', bytes, sum }, hints: [r.why && (() => t().cant[r.why](f.name)), !p.meta.title && (() => t().fromName), p.guessed.length && (() => t().guess)].filter(Boolean), picture: r.why === 'picture' };
    draft.genre = p.meta.genre || ''; const twin = songs.find(s => s.versions.some(v => sum && v.file && v.file.sum === sum || r.text && sameText(v.text, r.text))); if (twin) draft.twin = twin.id;
    tell(troubles()); go({ v: 'edit' });
  }
  const troubles = () => { const bad = queue && queue.bad; return bad ? () => bad.map(([why, name]) => t().cant[why](name)).join(' ') : null; };
  /** The next file, or back to where the learner started. */
  function step(saved, failed) {
    draft = null; const me = queue; if (me && me.i + 1 < me.list.length) { me.i++; return bring(); }
    const bad = troubles(); queue = null; const words = [saved && (() => failed ? t().notSaved : t().saved(titleOf(saved))), bad].filter(Boolean); told = words.length ? () => words.map(f => f()).join(' ') : null; if (saved) chosen = 0; go(saved ? { v: 'song', id: saved.id, ver: saved.versions.at(-1).id } : { v: 'list' });
  }

  // ---------- review and edit ----------
  function drawEdit(b) {
    const d = draft, line = (label, input) => { const l = el('label', 'field'); l.append(el('span', '', label), input); return l; }, text = (k, more = {}) => { const i = el('input'); i.value = d[k] ?? ''; Object.assign(i, more); i.oninput = () => { d[k] = i.value; }; return i; };
    b.append(el('h2', 'pad', d.of ? t().reviewEdit : t().reviewNew)); if (queue && queue.list.length > 1) b.append(el('p', 'small', t().queue(queue.i + 1, queue.list.length)));
    if (!d.of && d.source.kind !== 'typed') b.append(el('p', '', t().reviewText)); for (const h of d.hints) b.append(el('p', 'warn', h()));
    if (d.twin && find(d.twin)) { const p = el('div', 'panel'); p.append(el('p', '', t().dupSame(titleOf(find(d.twin)))), bar(button(t().dupOpen, () => { const id = d.twin; leaveDraft(id); }), button(t().dupGo, () => { d.twin = null; draw(); }))); b.append(p); }
    const names = el('datalist'); names.id = 'genres'; for (const g of new Set([...ApolloGenres.list.map(g => g.name[Apolo.lang === 'pt' ? 1 : 0]), ...songs.map(s => s.genre).filter(Boolean)])) { const o = el('option'); o.value = g; names.append(o); }
    const genre = text('genre'); genre.setAttribute('list', 'genres'); const status = el('select'); for (const k of STATES) { const o = el('option', '', t().states[k]); o.value = k; status.append(o); } status.value = d.status; status.onchange = () => { d.status = status.value; };
    const grid = el('div', 'fields'); grid.append(line(t().fTitle, text('title')), line(t().artist, text('artist')), line(t().genre, genre), names, line(t().key, text('key', { maxLength: 8 })), line(t().fTime, text('time', { maxLength: 6, placeholder: '4/4' })), line(t().fBpm, text('bpm', { inputMode: 'numeric', maxLength: 3 })), line(t().status, status)); if (d.names) grid.append(line(t().fVersion, text('name'))); b.append(grid);
    const area = el('textarea', 'chart-text'); area.value = d.text; area.rows = 14; area.spellcheck = false; area.wrap = 'off'; area.setAttribute('autocapitalize', 'off'); area.id = 'song-text'; const cols = el('div', 'review'), left = el('div'), right = el('div'), show = el('div', 'chart'), notes = el('div', 'doubts');
    left.append(line(t().fChart, area), el('p', 'small', t().chartHelp)); right.append(el('h3', '', t().preview), notes, show); cols.append(left, right);
    if (d.file) { const o = el('div', 'original'); b.append(o); showOriginal(o, d.file, d.picture); } b.append(cols);
    const ok = button(t().saveOk, () => save('verified'), 'main'), later = button(t().saveLater, () => save('check')); let wait = 0;
    const paint = () => {
      const p = K.parse(d.text), n = p.doubts.length; notes.replaceChildren(el('p', n ? 'warn' : 'small', n ? t().doubts(n) : p.chords.length ? t().noDoubts(p.chords.length) : t().noChords));
      if (n) { const ul = el('ul'); for (const q of p.doubts.slice(0, 12)) { const li = el('li'); li.append(button(t().why[q.why](q.line, q.text), () => { const lines = d.text.split('\n'), from = lines.slice(0, q.line - 1).reduce((a, l) => a + l.length + 1, 0), inside = Math.max(0, lines[q.line - 1].indexOf(q.text)); area.focus(); area.setSelectionRange(from + inside, from + inside + (q.why === 'symbol' ? q.text.length : lines[q.line - 1].length)); area.scrollTop = (q.line - 4) * 21; }, 'plainlink')); ul.append(li); } notes.append(ul); if (n > 12) notes.append(el('p', 'small', t().more(n - 12))); }
      drawChart(show, p); ok.disabled = !p.chords.length;
    };
    area.oninput = () => { d.text = area.value; clearTimeout(wait); wait = setTimeout(paint, 250); }; paint();
    const note = el('textarea'); note.rows = 2; note.value = d.notes; note.oninput = () => { d.notes = note.value; }; b.append(line(t().fNotes, note));
    const ask = el('div', 'panel'); ask.id = 'song-ask'; ask.hidden = true; b.append(ask, bar(ok, later, button(t().cancel, () => d.of ? leaveDraft(d.of) : step())));
  }
  function leaveDraft(id) { draft = null; queue = null; told = null; chosen = 0; go(id ? { v: 'song', id } : { v: 'list' }); }
  /** What the learner typed, made tidy. Values that make no sense are left out rather than guessed. */
  const tidy = d => { const s = v => String(v ?? '').trim(), time = s(d.time).match(/^(\d{1,2})\s*\/\s*(2|4|8|16)$/), n = parseInt(d.bpm, 10); return { title: s(d.title).slice(0, 200), artist: s(d.artist).slice(0, 200), genre: s(d.genre).slice(0, 60), key: s(d.key).slice(0, 8), time: time ? time[1] + '/' + time[2] : '', bpm: n >= 20 && n <= 400 ? n : null, status: d.status, notes: s(d.notes) }; };
  async function save(state, how) {
    const d = draft, info = tidy(d), ver = { id: d.ver || uid(), name: (d.name || '').trim(), text: d.text.replace(/\s+$/, ''), state, source: d.source, file: d.file ? { name: d.file.name, type: d.file.type, size: d.file.bytes ? d.file.bytes.byteLength : d.file.size, sum: d.file.sum } : null };
    if (d.of) { const s = find(d.of); Object.assign(s, info); Object.assign(s.versions.find(v => v.id === d.ver), ver); const ok = await keep(s); draft = null; told = () => ok ? t().saved(titleOf(s)) : t().notSaved; return go({ v: 'song', id: s.id, ver: ver.id }); }
    const twin = info.title && songs.find(s => K.plain(s.title) === K.plain(info.title) && (!s.artist || !info.artist || K.plain(s.artist) === K.plain(info.artist)));
    if (twin && !how) { const ask = $('song-ask'); ask.hidden = false; ask.replaceChildren(el('p', '', t().dupName([titleOf(twin), twin.artist].filter(Boolean).join(', '))), bar(button(t().dupVersion, () => save(state, 'version'), 'main'), button(t().dupApart, () => save(state, 'apart')), button(t().dupOpen, () => leaveDraft(twin.id)))); ask.scrollIntoView({ block: 'nearest' }); ask.querySelector('button').focus(); return; }
    let s;
    if (how === 'version') { s = twin; for (const k of ['artist', 'genre', 'key', 'time', 'bpm']) if (!s[k]) s[k] = info[k]; if (info.notes) s.notes = [s.notes, info.notes].filter(Boolean).join('\n'); ver.name = ver.name || t().versionN(s.versions.length + 1); s.versions.push(ver); } else s = { id: uid(), ...info, added: Date.now(), sessions: [], versions: [ver] };
    let ok = true; if (d.file && d.file.bytes) ok = await FILES.run('readwrite', f => f.put({ id: ver.id, name: d.file.name, type: d.file.type, bytes: d.file.bytes })).then(() => true, () => false);
    const kept = await keep(s); step(s, !kept || !ok);
  }

  // ---------- the original file ----------
  function showOriginal(host, file, open) {
    const view = el('div', 'pages'), b = button(open ? t().hide : t().original, async () => { if (view.childElementCount) { view.replaceChildren(); b.textContent = t().original; return; } b.textContent = t().hide; await paper(view, file); }), copy = button(t().download, async () => { const plainText = /\.(pro|cho|crd|chopro|chordpro|text)$/i.test(file.name); try { await Apolo.saveFile(file.name + (plainText ? '.txt' : ''), new Blob([file.bytes], { type: file.type || 'application/octet-stream' })); } catch (e) { if (!e || e.code !== 'declined') tell(() => t().noCopy); } });
    host.append(bar(b, copy), view); if (open) paper(view, file);
  }
  async function paper(view, file) {
    try {
      const start = String.fromCharCode(...new Uint8Array(file.bytes.slice(0, 1024))), width = Math.min(900, view.clientWidth || 600), sharp = Math.min(2, devicePixelRatio || 1);
      if (start.includes('%PDF')) { const doc = await Apolo.openPdf(file.bytes); for (let i = 1; i <= Math.min(doc.numPages, 12); i++) { const page = await doc.getPage(i), v = page.getViewport({ scale: width * sharp / page.getViewport({ scale: 1 }).width }), c = el('canvas'); c.width = v.width; c.height = v.height; view.append(c); await page.render({ canvasContext: c.getContext('2d'), viewport: v }).promise; } }
      else if (/^image/.test(file.type) || /\.(jpe?g|png|webp|gif|heic)$/i.test(file.name)) { const m = await createImageBitmap(new Blob([file.bytes], { type: file.type })), c = el('canvas'); c.width = Math.min(m.width, width * sharp); c.height = c.width * m.height / m.width; c.getContext('2d').drawImage(m, 0, 0, c.width, c.height); view.append(c); }
      else if (!start.startsWith('PK')) view.append(el('pre', '', new TextDecoder().decode(file.bytes)));
      else view.append(el('p', 'small', t().noPreview));
    } catch (e) { console.error(e); view.append(el('p', 'small', t().noPreview)); }
  }

  // ---------- chart ----------
  /** Draw a parsed chart. onChord(i) is called with the place of a chord in the song. Returns the chord marks in order. */
  function drawChart(host, p, onChord) {
    host.replaceChildren(); const marks = []; let before = '';
    const mark = c => {
      if (!c) return el('span', 'ch gap', '\u00a0'); if (c.sign) return el('span', 'ch sign', c.sign); const known = c.ok, b = el(onChord ? 'button' : 'span', 'ch' + (known ? '' : ' strange') + (known && c.text === before ? ' same' : ''), c.text + (known ? '' : ' ?')); if (known) before = c.text; else b.title = t().strange;
      if (onChord) { b.type = 'button'; const i = marks.length; b.onclick = () => onChord(i); b.setAttribute('aria-pressed', 'false'); } b.chord = c; marks.push(b); return b;
    };
    for (const s of p.sections) {
      const box = el('section'); if (s.label) box.append(el('h4', '', s.label)); host.append(box);
      for (const l of s.lines) {
        if (l.kind === 'blank') box.append(el('div', 'blank'));
        else if (l.kind === 'text') box.append(el('p', l.note ? 'aside' : 'words', l.text));
        else if (l.kind === 'tab') { const prev = box.lastElementChild; if (prev && prev.tagName === 'PRE') prev.textContent += '\n' + l.text; else box.append(el('pre', '', l.text)); }
        else if (l.kind === 'chords') { const d = el('div', 'row'); d.append(...l.items.map(mark)); box.append(d); }
        else if (l.kind === 'bars') { const d = el('div', 'bars'); l.bars.forEach((q, i) => { const c = el('div', 'cell' + (l.start && !i ? ' from' : '') + (l.end && i === l.bars.length - 1 ? ' to' : '')); c.append(...(q.length ? q.map(mark) : [mark(null)])); d.append(c); }); box.append(d); if (l.after) box.append(el('p', 'aside', l.after)); }
        else {                                                                              // chords over words: a word never breaks in two
          const d = el('div', 'over'); let word = null, ended = true;
          for (const q of l.parts) { const bits = (q.text || '').match(/\S+\s*|\s+/g) || ['']; bits.forEach((bit, i) => { if (ended || !word) { word = el('span', 'word'); d.append(word); } const x = el('span', 'syl'); x.append(!i && q.chord ? mark(q.chord) : el('span', 'ch gap', '\u00a0'), el('span', 'lyric', bit || '\u00a0')); word.append(x); ended = /\s$/.test(bit) || !bit; }); }
          box.append(d);
        }
      }
    }
    return marks;
  }
  const pretty = s => s.replace(/#/g, '♯').replace(/([A-G])b/g, '$1♭').replace(/b(?=\d)/g, '♭');
  /** What is played, and when, in quarter notes. Bars share their time among their chords. */
  function timeline(p, time) {
    const [a, b] = (/^\d+\/\d+$/.test(time) ? time : '4/4').split('/').map(Number), long = a * 4 / b, out = []; let at = 0, i = 0, held = null, bars = false, loose = false; const put = (c, beats, k) => { if (c && c.ok) out.push({ at, i: k, sounds: K.voicing(c).map(n => [Apolo.key(n).midi, beats]) }); at += beats; };
    for (const s of p.sections) for (const l of s.lines) {
      if (l.kind === 'bars') { bars = true; for (const q of l.bars) { if (!q.length) { at += long; continue; } for (const c of q) { if (c.sign) { if (/^[%.\-–—/]$/.test(c.sign) && held) put(held.c, long / q.length, held.k); else at += long / q.length; } else { held = { c, k: i++ }; put(c, long / q.length, held.k); } } } }
      else for (const c of l.kind === 'chords' ? l.items : l.kind === 'pair' ? l.parts.map(x => x.chord) : []) if (c && !c.sign) { loose = true; held = { c, k: i++ }; put(c, 2, held.k); }
    }
    return { steps: out, loose: loose && !bars };
  }

  // ---------- one song ----------
  function drawSong(b, s) {
    const v = s.versions.find(x => x.id === at.ver) || s.versions[0], p = K.parse(v.text), head = el('div', 'lessonhead'), names = el('div'); at.ver = v.id; const back = button('‹ ' + t().back, () => { told = null; go({ v: 'list' }); }); b.prepend(bar(back));
    names.append(el('h2', '', titleOf(s)), el('p', 'by', s.artist || t().noArtist)); const state = el('div', 'take'); state.setAttribute('role', 'group'); state.setAttribute('aria-label', t().status);
    for (const k of STATES) { const x = button(t().states[k], async () => { s.status = k; [...state.children].forEach((c, i) => c.setAttribute('aria-pressed', STATES[i] === k)); await keep(s); }); x.setAttribute('aria-pressed', s.status === k); state.append(x); } head.append(names, state); b.append(head);
    const g = ApolloGenres.byName(s.genre), facts = [s.genre, s.key && `${t().key}: ${pretty(s.key)}`, s.time, s.bpm && `♩ = ${s.bpm}`].filter(Boolean); if (facts.length) b.append(el('p', 'small', facts.join(' · ')));
    b.append(bar(button(t().did, () => openForm(null)), button(t().edit, () => edit(s, v)), g && button(t().course(g.name[Apolo.lang === 'pt' ? 1 : 0]), () => Apolo.openCourse(g.id)), s.versions.length > 1 && menu(t().version, s.versions.map((x, i) => [x.id, x.name || t().versionN(i + 1)]), v.id, id => { chosen = 0; go({ v: 'song', id: s.id, ver: id }, false); })));
    if (v.state !== 'verified') { const w = el('p', 'warn', t().lookAgain + ' '); w.append(button(t().checkNow, () => edit(s, v), 'plainlink')); b.append(w); }
    let choose; const chart = el('div', 'chart'), dock = el('div', 'dock'); b.append(chart, dock); const marks = drawChart(chart, p, i => { if (test) return; choose(i); });
    if (!marks.length) dock.remove(); else {
      if (chosen >= marks.length) chosen = 0; const time = timeline(p, s.time), panel = el('div', 'chordpanel'), keys = el('div', 'keys'), status = el('p', 'status'), tools = el('div', 'bar'); status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite'); dock.append(status, panel, keys, tools); let board = null;
      const kb = (want, f) => { const lo = Math.min(48, ...want.map(m => m - m % 12)), hi = Math.max(83, ...want.map(m => m + 11 - m % 12)); board = Apolo.keyboard(keys, { lo, hi, onKey: f || press }); return board; }, press = async m => { const c = await Apolo.sound(); Apolo.strike(c.destination, m, c.currentTime, .7); };
      const light = i => marks.forEach((m, k) => { m.classList.toggle('now', k === i); m.setAttribute('aria-pressed', k === i); }), follow = i => { const r = marks[i].getBoundingClientRect(), low = dock.getBoundingClientRect().top; if (r.top < 8 || r.bottom > Math.min(innerHeight, low) - 8) scrollBy({ top: r.top - Math.max(80, Math.min(innerHeight, low) * .4), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
      choose = (i, move) => {
        chosen = i; light(i); if (move) follow(i); const c = marks[i].chord, notes = K.voicing(c), midis = notes.map(n => Apolo.key(n).midi); panel.replaceChildren(el('strong', '', pretty(c.text)));
        if (!c.ok) { panel.append(el('span', '', t().strange)); kb([]); return; } panel.append(el('span', '', notes.map(Apolo.spell).join(' – '))); kb(midis).paint(midis);
        const type = K.typeOf(c); panel.append(button(t().hearOne, async () => { const x = await Apolo.sound(); midis.forEach(m => Apolo.strike(x.destination, m, x.currentTime, 1.4)); })); if (type && ApolloChords.lessons.some(l => l.chords && l.chords.includes(type))) panel.append(button(t().theory, () => Apolo.openChord(type, K.pcOf(c.root))));
      };
      const idle = () => { panel.hidden = false; status.textContent = ''; tools.replaceChildren(button('‹', () => choose((chosen + marks.length - 1) % marks.length, true)), button('›', () => choose((chosen + 1) % marks.length, true)), ...(time.steps.length ? [hear, button(t().check, begin, 'main')] : [])); tools.children[0].setAttribute('aria-label', t().prev); tools.children[1].setAttribute('aria-label', t().next); choose(chosen); };
      const hear = button(t().hear, async () => {
        if (sound) { sound.stop(); return; } const me = sound = { stop() { this.dead = true; } }; hear.textContent = t().stop; if (time.loose) status.textContent = t().evenly; const from = Math.max(0, time.steps.findIndex(x => x.i >= chosen)), steps = time.steps.slice(from), was = chosen;
        const pl = await Apolo.play(steps, 60 / (s.bpm || 80), { onStep: i => { if (i >= 0 && sound === me) choose(steps[i].i, true); }, onEnd: () => { hear.textContent = t().hear; if (!test) status.textContent = ''; if (sound === me) { sound = null; choose(steps.at(-1).i === chosen ? 0 : chosen === was ? was : chosen); } } }); me.stop = pl.stop; if (me.dead) pl.stop();
      });
      // Checking: every change of chord, in order. Repeats of the same chord count once.
      const begin = async () => {
        quiet(); const input = store.get('input', 'mic'), all = marks.map((m, i) => ({ c: m.chord, i })).filter(x => x.c.ok).filter((x, k, a) => !k || a[k - 1].c.text !== x.c.text), me = test = { all, k: 0, good: 0, tried: 0, first: true, vague: 0, held: new Set(), last: 0, over: false };
        marks.forEach(m => m.classList.remove('good', 'bad')); panel.hidden = true; const which = el('div', 'take'); which.setAttribute('role', 'group'); which.setAttribute('aria-label', t().input); for (const [q, name] of [['mic', t().mic], ['screen', t().screen]]) { const x = button(name, () => { if (input !== q) { store.set('input', q); begin(); } }); x.setAttribute('aria-pressed', input === q); which.append(x); }
        const say = f => { status.textContent = f; }, name = pc => Apolo.nameOf(pc + 60), want = () => all[me.k].c, whole = c => [...new Set(K.voicing(c).map(n => Apolo.key(n).midi % 12))];
        const done = () => { me.over = true; test = null; Apolo.mic.stop(); if (me.tried) { Apolo.onSong(s.id, me.good, me.tried); idle(); status.textContent = t().result(me.good, me.tried); openForm({ right: me.good, all: me.tried }); } else idle(); };
        const ask = lead => { if (me.k >= all.length) return done(); me.first = true; me.vague = 0; me.held.clear(); light(all[me.k].i); follow(all[me.k].i); board.paint(); say((lead ? lead + ' ' : '') + t().playThis(pretty(want().text))); };
        const yes = quietly => { if (me.first) { me.tried++; if (!quietly) me.good++; else me.tried--; } marks[all[me.k].i].classList.add(me.first ? 'good' : 'bad'); me.last = Apolo.mic.on ? Apolo.now() : 0; me.before = want(); me.k++; ask(t().right); };
        const no = () => { if (me.first) { me.tried++; me.first = false; } };
        const reveal = () => { no(); const n = K.voicing(want()); kb(n.map(x => Apolo.key(x).midi), tap).paint(n.map(x => Apolo.key(x).midi)); say(t().shown(n.map(Apolo.spell).join(' – '))); };
        const tap = m => { if (me.over) return; press(m); if (Apolo.mic.live) return; const need = whole(want()); if (!need.includes(m % 12)) { no(); board.paint([], [m]); me.held.clear(); return say(t().heard(name(m % 12))); } me.held.add(m); board.paint([...me.held]); if (need.every(q => [...me.held].some(h => h % 12 === q))) yes(); };
        tools.replaceChildren(which, button(t().show, reveal), button(t().end, done)); kb([], tap);
        if (input !== 'screen') { say(t().opening); try { const ok = await Apolo.mic.start(ev => {
          if (me.over || Apolo.now() - me.last < .15) return; const j = K.judge(ev, want()); if (j.status === 'right') return yes();
          if (me.before && Apolo.now() - me.last < .7 && K.judge(ev, me.before).status !== 'wrong') return;                // the last chord still ringing
          if (j.status === 'unsure') { if (++me.vague > 1) yes(true); else say(t().unsure); return; }
          no(); say(j.extra.length ? t().heard([...new Set(ev.notes.filter(n => n.s > .5).map(n => n.midi % 12))].map(name).join(' – ')) : t().missing(j.missing.map(name).join(', ')));
        }); if (!ok || me.over) return; } catch { if (!me.over) say(t().denied); return; } }
        ask();
      };
      idle(); if (at.play) { delete at.play; begin(); }
    }
    if (!v.text.trim()) b.append(el('p', '', t().noChart));
    // practice: only this form records a session
    const form = el('form', 'panel'); form.hidden = true; form.id = 'song-form'; b.append(form);
    const openForm = metric => {
      form.replaceChildren(); form.hidden = false; const now = new Date(), stamp = d => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16), when = el('input'); when.type = 'datetime-local'; when.value = when.max = stamp(now); const note = el('textarea'); note.rows = 2; const line = (n, i) => { const l = el('label', 'field'); l.append(el('span', '', n), i); return l; };
      if (metric) form.append(el('p', '', t().metric(metric.right, metric.all))); const send = el('button', 'main', t().record); send.type = 'submit'; form.append(line(t().when, when), line(t().note, note), bar(send, button(t().cancel, () => { form.hidden = true; })));
      form.onsubmit = async e => { e.preventDefault(); const at2 = when.value === stamp(now) ? Date.now() : Math.min(Date.now(), +new Date(when.value) || Date.now()); s.sessions.push({ id: uid(), when: at2, note: note.value.trim(), ...(metric || {}) }); if (s.status === 'new') s.status = 'learning'; const ok = await keep(s); told = () => ok ? t().recorded : t().notSaved; draw(); $('song-history').scrollIntoView({ block: 'center' }); };
      form.scrollIntoView({ block: 'center' }); (metric ? send : note).focus({ preventScroll: true });
    };
    const cols = el('div', 'cols'), past = el('section'), more = el('section'); past.id = 'song-history'; past.append(el('h2', '', t().history)); b.append(cols); cols.append(past, more);
    if (!s.sessions.length) past.append(el('p', '', t().noHistory)); else { past.append(el('p', 'small', t().times(s.sessions.length))); const ul = el('ul', 'sessions'); for (const x of [...s.sessions].sort((a, c) => c.when - a.when)) { const li = el('li'), d = el('div'); d.append(el('strong', '', moment(x.when))); if (x.all) d.append(el('span', '', t().metric(x.right, x.all))); if (x.note) d.append(el('span', '', x.note)); li.append(d, twice(t().removeSession, async () => { s.sessions = s.sessions.filter(q => q !== x); await keep(s); draw(); })); ul.append(li); } past.append(ul); }
    const notes = el('textarea'); notes.rows = 4; notes.value = s.notes; notes.setAttribute('aria-label', t().myNotes); let wait = 0; notes.oninput = () => { s.notes = notes.value; clearTimeout(wait); wait = setTimeout(() => keep(s), 500); }; more.append(el('h2', '', t().myNotes), notes, el('p', 'small', t().noteSaved));
    const src = v.source || { kind: 'typed' }; more.append(el('h2', '', t().source), el('p', '', (t().src[src.kind] || t().src.typed)(src.name || ''))); if (/^https:\/\//.test(src.url || '')) { const a = el('a', '', t().link), p2 = el('p'); a.href = src.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; p2.append(a); more.append(p2); } more.append(el('p', 'small', t().added(day(src.when || s.added))));
    if (v.file) { const o = el('div', 'original'); more.append(o); original(v.id).then(f => { if (!o.isConnected) return; if (f && f.bytes) showOriginal(o, f); else o.append(el('p', 'small', t().noOriginal)); }); }
    more.append(bar(s.versions.length > 1 && twice(t().removeVersion, async () => { s.versions = s.versions.filter(x => x !== v); await FILES.run('readwrite', f => f.delete(v.id)).catch(() => {}); await keep(s); chosen = 0; go({ v: 'song', id: s.id }); }), twice(t().remove, async () => { await forget(s); told = null; go({ v: 'list' }); })));
  }
  /** A button that asks once more before it removes something. */
  function twice(label, f) { let armed = 0; const b = button(label, () => { if (armed) { clearTimeout(armed); f(); } else { b.textContent = t().sure; armed = setTimeout(() => { armed = 0; b.textContent = label; }, 4000); } }, 'quiet'); return b; }
  function edit(s, v) { told = null; queue = null; const open = file => { draft = { of: s.id, ver: v.id, ...s, name: v.name || '', names: s.versions.length > 1, text: v.text, source: v.source, file, hints: [] }; go({ v: 'edit' }); }; if (v.file) original(v.id).then(f => open(f && f.bytes ? { ...v.file, ...f } : null)).then(() => {}); else open(null); }

  // ---------- Google Drive ----------
  function openDrive() { told = null; if (D.mode() === 'chooser') choosePopup(); else go({ v: 'drive', error: D.mode() === 'setup' ? 'setup' : null }); }
  const fromDrive = f => take([{ name: f.name, type: f.mime, size: 0, source: { kind: 'drive', name: f.name, url: f.url || '', driveId: f.id, when: Date.now() }, load: async () => f.bytes || (await D.get(f)).bytes }]);
  async function choosePopup() { tell(() => t().working); try { fromDrive(await D.pick(Apolo.lang)); } catch (e) { if (hidden() || !['list', 'drive'].includes(at.v)) return; told = null; if (e.code === 'cancel') tell(() => t().driveErr.cancel); else go({ v: 'drive', error: e.code }); } }
  function drawDrive(b) {
    b.prepend(bar(button('‹ ' + t().back, () => { told = null; queue = null; go({ v: 'list' }); }))); b.append(el('h2', '', t().driveTitle)); const code = at.error; if (code) b.append(el('p', 'warn', t().driveErr[code] || t().driveErr.offline)); if (code === 'setup' || code === 'blocked') return;
    if (D.mode() === 'chooser') { b.append(el('p', '', t().driveHow), bar(button(t().retry, choosePopup, 'main'))); return; }
    b.append(el('p', '', t().driveHow)); const form = el('form', 'bar'), words = el('input'); words.type = 'search'; words.value = at.words || ''; words.placeholder = t().driveFind; words.setAttribute('aria-label', t().driveFind); const send = el('button', 'main', t().find); send.type = 'submit'; form.append(words, send); const list = el('ul', 'songs'); b.append(form, list);
    const fill = files => { list.replaceChildren(...files.map(f => { const li = el('li', 'two'), d = el('div'); d.append(el('strong', '', f.name), el('span', '', f.modified ? day(+new Date(f.modified)) : '')); const x = button(t().driveUse, () => { list.querySelectorAll('button').forEach(q => { q.disabled = true; }); at.error = null; fromDrive(f); }); x.setAttribute('aria-label', `${t().driveUse}: ${f.name}`); li.append(d, x); return li; })); };
    if (at.files) fill(at.files); form.onsubmit = async e => { e.preventDefault(); const me = at; if (!words.value.trim()) return; me.words = words.value; me.error = null; send.disabled = true; tell(() => t().working); try { const files = await D.find(words.value); if (at !== me) return; me.files = files; told = files.length ? null : () => t().driveNone; } catch (err) { if (at !== me) return; me.error = err.code; me.files = null; told = null; } draw(); }; if (!at.files && !code) words.focus({ preventScroll: true });
  }

  // ---------- backup ----------
  const { to64, from64 } = Apolo;
  /** Everything about the songs, with the original files while they fit. */
  async function backup() { await ready; const files = {}; let room = 25e6; for (const s of songs) for (const v of s.versions) if (v.file && v.file.size <= room) { const f = await original(v.id); if (f && f.bytes) { files[v.id] = { name: f.name, type: f.type, data: to64(f.bytes) }; room -= v.file.size; } } return { list: songs, files }; }
  async function restore(d) {
    await ready; const s = v => typeof v === 'string' ? v : '', n = v => Number.isFinite(v) ? v : 0; if (!d || !Array.isArray(d.list)) return;
    for (const x of d.list) {
      if (!x || typeof x.id !== 'string' || !Array.isArray(x.versions)) continue;
      const clean = { id: x.id, title: s(x.title), artist: s(x.artist), genre: s(x.genre), key: s(x.key), time: s(x.time), bpm: n(x.bpm) || null, status: STATES.includes(x.status) ? x.status : 'new', notes: s(x.notes), added: n(x.added) || Date.now(), sessions: (Array.isArray(x.sessions) ? x.sessions : []).filter(q => q && n(q.when)).map(q => ({ id: s(q.id) || uid(), when: q.when, note: s(q.note), ...(n(q.all) ? { right: n(q.right), all: q.all } : {}) })),
        versions: x.versions.filter(v => v && typeof v.id === 'string').map(v => ({ id: v.id, name: s(v.name), text: s(v.text), state: v.state === 'verified' ? 'verified' : 'check', source: { kind: s(v.source && v.source.kind) || 'typed', name: s(v.source && v.source.name), url: s(v.source && v.source.url), driveId: s(v.source && v.source.driveId), when: n(v.source && v.source.when) }, file: v.file ? { name: s(v.file.name), type: s(v.file.type), size: n(v.file.size), sum: s(v.file.sum) } : null })) };
      if (!clean.versions.length) continue; const mine = find(clean.id), newer = n(x.updated);
      if (!mine) { songs.push(clean); clean.updated = newer; } else { const both = [...mine.sessions, ...clean.sessions.filter(q => !mine.sessions.some(m => m.id === q.id))]; const extra = clean.versions.filter(v => !mine.versions.some(m => m.id === v.id)); if (newer > n(mine.updated)) { const old = mine.versions.filter(v => !clean.versions.some(m => m.id === v.id)); Object.assign(mine, clean, { updated: newer, versions: [...clean.versions, ...old] }); } else mine.versions.push(...extra); mine.sessions = both; }
      await DB.run('readwrite', q => q.put(find(clean.id))); for (const v of clean.versions) { const f = d.files && d.files[v.id]; if (f && typeof f.data === 'string' && !await original(v.id)) await FILES.run('readwrite', q => q.put({ id: v.id, name: s(f.name), type: s(f.type), bytes: from64(f.data) })); }
    }
    if (!hidden()) draw();
  }

  async function clear() { await ready; quiet(); songs = []; draft = queue = told = null; at = { v: 'list' }; await DB.run('readwrite', d => d.clear()); await FILES.run('readwrite', d => d.clear()); if (!hidden()) draw(); }

  Apolo.leave.songs = quiet;
  return {
    ready, show() { ready.then(() => { if (!hidden()) draw(); }); }, open(id) { chosen = 0; told = null; at = { v: 'song', id }; }, home() { if (at.v !== 'edit') at = { v: 'list' }; told = null; }, backup, restore, clear, count: () => songs.length, chart: drawChart,
    ofGenre: g => songs.filter(s => ApolloGenres.byName(s.genre) === g), has: text => songs.find(s => s.versions.some(v => sameText(v.text, text))),
    /** Add one of Apollo's own practice charts. */
    async addChart(c, genre) { await ready; const old = this.has(c.text); if (old) return old.id; const { meta } = K.parse(c.text), s = { id: uid(), ...tidy({ ...meta, title: c.title, genre, status: 'new' }), added: Date.now(), sessions: [], versions: [{ id: uid(), name: '', text: c.text, state: 'verified', source: { kind: 'apollo', name: '', url: '', when: Date.now() }, file: null }] }; await keep(s); return s.id; }
  };
})();
