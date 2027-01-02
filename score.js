'use strict';
/* Scores as files: writes MusicXML, reads MIDI files, cuts pages out of a PDF, and holds the pieces that Apollo engraves itself.
   A piece is { title, composer, time, key (fifths), tempo, bars: [{ r, l, r2, l2, start, end }] }. Notes are written as in the lessons: "c4+e4:q", "r:h", with
   ^ for a finger ("c4:q^1"), * for a short trill, ~ for a tie. */
window.ApolloScore = (() => {
  const Q = 48, BEAT = { w: 4, h: 2, q: 1, 8: .5, 16: .25, 32: .125, 64: .0625 }, TYPE = { w: 'whole', h: 'half', q: 'quarter', 8: 'eighth', 16: '16th', 32: '32nd', 64: '64th' };
  const SHAPES = [[192, 'w'], [144, 'h', 1], [96, 'h'], [72, 'q', 1], [48, 'q'], [36, '8', 1], [24, '8'], [18, '16', 1], [12, '16'], [6, '32'], [3, '64']], THIRDS = [[32, 'q'], [16, '8'], [8, '16']];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const notesOf = text => text.split(' ').filter(Boolean).map(x => { const [, k, d, dot, three, rest] = x.match(/^([^:]+):(\d+|[whq])(d?)(t?)(.*)$/), f = rest.match(/\^(\d+)/); return { keys: k === 'r' ? [] : k.split('+').map(Apolo.key), ticks: BEAT[d] * Q * (dot ? 1.5 : 1) * (three ? 2 / 3 : 1), d, dot: !!dot, three: !!three, fingers: f ? [...f[1]] : [], trill: rest.includes('*'), tie: rest.includes('~') }; });
  /** One voice of one bar, as MusicXML. */
  function voice(list, n, staff, group, held) {
    // notes shorter than a beat are joined inside each beat
    let at = 0; const rows = []; for (const q of list) { const g = Math.floor(at / group + 1e-6), lv = q.keys.length ? { 8: 1, 16: 2, 32: 3, 64: 4 }[q.d] || 0 : 0; rows.push({ q, g, lv, at }); at += q.ticks; }
    let sum = 0, tied = held;
    const out = rows.map((x, i) => {
      const { q } = x, near = (j, k) => rows[j] && rows[j].g === x.g && rows[j].lv >= k; let beam = '';
      for (let k = 1; k <= x.lv; k++) { const a = near(i - 1, k), b = near(i + 1, k); if (!a && !b) { if (k > 1 && (near(i - 1, 1) || near(i + 1, 1))) beam += `<beam number="${k}">${near(i - 1, 1) ? 'backward' : 'forward'} hook</beam>`; } else beam += `<beam number="${k}">${a && b ? 'continue' : a ? 'end' : 'begin'}</beam>`; }
      let tuplet = ''; if (q.three) { if (!sum) tuplet += '<tuplet type="start" bracket="yes"/>'; sum += q.ticks; if (sum % Q < 1e-6) { tuplet += '<tuplet type="stop"/>'; sum = 0; } }
      const body = `<duration>${q.ticks}</duration>`, tail = `<voice>${n}</voice><type>${TYPE[q.d]}</type>${q.dot ? '<dot/>' : ''}`, mod = q.three ? '<time-modification><actual-notes>3</actual-notes><normal-notes>2</normal-notes></time-modification>' : '';
      if (!q.keys.length) { tied = false; return `<note><rest/>${body}${tail}${mod}<staff>${staff}</staff>${tuplet ? `<notations>${tuplet}</notations>` : ''}</note>`; }
      const stop = tied, text = q.keys.map((k, j) => {
        const alter = { '#': 1, b: -1, '##': 2, bb: -2 }[k.sign], marks = (stop ? '<tied type="stop"/>' : '') + (q.tie ? '<tied type="start"/>' : '') + (j ? '' : tuplet) + (q.trill && !j ? '<ornaments><inverted-mordent/></ornaments>' : '') + (q.fingers[j] ? `<technical><fingering>${q.fingers[j]}</fingering></technical>` : '');
        return `<note>${j ? '<chord/>' : ''}<pitch><step>${k.letter.toUpperCase()}</step>${alter ? `<alter>${alter}</alter>` : ''}<octave>${k.octave}</octave></pitch>${body}${stop ? '<tie type="stop"/>' : ''}${q.tie ? '<tie type="start"/>' : ''}${tail}${mod}<staff>${staff}</staff>${j ? '' : beam}${marks ? `<notations>${marks}</notations>` : ''}</note>`;
      }).join(''); tied = q.tie; return text;
    }).join('');
    return { out, ticks: at, tied };
  }
  function toXml(p) {
    const [num, den] = p.time.split('/').map(Number), group = den === 8 && num % 3 === 0 ? 72 : 48, held = {}, two = p.bars.some(b => b.l || b.l2);
    const bars = p.bars.map((b, i) => {
      let text = `<measure number="${i + 1}">`;
      if (b.start) text += '<barline location="left"><bar-style>heavy-light</bar-style><repeat direction="forward"/></barline>';
      if (!i) text += `<attributes><divisions>${Q}</divisions><key><fifths>${p.key || 0}</fifths>${p.mode ? `<mode>${p.mode}</mode>` : ''}</key><time><beats>${num}</beats><beat-type>${den}</beat-type></time>${two ? '<staves>2</staves><clef number="1"><sign>G</sign><line>2</line></clef><clef number="2"><sign>F</sign><line>4</line></clef>' : '<clef><sign>G</sign><line>2</line></clef>'}</attributes><direction placement="above"><direction-type><metronome><beat-unit>quarter</beat-unit><per-minute>${p.tempo || 80}</per-minute></metronome></direction-type><staff>1</staff><sound tempo="${p.tempo || 80}"/></direction>`;
      let back = 0; [['r', 1, 1], ['r2', 2, 1], ['l', 5, 2], ['l2', 6, 2]].forEach(([h, n, staff]) => { const list = typeof b[h] === 'string' ? notesOf(b[h]) : b[h]; if (!list || !list.length) return; if (back) text += `<backup><duration>${back}</duration></backup>`; const v = voice(list, n, staff, group, held[h]); held[h] = v.tied; text += v.out; back = v.ticks; });
      if (b.end || i === p.bars.length - 1) text += `<barline location="right"><bar-style>light-heavy</bar-style>${b.end ? '<repeat direction="backward"/>' : ''}</barline>`;
      return text + '</measure>';
    });
    return `<?xml version="1.0" encoding="UTF-8"?><score-partwise version="3.1"><work><work-title>${esc(p.title)}</work-title></work><identification>${p.composer ? `<creator type="composer">${esc(p.composer)}</creator>` : ''}<encoding><software>Apollo</software></encoding></identification><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1">${bars.join('')}</part></score-partwise>`;
  }

  // ---------- MIDI files ----------
  const isMidi = bytes => { const b = new Uint8Array(bytes.slice(0, 4)); return b[0] === 0x4d && b[1] === 0x54 && b[2] === 0x68 && b[3] === 0x64; };
  function readMidi(bytes) {
    const d = new DataView(bytes instanceof ArrayBuffer ? bytes : bytes.buffer), str = (p, n) => String.fromCharCode(...new Uint8Array(d.buffer, d.byteOffset + p, n)); if (str(0, 4) !== 'MThd') throw new Error('not midi');
    const division = d.getUint16(12); if (division & 0x8000) throw new Error('film time'); let p = 8 + d.getUint32(4); const tracks = [], tempos = [], times = [], keys = [];
    while (p + 8 <= d.byteLength) {
      const id = str(p, 4), end = Math.min(d.byteLength, p + 8 + d.getUint32(p + 4)); p += 8; if (id !== 'MTrk') { p = end; continue; }
      let at = 0, status = 0; const held = new Map(), notes = [], varlen = () => { let v = 0, c; do { c = d.getUint8(p++); v = v << 7 | c & 127; } while (c & 128); return v; };
      while (p < end) {
        at += varlen(); let c = d.getUint8(p); if (c & 128) { p++; if (c < 0xf0) status = c; } else c = status;
        if (c === 0xff) { const type = d.getUint8(p++), n = varlen(); if (type === 0x51 && n === 3) tempos.push({ at, bpm: 6e7 / (d.getUint8(p) << 16 | d.getUint8(p + 1) << 8 | d.getUint8(p + 2)) }); else if (type === 0x58) times.push({ at, num: d.getUint8(p), den: 2 ** d.getUint8(p + 1) }); else if (type === 0x59) keys.push({ fifths: d.getInt8(p), minor: !!d.getUint8(p + 1) }); p += n; if (type === 0x2f) break; continue; }
        if (c === 0xf0 || c === 0xf7) { p += varlen(); continue; }
        const kind = c & 0xf0, a = d.getUint8(p++), b = kind === 0xc0 || kind === 0xd0 ? 0 : d.getUint8(p++); if ((c & 15) === 9) continue;            // channel 10 is drums
        const off = m => { const n = (held.get(m) || []).shift(); if (n) n.to = at; };
        if (kind === 0x90 && b) { const n = { midi: a, at, to: at + division }; notes.push(n); if (!held.has(a)) held.set(a, []); held.get(a).push(n); } else if (kind === 0x80 || kind === 0x90) off(a);
      }
      p = end; if (notes.length) tracks.push(notes);
    }
    return { division, tracks, tempo: tempos.length ? tempos[0].bpm : 120, time: times[0] || { num: 4, den: 4 }, key: keys[0] || { fifths: 0 }, changes: times.length > 1 };
  }
  const SHARP = 'c c# d d# e f f# g g# a a# b'.split(' '), FLAT = 'c db d eb e f gb g ab a bb b'.split(' ');
  /** A MIDI file says when keys go down, not how it is written. Starts are rounded to sixteenths or triplets, whichever is closer in each beat. */
  function fromMidi(bytes, title) {
    const m = readMidi(bytes), tk = t => t / m.division * Q; if (!m.tracks.length) throw new Error('no notes');
    const { num, den } = m.time, bar = num * 4 / den * Q, beat = den === 8 && num % 3 === 0 ? 72 : 48; let lists;
    if (m.tracks.length > 1) { const mean = x => x.reduce((a, n) => a + n.midi, 0) / x.length, [a, b] = m.tracks.slice(0, 2); lists = mean(a) >= mean(b) ? [a, b] : [b, a]; } else { const all = m.tracks[0]; lists = [all.filter(n => n.midi >= 60), all.filter(n => n.midi < 60)]; }
    const all = lists.flat(), grid = new Map(), err = (v, g) => Math.abs(v - Math.round(v / g) * g);
    for (const n of all) { const t = tk(n.at), k = Math.floor((t + 3) / Q), e = grid.get(k) || [0, 0]; e[0] += err(t, 12); e[1] += err(t, 16); grid.set(k, e); }
    const snap = t => { const e = grid.get(Math.floor((t + 3) / Q)) || [0, 1], g = beat === 48 && e[1] < e[0] - .5 ? 16 : 12; return Math.round(t / g) * g; }, end = Math.max(...all.map(n => snap(tk(n.at)))), count = Math.max(1, Math.floor(end / bar) + 1);
    const names = m.key.fifths < 0 ? FLAT : SHARP, name = x => Apolo.key(names[x % 12] + (Math.floor(x / 12) - 1)), hands = lists.map(list => {
      const by = new Map(); for (const n of list) { const t = snap(tk(n.at)); if (!by.has(t)) by.set(t, { at: t, keys: new Set(), to: 0 }); const q = by.get(t); q.keys.add(n.midi); q.to = Math.max(q.to, Math.max(snap(tk(n.to)), snap(t + 16) > t ? snap(t + 12) > t ? snap(t + 12) : snap(t + 16) : t + 12)); }
      const seq = [...by.values()].sort((a, b) => a.at - b.at), bars = Array.from({ length: count }, () => []);
      // one line for each hand: a note lasts until the next one starts, or rests when it was let go much earlier
      const put = (from, to, keys) => { let t = from; while (t < to - 1e-6) { const i = Math.floor(t / bar); if (i >= count) break; const pos = t - i * bar, room = Math.min(to, (i + 1) * bar) - t, toBeat = beat - pos % beat, len = pos % beat ? Math.min(room, toBeat) : room, three = len % 12 && len % 16 === 0 || pos % 12 && pos % 16 === 0, s = (three ? THIRDS : SHAPES).find(x => x[0] <= len && (x[0] <= toBeat || !(pos % beat))) || SHAPES.at(-1); t += s[0]; bars[i].push({ keys: keys.map(name), ticks: s[0], d: s[1], dot: !!s[2], three, fingers: [], tie: keys.length > 0 && t < to - 1e-6 && t < count * bar - 1e-6 }); } };
      let t = 0; seq.forEach((q, i) => { const next = seq[i + 1] ? seq[i + 1].at : count * bar; if (q.at > t) put(t, q.at, []); let to = Math.min(next, q.to); if (next - to <= 12 || next - to < (next - q.at) * .35) to = next; put(q.at, to, [...q.keys].sort((a, b) => a - b)); t = to; if (to < next) { put(to, next, []); t = next; } }); if (t < count * bar) put(t, count * bar, []);
      return bars;
    });
    const used = lists.map(l => l.length > 0);
    return toXml({ title, time: `${num}/${den}`, key: m.key.fifths, mode: m.key.minor ? 'minor' : 'major', tempo: Math.round(m.tempo), bars: Array.from({ length: count }, (_, i) => ({ r: hands[0][i], ...(used[1] ? { l: hands[1][i] } : {}) })) });
  }

  // ---------- pages of a PDF as a new, small PDF ----------
  /** Pages from..to of an open PDF, drawn as pictures, so that a piece from a long book can be read by itself. */
  async function cutPages(doc, from, to) {
    const parts = [], at = []; let size = 0; const enc = new TextEncoder(), put = x => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); size += b.length; }, obj = (n, head, data) => { at[n] = size; put(`${n} 0 obj\n${head}`); if (data) { put('\nstream\n'); put(data); put('\nendstream'); } put('\nendobj\n'); };
    put('%PDF-1.4\n'); const kids = [];
    for (let p = from, n = 3; p <= to; p++, n += 3) {
      const page = await doc.getPage(p), base = page.getViewport({ scale: 1 }), view = page.getViewport({ scale: Math.min(4, 2400 / base.width) }), c = document.createElement('canvas'); c.width = Math.round(view.width); c.height = Math.round(view.height);
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); await page.render({ canvasContext: x, viewport: view }).promise;
      const jpg = new Uint8Array(await (await new Promise(ok => c.toBlob(ok, 'image/jpeg', .88))).arrayBuffer()), W = base.width.toFixed(2), H = base.height.toFixed(2), draw = enc.encode(`q ${W} 0 0 ${H} 0 0 cm /I Do Q`);
      obj(n, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Resources<</XObject<</I ${n + 1} 0 R>>>>/Contents ${n + 2} 0 R>>`); obj(n + 1, `<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>`, jpg); obj(n + 2, `<</Length ${draw.length}>>`, draw); kids.push(`${n} 0 R`);
    }
    obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, `<</Type/Pages/Kids[${kids.join(' ')}]/Count ${kids.length}>>`);
    const start = size; put(`xref\n0 ${at.length}\n0000000000 65535 f \n` + at.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<</Size ${at.length}/Root 1 0 R>>\nstartxref\n${start}\n%%EOF`);
    return new Blob(parts, { type: 'application/pdf' });
  }

  // ---------- pieces engraved by Apollo ----------
  const ode = [['e4:q^3 e4:q f4:q g4:q', 'c3:w^5'], ['g4:q^5 f4:q e4:q d4:q', 'g3:w^1'], ['c4:q^1 c4:q d4:q e4:q', 'c3:w^5']], odeA = [...ode, ['e4:qd^3 d4:8^2 d4:h', 'g3:w^1']], odeB = [...ode, ['d4:qd^2 c4:8^1 c4:h', 'c3:h^5 c3:h']];
  const odeC = [['d4:q^2 d4:q e4:q c4:q', 'g3:w^1'], ['d4:q^2 e4:8 f4:8 e4:q c4:q', 'g3:w^1'], ['d4:q^2 e4:8 f4:8 e4:q d4:q', 'g3:w^1'], ['c4:q^1 d4:q^2 g3:h^1', 'e3:h^3 d3:h^4']];
  const star = [['c4:q^1 c4:q g4:q^4 g4:q', 'c3:h^5 e3:h^3'], ['a4:q^5 a4:q g4:h^4', 'f3:h^2 e3:h^3'], ['f4:q^4 f4:q e4:q^3 e4:q', 'd3:h^4 c3:h^5'], ['d4:q^2 d4:q c4:h^1', 'g3:h^1 c3:h^5']], starB = [['g4:q^5 g4:q f4:q^4 f4:q', 'e3:h^3 d3:h^4'], ['e4:q^3 e4:q d4:h^2', 'c3:h^5 g3:h^1']];
  const moon = [['c4:q^1 c4:q c4:q d4:q^2', 'c3:w^5'], ['e4:h^3 d4:h^2', 'c3:h^5 g3:h^1'], ['c4:q^1 e4:q^3 d4:q^2 d4:q', 'e3:h^3 g3:h^1'], ['c4:w^1', 'c3:w^5']], moonB = [['d4:q^4 d4:q d4:q d4:q', 'g3:w^1'], ['a3:h^1 a3:h', 'f3:w^2'], ['d4:q^4 c4:q^3 b3:q^2 a3:q^1', 'f3:h^2 d3:h^4'], ['g3:w^1', 'e3:h^3 d3:h^4']];
  const long = [['c4:q^1 c4:8 d4:8 e4:q e4:8 f4:8', 'c3:h^5 g3:h^1'], ['g4:q^5 a4:8^5 g4:8^4 e4:h^3', 'c3:h^5 g3:h^1']], longEnd = [['g4:q^5 f4:8 e4:8 d4:h^2', 'g3:w^1'], ['f4:q^4 e4:8 d4:8 c4:h^1', 'g3:h^1 c3:h^5']], longB = [['g4:q^5 f4:8 e4:8 d4:q^2 g3:q^1', 'g3:h^1 r:h'], ['f4:q^4 e4:8 d4:8 c4:h^1', 'g3:h^1 c3:h^5']];
  const bars = list => list.map(([r, l, more]) => ({ r, l, ...more }));
  const MG = [
    ['d5:q^5 g4:8^1 a4:8 b4:8 c5:8', 'g3+b3+d4:h a3:q'], ['d5:q g4:q g4:q', 'b3:hd'], ['e5:q^3 c5:8 d5:8 e5:8 f#5:8', 'c4:hd'], ['g5:q^5 g4:q^1 g4:q', 'b3:hd'], ['c5:q^4 d5:8 c5:8 b4:8 a4:8', 'a3:hd'], ['b4:q c5:8 b4:8 a4:8 g4:8', 'g3:hd'], ['f#4:q g4:8 a4:8 b4:8 g4:8', 'd4:q b3:q g3:q'], ['a4:hd', 'd4:q d3:8 c4:8 b3:8 a3:8'],
    ['d5:q^5 g4:8^1 a4:8 b4:8 c5:8', 'b3:h a3:q'], ['d5:q g4:q g4:q', 'g3:q b3:q g3:q'], ['e5:q^3 c5:8 d5:8 e5:8 f#5:8', 'c4:hd'], ['g5:q^5 g4:q^1 g4:q', 'b3:q c4:8 b3:8 a3:8 g3:8'], ['c5:q^4 d5:8 c5:8 b4:8 a4:8', 'a3:h f#3:q'], ['b4:q c5:8 b4:8 a4:8 g4:8', 'g3:h b3:q'], ['a4:q b4:8 a4:8 g4:8 f#4:8', 'c4:q d4:q d3:q'], ['g4:hd', 'g3:h g2:q', { end: true }],
    ['b5:q^4 g5:8^2 a5:8 b5:8 g5:8', 'g3:hd', { start: true }], ['a5:q d5:8^1 e5:8 f#5:8 d5:8', 'f#3:hd'], ['g5:q e5:8^2 f#5:8 g5:8 d5:8^1', 'e3:q g3:q e3:q'], ['c#5:q^3 b4:8 c#5:8 a4:q', 'a3:h a2:q'], ['a4:8^1 b4:8 c#5:8 d5:8^1 e5:8 f#5:8', 'a3:hd'], ['g5:q f#5:q e5:q', 'b3:q d4:q c#4:q'], ['f#5:q^4 a4:q c#5:q^2', 'd4:q f#3:q a3:q'], ['d5:hd', 'd4:q d3:q c4:q'],
    ['d5:q^5 g4:8^1 f#4:8^2 g4:q^1', 'b3:h b3:q', { l2: 'r:q d4:h' }], ['e5:q g4:8 f#4:8 g4:q', 'c4:h c4:q', { l2: 'r:q e4:h' }], ['d5:q^5 c5:q b4:q', 'b3:q a3:q g3:q'], ['a4:8 g4:8 f#4:8^2 g4:8^3 a4:q', 'd4:h r:q'], ['d4:8^1 e4:8 f#4:8 g4:8^1 a4:8 b4:8', 'd3:hd', { l2: 'r:h f#3:q' }], ['c5:q b4:q*^3 a4:q', 'e3:q g3:q f#3:q'], ['b4:8^3 d5:8 g4:q f#4:q^3', 'g3:q b2:q d3:q'], ['b3+d4+g4:hd', 'g3:q d3:q g2:q', { end: true }]
  ];
  // Hanon: one pattern that climbs the white keys and comes back turned around
  const WHITE = 'cdefgab', white = n => WHITE[((n % 7) + 7) % 7] + (4 + Math.floor(n / 7)), figure = (from, steps, hand, fingers) => steps.map((s, i) => white(from + s - (hand === 'l' ? 7 : 0)) + ':16' + (fingers ? '^' + fingers[i] : '')).join(' ');
  /** Up and down one octave. In the book the same pattern goes on for two. */
  function hanon(up, down, ru, lu, rd, ld) {
    const out = [], N = 8, bar = (from, steps, a, b) => out.push({ r: figure(from, steps, 'r', a), l: figure(from, steps, 'l', b) });
    for (let i = 0; i < N; i++) bar(i, up, i < 2 && ru, i < 2 && lu); for (let i = 0; i < N; i++) bar(N + 4 - i, down, i < 2 && rd, i < 2 && ld); out.push({ r: 'c4:h', l: 'c3:h' }); return out;
  }
  const PIECES = {
    ode: { title: ['Ode to Joy', 'Ode à Alegria'], composer: 'Ludwig van Beethoven', time: '4/4', key: 0, tempo: 88, bars: bars([...odeA, ...odeB, ...odeC, ...odeB]) },
    star: { title: ['Twinkle, Twinkle (Ah ! vous dirai-je, maman)', 'Brilha, brilha, estrelinha (Ah ! vous dirai-je, maman)'], composer: 'Trad.', time: '4/4', key: 0, tempo: 84, bars: bars([...star, ...starB, ...starB, ...star]) },
    moon: { title: ['Au clair de la lune', 'Au clair de la lune'], composer: 'Trad.', time: '4/4', key: 0, tempo: 84, bars: bars([...moon, ...moon, ...moonB, ...moon]) },
    long: { title: ['Long, Long Ago', 'Long, Long Ago (Há muito tempo)'], composer: 'Thomas Haynes Bayly', time: '4/4', key: 0, tempo: 84, bars: bars([...long, ...longEnd, ...long, ...longEnd, ...longB, ...longB, ...long, ...longEnd]) },
    minuet: { title: ['Minuet in G major', 'Minueto em Sol maior'], composer: 'Christian Petzold', time: '3/4', key: 1, tempo: 108, bars: bars(MG) },
    hanon1: { title: ['Hanon, exercise 1', 'Hanon, exercício 1'], composer: 'Charles-Louis Hanon', time: '2/4', key: 0, tempo: 60, bars: hanon([0, 2, 3, 4, 5, 4, 3, 2], [0, -2, -3, -4, -5, -4, -3, -2], '12345432', '54321234', '54321234', '12345432') },
    hanon2: { title: ['Hanon, exercise 2', 'Hanon, exercício 2'], composer: 'Charles-Louis Hanon', time: '2/4', key: 0, tempo: 60, bars: hanon([0, 2, 5, 4, 3, 4, 3, 2], [0, -3, -5, -4, -3, -4, -3, -2], '12543432', '53123234', '52123234', '13543432') }
  };
  // ---------- about one note ----------
  const L = (en, pt) => Apolo.lang === 'pt' ? pt : en, PLAIN = 'c c# d eb e f f# g ab a bb b'.split(' '), LETTERS = 'cdefgab';
  const keyOf = m => PLAIN[m % 12] + (Math.floor(m / 12) - 1), ORD = n => L(['1st', '2nd', '3rd', '4th', '5th', '6th', '7th'][n - 1], n);
  /** Where a note sits: counted from the bottom line, which is E4 in the treble clef and G2 in the bass clef. */
  function place(key, clef) {
    const k = Apolo.key(key), p = LETTERS.indexOf(k.letter) + 7 * k.octave - (clef === 'bass' ? 18 : 30);
    if (p >= 0 && p <= 8) return p % 2 ? L(`${ORD((p + 1) / 2)} space`, `${(p + 1) / 2}º espaço`) : L(`${ORD(p / 2 + 1)} line`, `${p / 2 + 1}ª linha`);
    const low = p < 0, n = low ? Math.floor(-p / 2) : Math.floor((p - 8) / 2), on = p % 2 === 0; if (!n) return low ? L('just below the staff', 'logo abaixo da pauta') : L('just above the staff', 'logo acima da pauta');
    return on ? L(`ledger line ${n} ${low ? 'below' : 'above'}`, `${n}ª linha suplementar ${low ? 'inferior' : 'superior'}`) : L(`${low ? 'below' : 'above'} ledger line ${n}`, `${low ? 'abaixo' : 'acima'} da ${n}ª linha suplementar ${low ? 'inferior' : 'superior'}`);
  }
  const LENGTH = [[4, 'whole note', 'semibreve'], [3, 'dotted half note', 'mínima pontuada'], [2, 'half note', 'mínima'], [1.5, 'dotted quarter note', 'semínima pontuada'], [1, 'quarter note', 'semínima'], [.75, 'dotted eighth note', 'colcheia pontuada'], [.5, 'eighth note', 'colcheia'], [1 / 3, 'triplet eighth', 'colcheia de tercina'], [.375, 'dotted sixteenth note', 'semicolcheia pontuada'], [.25, 'sixteenth note', 'semicolcheia'], [1 / 6, 'triplet sixteenth', 'semicolcheia de tercina'], [.125, 'thirty-second note', 'fusa'], [.0625, 'sixty-fourth note', 'semifusa']];
  /** The chord that these keys make, if it has a common name. */
  function chordOf(midis) {
    const pcs = [...new Set(midis.map(m => m % 12))]; if (pcs.length < 3) return ''; const low = Math.min(...midis) % 12;
    for (const root of [low, ...pcs.filter(p => p !== low)]) for (const [, T] of Object.entries(ApolloChords.TYPES)) { const set = new Set(T.semis.map(s => (s + root) % 12)); if (set.size === pcs.length && pcs.every(p => set.has(p))) return `${Apolo.nameOf(root)} ${T.name[Apolo.lang === 'pt' ? 1 : 0]}`; }
    return '';
  }
  const MAJOR = 'cb gb db ab eb bb f c g d a e b f# c#'.split(' '), MINOR = 'ab eb bb f c g d a e b f# c# g# d# a#'.split(' ');
  /** What the learner reads after touching a note: [label, text] pairs. n: { key, hand, clef, beats, finger, bar, beat, others, fifths } */
  function facts(n) {
    const k = Apolo.key(n.key), name = Apolo.spell(n.key), len = LENGTH.find(x => Math.abs(x[0] - n.beats) < .01), out = [[L('Note', 'Nota'), `${name} ${k.octave}`], [L('Clef', 'Clave'), n.clef === 'bass' ? L('bass (F)', 'de fá') : L('treble (G)', 'de sol')], [L('On the staff', 'Na pauta'), place(n.key, n.clef)], [L('Hand', 'Mão'), n.hand === 'l' ? L('left', 'esquerda') : L('right', 'direita')]];
    if (n.finger) out.push([L('Finger', 'Dedo'), String(n.finger)]); if (n.beats) out.push([L('Length', 'Duração'), (len ? L(len[1], len[2]) + ', ' : '') + L(`${+n.beats.toFixed(2)} ${n.beats === 1 ? 'quarter beat' : 'quarter beats'}`, `${String(+n.beats.toFixed(2)).replace('.', ',')} ${n.beats > 1 ? 'tempos' : 'tempo'} de semínima`)]);
    const about = []; if (n.bar) about.push(L(`bar ${n.bar}, beat ${n.beat}`, `compasso ${n.bar}, tempo ${n.beat}`)); const all = [k.midi, ...(n.others || [])], chord = chordOf(all); if (n.others && n.others.length) about.push(L('sounds with ', 'soa com ') + [...new Set(n.others)].sort((a, b) => a - b).map(Apolo.nameOf).join(', ') + (chord ? ` (${chord})` : ''));
    if (Number.isFinite(n.fifths)) { const M = MAJOR[n.fifths + 7], m = MINOR[n.fifths + 7], deg = (LETTERS.indexOf(k.letter) - LETTERS.indexOf(M[0]) + 7) % 7 + 1, inKey = [0, 2, 4, 5, 7, 9, 11].includes((k.midi - Apolo.key(M + '4').midi + 120) % 12); about.push(L(`key signature of ${Apolo.spell(M + '4')} major or ${Apolo.spell(m + '4')} minor`, `armadura de ${Apolo.spell(M + '4')} maior ou ${Apolo.spell(m + '4')} menor`), inKey ? L(`degree ${deg} of ${Apolo.spell(M + '4')} major`, `${deg}º grau de ${Apolo.spell(M + '4')} maior`) : L('outside the key', 'fora da armadura')); }
    if (about.length) out.push([L('In the music', 'Na música'), about.join('; ')]); return out;
  }
  function factList(n) { const dl = Apolo.el('dl', 'facts'); for (const [a, b] of facts(n)) dl.append(Apolo.el('dt', '', a), Apolo.el('dd', '', b)); return dl; }
  return { facts, factList, chordOf, keyOf, toXml, fromMidi, isMidi, cutPages, PIECES, engrave: (id, lang) => { const p = PIECES[id]; return { name: p.title[lang === 'pt' ? 1 : 0], text: toXml({ ...p, title: p.title[lang === 'pt' ? 1 : 0] }) }; } };
})();
