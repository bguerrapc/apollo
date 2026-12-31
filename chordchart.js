'use strict';
/* Chord charts: reads chord symbols and chord sheets from plain text, PDF, Word and MusicXML. No screen code here.
   The text of a chart is what is kept and edited; everything else is worked out from it. Nothing is guessed: what is not understood is listed in `doubts`. */
window.ApolloCharts = (() => {
  const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, flat = s => s.replace(/♯/g, '#').replace(/♭/g, 'b');
  const pcOf = n => (STEP[n[0]] + (n[1] === '#' ? 1 : n[1] === 'b' ? 11 : 0)) % 12;
  // How many letters each distance spans, so that notes are spelled as musicians write them.
  const SIZE = { 0: 1, 1: 2, 2: 2, 3: 3, 4: 3, 5: 4, 6: 5, 7: 5, 8: 5, 9: 6, 10: 7, 11: 7, 13: 9, 14: 9, 15: 9, 17: 11, 18: 11, 20: 13, 21: 13 };

  /** 'F#m7(b5)/C' → { text, ok, root, bass, semis }. Reads international and Brazilian symbols, such as C7M, C°, C7(4) and C4. */
  function chord(text) {
    const out = { text, ok: false }, m = flat(text.trim()).match(/^([A-G])([#b]?)(.*)$/); if (!m) return out;
    out.root = m[1] + m[2]; let rest = m[3]; const low = rest.match(/\/([A-G][#b]?)$/); if (low) { out.bass = low[1]; rest = rest.slice(0, low.index); }
    let third = 4, fifth = 7, seventh = 0, major = false, dim = false, first = true, inside = false, sixth = false, added = false; const more = new Set();
    const number = (n, sign) => {
      const up = { 9: 14, 11: 17, 13: 21, 2: 14, 4: 17 }[n];
      if (n === 5) { if (sign) fifth = 7 + sign; else if (first) third = 0; else return false; }
      else if (n === 6) { if (sign) return false; sixth = true; more.add(9); }
      else if (n === 7) { if (sign) return false; seventh = major ? 11 : dim ? 9 : 10; }
      else if (n === 4 && !sign && !added) third = 5;
      else if (n === 2 && !sign && !added) third = 2;
      else if (up) { more.add(up + sign); if (n > 7 && !sign && !inside && !added && !sixth && !seventh) seventh = major ? 11 : 10; }
      else return false;
      return true;
    };
    while (rest) {
      let q;
      if ((q = rest.match(/^[(),/ ]/))) { if (q[0] !== ' ') inside = q[0] !== ')'; }
      else if ((q = rest.match(/^(?:maj|Maj|MAJ|ma(?=\d)|M|Δ)(?=7|9|11|13)?/))) { major = true; if (q[0] === 'Δ' && !/^Δ\d/.test(rest)) seventh = 11; if (seventh) seventh = 11; }
      else if ((q = rest.match(/^7M/))) { major = true; seventh = 11; }
      else if (first && (q = rest.match(/^(?:min|mi|m|-)(?!aj)/))) third = 3;
      else if ((q = rest.match(/^(?:dim|°|º|o(?=7|$))/))) { third = 3; fifth = 6; dim = true; }
      else if ((q = rest.match(/^ø7?/))) { third = 3; fifth = 6; seventh = 10; }
      else if ((q = rest.match(/^aug/))) fifth = 8;
      else if ((q = rest.match(/^sus2/))) third = 2;
      else if ((q = rest.match(/^sus4?/))) third = 5;
      else if ((q = rest.match(/^add/))) added = true;
      else if ((q = rest.match(/^(?:no|omit)([35])/))) { if (q[1] === '3') third = 0; else fifth = 0; }
      else if ((q = rest.match(/^alt/))) { seventh = 10; fifth = 0; more.add(13); more.add(20); }
      else if ((q = rest.match(/^([#b+-])(5|9|11|13)/)) || (q = rest.match(/^(5|9|11|13)([+-])/))) { const [n, s] = /\d/.test(q[1]) ? [q[1], q[2]] : [q[2], q[1]]; if (!number(+n, /[#+]/.test(s) ? 1 : -1)) return out; added = false; }
      else if ((q = rest.match(/^(?:13|11|[245679])/))) { if (!number(+q[0], 0)) return out; added = false; }
      else if ((q = rest.match(/^\+/))) fifth = 8;
      else return out;
      if (!/^[(),/ ]/.test(q[0])) first = false; rest = rest.slice(q[0].length);
    }
    if (major && !seventh && !more.size) major = false;                                  // "CM" and "Cmaj" are plain major
    out.ok = true; out.semis = [...new Set([0, third, fifth, seventh, ...more].filter((s, i) => s || !i))].sort((a, b) => a - b); return out;
  }
  /** The notes of a chord, spelled, from a comfortable place on the piano. The bass of a slash chord goes below. */
  function voicing(c) {
    if (!c.ok) return []; const name = n => n[0].toLowerCase() + n.slice(1), root = name(c.root) + (pcOf(c.root) >= 7 ? 3 : 4), up = window.ApoloScales.above, low = Apolo.key(root).midi;
    const notes = c.semis.map(s => up(root, SIZE[s] || 1, s) || sharpName(low + s));
    if (c.bass && pcOf(c.bass) !== pcOf(c.root)) { const b = name(c.bass); let o = 4; while (Apolo.key(b + o).midi >= low) o--; const inside = notes.findIndex(k => Apolo.key(k).midi % 12 === pcOf(c.bass)); if (inside > 0 && notes.length > 3) notes.splice(inside, 1); notes.unshift(b + o); }
    return notes;
  }
  const sharpName = m => 'c c# d eb e f f# g ab a bb b'.split(' ')[m % 12] + (Math.floor(m / 12) - 1);
  /** The type taught in the Chords course, when this chord is one of them. */
  const typeOf = c => c.ok ? Object.keys(window.ApolloChords.TYPES).find(t => ApolloChords.TYPES[t].semis.join() === c.semis.join()) || null : null;
  const pcs = c => [...new Set([...c.semis.map(s => (pcOf(c.root) + s) % 12), ...(c.bass ? [pcOf(c.bass)] : [])])];
  /** Was this chord played, in any position? The fifth and the added notes may be left out, as pianists do. */
  function judge(ev, c) {
    const all = pcs(c), root = pcOf(c.root), need = c.semis.filter(s => s < 12 && !(s === 7 && c.semis.length > 3)).map(s => (root + s) % 12), best = pc => { let v = 0; for (let m = pc + 24; m < 108; m += 12) v = Math.max(v, ev.strength[m] || 0); return v; };
    const missing = need.filter(p => best(p) < .4), extra = ev.notes.filter(n => n.s > .5 && !all.includes(n.midi % 12)).map(n => n.midi);
    return { status: extra.length || missing.length > 1 || missing.some(p => best(p) < .12) ? 'wrong' : missing.length ? 'unsure' : 'right', missing, extra };
  }

  // ---------- chord sheets ----------
  const LABEL = /^(intro(?:du[cç][aã]o|duction)?|vers[eo]s?|estrofe|chorus|refr[aã]o|coro|pre-?\s?chorus|pr[eé]-?\s?refr[aã]o|bridge|ponte|outro|final|fim|ending|coda|solo|interlude|interl[uú]dio|instrumental|hook|tag|turnaround|parte|part|se[cç][aã]o|section|primeira parte|segunda parte|terceira parte|[A-D](?=\s*[:)]))(?:\s*[-.]?\s*(?:\d+|[A-H]|[ivx]+))?\s*(?:\(?\s*\d?x\d?\s*\)?)?$/i;
  const NOCHORD = /^(?:N\.?C\.?|S\/A)$/i, REPEAT = /^\(?(?:x\s?\d+|\d+\s?x)\)?$/i, FILL = /^(?:%|-|–|—|\.|\/|~|\(|\)|:|\*)$/;
  const bare = t => /^\(.*\)$/.test(t) && !/^\([^A-G]/.test(t) ? t.slice(1, -1) : t.replace(/^\((?=[A-G])(?!.*\).*$)/, '').replace(/^([^(]*)\)$/, '$1').replace(/[,;]$/, '');
  const tokens = line => [...line.matchAll(/\S+/g)].map(m => ({ t: m[0], at: m.index }));
  const looks = t => t !== 'Do' && chord(bare(t)).ok;
  /** Is this a line of chords? Most of it must be chord symbols, and what is left must not look like words of a song. */
  function isChordLine(line) {
    const all = tokens(line.replace(/[|‖]:?|:[|‖]/g, ' ')); if (!all.length) return false; const good = all.filter(x => looks(x.t) || NOCHORD.test(x.t)).length, neutral = all.filter(x => FILL.test(x.t) || REPEAT.test(x.t)).length, bad = all.length - good - neutral;
    return good > 0 && (bad === 0 || good / (good + bad) >= .6 && good > 1);
  }
  const FIELDS = { title: 'title|t|t[ií]tulo|song|m[uú]sica', artist: 'artist|artista|by|performer|int[eé]rprete|composer|compositor|compositora|autor|subtitle|st', genre: 'genre|g[eê]nero|style|estilo|ritmo', key: 'key|tom|tone|tonalidade', time: 'time|meter|compasso|time signature|f[oó]rmula de compasso', bpm: 'tempo|bpm|andamento|speed' };
  const field = name => Object.keys(FIELDS).find(k => new RegExp(`^(?:${FIELDS[k]})$`, 'i').test(name.trim()));
  const cleanKey = v => { const m = flat(v).match(/^\s*([A-G])([#b]?)\s*(m(?:in(?:or)?|enor)?\b|-)?/); return m ? m[1] + m[2] + (m[3] ? 'm' : '') : null; };
  const VALUE = { key: cleanKey, time: v => (v.match(/\b\d{1,2}\/(?:2|4|8|16)\b/) || [null])[0], bpm: v => { const n = parseInt((v.match(/\d{2,3}/) || [])[0], 10); return n >= 30 && n <= 300 ? n : null; } };

  /** → { meta, guessed, sections: [{ label, lines }], chords, doubts }. A line is one of: pair (chords above words), chords, bars, text, tab, blank. */
  function parse(text) {
    const lines = text.replace(/\r\n?/g, '\n').replace(/\t/g, '    ').replace(/\u00a0/g, ' ').split('\n'), meta = {}, guessed = [], doubts = [], sections = [], order = [];
    let now = null; const open = label => { now = { label: label || '', lines: [] }; sections.push(now); }, put = l => { if (!now) open(''); now.lines.push(l); };
    const take = (raw, line) => { const c = chord(bare(raw)); c.text = bare(raw); if (c.ok) order.push(c); else doubts.push({ line: line + 1, text: raw, why: 'symbol' }); return c; };
    const row = (line, i) => {                                                             // a line of chords without words
      if (/[|‖]/.test(line)) {
        const inner = line.trim().replace(/^[|‖]+:?/, ''), cells = inner.split(/:?[|‖]+:?/), bars = []; let after = '';
        cells.forEach((b, k) => { const ts = tokens(b).map(x => x.t); if (k === cells.length - 1 && (!ts.length || ts.every(t => REPEAT.test(t)))) { after = ts.join(' '); return; } bars.push(ts.map(t => /^[%.\-–—/]$/.test(t) || REPEAT.test(t) || NOCHORD.test(t) ? { sign: t } : take(t, i))); });
        return { kind: 'bars', bars, after, start: /[|‖]:/.test(line), end: /:[|‖]/.test(line) };
      }
      return { kind: 'chords', items: tokens(line).map(({ t }) => FILL.test(t) || REPEAT.test(t) || NOCHORD.test(t) ? { sign: t } : take(t, i)) };
    };
    const inline = (line, i) => { const parts = []; let at = 0, last = null; for (const m of line.matchAll(/\[([^\]]+)\]/g)) { const before = line.slice(at, m.index); if (last || before) parts.push({ chord: last, text: before }); last = NOCHORD.test(m[1]) ? { sign: m[1] } : take(m[1], i); at = m.index + m[0].length; } parts.push({ chord: last, text: line.slice(at) }); return { kind: 'pair', parts }; };
    const over = (top, words, i) => {
      const marks = tokens(top), parts = []; if (marks[0].at > 0) parts.push({ chord: null, text: words.slice(0, marks[0].at) });
      marks.forEach((m, k) => parts.push({ chord: FILL.test(m.t) || REPEAT.test(m.t) || NOCHORD.test(m.t) ? { sign: m.t } : take(m.t, i), text: words.slice(m.at, k + 1 < marks.length ? marks[k + 1].at : undefined) })); return { kind: 'pair', parts };
    };
    const firstMusic = lines.findIndex(l => isChordLine(l) || /\[[A-G][^\]]*\]/.test(l) && [...l.matchAll(/\[([^\]]+)\]/g)].some(m => chord(m[1]).ok));
    let heads = 0;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i], t = line.trim(); let m;
      if (!t) { if (now && now.lines.length && now.lines.at(-1).kind !== 'blank') put({ kind: 'blank' }); continue; }
      if ((m = t.match(/^\{\s*([\w ]+?)\s*(?::\s*(.*?))?\s*\}$/))) {                       // ChordPro
        const name = m[1].toLowerCase(), v = m[2] || '', f = field(name);
        if (f && v) { const got = VALUE[f] ? VALUE[f](v) : v; if (got && (!meta[f] || name === 'artist')) meta[f] = got; if (!got) doubts.push({ line: i + 1, text: t, why: 'value' }); continue; }
        if (/^(c|comment|ci|cb|highlight)$/.test(name)) { if (LABEL.test(v)) open(v); else put({ kind: 'text', text: v, note: true }); continue; }
        if ((m = name.match(/^(?:start_of_|so)(chorus|verse|bridge|tab|grid|c|v|b|t|g)$/))) { open(v || { c: 'Chorus', v: 'Verse', b: 'Bridge', t: 'Tab', g: '' }[m[1][0]]); continue; }
        if (/^(end_of_|eo)/.test(name)) { open(''); continue; }
        if (/^(define|chord|capo)$/.test(name)) { put({ kind: 'text', text: `${name}: ${v}`, note: true }); continue; }
        put({ kind: 'text', text: t }); doubts.push({ line: i + 1, text: t, why: 'line' }); continue;
      }
      if (/^#/.test(t) && firstMusic >= 0 && !isChordLine(t)) { put({ kind: 'text', text: t.replace(/^#+\s*/, ''), note: true }); continue; }
      if ((m = t.match(/^([\p{L} ]{1,24})\s*[:=]\s*(.+)$/u)) && field(m[1]) && !(field(m[1]) === 'title' && i > firstMusic && firstMusic >= 0)) { const f = field(m[1]), got = VALUE[f] ? VALUE[f](m[2]) : m[2].trim(); if (got && !meta[f]) { meta[f] = got; continue; } if (!got) doubts.push({ line: i + 1, text: t, why: 'value' }); else continue; }
      if (/^[A-Ga-g]?[#b]?\d?\s*[|:]?-{3,}|^[eEBGDA]\s*\|.*-{2,}/.test(t)) { put({ kind: 'tab', text: line }); continue; }
      if ((m = t.match(/^(?:\[([^\]]+)\]|\(([^)]+)\)|([^:[\](){}|]+):)\s*(.*)$/))) {         // [Intro] Am F, or Intro: Am F
        const name = (m[1] || m[2] || m[3]).trim(), tail = m[4], square = m[1] !== undefined;
        if ((LABEL.test(name) || square && !chord(name).ok && !NOCHORD.test(name) && !tail.includes('[')) && !(m[3] && tail && !isChordLine(tail))) { open(name); if (tail) put(isChordLine(tail) ? row(tail, i) : { kind: 'text', text: tail }); continue; }
      }
      if (LABEL.test(t) && !isChordLine(t)) { open(t); continue; }
      if ([...line.matchAll(/\[([^\]]+)\]/g)].some(q => chord(q[1]).ok)) { put(inline(line, i)); continue; }
      if (isChordLine(line)) {
        const next = lines[i + 1], n = (next || '').trim(), words = n && !/[|‖]/.test(line) && !isChordLine(next) && !/^[[{(]/.test(n) && !LABEL.test(n) && !/^[eEBGDA]\s*\|.*-{2,}/.test(n);
        if (words) { put(over(line, next, i)); i++; } else put(row(line, i)); continue;
      }
      if (/[|‖]/.test(line) && tokens(line.replace(/[|‖:]/g, ' ')).some(x => looks(x.t))) { put(row(line, i)); continue; }
      if (firstMusic >= 0 && i < firstMusic && heads < 2 && t.length < 80 && !now) {        // the top of the page: title, then artist
        heads++; const two = t.match(/^(.+?)\s+(?:[-–—]|by|por)\s+(.+)$/);
        if (heads === 1 && !meta.title) { meta.title = two ? two[1] : t; guessed.push('title'); if (two && !meta.artist) { meta.artist = two[2]; guessed.push('artist'); } continue; }
        if (heads === 2 && !meta.artist) { meta.artist = t.replace(/^(by|por|de)\s+/i, ''); guessed.push('artist'); continue; }
      }
      put({ kind: 'text', text: line });
    }
    for (const s of sections) while (s.lines.length && s.lines.at(-1).kind === 'blank') s.lines.pop();
    return { meta, guessed, sections: sections.filter(s => s.label || s.lines.length), chords: order, doubts };
  }

  // ---------- files ----------
  const decode = bytes => { const b = new Uint8Array(bytes); if (b[0] === 0xff && b[1] === 0xfe) return new TextDecoder('utf-16le').decode(b); if (b[0] === 0xfe && b[1] === 0xff) return new TextDecoder('utf-16be').decode(b); try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch { return new TextDecoder('windows-1252').decode(b); } };
  /** One file out of a zip, which is what Word, OpenDocument and compressed MusicXML files are. */
  async function unzip(bytes, want) {
    const v = new DataView(bytes); let end = v.byteLength - 22; while (end >= 0 && v.getUint32(end, true) !== 0x06054b50) end--; if (end < 0) throw new Error('zip');
    let at = v.getUint32(end + 16, true); const count = v.getUint16(end + 10, true);
    for (let i = 0; i < count; i++) {
      const how = v.getUint16(at + 10, true), size = v.getUint32(at + 20, true), n = v.getUint16(at + 28, true), name = new TextDecoder().decode(new Uint8Array(bytes, at + 46, n)), local = v.getUint32(at + 42, true);
      if (want(name)) {
        const from = local + 30 + v.getUint16(local + 26, true) + v.getUint16(local + 28, true), data = new Uint8Array(bytes, from, size); if (!how) return decode(data.slice().buffer);
        return decode(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
      }
      at += 46 + n + v.getUint16(at + 30, true) + v.getUint16(at + 32, true);
    }
    throw new Error('zip entry');
  }
  const xmlOf = text => { const d = new DOMParser().parseFromString(text, 'application/xml'); if (d.querySelector('parsererror')) throw new Error('xml'); return d; };
  function wordText(xml) {
    const out = []; for (const p of xmlOf(xml).getElementsByTagName('w:p')) { let s = ''; for (const n of p.getElementsByTagName('*')) { if (n.nodeName === 'w:t') s += n.textContent; else if (n.nodeName === 'w:tab' && n.parentNode.nodeName === 'w:r') s += '    '; else if (n.nodeName === 'w:br' || n.nodeName === 'w:cr') s += '\n'; } out.push(s); } return out.join('\n');
  }
  function openText(xml) {
    const walk = n => [...n.childNodes].map(c => c.nodeType === 3 ? c.data : c.nodeName === 'text:s' ? ' '.repeat(+c.getAttribute('text:c') || 1) : c.nodeName === 'text:tab' ? '    ' : c.nodeName === 'text:line-break' ? '\n' : walk(c)).join('');
    return [...xmlOf(xml).querySelectorAll('*')].filter(n => n.nodeName === 'text:p' || n.nodeName === 'text:h').map(walk).join('\n');
  }
  /** Chord symbols written above a MusicXML score, one bar at a time. */
  function musicXml(xml) {
    const d = xmlOf(xml), get = (n, q) => { const e = n.querySelector(q); return e ? e.textContent.trim() : ''; }, KIND = { major: '', minor: 'm', augmented: '+', diminished: '°', dominant: '7', 'major-seventh': 'maj7', 'minor-seventh': 'm7', 'diminished-seventh': '°7', 'augmented-seventh': '7(#5)', 'half-diminished': 'm7(b5)', 'major-minor': 'm(maj7)', 'major-sixth': '6', 'minor-sixth': 'm6', 'dominant-ninth': '9', 'major-ninth': 'maj9', 'minor-ninth': 'm9', 'dominant-11th': '11', 'minor-11th': 'm11', 'dominant-13th': '13', 'suspended-second': 'sus2', 'suspended-fourth': 'sus4', power: '5' };
    const sign = v => ({ '1': '#', '-1': 'b' })[parseInt(v, 10)] || '', part = [...d.querySelectorAll('part')].find(p => p.querySelector('harmony')); if (!part) return null; let last = '%'; const bars = [];
    for (const m of part.querySelectorAll('measure')) {
      const list = [...m.querySelectorAll('harmony')].map(h => { const k = h.querySelector('kind'), degrees = [...h.querySelectorAll('degree')].map(g => sign(get(g, 'degree-alter')) + get(g, 'degree-value')).join(','), b = get(h, 'bass-step'), kind = k ? k.textContent.trim() : ''; return get(h, 'root-step') + sign(get(h, 'root-alter')) + (kind in KIND ? KIND[kind] : k && k.getAttribute('text') || '?') + (degrees ? `(${degrees})` : '') + (b ? '/' + b + sign(get(h, 'bass-alter')) : ''); });
      bars.push(list.length ? list.join(' ') : last);
    }
    const FIFTHS = 'Cb Gb Db Ab Eb Bb F C G D A E B F# C#'.split(' '), MINOR = 'Ab Eb Bb F C G D A E B F# C# G# D# A#'.split(' '), f = get(d, 'key fifths'), minor = get(d, 'key mode') === 'minor', head = [], add = (k, v) => v && head.push(`${k}: ${v}`);
    add('Title', get(d, 'work-title') || get(d, 'movement-title')); add('Artist', get(d, 'identification creator')); if (f !== '') add('Key', (minor ? MINOR : FIFTHS)[+f + 7] + (minor ? 'm' : '')); if (get(d, 'time beats')) add('Time', get(d, 'time beats') + '/' + get(d, 'time beat-type')); const t = d.querySelector('sound[tempo]'); if (t) add('Tempo', Math.round(+t.getAttribute('tempo')));
    const rows = []; for (let i = 0; i < bars.length; i += 4) rows.push('| ' + bars.slice(i, i + 4).join(' | ') + ' |'); return head.join('\n') + '\n\n' + rows.join('\n');
  }
  /** The text of a PDF, line by line. Chords keep their place above the words, whatever the font. */
  async function pdfText(doc) {
    const pages = [];
    for (let p = 1; p <= doc.numPages; p++) {
      const items = (await (await doc.getPage(p)).getTextContent()).items.filter(i => i.str && i.str.trim()).map(i => ({ s: i.str, x: i.transform[4], y: i.transform[5], w: i.width, h: Math.abs(i.transform[3]) || i.height || 10 })), rows = [];
      for (const i of items.sort((a, b) => b.y - a.y)) { const r = rows.find(q => Math.abs(q.y - i.y) < Math.min(q.h, i.h) * .4); if (r) r.items.push(i); else rows.push({ y: i.y, h: i.h, items: [i] }); }
      const lines = rows.map(r => { r.items.sort((a, b) => a.x - b.x); const h = r.h, chars = []; let s = ''; for (const i of r.items) { const gap = chars.length ? i.x - chars.at(-1).to : 0; if (chars.length && gap > h * .18 && !/\s$/.test(s) && !/^\s/.test(i.s)) { s += ' '; chars.push({ x: chars.at(-1).to, to: i.x }); } const cw = i.w / i.s.length; [...i.s].forEach((c, k) => { s += c; chars.push({ x: i.x + k * cw, to: i.x + (k + 1) * cw }); }); } return { s, chars, y: r.y, h, x: r.items[0].x }; });
      const left = Math.min(...lines.map(l => l.x), Infinity), unit = lines.length ? lines.map(l => l.chars.at(-1).to - l.x).reduce((a, b) => a + b, 0) / lines.reduce((a, l) => a + l.s.length, 0) : 6, out = [];
      lines.forEach((l, i) => {
        const below = lines[i + 1], marks = isChordLine(l.s) && !/[|‖]/.test(l.s) ? tokens(l.s) : null;
        if (i && lines[i - 1].y - l.y > l.h * 2.3) out.push('');
        if (!marks) { out.push(l.s.trimEnd()); return; }
        const near = below && !isChordLine(below.s) && l.y - below.y < l.h * 2.3; let s = '';
        for (const m of marks) { const x = l.chars[m.at].x; let at; if (near) { at = below.chars.findIndex(c => c.to > x + 1); if (at < 0) at = below.chars.length + Math.round((x - below.chars.at(-1).to) / unit); } else at = Math.round((x - left) / unit); s = s.padEnd(Math.max(at, s ? s.length + 1 : 0)) + m.t; }
        out.push(s);
      });
      pages.push(out.join('\n'));
    }
    return pages.join('\n\n');
  }
  const KNOWN = /\.(txt|text|md|pro|cho|crd|chopro|chordpro|chord|pdf|docx|odt|mxl|xml|musicxml)$/i;
  /** → { text } when there is something to read, or { why: 'type' | 'picture' | 'unreadable' | 'nochords', text }. openPdf turns bytes into a pdf.js document. */
  async function read(bytes, name, openPdf) {
    const b = new Uint8Array(bytes.slice(0, 1024)), start = String.fromCharCode(...b); let text = null;
    try {
      if (start.includes('%PDF')) { text = await pdfText(await openPdf(bytes)); if (text.trim().length < 12) return { why: 'picture', text: '' }; }
      else if (start.startsWith('PK')) {
        if (/\.odt$/i.test(name)) text = openText(await unzip(bytes, n => n === 'content.xml'));
        else if (/\.mxl$/i.test(name)) text = musicXml(await unzip(bytes, n => /\.(xml|musicxml)$/i.test(n) && !/^META-INF/i.test(n))) || '';
        else if (/\.docx$/i.test(name) || !KNOWN.test(name)) text = wordText(await unzip(bytes, n => n === 'word/document.xml'));
        else return { why: 'type', text: '' };
      }
      else if (/^(\x89PNG|\xff\xd8\xff|GIF8|RIFF....WEBP)/.test(start) || /^image|\.(heic|jpe?g|png|webp)$/i.test(name)) return { why: 'picture', text: '' };
      else if (b.some((c, i) => c === 0 && !(b[0] === 0xff || b[0] === 0xfe)) || !KNOWN.test(name) && /\.\w{2,5}$/.test(name)) return { why: 'type', text: '' };
      else { text = decode(bytes); if (/<score-partwise|<score-timewise/.test(text)) text = musicXml(text) || ''; }
    } catch (e) { console.error(e); return { why: 'unreadable', text: '' }; }
    return parse(text).chords.length ? { text } : { why: 'nochords', text };
  }
  const plain = s => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  return { chord, voicing, typeOf, judge, parse, read, pcOf, plain, isChordLine };
})();
