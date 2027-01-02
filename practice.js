'use strict';
{
const { $, el, store, nameOf } = Apolo;
const T = {
  en: { repeats: 'Play the repeats', hear: 'Hear it', quiet: 'Stop', tune: 'Tune to my piano', start: 'Start listening', stop: 'Finish', again: 'Play again', howTitle: 'How it works', resTitle: 'Your practice',
    how: ['Add sheet music, as a PDF, a scanned PDF, a MusicXML or a MIDI file. Apollo reads it on this device and keeps it in this browser.', 'Choose a few bars and one hand or both, and listen to them once.', 'Press Start listening and play. Each note is marked right, wrong, missed or unsure.', 'Tap a mark if Apollo got it wrong.', 'Turn on Check the reading to see and correct the notes Apollo found.', 'Timing is compared with your own pace, so you can play slowly.'],
    none: 'Nothing recorded yet. Results stay in this browser, and no audio is saved or sent.', clear: 'Clear results', sure: 'Tap again to clear',
    timed: r => (r.off ? ` Early or late: ${r.off}.` : ' Timing: steady.') + ` Pace: about ♩ = ${r.bpm}.` + (r.drift > .08 ? ' You sped up along the way.' : r.drift < -.08 ? ' You slowed down along the way.' : ''), early: 'early', late: 'late', loop: 'Repeat', looped: 'Listening again. Play from the first note.',
    mapTitle: 'Bar by bar', mapHint: 'Your last try of each bar: ✓ when at least 90% was right, otherwise how much was. ‹› means the timing slipped. Tap a bar to practise it.', weak: 'Work on these next:', untried: 'not practised yet', slipped: 'timing slipped',
    heads: ['Piece', 'Tries', 'Best', 'Last'], idle: 'Press Start listening, then play from the first note.', listening: 'Listening. Play from the first note.',
    heard: n => `Heard ${n}.`, extra: ' It was not on the sheet.', opening: 'Waiting for the microphone. Allow it if your browser asks.',
    denied: 'The microphone is not available here. Open this page in Chrome, Edge or Safari, and allow the microphone when asked.', nomic: 'No microphone was found on this device.',
    tuneAsk: k => `Play the A above middle C, and let it ring. ${k} of 3.`, tuneFar: 'That did not sound like the A above middle C. Try again.',
    tuned: c => Math.abs(c) < 3 ? 'Done. Your piano is at standard pitch.' : `Done. Your piano is ${Math.abs(c)} cents ${c < 0 ? 'below' : 'above'} standard pitch. Apollo now allows for that.`,
    result: r => `Right: ${r.right}. Wrong: ${r.wrong}. Missed: ${r.missed}. Unsure: ${r.unsure}. Tap any mark that is not true.`, nothing: 'Apollo heard no notes. Move closer to the piano and try again.',
    right: 'right', wrong: 'wrong', missed: 'missed', unsure: 'unsure', next: 'next', now: 'playing', dot: 'edit', disputed: 'disputed', noScore: 'The sheet music could not load. Check your connection and reload.',
    add: '+ Add sheet music', from: 'Bars', to: 'to', of: n => `of ${n}`, back: 'Earlier bars', ahead: 'Later bars', hands: 'Hands', handList: ['Both', 'Right', 'Left'], speed: 'Speed', check: 'Check the reading', drop: 'Remove this piece',
    reading: f => `Reading ${f}.`, read: (b, n) => `Read ${n} notes in ${b} bars. Listen to it, or start playing.`, scan: 'This PDF is a scan, a picture of the page. Apollo can work out its notes on this device. The first time, that needs a download of 90 MB.', scanGo: 'Read this scan', scanStop: 'Stop reading', scanLoad: n => `Getting the note reader: ${n}%. This happens once.`, scanFind: (p, n) => `Looking for the staves on page ${p} of ${n}.`, scanLine: (a, n, left) => `Reading line ${a} of ${n}.` + (left ? ` About ${left} min left. Keep this page open.` : ' Keep this page open.'), scanNone: 'Apollo found no piano music in this scan. A straight, sharp scan of printed music works best.', scanFail: 'The scan could not be read here. The device may be short of memory, or offline. Nothing was changed.',
    noMusic: 'Apollo found no sheet music it can read in this PDF. It reads PDFs exported from music software such as Sibelius.', badFile: 'This file could not be opened. Add a PDF or a MusicXML file.', noScan: 'Add the scanned PDF first, then its reading file.', nothingHere: 'There are no notes to play in these bars for this hand.',
    rhythm: b => `The rhythm Apollo read does not fill the bar in bar ${b}. Check it against the page.`, approx: 'This piece was read from a scan, so expect some mistakes. The marks sit above the staff, close to each note.', checkHint: 'Tap a dot above the notes to see or correct what Apollo read there.',
    lower: 'Lower', higher: 'Higher', remove: 'Remove', close: 'Close', bar: 'Bar', sureDrop: 'Tap again to remove', full: 'This browser could not save the piece. It will be gone when you close the page.',
    zoomOut: 'Smaller', zoomIn: 'Larger', full2: 'Full screen', unfull: 'Leave full screen', input: 'Play on', inputs: ['My piano', 'MIDI keyboard', 'The screen'], noMidi: 'No MIDI keyboard was found. Connect it and try again, or choose another way to play.', onlyBar: 'Practise this bar', fromHere: 'Start here', toHere: 'End here', tapHint: 'Tap a note to see its name, hand, finger, length and place in the music.',
    memo: (a, b) => a === b ? `Notes on bar ${a}` : `Notes on bars ${a} to ${b}`, memoHold: 'What to remember here', hard: 'Mark as a difficult passage', noted: 'Your notes', saveNote: 'Save note', dropNote: 'Remove note', midiRead: 'This came from a MIDI file, which says which keys go down and when. The writing, hands and lengths are a best guess.',
    pieces: ['Single notes', 'Low notes', 'Ode to Joy', 'Two at once', 'Chords', 'Both hands'] },
  pt: { repeats: 'Tocar as repetições', hear: 'Ouvir', quiet: 'Parar', tune: 'Afinar com meu piano', start: 'Começar a ouvir', stop: 'Terminar', again: 'Tocar de novo', howTitle: 'Como funciona', resTitle: 'Sua prática',
    how: ['Adicione uma partitura, em PDF, PDF digitalizado, MusicXML ou MIDI. O Apollo lê neste aparelho e guarda neste navegador.', 'Escolha alguns compassos e uma mão ou as duas, e ouça uma vez.', 'Aperte Começar a ouvir e toque. Cada nota é marcada como certa, errada, não tocada ou incerta.', 'Toque em uma marca se o Apollo errou.', 'Ligue Conferir a leitura para ver e corrigir as notas que o Apollo encontrou.', 'O tempo é comparado com o seu próprio andamento, então pode tocar devagar.'],
    none: 'Nada registrado ainda. Os resultados ficam neste navegador, e nenhum áudio é salvo ou enviado.', clear: 'Apagar resultados', sure: 'Toque de novo para apagar',
    timed: r => (r.off ? ` Adiantadas ou atrasadas: ${r.off}.` : ' Tempo: firme.') + ` Andamento: cerca de ♩ = ${r.bpm}.` + (r.drift > .08 ? ' Você acelerou no caminho.' : r.drift < -.08 ? ' Você desacelerou no caminho.' : ''), early: 'adiantada', late: 'atrasada', loop: 'Repetir', looped: 'Ouvindo de novo. Toque desde a primeira nota.',
    mapTitle: 'Compasso por compasso', mapHint: 'Sua última tentativa de cada compasso: ✓ quando pelo menos 90% saiu certo; senão, quanto saiu. ‹› indica que o tempo escapou. Toque em um compasso para praticá-lo.', weak: 'Trabalhe estes a seguir:', untried: 'ainda não praticado', slipped: 'o tempo escapou',
    heads: ['Peça', 'Tentativas', 'Melhor', 'Última'], idle: 'Aperte Começar a ouvir e toque desde a primeira nota.', listening: 'Ouvindo. Toque desde a primeira nota.',
    heard: n => `Ouvi ${n}.`, extra: ' Não estava na partitura.', opening: 'Aguardando o microfone. Permita o acesso se o navegador pedir.',
    denied: 'O microfone não está disponível aqui. Abra esta página no Chrome, Edge ou Safari e permita o microfone.', nomic: 'Nenhum microfone foi encontrado neste aparelho.',
    tuneAsk: k => `Toque o Lá acima do Dó central e deixe soar. ${k} de 3.`, tuneFar: 'Isso não pareceu o Lá acima do Dó central. Tente de novo.',
    tuned: c => Math.abs(c) < 3 ? 'Pronto. Seu piano está na afinação padrão.' : `Pronto. Seu piano está ${Math.abs(c)} cents ${c < 0 ? 'abaixo' : 'acima'} da afinação padrão. O Apollo já leva isso em conta.`,
    result: r => `Certas: ${r.right}. Erradas: ${r.wrong}. Não tocadas: ${r.missed}. Incertas: ${r.unsure}. Toque nas marcas que não estão corretas.`, nothing: 'O Apollo não ouviu nenhuma nota. Chegue mais perto do piano e tente de novo.',
    right: 'certa', wrong: 'errada', missed: 'não tocada', unsure: 'incerta', next: 'próxima', now: 'tocando', dot: 'editar', disputed: 'contestada', noScore: 'A partitura não carregou. Verifique a conexão e recarregue.',
    add: '+ Adicionar partitura', from: 'Compassos', to: 'a', of: n => `de ${n}`, back: 'Compassos anteriores', ahead: 'Próximos compassos', hands: 'Mãos', handList: ['Duas', 'Direita', 'Esquerda'], speed: 'Velocidade', check: 'Conferir a leitura', drop: 'Remover esta peça',
    reading: f => `Lendo ${f}.`, read: (b, n) => `Li ${n} notas em ${b} compassos. Ouça ou comece a tocar.`, scan: 'Este PDF é digitalizado, uma imagem da página. O Apollo consegue descobrir as notas neste aparelho. Na primeira vez, isso precisa de um download de 90 MB.', scanGo: 'Ler esta digitalização', scanStop: 'Parar a leitura', scanLoad: n => `Baixando o leitor de notas: ${n}%. Isso acontece uma vez só.`, scanFind: (p, n) => `Procurando as pautas na página ${p} de ${n}.`, scanLine: (a, n, left) => `Lendo a linha ${a} de ${n}.` + (left ? ` Faltam cerca de ${left} min. Mantenha esta página aberta.` : ' Mantenha esta página aberta.'), scanNone: 'O Apollo não achou música para piano nesta digitalização. Uma imagem reta e nítida de música impressa funciona melhor.', scanFail: 'Não foi possível ler a digitalização aqui. O aparelho pode estar com pouca memória ou sem internet. Nada foi alterado.',
    noMusic: 'O Apollo não encontrou partitura que consiga ler neste PDF. Ele lê PDFs exportados de programas de música, como o Sibelius.', badFile: 'Não foi possível abrir este arquivo. Adicione um PDF ou um arquivo MusicXML.', noScan: 'Adicione primeiro o PDF digitalizado e depois o arquivo de leitura.', nothingHere: 'Não há notas para tocar nestes compassos com esta mão.',
    rhythm: b => `O ritmo que o Apollo leu não completa o compasso em: ${b}. Confira na página.`, approx: 'Esta peça foi lida de uma digitalização, então pode haver erros. As marcas ficam acima da pauta, perto de cada nota.', checkHint: 'Toque em um ponto acima das notas para ver ou corrigir o que o Apollo leu ali.',
    lower: 'Mais grave', higher: 'Mais aguda', remove: 'Remover', close: 'Fechar', bar: 'Compasso', sureDrop: 'Toque de novo para remover', full: 'Este navegador não conseguiu guardar a peça. Ela some quando você fechar a página.',
    zoomOut: 'Menor', zoomIn: 'Maior', full2: 'Tela cheia', unfull: 'Sair da tela cheia', input: 'Tocar em', inputs: ['Meu piano', 'Teclado MIDI', 'A tela'], noMidi: 'Nenhum teclado MIDI foi encontrado. Conecte e tente de novo, ou escolha outra forma de tocar.', onlyBar: 'Praticar este compasso', fromHere: 'Começar aqui', toHere: 'Terminar aqui', tapHint: 'Toque em uma nota para ver nome, mão, dedo, duração e lugar na música.',
    memo: (a, b) => a === b ? `Anotações do compasso ${a}` : `Anotações dos compassos ${a} a ${b}`, memoHold: 'O que lembrar aqui', hard: 'Marcar como trecho difícil', noted: 'Suas anotações', saveNote: 'Salvar anotação', dropNote: 'Remover anotação', midiRead: 'Isto veio de um arquivo MIDI, que diz quais teclas descem e quando. A escrita, as mãos e as durações são a melhor estimativa.',
    pieces: ['Notas simples', 'Notas graves', 'Ode à Alegria', 'Duas juntas', 'Acordes', 'Duas mãos'] }
};
const EARLY = { early: '‹', late: '›' };
const GLYPH = { right: '✓', wrong: '✕', missed: '–', unsure: '?', next: '▾', now: '▾', dot: '•' };

// Each bar: r = right hand, l = left hand. "c4+e4:q" is C and E together for one beat; ":qd" is dotted.
const EXERCISES = [
  [{ r: 'c4:q e4:q d4:q g4:q' }, { r: 'f4:q a4:q b4:q c5:q' }],
  [{ l: 'c3:q e3:q d3:q g3:q' }, { l: 'f3:q a3:q b3:q c4:q' }],
  [{ r: 'e4:q e4:q f4:q g4:q' }, { r: 'g4:q f4:q e4:q d4:q' }, { r: 'c4:q c4:q d4:q e4:q' }, { r: 'e4:qd d4:8 d4:h' }],
  [{ r: 'c4+e4:q d4+f4:q e4+g4:q f4+a4:q' }, { r: 'e4+g4:q d4+f4:q c4+e4:h' }],
  [{ r: 'c4+e4+g4:h c4+f4+a4:h' }, { r: 'b3+d4+g4:h c4+e4+g4:h' }],
  [{ r: 'e4:q e4:q f4:q g4:q', l: 'c3:h g3:h' }, { r: 'g4:q f4:q e4:q d4:q', l: 'c3:h g3:h' }, { r: 'c4:w', l: 'c3+g3:w' }]
];
let results = store.get('results', []);
// `current` is an exercise number or a sheet. A step is everything struck at one moment: { at, midis, sounds, x, top, host, ... }
let sheets = [], current = 0, from = 1, to = 1, hands = 'rl', checking = false, fixing = null, playing = -1;
let mode = 'idle', steps = [], want = [], strikes = [], outcome = null, record = null, tuneHits = [], heard = [], timer = 0, loop = false, message = null, drawId = 0, keys = null;
const t = () => T[Apolo.lang], isSheet = () => typeof current === 'object';
const say = f => { message = f; $('status').textContent = f(); };

// ---------- saved pieces ----------
const db = Apolo.records('apolo', 'pieces');
const save = s => db.run('readwrite', o => o.put({ id: s.id, name: s.name, bytes: s.bytes, reading: s.approx && !s.xml ? s.reading : null, edits: s.edits, from: s.from, to: s.to, memos: s.memos, midi: s.midi })).then(() => true, () => false);
const isPdf = bytes => String.fromCharCode(...new Uint8Array(bytes.slice(0, 1024))).includes('%PDF');
// ---------- MusicXML: the notes come written in the file, and OpenSheetMusicDisplay engraves them ----------
let engraver = null;
const loadEngraver = () => engraver = engraver || new Promise((ok, no) => { const s = document.createElement('script'), vex = window.Vex; s.src = 'osmd.min.js'; s.onload = () => { if (vex) window.Vex = vex; ok(window.opensheetmusicdisplay); }; s.onerror = () => { engraver = null; no(new Error('engraver')); }; document.head.append(s); });
async function openXml(s) {
  const { OpenSheetMusicDisplay } = await loadEngraver(), host = el('div'), head = new Uint8Array(s.bytes.slice(0, 2));
  s.sheet = new OpenSheetMusicDisplay(host, { autoResize: false, backend: 'svg', drawTitle: false, drawSubtitle: false, drawComposer: false, drawLyricist: false, drawPartNames: false, drawingParameters: 'compacttight', renderSingleHorizontalStaffline: false });
  Object.assign(s.sheet.EngravingRules, { PageTopMargin: 6, PageTopMarginNarrow: 6, MinimumDistanceBetweenSystems: 9, MinSkyBottomDistBetweenSystems: 7, StretchLastSystemLine: true });   // room for the marks
  // .mxl is a zip; plain files may be UTF-8 or UTF-16
  if (head[0] === 0x50 && head[1] === 0x4b) await s.sheet.load(new Blob([s.bytes])); else await s.sheet.load(new TextDecoder(head[0] === 0xff ? 'utf-16le' : head[0] === 0xfe ? 'utf-16be' : 'utf-8').decode(s.bytes));
  s.host = host; const parts = s.sheet.Sheet.Instruments, part = parts.find(p => p.Staves.length === 2) || parts[0]; parts.forEach(p => { p.Visible = p === part; });
  const staves = part.Staves.map(v => v.idInMusicSheet), list = s.sheet.Sheet.SourceMeasures;
  s.kind = 'music'; s.xml = true; s.doc = { numPages: 0 }; s.tempo = s.sheet.Sheet.HasBPMInfo && s.sheet.Sheet.DefaultStartTempoInBpm || 0; let fifths;
  const instructions = m => [...(m.FirstRepetitionInstructions || []), ...(m.LastRepetitionInstructions || [])], KIND = { start: 0, back: 2, ending: 3 };
  const LET = { 0: 'c', 2: 'd', 4: 'e', 5: 'f', 7: 'g', 9: 'a', 11: 'b' }, named = p => LET[p.FundamentalNote] + ({ 1: '#', '-1': 'b', 2: '##', '-2': 'bb' }[p.AccidentalHalfTones] || '') + (p.Octave + 3);
  const keyAt = m => { for (const e of m.FirstInstructionsStaffEntries || []) if (e) for (const q of e.Instructions) if (q.keyTypeOriginal !== undefined || 'Key' in q) fifths = q.Key; return fifths; }, fingerOf = (v, n) => { const list = (v.TechnicalInstructions || []).filter(q => q.type === 0); return (list.find(q => q.sourceNote === n) || (v.Notes.length === 1 ? list[0] : null) || {}).value; };
  const trimmed = v => (v.OrnamentContainer ? { ornament: true } : {});
  s.reading = { systems: [], measures: list.map((m, i) => ({ ...(instructions(m).some(q => q.type === KIND.start) ? { start: true } : {}), ...(instructions(m).some(q => q.type === KIND.back) ? { end: true } : {}), ...(instructions(m).some(q => q.type === KIND.ending) ? { ending: instructions(m).find(q => q.type === KIND.ending).endingIndices } : {}), number: i + 1, system: i >> 2, fifths: keyAt(m), ok: true, beats: m.Duration.RealValue * 4, notes: m.VerticalSourceStaffEntryContainers.flatMap(c => staves.flatMap((id, h) => {
    const e = c.StaffEntries[id]; if (!e) return [];
    const quick = e.VoiceEntries.filter(v => v.IsGrace).flatMap(v => v.Notes.filter(n => n.Pitch).map(n => n.halfTone + 12));
    return e.VoiceEntries.filter(v => !v.IsGrace).flatMap(v => v.Notes.filter(n => !n.isRest() && n.Pitch).map(n => ({ midi: n.halfTone + 12, t: c.Timestamp.RealValue * 4, beats: n.Length.RealValue * 4, hand: h ? 'l' : 'r', key2: named(n.Pitch), finger: fingerOf(v, n), tied: !!n.NoteTie && n.NoteTie.StartNote !== n, id: n, ...trimmed(v), ...(quick.length ? { before: quick } : {}) })));
  })) })) };
  if (!s.reading.measures.some(m => m.notes.length)) throw new Error('no notes');
}
/** What the learner wrote about a bar: { from, to, text, hard }. */
const memoOf = (s, bar) => (s.memos || []).find(m => m.from <= bar && bar <= m.to);
function shade(host, x, y, w, h, bar) { const m = memoOf(current, bar), i = el('div', 'passage' + (m.hard ? ' hard' : '')); i.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; if (bar === m.from && m.text) i.append(el('span', '', '✎')); host.append(i); }
let zoom = store.get('zoom', 1), input = store.get('input', 'mic');
function drawXml(box) {
  const s = current, strip = el('div', 'strip xml'), list = s.sheet.Sheet.SourceMeasures; box.append(strip); strip.append(s.host);
  steps = sheetSteps(s);
  s.sheet.setOptions({ drawFromMeasureNumber: list[from - 1].MeasureNumber, drawUpToMeasureNumber: list[to - 1].MeasureNumber }); s.sheet.zoom = (strip.clientWidth < 600 ? .8 : 1.1) * zoom; s.sheet.render();
  const at = new Map(), zero = strip.getBoundingClientRect();
  for (const m of s.sheet.GraphicSheet.MeasureList.slice(from - 1, to)) for (const g of m) if (g) for (const e of g.staffEntries) for (const v of e.graphicalVoiceEntries) for (const n of v.notes) at.set(n.sourceNote, { n, line: g.ParentStaffLine });
  const unit2 = 10 * s.sheet.zoom; s.sheet.GraphicSheet.MeasureList.slice(from - 1, to).forEach((m, k) => { if (!memoOf(s, from + k)) return; const gs = m.filter(Boolean), a = gs[0], z = gs.at(-1); if (!a || !a.ParentStaffLine) return; const p = a.PositionAndShape, y0 = a.ParentStaffLine.PositionAndShape.AbsolutePosition.y, y1 = z.ParentStaffLine.PositionAndShape.AbsolutePosition.y + 4; shade(strip, p.AbsolutePosition.x * unit2 + s.host.offsetLeft, (y0 - 1) * unit2 + s.host.offsetTop, p.Size.width * unit2, (y1 - y0 + 2) * unit2, from + k); });
  for (const st of steps) {
    if (st.first) continue; st.host = strip; st.heads = []; const xs = [], tops = [];
    for (const n of st.notes) {
      const q = at.get(n.id), ring = el('i', 'ring'); ring.hidden = true; strip.append(ring); st.heads.push(ring); if (!q) continue;
      const unit = 10 * s.sheet.zoom, p = q.n.PositionAndShape.AbsolutePosition, x = p.x * unit + s.host.offsetLeft, y = p.y * unit + s.host.offsetTop;
      ring.style.cssText = `left:${x}px;top:${y}px;width:${unit * 1.3 + 10}px;height:${unit + 10}px`; xs.push(x); tops.push(y - 52, (q.line ? q.line.PositionAndShape.AbsolutePosition.y * unit : y) + s.host.offsetTop - 44);
    }
    st.x = xs.length ? xs.sort((a, b) => a - b)[xs.length >> 1] : 0; st.top = Math.max(0, Math.min(...tops, Infinity)); if (!Number.isFinite(st.top)) st.top = 0;
  }
}
const openPdf = Apolo.openPdf;
function applyEdits(s) {
  // the reading is kept as it was; corrections are stored apart, by bar and note
  s.measures = s.reading.measures.map((m, i) => ({ ...m, notes: m.notes.map((n, k) => ({ ...n, key: i + ':' + k, midi: n.midi + (s.edits[i + ':' + k] || 0) })).filter(n => s.edits[n.key] !== 'x') }));
}
async function prepare(s) {
  s.edits = s.edits || {};
  if (!isPdf(s.bytes)) { await openXml(s); applyEdits(s); return s; }
  s.doc = await openPdf(s.bytes); s.edits = s.edits || {};
  if (s.reading) { // a reading made elsewhere may have been improved since
    s.approx = true; const r = await fetch(`reading-${s.bytes.byteLength}.json`).then(q => q.ok ? q.json() : null).catch(() => null);
    if (validReading(r) && !s.reading.own && (r.rev || 1) > (s.reading.rev || 1)) { s.reading = r; save(s); }
  }
  else { const r = await ApoloReader.readPdf(s.doc, Apolo.pdfOps); s.kind = r.kind; if (r.kind === 'music') s.reading = r; }
  if (s.reading) applyEdits(s);
  return s;
}
// corrections from a backup wait here until their PDF is added again
let waiting = store.get('waiting', []);
function restoreEdits(s) { const w = waiting.find(p => p.size === s.bytes.byteLength); if (!w || !s.reading) return; s.edits = { ...w.edits, ...s.edits }; applyEdits(s); save(s); waiting = waiting.filter(p => p !== w); store.set('waiting', waiting); }
const validReading = r => r && r.apolo === 1 && Array.isArray(r.systems) && Array.isArray(r.measures) && r.measures.length && r.measures.every(m => Array.isArray(m.notes) && r.systems[m.system] && m.notes.every(n => Number.isFinite(n.midi) && Number.isFinite(n.t) && Number.isFinite(n.beats) && Number.isFinite(n.x)));
async function addFiles(files) {
  reset(); let show = null, why = null;
  const list = [...files].sort((a, b) => /\.json$/i.test(a.name) - /\.json$/i.test(b.name));
  for (const f of list) {
    say(() => t().reading(f.name));
    try {
      if (/\.json$/i.test(f.name)) {
        const r = JSON.parse(await f.text()); if (!validReading(r)) throw 0;
        const s = sheets.filter(s => (!s.reading || s.approx) && s.doc.numPages === r.pages).pop();
        if (!s) { why = () => t().noScan; continue; }
        s.reading = r; s.approx = true; s.edits = {}; s.from = s.to = 0; applyEdits(s); show = s;
      } else {
        let bytes = await f.arrayBuffer(), name = f.label || f.name.replace(/\.(pdf|mxl|xml|musicxml|midi?)$/i, '').replace(/[-_]+/g, ' ').trim(), midi = false; if (ApolloScore.isMidi(bytes)) { bytes = new TextEncoder().encode(ApolloScore.fromMidi(bytes, name)).buffer; midi = true; }
        const s = await prepare({ id: Date.now() + Math.random(), name, bytes, ...(midi ? { midi } : {}) });
        if (s.kind === 'scan') { // a reading made elsewhere for exactly this file may sit beside the page
          const r = await fetch(`reading-${s.bytes.byteLength}.json`).then(q => q.ok ? q.json() : null).catch(() => null);
          if (validReading(r) && r.pages === s.doc.numPages) { s.reading = r; s.approx = true; applyEdits(s); }
        }
        if (!s.reading && s.kind !== 'scan') { why = () => t().noMusic; continue; }
        sheets.push(s); show = s; restoreEdits(s);
      }
      if (!await save(show)) why = () => t().full;
    } catch (e) { console.error(e); why = () => t().badFile; }
  }
  drawPieces(); if (show) choose(show); if (why) say(why);
}

// ---------- drawing an exercise ----------
function drawExercise(box) {
  steps = Apolo.staff(box, EXERCISES[current]) || [];
  if (!steps.length) say(() => t().noScore);
}

// ---------- drawing a sheet ----------
let withRepeats = store.get('repeats', true);
/** Bars of the chosen range in playing order, as indexes. */
const barOrder = s => { const plain = Array.from({ length: to - from + 1 }, (_, i) => from - 1 + i); if (!s.measures.some(m => m.end)) return { plain, list: plain, any: false }; const full = ApoloReader.playOrder(s.measures, from - 1, to - 1), any = full.length !== plain.length; return { plain, list: any && withRepeats ? full : plain, any }; };
function sheetSteps(s) {
  const out = [], done = new Map(), trills = []; let base = 0;
  for (const i of barOrder(s).list) {
    const m = s.measures[i], by = new Map(), again = done.get(i);
    for (const n of m.notes) {
      if (!hands.includes(n.hand)) continue;
      if (n.tied) { for (let i = out.length - 1; i >= 0; i--) { const q = out[i].sounds.find(q => q[0] === n.midi); if (q) { q[1] += n.beats; break; } } for (const st of by.values()) { const q = st.sounds.find(q => q[0] === n.midi); if (q && st.at < base + n.t) q[1] += n.beats; } continue; }
      if (!by.has(n.t)) by.set(n.t, { at: base + n.t, midis: [], sounds: [], notes: [], bar: m.number, system: m.system });
      const st = by.get(n.t); if (!st.midis.includes(n.midi)) { st.midis.push(n.midi); st.sounds.push([n.midi, n.beats]); } st.notes.push(n);
      if (n.ornament) trills.push({ from: base + n.t, to: base + n.t + n.beats, midis: [-2, -1, 0, 1, 2].map(d => n.midi + d) }); if (n.before) st.midis.before = [...(st.midis.before || []), ...n.before];
    }
    const list = [...by.values()].sort((a, b) => a.at - b.at); if (again) list.forEach((st, k) => { st.first = again[k]; }); else done.set(i, list);
    out.push(...list); base += m.beats;
  }
  for (const st of out) { const near = trills.filter(q => q.from <= st.at + 1e-6 && q.to > st.at + 1e-6).flatMap(q => q.midis); if (near.length) st.midis.near = near; }
  return out;
}
async function drawSheet(box) {
  const s = current, id = drawId; box.classList.add('wide');
  if (!s.reading) return;
  steps = sheetSteps(s);
  const bars = s.measures.slice(from - 1, to), used = [...new Set(bars.map(m => m.system))], pages = new Map();
  const jobs = [];
  for (const k of used) {
    const y = s.reading.systems[k], strip = el('div', 'strip'), canvas = el('canvas'); if (zoom !== 1) { strip.style.width = zoom * 100 + '%'; strip.style.minWidth = 760 * Math.min(1, zoom) + 'px'; } box.append(strip); strip.append(canvas);
    const wide = strip.clientWidth, scale = wide / (y.x1 - y.x0), room = 34 / scale;             // room above the staff for the marks
    const y0 = Math.min(y.y0, y.top - y.gap * 2) - 0, px = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(wide * px); canvas.height = Math.round((y.y1 - y0 + room) * scale * px);
    strip.style.aspectRatio = `${canvas.width} / ${canvas.height}`;
    const X = x => (x - y.x0) * scale, Y = v => (v - y0 + room) * scale;
    for (const st of steps.filter(q => q.system === k && !q.first)) {
      const xs = st.notes.map(n => n.x + n.w / 2).sort((a, b) => a - b);
      st.x = X(xs[xs.length >> 1]); st.top = 0; st.host = strip; st.heads = [];
      if (!s.approx) for (const n of st.notes) { const r = el('i', 'ring'); r.hidden = true; r.style.cssText = `left:${X(n.x + n.w / 2)}px;top:${Y(n.y)}px;width:${n.w * scale + 12}px;height:${y.gap * scale + 12}px`; strip.append(r); st.heads.push(r); }
    }
    // grey out bars on this line that are not being practised
    const mine = s.measures.filter(m => m.system === k), inside = mine.filter(m => m.number >= from && m.number <= to);
    const edge = m => m.x0 ?? Math.min(...m.notes.map(n => n.x), Infinity) - y.gap * 2, right = m => { const n = mine[mine.indexOf(m) + 1]; return m.x1 ?? (n ? edge(n) : y.x1); };
    const veil = (a, b) => { if (!(b - a > 1)) return; const v = el('div', 'veil'); v.style.left = X(a) + 'px'; v.style.width = (b - a) * scale + 'px'; strip.append(v); };
    for (const m of inside) if (memoOf(s, m.number)) { const a = edge(m), b = right(m); if (b > a) shade(strip, X(a), Y(y.top - y.gap), (b - a) * scale, (y.y1 - y.top) * scale, m.number); }
    if (inside[0] !== mine[0]) veil(edge(mine[0]), edge(inside[0]));
    if (inside.at(-1) !== mine.at(-1)) veil(right(inside.at(-1)), y.x1);
    jobs.push(async () => {
      if (!pages.has(y.page)) pages.set(y.page, s.doc.getPage(y.page));
      const page = await pages.get(y.page); if (id !== drawId) return;
      const c = canvas.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: c, viewport: page.getViewport({ scale: scale * px, offsetX: -y.x0 * scale * px, offsetY: (room - y0) * scale * px }) }).promise;
      c.fillStyle = '#fff'; c.fillRect(0, 0, canvas.width, room * scale * px * 0.95);             // keep the row of marks clear
    });
  }
  return (async () => { for (const j of jobs) if (id === drawId) await j().catch(e => console.error(e)); })();
}

let unseen = false;   // drawn while the page was hidden, so without a width
function draw() {
  closeCard(); drawId++; const box = $('score'); unseen = !box.clientWidth; box.textContent = ''; box.className = ''; steps = []; closeFix();
  if (isSheet()) { if (current.xml) drawXml(box); else drawSheet(box); } else drawExercise(box);
  want = steps.map(s => s.midis);
  steps.forEach((s, i) => { s.all = [i]; if (s.first) steps[steps.indexOf(s.first)].all.push(i); });      // a repeated bar shows one mark for all its rounds
  steps.forEach((s, i) => {
    if (!s.host) return;
    const b = el('button', 'mark'); b.style.left = s.x + 'px'; b.style.top = s.top + 'px'; b.onclick = () => mode === 'done' ? dispute(worst(s)) : checking ? openFix(i) : 0; s.host.append(b); s.mark = b;
  });
  for (const s of steps) if (s.first) Object.assign(s, { host: s.first.host, x: s.first.x, top: s.first.top });
  paint();
}
/** Of all the times a step was played, the one to show: the worst. */
const worst = s => { const list = outcome ? s.all.filter(i => outcome.marks[i]) : [], bad = q => ['right', 'unsure', 'missed', 'wrong'].indexOf(outcome.marks[q].status); return list.length ? list.reduce((a, b) => bad(b) > bad(a) ? b : a) : s.all[0]; };
function paint() {
  const place = outcome ? outcome.place : 0;
  steps.forEach((s, i) => {
    if (!s.mark) return;
    const here = mode === 'listen' && s.all.includes(place); if (s.all.length > 1) i = worst(s);
    const m = !(here && !outcome?.marks[place]) && outcome && outcome.marks[i], state = m ? m.status : here ? 'next' : s.all.includes(playing) ? 'now' : checking && mode === 'idle' ? 'dot' : '';
    const off = !!(record && mode === 'done' && record.off.includes(i));
    s.mark.hidden = !state; s.mark.className = 'mark ' + state; const slip = m && outcome.slips && outcome.slips[i]; s.mark.textContent = GLYPH[state] || ''; if (slip) s.mark.append(el('b', 'slip', EARLY[slip])); s.mark.dataset.off = off ? 1 : 0;
    s.mark.disabled = !(mode === 'done' || state === 'dot'); s.mark.style.opacity = 1;
    s.mark.setAttribute('aria-label', `${s.midis.map(nameOf).join(' + ')}: ${t()[state] || ''}${slip ? ', ' + t()[slip] : ''}${off ? ', ' + t().disputed : ''}`);
    for (const [k, h] of s.heads.entries()) if (isSheet()) { let one = !m ? '' : m.per && m.status !== 'right' ? m.per[s.midis.indexOf(s.notes[k].midi)] : m.status; if (one === 'wrong' && m.status === 'unsure') one = 'unsure'; h.hidden = !m; h.className = 'ring ' + one; } else h.setAttribute('class', 'vf-stavenote ' + (m ? state : ''));
  });
  const next = mode === 'tune' ? [69] : mode === 'listen' ? want[place] || [] : playing >= 0 ? want[playing] || [] : fixing !== null ? want[fixing] || [] : [];
  if (keys) keys.paint(next, heard);
}
function follow(i) {
  const s = steps[i]; if (!s || !s.host || !isSheet()) return;
  const box = $('score'), spot = current.xml && s.mark ? s.mark : s.host, a = spot.getBoundingClientRect();
  if (a.top < 0 || a.bottom > innerHeight) spot.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  if (box.scrollWidth > box.clientWidth && (s.x < box.scrollLeft + 40 || s.x > box.scrollLeft + box.clientWidth - 90)) box.scrollLeft = s.x - 60;
}
function drawKeys() {
  const all = isSheet() ? want.flat() : [];
  keys = Apolo.keyboard($('keys'), { lo: Math.min(48, ...all.map(m => m - m % 12)), hi: Math.max(84, ...all.map(m => m + (12 - m % 12) % 12)), onKey: m => { if (!Apolo.tapKey(m) && Apolo.mic.on) return; Apolo.sound().then(c => Apolo.strike(c.destination, m, c.currentTime, .6)); } }); paint();
}

// ---------- correcting the reading ----------
function closeFix() { fixing = null; $('fix').hidden = true; $('fix').textContent = ''; }
function openFix(i) {
  const s = current, st = steps[i], box = $('fix'); fixing = i; box.hidden = false; box.textContent = '';
  box.append(el('p', '', `${t().bar} ${st.bar}`));
  for (const n of [...st.notes].sort((a, b) => b.midi - a.midi)) {
    const row = el('div'); row.append(el('strong', '', `${nameOf(n.midi)} (${t().handList[n.hand === 'r' ? 1 : 2].toLowerCase()})`));
    const change = v => { s.edits[n.key] = v === 'x' ? 'x' : (s.edits[n.key] || 0) + v; save(s); applyEdits(s); draw(); const again = steps.findIndex(q => q.at === st.at); if (again >= 0) openFix(again); };
    for (const [label, v] of [[t().lower, -1], [t().higher, 1], [t().remove, 'x']]) { const b = el('button', '', label); b.onclick = () => change(v); row.append(b); }
    box.append(row);
  }
  const c = el('button', '', t().close); c.onclick = () => { closeFix(); paint(); }; box.append(c); paint();
}

// ---------- touching a note, and notes about a passage ----------
/** The note under a touch: its name, place on the staff, hand, finger, length and what sounds with it. */
function closeCard() { $('n-info').hidden = true; $('n-info').replaceChildren(); }
function touch(e) {
  if (e.target.closest('button') || checking || mode === 'listen' || mode === 'tune') return;
  let best = null, near = 46 * 46; const x = e.clientX, y = e.clientY;
  for (const s of steps) { if (!s.host || s.first) continue; const q = s.host.getBoundingClientRect(); if (y < q.top || y > q.bottom) continue;
    if (isSheet() && s.heads.length) s.heads.forEach((h, k) => { const dx = q.left + parseFloat(h.style.left) - x, dy = q.top + parseFloat(h.style.top) - y, d = dx * dx + dy * dy; if (d < near) { near = d; best = { s, k }; } });
    else if (!isSheet()) s.heads.forEach((h, k) => { const b = h.getBoundingClientRect(), dx = b.left + b.width / 2 - x, d = dx * dx + (y < b.top - 14 || y > b.bottom + 14 ? 2e3 : 0); if (d < near) { near = d; best = { s, k }; } });
    else { const dx = q.left + s.x - x, d = dx * dx; if (d < near) { near = d; best = { s, k: -1 }; } } }
  if (best) card(best.s, best.k);
}
function card(s, k) {
  const box = $('n-info'), sheet = isSheet(), bar = sheet ? current.measures[s.bar - 1] : null, list = [];
  if (sheet) for (const [i, n] of s.notes.entries()) { if (k >= 0 && i !== k) continue; const key = n.key2 && Apolo.key(n.key2).midi === n.midi ? n.key2 : ApolloScore.keyOf(n.midi); list.push({ key, hand: n.hand, clef: n.hand === 'l' ? 'bass' : 'treble', beats: n.beats, finger: n.finger, bar: bar.number, beat: +(n.t + 1).toFixed(2), others: s.midis.filter(m => m !== n.midi), fifths: bar.fifths, midi: n.midi }); }
  else { const at = s.notes.findIndex((_, i) => i === k), n = s.notes[Math.max(0, at)], hand = s.hands[Math.max(0, at)]; for (const key of n.keys) list.push({ key, hand, clef: hand === 'l' ? 'bass' : 'treble', beats: Apolo.BEATS[n.d], others: s.midis.filter(m => m !== Apolo.key(key).midi), bar: Math.floor(s.at / 4) + 1, beat: s.at % 4 + 1, fifths: 0, midi: Apolo.key(key).midi }); }
  box.hidden = false; box.replaceChildren(...list.map(ApolloScore.factList)); if (keys) keys.paint(list.map(n => n.midi)); Apolo.sound().then(c => list.forEach(n => Apolo.strike(c.destination, n.midi, c.currentTime, .8)));
  const act = el('div', 'bar'), b = (text, f) => { const q = el('button', '', text); q.onclick = f; act.append(q); }; if (sheet) { b(t().onlyBar, () => setRange(bar.number, bar.number)); if (bar.number > from) b(t().fromHere, () => setRange(bar.number, to)); if (bar.number < to) b(t().toHere, () => setRange(from, bar.number)); } b(t().close, () => { closeCard(); paint(); }); box.append(act);
}
function drawMemo() {
  const box = $('memo'), s = current; box.hidden = !isSheet() || !s.reading; if (box.hidden) return; box.textContent = '';
  const old = (s.memos || []).find(m => m.from === from && m.to === to), head = el('h3', '', t().memo(from, to)), text = el('textarea'), hard = el('input'), lab = el('label', 'check'), act = el('div', 'bar'), put = list => { s.memos = list.sort((a, b) => a.from - b.from); save(s); draw(); drawMemo(); };
  text.rows = 2; text.value = old ? old.text : ''; text.placeholder = t().memoHold; text.setAttribute('aria-label', t().memo(from, to)); hard.type = 'checkbox'; hard.checked = !!(old && old.hard); lab.append(hard, el('span', '', t().hard));
  const keep = el('button', '', t().saveNote); keep.onclick = () => { const rest = (s.memos || []).filter(m => m !== old), v = text.value.trim(); put(v || hard.checked ? [...rest, { from, to, text: v, hard: hard.checked }] : rest); }; act.append(keep); if (old) { const d = el('button', '', t().dropNote); d.onclick = () => put(s.memos.filter(m => m !== old)); act.append(d); }
  box.append(head, text, lab, act); if ((s.memos || []).length) { const ul = el('ul', 'sessions'); s.memos.forEach(m => { const li = el('li'), b = el('button', 'plainlink', `${t().bar} ${m.from}${m.to > m.from ? '–' + m.to : ''}${m.hard ? ' !' : ''}`); b.onclick = () => setRange(m.from, m.to); li.append(b, el('span', '', m.text || t().hard)); ul.append(li); }); box.append(el('h4', '', t().noted), ul); }
}
function setZoom(z) { zoom = Math.max(.6, Math.min(2.5, Math.round(z * 10) / 10)); store.set('zoom', zoom); reset(); draw(); drawButtons(); }
const whole = on => { const p = $('practice'); p.classList.toggle('full', on); document.body.classList.toggle('still', on); drawButtons(); };
async function fullScreen() { const p = $('practice'), on = !p.classList.contains('full'); whole(on); try { if (on && p.requestFullscreen) await p.requestFullscreen(); else if (!on && document.fullscreenElement) await document.exitFullscreen(); } catch { /* the page itself fills the window */ } }
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) whole(false); });

// ---------- microphone ----------
const closeMic = () => { clearTimeout(timer); Apolo.mic.stop(); };
const level = v => { $('meter').firstElementChild.style.width = v + '%'; };
async function begin(next) {
  stopTone(); closeMic(); closeFix();
  if (next === 'listen' && !steps.length) return say(() => t().nothingHere);
  mode = next; strikes = []; outcome = null; record = null; tuneHits = []; heard = [];
  say(() => t().opening); refresh();
  try {
    if (!await Apolo.mic.start(onNote, { raw: next === 'tune', onLevel: level, ...(next !== 'tune' && input === 'screen' ? { source: 'screen' } : {}) }) || mode !== next) return;
    say(() => next === 'tune' ? t().tuneAsk(tuneHits.length + 1) : t().listening); if (next === 'listen') follow(0);
  } catch (e) { closeMic(); mode = 'idle'; say(() => e.name === 'NoMidiError' || input === 'midi' && next !== 'tune' ? t().noMidi : e.name === 'NotFoundError' ? t().nomic : t().denied); }
  refresh();
}
function onNote(ev) {
  heard = ev.notes.filter(n => n.s > .45).map(n => n.midi);
  if (mode === 'tune') {
    const c = ApoloListen.tuningFrom(ev, 69), top = ev.notes[0].midi;
    if (c === null || Math.abs(top - 69) > 1) say(() => t().tuneFar + ' ' + t().tuneAsk(tuneHits.length + 1));
    else { tuneHits.push(c); if (tuneHits.length < 3) say(() => t().tuneAsk(tuneHits.length + 1)); else { Apolo.cents = Math.round(tuneHits.sort((a, b) => a - b)[1]); store.set('cents', Apolo.cents); closeMic(); mode = 'idle'; heard = []; const got = Apolo.cents; say(() => t().tuned(got)); refresh(); return; } }
  } else if (mode === 'listen') {
    strikes.push(ev); outcome = ApoloListen.align(strikes, want, false);
    const extra = outcome.extra.includes(strikes.length - 1), now = heard.slice().sort((a, b) => a - b);
    say(() => t().heard(now.map(nameOf).join(' + ')) + (extra ? t().extra : ''));
    follow(outcome.place); clearTimeout(timer);
    if (outcome.place >= steps.length) timer = setTimeout(() => finish(true), 1500);
  }
  paint();
}
function finish(auto) {
  Apolo.mic.flush();
  if (mode !== 'listen') return;
  const again = auto === true && loop; if (!again) closeMic();
  mode = 'done'; heard = [];
  if (!strikes.length) { mode = 'idle'; outcome = null; say(() => t().nothing); return refresh(); }
  outcome = ApoloListen.align(strikes, want, true);
  const n = { right: 0, wrong: 0, missed: 0, unsure: 0 }; outcome.marks.forEach(m => n[m.status]++);
  const played = outcome.marks.map((m, i) => ({ i, m })).filter(q => q.m.event >= 0), loose = i => isSheet() && (!current.measures[steps[i].bar - 1].ok || !!want[i].near || !!want[i].before);
  const pace = ApoloListen.timing(played.map(q => ({ at: steps[q.i].at, time: strikes[q.m.event].time, loose: loose(q.i) }))); outcome.slips = steps.map(() => ''); played.forEach((q, k) => { outcome.slips[q.i] = pace.marks[k]; });
  const summary = { ...pace, off: pace.marks.filter(Boolean).length };
  record = { piece: isSheet() ? current.name : current, from, to, hands, marks: outcome.marks.map(m => m.status), extra: outcome.extra.length, off: [], cents: Apolo.cents, when: Date.now(), slips: outcome.slips.map(x => x[0] || '').join(',') };
  if (isSheet()) record.bars = steps.map(s => s.bar); if (pace.bpm) record.bpm = pace.bpm;
  results.push(record); store.set('results', results);
  if (Apolo.onPiece && isSheet()) Apolo.onPiece(current.name, [...new Set(record.bars)], n.right, outcome.marks.length - n.unsure);
  const told = () => t().result(n) + (summary.bpm ? t().timed(summary) : '');
  if (again) { // keep the marks on the page until the first note of the next round
    mode = 'listen'; strikes = []; record = null; outcome = { ...outcome, place: 0 }; say(() => told() + ' ' + t().looped); refresh(); follow(0); return;
  }
  say(told); refresh();
}
function dispute(i) {
  if (!record) return;
  record.off = record.off.includes(i) ? record.off.filter(x => x !== i) : [...record.off, i];
  store.set('results', results); paint(); drawResults(); drawMap();
}

// ---------- hearing it ----------
let tone = null, quiet = false;
function stopTone() { quiet = true; if (tone) tone.stop(); }
async function playTone() {
  if (tone) return stopTone();
  if (mode === 'listen' || mode === 'tune') return;
  if (!steps.length) return say(() => t().nothingHere);
  if (mode === 'done') reset();
  quiet = false; tone = await Apolo.play(steps, isSheet() ? (current.tempo ? 60 / current.tempo : 1) / +$('speed').value : .6, { onStep: i => { playing = i; paint(); follow(i); }, onEnd: () => { const more = loop && !quiet; tone = null; playing = -1; paint(); drawButtons(); if (more) playTone(); } });
  drawButtons();
}

// ---------- page ----------
function drawResults() {
  const pct = r => Math.round(100 * r.marks.filter((m, i) => m === 'right' ? !r.off.includes(i) : r.off.includes(i)).length / Math.max(1, r.marks.length)) + '%';
  $('none').hidden = !!results.length; $('table').hidden = $('resBar').hidden = !results.length;
  $('heads').replaceChildren(...t().heads.map(h => { const c = el('th', '', h); c.scope = 'col'; return c; }));
  $('rows').replaceChildren(...[...new Set(results.map(r => r.piece))].map(p => {
    const rs = results.filter(r => r.piece === p), row = el('tr'), best = rs.map(pct).sort((a, b) => parseInt(b) - parseInt(a))[0];
    for (const c of [typeof p === 'number' ? t().pieces[p] : p, rs.length, best, pct(rs.at(-1))]) row.append(el('td', '', String(c))); return row;
  }));
}
/** The last try of every bar of this piece: { score: 0 to 1, slips }. Notes the learner disputed count the other way, and unsure ones do not count. */
function barScores(name = current.name) {
  const out = new Map();
  for (const r of results) if (r.piece === name && r.bars) {
    const now = new Map(), slips = (r.slips || '').split(',');
    r.marks.forEach((m, i) => { const b = now.get(r.bars[i]) || { good: 0, all: 0, slips: 0 }, off = r.off.includes(i); if (m !== 'unsure' || off) { b.all++; if ((m === 'right') !== off) b.good++; } if (slips[i]) b.slips++; now.set(r.bars[i], b); });
    now.forEach((b, k) => { if (b.all) out.set(k, { score: b.good / b.all, slips: b.slips }); });
  }
  return out;
}
function drawMap() {
  const on = isSheet() && !!current.reading; $('map').hidden = !on; if (!on) return;
  const got = barScores(), busy = mode === 'listen' || mode === 'tune', go = n => { setRange(n, n); $('score').scrollIntoView({ block: 'nearest' }); }, pct = b => Math.floor(b.score * 100) + '%';
  $('bars').replaceChildren(...current.measures.filter(m => m.notes.length).map(m => {
    const b = got.get(m.number), good = b && b.score >= .9, tile = el('button', 'tile' + (!b ? '' : good ? ' good' : ' work') + (m.number >= from && m.number <= to ? ' on' : ''));
    tile.append(el('span', '', m.number), el('b', '', !b ? '·' : (good ? '✓' : pct(b)) + (b.slips > 1 ? ' ‹›' : ''))); tile.disabled = busy; tile.onclick = () => go(m.number);
    tile.setAttribute('aria-label', `${t().bar} ${m.number}: ${b ? pct(b) + (b.slips > 1 ? ', ' + t().slipped : '') : t().untried}`); return tile;
  }));
  const weak = [...got].filter(([, b]) => b.score < .9 || b.slips > 1).sort((a, b) => a[1].score - b[1].score || b[1].slips - a[1].slips).slice(0, 3);
  $('weak').hidden = !weak.length; $('weak').replaceChildren(el('span', '', t().weak), ...weak.map(([n]) => { const b = el('button', 'main', `${t().bar} ${n}`); b.disabled = busy; b.onclick = () => go(n); return b; }));
}
function drawButtons() {
  const busy = mode === 'listen' || mode === 'tune', sheet = isSheet(), ready = !sheet || !!current.reading;
  $('go').textContent = busy ? t().stop : mode === 'done' ? t().again : t().start; $('go').disabled = !ready;
  $('hear').textContent = tone ? t().quiet : t().hear; $('hear').disabled = busy || !ready; $('tune').disabled = busy;
  $('z-now').textContent = Math.round(zoom * 100) + '%'; $('z-out').disabled = busy || zoom <= .6; $('z-in').disabled = busy || zoom >= 2.5; $('zoombox').hidden = !sheet; $('full').textContent = $('practice').classList.contains('full') ? t().unfull : t().full2; $('p-input').value = input; $('p-input').disabled = busy;
  $('range').hidden = !sheet || !ready; $('check').hidden = !sheet || !ready || !!current.xml; $('repbox').hidden = !sheet || !ready || !barOrder(current).any; $('loop').setAttribute('aria-pressed', loop); $('loop').className = loop ? 'main' : ''; $('drop').hidden = !sheet; $('scan').hidden = !sheet || ready || !current.doc; $('scan').textContent = scanning ? t().scanStop : t().scanGo; $('check').setAttribute('aria-pressed', checking); $('check').className = checking ? 'main' : '';
  document.querySelectorAll('#range button,#range input,#range select,#check,#drop').forEach(b => b.disabled = busy);
  if (sheet && ready) {
    const n = current.measures.length; $('from').value = from; $('to').value = to; $('from').max = $('to').max = n; $('of').textContent = t().of(n); $('hands').value = hands;
    $('back').disabled = busy || from <= 1; $('ahead').disabled = busy || to >= n;
    const odd = current.measures.filter(m => !m.ok && m.number >= from && m.number <= to).map(m => m.number);
    const lines = current.midi && !checking ? [t().midiRead] : checking ? [t().checkHint, current.approx && t().approx, odd.length && t().rhythm(odd.join(', '))].filter(Boolean) : [];
    $('note').hidden = !lines.length; $('note').textContent = lines.join(' ');
  } else $('note').hidden = true;
}
function refresh() { drawMemo(); drawButtons(); paint(); drawResults(); drawMap(); document.querySelectorAll('#pieces button[data-k]').forEach(b => b.setAttribute('aria-pressed', b.piece === current)); }
function drawPieces() {
  const add = el('button', '', t().add); add.id = 'add'; add.onclick = () => $('file').click();
  $('pieces').replaceChildren(add, ...[...sheets, ...EXERCISES.keys()].map(p => { const b = el('button', '', typeof p === 'object' ? p.name : t().pieces[p]); b.dataset.k = 1; b.piece = p; b.onclick = () => choose(p); return b; }));
}
function relabel() {
  document.querySelectorAll('#practice [data-t]').forEach(e => e.textContent = t()[e.dataset.t]);
  document.querySelectorAll('#practice [data-l]').forEach(e => e.setAttribute('aria-label', t()[e.dataset.l]));
  [...$('hands').options].forEach((o, i) => o.textContent = t().handList[i]); [...$('p-input').options].forEach((o, i) => o.textContent = t().inputs[i]); $('p-input').options[1].hidden = $('p-input').options[1].disabled = !Apolo.midi.can;
  $('how').replaceChildren(...t().how.map(x => el('li', '', x)));
  closeFix(); drawPieces(); drawKeys(); if (message) say(message); refresh();
}
// ---------- reading a scan ----------
let scanning = null;
async function readScan() {
  if (scanning) { scanning.over = true; ApoloScan.stop(); return; }
  const s = current, job = scanning = { over: false }, tell = f => { if (current === s && !job.over) say(f); }; let began = 0; drawButtons();
  if (!window.ApoloScan) await new Promise((ok, no) => { const e = document.createElement('script'); e.src = 'scan.js'; e.onload = ok; e.onerror = no; document.head.append(e); }).catch(() => {});
  let lock = null; try { lock = await navigator.wakeLock.request('screen'); } catch { /* the screen may switch off, nothing more */ }
  try {
    const r = await ApoloScan.readScan(s.doc, p => {
      if (p.step === 'load') tell(() => t().scanLoad(Math.round(p.share * 100))); else if (p.step === 'find') tell(() => t().scanFind(p.page, p.pages));
      else { began = began || performance.now(); const left = p.line > 2 ? Math.ceil((performance.now() - began) / (p.line - 1) * (p.lines - p.line + 1) / 6e4) : 0; tell(() => t().scanLine(p.line, p.lines, left)); }
    });
    if (job.over) throw 0; scanning = null;
    if (validReading(r)) { s.reading = r; s.approx = true; s.edits = {}; applyEdits(s); restoreEdits(s); await save(s); dispatchEvent(new Event('apolo-pieces')); if (current === s) choose(s); } else tell(() => t().scanNone);
  } catch (e) { if (e) console.error(e); const stopped = job.over; scanning = null; if (current === s) say(() => stopped ? t().scan : t().scanFail); }
  if (lock) lock.release(); drawButtons();
}

function reset() { stopTone(); closeMic(); mode = 'idle'; strikes = []; outcome = null; record = null; heard = []; if (isSheet() && !current.reading) { if (!scanning) say(() => t().scan); } else say(() => t().idle); }
function choose(p) {
  reset(); current = p; checking = false;
  if (isSheet()) {
    if (p.reading) {
      const n = p.measures.length, line = p.measures.filter(m => m.system === 0); from = p.from || 1; to = p.to || line.length; from = Math.min(from, n); to = Math.min(Math.max(to, from), n);
      const count = p.measures.reduce((a, m) => a + m.notes.length, 0); say(() => t().read(n, count));
    } else if (!scanning) say(() => t().scan);
  }
  draw(); drawKeys(); refresh();
  const b = [...document.querySelectorAll('#pieces button')].find(b => b.piece === p && b.dataset.k); if (b) $('pieces').scrollLeft = b.offsetLeft - 60;
}
function setRange(a, b) {
  const n = current.measures.length; a = Math.min(n, Math.max(1, Math.round(a) || 1)); b = Math.min(n, Math.max(a, Math.round(b) || a));
  const same = current.from === a && current.to === b; from = current.from = a; to = current.to = b; if (!same) save(current); reset(); draw(); drawKeys(); refresh();
}
function line(step) { // whole line before or after the one shown
  const ms = current.measures, k = step > 0 ? ms[to - 1].system + (to < ms.length && ms[to].system === ms[to - 1].system ? 0 : 1) : ms[from - 1].system - (from > 1 && ms[from - 2].system === ms[from - 1].system ? 0 : 1);
  const on = ms.filter(m => m.system === k); if (on.length) setRange(on[0].number, on.at(-1).number);
}

$('go').onclick = () => { if (mode === 'listen') finish(); else if (mode === 'tune') { reset(); refresh(); } else begin('listen'); };
$('tune').onclick = () => begin('tune'); $('scan').onclick = readScan;
$('hear').onclick = playTone;
$('reps').checked = withRepeats; $('reps').onchange = () => { withRepeats = $('reps').checked; store.set('repeats', withRepeats); reset(); draw(); };
$('score').addEventListener('click', touch); $('z-out').onclick = () => setZoom(zoom - .2); $('z-in').onclick = () => setZoom(zoom + .2); $('full').onclick = fullScreen; $('p-input').onchange = () => { input = $('p-input').value; store.set('input', input); reset(); refresh(); };
$('loop').onclick = () => { loop = !loop; drawButtons(); };
$('file').onchange = async e => { const f = [...e.target.files]; e.target.value = ''; if (f.length) await addFiles(f); };
$('from').onchange = () => setRange(+$('from').value, Math.max(+$('from').value, to)); $('to').onchange = () => setRange(Math.min(from, +$('to').value), +$('to').value);
$('back').onclick = () => line(-1); $('ahead').onclick = () => line(1);
$('hands').onchange = () => { hands = $('hands').value; reset(); draw(); drawKeys(); refresh(); };
$('check').onclick = () => { checking = !checking; reset(); closeFix(); refresh(); };
const twice = (id, label, f) => { let armed = 0; $(id).onclick = () => { if (Date.now() - armed > 4000) { armed = Date.now(); $(id).textContent = t()[label]; setTimeout(() => $(id).textContent = t()[id], 4000); } else { armed = 0; $(id).textContent = t()[id]; f(); } }; };
twice('clear', 'sure', () => { results = []; store.set('results', results); reset(); refresh(); });
twice('drop', 'sureDrop', () => { const s = current; sheets = sheets.filter(x => x !== s); db.run('readwrite', o => o.delete(s.id)).catch(() => {}); drawPieces(); choose(sheets[0] || 0); });
let lastWidth = 0;
new ResizeObserver(() => { const w = $('score').clientWidth; if (w && w !== lastWidth) { lastWidth = w; draw(); } }).observe($('score'));

Apolo.langHooks.push(relabel);
/** For the daily plan: a piece the learner chose, or the one practised last, and its bar that needs the most work. */
Apolo.practiceInfo = (wanted = []) => {
  const last = results.findLast(r => typeof r.piece === 'string' && sheets.some(x => x.name === r.piece)) || {}, mine = wanted.map(n => sheets.find(q => q.reading && q.name === n)).filter(Boolean);
  const s = mine.length ? mine[Math.floor(Date.now() / 864e5) % mine.length] : sheets.find(q => q.reading && q.name === last.piece) || sheets.findLast(q => q.reading); if (!s) return null;
  const weak = [...barScores(s.name)].filter(([, b]) => b.score < .9 || b.slips > 1).sort((a, b) => a[1].score - b[1].score)[0]; return { piece: s.name, bar: weak ? weak[0] : 0 };
};
Apolo.openPiece = (name, bar) => { const s = sheets.find(q => q.name === name); if (!s) return; choose(s); if (bar) setRange(bar, bar); };
/** The piece open on the page now, or null. */
Apolo.practicePiece = () => isSheet() && !$('practice').hidden ? current.name : null;
Apolo.pieceNames = () => sheets.map(s => s.name);
/** Real results of one piece: every try, the bars that are secure and the ones that are not. */
Apolo.pieceStats = name => {
  const s = sheets.find(q => q.name === name), mine = results.filter(r => r.piece === name), got = barScores(name), bars = s && s.measures ? s.measures.filter(m => m.notes.length).length : 0;
  const tries = mine.map(r => { const on = r.marks.map((m, i) => m === 'unsure' && !r.off.includes(i) ? null : (m === 'right') !== r.off.includes(i)).filter(x => x !== null); return { when: r.when, share: on.length ? on.filter(Boolean).length / on.length : 0, notes: on.length, bpm: r.bpm || 0 }; }), good = [...got].filter(([, b]) => b.score >= .9 && b.slips < 2);
  return { sheet: !!s, ready: !!(s && s.reading), bars, good: good.length, tried: got.size, weak: [...got].filter(([, b]) => b.score < .9 || b.slips > 1).sort((a, b) => a[1].score - b[1].score).map(q => q[0]), tries, memos: s && s.memos || [] };
};
/** Add sheet music from another part of the app, such as a piece that Apollo engraves. Opens the one already here when the name is known. */
Apolo.addSheets = async files => { await ready; const names = files.map(f => f.label || f.name.replace(/\.[a-z]+$/i, '').replace(/[-_]+/g, ' ').trim()), old = sheets.find(s => s.name === names[0]); if (old) { choose(old); return old.name; } const n = sheets.length; await addFiles(files); return sheets.length > n ? sheets.at(-1).name : null; };
Apolo.leave.practice = () => { if ($('practice').classList.contains('full')) fullScreen(); reset(); refresh(); };
// what the backup file holds for this part: results, corrections and the sheet music itself, while it fits
const ROOM = 120e6, { to64, from64 } = Apolo;
Apolo.practiceBackup = {
  async save() {
    await ready; const kept = await db.run('readonly', o => o.getAll()).catch(() => []), all = [...kept.filter(k => !sheets.some(s => s.id === k.id)), ...sheets]; let room = ROOM; const left = [];
    const pieces = all.map(s => {
      const size = s.bytes.byteLength, p = { id: s.id, name: s.name, size, edits: s.edits || {} }; if (size > room) { left.push(s.name); return p; } room -= size;
      if (s.memos) p.memos = s.memos; if (s.midi) p.midi = true; const reading = kept.includes(s) ? s.reading : s.approx && !s.xml ? s.reading : null; return { ...p, data: to64(s.bytes), ...(reading ? { reading } : {}), ...(s.from ? { from: s.from, to: s.to } : {}) };
    });
    return { results, pieces: [...pieces, ...waiting.filter(w => !pieces.some(p => p.size === w.size))], left };
  },
  async load(d) {
    await ready; const seen = new Set(results.map(r => r.when)); results = [...results, ...(d.results || []).filter(r => r && Array.isArray(r.marks) && Array.isArray(r.off) && !seen.has(r.when))].sort((a, b) => a.when - b.when); store.set('results', results);
    const list = (Array.isArray(d.pieces) ? d.pieces : []).filter(p => p && p.edits && typeof p.edits === 'object'), n = v => Number.isInteger(v) && v > 0;
    for (const p of list) {
      if (typeof p.data !== 'string' || sheets.some(s => s.id === p.id || s.bytes.byteLength === p.size && s.name === p.name)) continue;
      const raw = { id: Number.isFinite(p.id) ? p.id : Date.now() + Math.random(), name: String(p.name || ''), bytes: from64(p.data), reading: validReading(p.reading) ? p.reading : null, edits: Object.fromEntries(Object.entries(p.edits).filter(([k, v]) => /^\d+:\d+$/.test(k) && (v === 'x' || Number.isFinite(v)))), ...(n(p.from) && n(p.to) && p.from <= p.to ? { from: p.from, to: p.to } : {}) };
      if (p.midi) raw.midi = true; if (Array.isArray(p.memos)) raw.memos = p.memos.filter(m => m && n(m.from) && n(m.to)).map(m => ({ from: m.from, to: m.to, text: String(m.text || '').slice(0, 2000), hard: !!m.hard }));
      // kept first, so that a piece that cannot be drawn here is still not lost
      await db.run('readwrite', o => o.put(raw)).catch(() => {}); try { const s = await prepare({ ...raw }); if (s.measures && s.to > s.measures.length) delete s.from, delete s.to; sheets.push(s); } catch (e) { console.error(e); }
    }
    waiting = [...waiting, ...list.filter(p => !sheets.some(s => s.bytes.byteLength === p.size && s.id === p.id)).map(({ name, size, edits }) => ({ name, size, edits }))].filter((p, i, a) => a.findIndex(q => q.size === p.size) === i); store.set('waiting', waiting);
    for (const s of [...sheets]) restoreEdits(s); reset(); drawPieces(); if (sheets.length && current === 0) choose(sheets.at(-1)); else draw(); refresh(); dispatchEvent(new Event('apolo-pieces'));
  },
  async clear() { await ready; reset(); results = []; waiting = []; store.set('results', results); store.set('waiting', waiting); sheets = []; await db.run('readwrite', o => o.clear()); drawPieces(); choose(0); },
  get ready() { return ready; }, any: () => !!(results.length || sheets.length || waiting.length)
};
addEventListener('apolo-practice', () => { input = store.get('input', 'mic'); if (unseen) draw(); drawKeys(); refresh(); });
say(() => t().idle); relabel();
const ready = (async () => {
  try {
    const saved = await db.run('readonly', o => o.getAll());
    for (const s of saved) { try { sheets.push(await prepare(s)); } catch (e) { console.error(e); } }
    dispatchEvent(new Event('apolo-pieces')); if (sheets.length) { drawPieces(); if (mode === 'idle' && current === 0) choose(sheets.at(-1)); else refresh(); }
  } catch { /* storage is off: pieces last until the page closes */ }
})();
}
