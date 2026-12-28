/* Reads scanned sheet music: finds the staves in the picture, straightens each line of music, has the network name its symbols
   (scan/worker.js), and turns those into the same bars and notes that reader.js finds in a PDF from music software. No page dependency. */
(function (root) {
  'use strict';
  const W = 1280, H = 256;

  // ---------- finding the staves ----------
  /** Dark pixels as 0/1, against the paper around them, so shadows and yellowed pages do no harm. */
  function ink(gray, w, h) {
    const size = 64, cw = Math.ceil(w / size), ch = Math.ceil(h / size), paper = new Float32Array(cw * ch), out = new Uint8Array(w * h);
    for (let cy = 0; cy < ch; cy++) for (let cx = 0; cx < cw; cx++) {
      const hist = new Uint32Array(256); let n = 0;
      for (let y = cy * size; y < Math.min(h, (cy + 1) * size); y += 2) for (let x = cx * size; x < Math.min(w, (cx + 1) * size); x += 2) { hist[gray[y * w + x]]++; n++; }
      let k = 255, seen = 0; while (k > 0 && (seen += hist[k]) < n * .3) k--; paper[cy * cw + cx] = Math.max(110, k);
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) out[y * w + x] = gray[y * w + x] < paper[(y / size | 0) * cw + (x / size | 0)] * .68 ? 1 : 0;
    return out;
  }
  const median = a => { const s = [...a].sort((p, q) => p - q); return s[s.length >> 1]; };
  /** Staves as { top, bottom, gap, x0, x1, at(x) }, where at(x) is how far the staff has drifted at x. */
  function findStaves(bits, w, h) {
    const votes = [], slice = Math.round(w * .05), N = 18;
    for (let k = 0; k < N; k++) {
      const x0 = Math.round(w * (.06 + k * .049)), dark = new Float32Array(h);
      for (let y = 0; y < h; y++) { let n = 0; for (let x = x0; x < x0 + slice; x++) { const i = y * w + x; if (bits[i] || y && bits[i - w] || y + 1 < h && bits[i + w]) n++; } dark[y] = n / slice; }
      const rows = []; for (let y = 0; y < h; y++) if (dark[y] > .75) { let e = y; while (e < h && dark[e] > .75) e++; if (e - y < w * .008) rows.push((y + e - 1) / 2); y = e; }
      for (let i = 0; i + 4 < rows.length;) {
        let hit = null;                                                       // ledger lines and beams may stand between the five lines
        const f = rows.slice(i, i + 5), g = (f[4] - f[0]) / 4;
        if (g > w * .0035 && g < w * .014 && f.every((y, j) => Math.abs(y - f[0] - j * g) < g * .22)) hit = { top: f[0], bottom: f[4], gap: g, x: x0 + slice / 2 };
        if (hit) { votes.push(hit); i += 5; } else i++;
      }
    }
    // the same staff seen in neighbouring slices, following it if the page is a little turned
    const groups = [];
    for (const v of votes) { const near = groups.map(q => ({ q, d: Math.abs(q[q.length - 1].top - v.top) })).filter(o => o.d < v.gap * 1.6).sort((a, b) => a.d - b.d)[0]; if (near) near.q.push(v); else groups.push([v]); }
    return groups.filter(q => q.length >= 4).map(q => {
      const top = median(q.map(v => v.top)), gap = median(q.map(v => v.gap)), pts = q.map(v => [v.x, v.top - top]);
      const at = x => { let i = pts.findIndex(p => p[0] > x); if (i < 0) { i = pts.length - 1; } i = Math.max(1, Math.min(pts.length - 1, i)); const [a, b] = [pts[i - 1], pts[i]], t = Math.max(-1, Math.min(2, (x - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * t; };
      // the ends of the staff: follow its five lines outwards, letting them bend a little on the way
      const lines = (x, off) => { let n = 0; for (let j = 0; j < 5; j++) { const y = Math.round(top + off + j * gap); if (y > 0 && y < h - 1 && (bits[y * w + x] || bits[(y - 1) * w + x] || bits[(y + 1) * w + x])) n++; } return n; };
      const end = dir => { let best0 = 0, x = Math.round(w * .45), off = at(x), last = x, miss = 0; { let k = 0; for (let d = 0; d <= gap * .45; d++) for (const o of [off - d, off + d]) { let n = 0; for (let q = 0; q < 20; q++) n += lines(x + q * 3 * dir, o); if (n > k) { k = n; best0 = o; } } off = best0; } for (; x > 0 && x < w - 1 && miss < gap * 5; x += dir) { let best = off, n = lines(x, off); for (const o of [off - 1, off + 1, off - 2, off + 2]) { const k = lines(x, o); if (k > n) { n = k; best = o; } } if (n >= 4) { off += Math.max(-.5, Math.min(.5, best - off)); last = x; miss = 0; } else miss++; } return last; };
      const x0 = end(-1), x1 = end(1);
      return { top, bottom: top + gap * 4, gap, x0, x1, at };
    }).sort((a, b) => a.top - b.top);
  }
  /** Staves that are joined by a line at their left edge are played together. */
  function findSystems(staves, bits, w) {
    const out = [];
    staves.forEach((s, i) => {
      const p = staves[i - 1]; let joined = false;
      if (p && s.top - p.bottom < p.gap * 24) for (let x = Math.max(4, Math.round(Math.min(p.x0, s.x0) - p.gap * 2)); x < Math.min(p.x0, s.x0) + p.gap * 5 && !joined; x++) {
        // the line may lean a little, so a few pixels to either side count
        let n = 0, all = 0; for (let y = Math.round(p.bottom + p.at(x)); y < s.top + s.at(x); y++) { all++; for (let d = -4; d <= 4; d++) if (bits[y * w + x + d]) { n++; break; } } joined = n > all * .92;
      }
      if (joined) out[out.length - 1].push(s); else out.push([s]);
    });
    return out;
  }

  // ---------- one line of music, as the network wants to see it ----------
  function cut(gray, w, h, pair, above, below) {
    const a = pair[0], b = pair[pair.length - 1], u = a.gap, x0 = Math.max(0, Math.round(Math.min(a.x0, b.x0) - 2 * u)), x1 = Math.min(w, Math.round(Math.max(a.x1, b.x1) + 2 * u));
    const y0 = Math.max(0, a.top - 4 * u, above ? above.bottom : 0), y1 = Math.min(h, b.bottom + 4 * u, below ? below.top : h), scale = Math.min(W / (x1 - x0), H / (y1 - y0)), cw = Math.floor((x1 - x0) * scale), ch = Math.floor((y1 - y0) * scale), off = (H - ch) >> 1;
    const out = new Uint8Array(W * H).fill(255), step = 1 / scale, half = Math.max(1, Math.round(step));
    for (let x = 0; x < cw; x++) {
      const sx = x0 + (x + .5) * step, drift = (a.at(sx) + b.at(sx)) / 2;
      for (let y = 0; y < ch; y++) { // average of the pixels that fall into this one
        const sy = y0 + (y + .5) * step + drift; let sum = 0, n = 0;
        for (let j = 0; j < half; j++) for (let i = 0; i < half; i++) { const px = Math.round(sx - half / 2 + i), py = Math.round(sy - half / 2 + j); if (px >= 0 && py >= 0 && px < w && py < h) { sum += gray[py * w + px]; n++; } }
        out[(y + off) * W + x] = n ? sum / n : 255;
      }
    }
    return { gray: out, back: (x, y) => { const sx = x0 + x / scale; return [sx, y0 + (y - off) / scale + (a.at(sx) + b.at(sx)) / 2]; } };
  }

  // ---------- from symbols to bars ----------
  const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, ALTER = { '#': 1, '##': 2, N: 0, b: -1, bb: -2 };
  /** Length in quarter notes. Triplets come as odd numbers: 12 is a triplet eighth. */
  function beatsOf(rhythm) {
    const m = /^(?:note|rest)_(\d+)(G?)(\.*)$/.exec(rhythm); if (!m) return 0; if (m[2]) return 0;
    const n = +m[1], base = n ? 4 / n : 8; return base * (2 - .5 ** m[3].length);
  }
  /** The alterations of a key signature, by letter: 2 sharps is { F: 1, C: 1 }. */
  const keyOf = n => Object.fromEntries((n > 0 ? 'FCGDAEB'.slice(0, n) : 'BEADGCF'.slice(0, -n)).split('').filter(Boolean).map(c => [c, n > 0 ? 1 : -1]));
  function toBars(symbols, state, single) {
    const groups = []; let joinNext = false;
    for (const s of symbols) { if (s.rhythm === 'chord') joinNext = true; else if (joinNext && groups.length) { groups[groups.length - 1].push(s); joinNext = false; } else groups.push([s]); }
    const bars = []; let bar = null, open = null;
    const fresh = () => ({ items: [], ...(open || {}) }), close = () => { if (bar && bar.items.length) bars.push(bar); bar = null; };
    const shift = { r: 0, l: 0 };
    for (const g of groups) {
      const r = g[0].rhythm;
      if (/barline|^repeat/.test(r)) { if (/^repeatEnd/.test(r) && bar) bar.end = true; close(); if (/Start$/.test(r)) { bar = fresh(); bar.start = true; } continue; }
      bar = bar || fresh();
      if (r === 'voltaStart') { state.volta = (state.volta || 0) + 1; open = { ending: [state.volta] }; bar.ending = [state.volta]; continue; }
      if (/^volta(Stop|Discontinue)/.test(r)) { open = null; if (/Discontinue/.test(r)) state.volta = 0; continue; }
      for (const s of g) {
        const hand = single ? 'r' : /^lower/.test(s.position) ? 'l' : 'r';
        if (/^keySignature_/.test(s.rhythm)) state.key = keyOf(+s.rhythm.slice(13));
        if (/^timeSignature\//.test(s.rhythm)) state.under = +s.rhythm.slice(14);
        else if (/^clef/.test(s.rhythm)) { state.octave[hand] = /8vb$/.test(s.rhythm) ? -12 : /8va$/.test(s.rhythm) ? 12 : 0; if (single) state.low = /_F/.test(s.rhythm); }
        else if (/^octaveShift_/.test(s.rhythm)) shift[hand] = /8va$/.test(s.rhythm) ? 12 : -12; else if (s.rhythm === 'octaveShiftStop') shift[hand] = 0;
      }
      const played = g.filter(s => /^(note|rest)_/.test(s.rhythm) && !/m$/.test(s.rhythm)); if (!played.length) continue;
      // When the network hesitates between a natural and what the key signature says, the key signature decides.
      const alter = (s, p) => { if (s.lift in ALTER) return ALTER[s.lift]; const key = state.key[p[1]] || 0; return key && s.doubt[key > 0 ? '#' : 'b'] < 1.5 ? key : 0; };
      bar.items.push(played.map(s => {
        const hand = single ? (state.low ? 'l' : 'r') : /^lower/.test(s.position) ? 'l' : 'r', p = /^([A-G])(\d)$/.exec(s.pitch), side = single ? 'r' : hand;
        return { rest: /^rest/.test(s.rhythm) || !p, whole: s.rhythm === 'rest_1' || s.rhythm === 'rest_0', grace: /G/.test(s.rhythm), beats: beatsOf(s.rhythm), odd: /_(3|6|12|24|48|96)\.*$/.test(s.rhythm), hand, midi: p ? 12 * (+p[2] + 1) + STEP[p[1]] + alter(s, p) + state.octave[side] + shift[side] : 0, ornament: /trill|turn|mordent/.test(s.mark), slur: s.slur, x: s.x, y: s.y };
      }));
    }
    close(); return bars;
  }
  /** Give every note its time: something new starts whenever the earliest sounding note ends. */
  function lay(bar) {
    let t = 0, active = [], first = true, fine = true; const notes = []; let before = { r: [], l: [] };
    for (const g of bar.items) {
      const graces = g.filter(n => n.grace), real = g.filter(n => !n.grace);
      for (const n of graces) if (!n.rest) before[n.hand].push(n.midi);
      if (!real.length) continue;
      if (!first) { const ends = active.filter(e => e > t + 1e-6); if (ends.length) t = Math.min(...ends); else fine = false; active = active.filter(e => e > t + 1e-6); } first = false;
      const xs = median(real.map(n => n.x));
      for (const n of real) { if (!n.whole || real.length > 1 || bar.items.length > 1) active.push(t + n.beats); if (n.rest) continue; notes.push({ midi: n.midi, t, beats: n.beats, hand: n.hand, x: xs, y: n.y, tied: false, slur: n.slur, ...(n.ornament ? { ornament: true } : {}), ...(before[n.hand].length ? { before: before[n.hand] } : {}) }); }
      for (const h of ['r', 'l']) if (real.some(n => n.hand === h && !n.rest)) before[h] = [];
    }
    return { notes, len: active.length ? Math.max(...active) : 0, fine };
  }
  const near = (a, b) => Math.abs(a - b) < 1e-3;
  /** Many editions stop printing the 3 of a triplet: three equal notes in a row are tried as one if the bar is too long. */
  function mend(bar, beats) {
    let now = lay(bar); if (near(now.len, beats)) return now;
    if (now.len > beats * 1.7) return now;                                 // a cadenza, or bars whose line was not seen
    if (now.len < beats) { // the network is quick to see triplets: read them as plain notes if that fills the bar, all of them or one run of them
      const groups = []; let last = -9; bar.items.forEach((g, i) => { if (!g.some(n => n.odd)) return; if (i > last + 1) groups.push([]); groups[groups.length - 1].push(...g.filter(n => n.odd)); last = i; });
      for (const some of [groups.flat(), ...groups]) { if (!some.length) continue; for (const n of some) n.beats *= 1.5; const as = lay(bar); if (near(as.len, beats)) return as; for (const n of some) n.beats /= 1.5; }
      return now;
    }
    const runs = []; for (let i = 0; i + 2 < bar.items.length; i++) for (const h of ['r', 'l']) { const three = [0, 1, 2].map(k => bar.items[i + k].filter(n => n.hand === h && !n.grace)); if (three.every(q => q.length && q[0].beats === three[0][0].beats) && [1, .5, .25].includes(three[0][0].beats)) runs.push(three.flat()); }
    const tryAll = (from, left) => { if (near(lay(bar).len, beats)) return true; if (!left) return false; for (let i = from; i < runs.length; i++) { if (runs[i].some(n => n.was)) continue; for (const n of runs[i]) { n.was = n.beats; n.beats *= 2 / 3; } if (tryAll(i + 1, left - 1)) return true; for (const n of runs[i]) { n.beats = n.was; delete n.was; } } return false; };
    if (runs.length < 40 && tryAll(0, 4)) now = lay(bar); return now;
  }
  /** lines: [{ symbols, back, page, box }] in reading order. */
  function assemble(lines) {
    const state = { octave: { r: 0, l: 0 }, under: 4, key: {} }, raw = [];
    lines.forEach((l, i) => { for (const b of toBars(l.symbols, state, l.single)) raw.push({ bar: b, line: i, under: state.under }); });
    // The network names only the lower number of the time signature, so the usual length of a bar gives the upper one.
    const lens = raw.map(q => Math.round(lay(q.bar).len * 1e3) / 1e3).filter(Boolean), count = new Map(); for (const n of lens) count.set(n, (count.get(n) || 0) + 1);
    const usual = [...count].sort((a, b) => b[1] - a[1])[0], measures = [];
    raw.forEach((q, i) => {
      const own = lay(q.bar).len, close = raw.slice(Math.max(0, i - 4), i + 5).map(o => Math.round(lay(o.bar).len * 1e3) / 1e3), local = close.filter(n => near(n, own)).length >= 5, beats = local ? own : usual ? usual[0] : 4;
      const { notes, len, fine } = mend(q.bar, beats), ok = near(len, beats) && fine, back = lines[q.line].back, box = lines[q.line].box;
      if (!notes.length && !q.bar.items.length) return;
      for (const n of notes) { const [x, y] = back(n.x, n.y); n.x = Math.round(x * box.k * 10) / 10; n.y = Math.round(y * box.k * 10) / 10; n.w = 0; }
      measures.push({ number: measures.length + 1, system: q.line, beats: ok || !len ? beats : Math.max(len, .25), ok, notes, ...(q.bar.start ? { start: true } : {}), ...(q.bar.end ? { end: true } : {}), ...(q.bar.ending ? { ending: q.bar.ending } : {}) });
    });
    // a slur between two neighbours of the same pitch is a tie
    let base = 0; const all = []; for (const m of measures) { for (const n of m.notes) all.push({ n, at: base + n.t }); base += m.beats; }
    for (const a of all) if (/slurStart/.test(a.n.slur)) { const b = all.find(b => near(b.at, a.at + a.n.beats) && b.n.midi === a.n.midi && b.n.hand === a.n.hand); if (b && /slurStop/.test(b.n.slur)) b.n.tied = true; }
    for (const { n } of all) delete n.slur;
    return measures;
  }

  // ---------- the whole document ----------
  const SIZES = { encoderSize: 13507748, decoderSize: 47357593 };
  let worker = null, ready = null, waiting = null, onShare = () => {};
  function start() {
    if (ready) return ready;
    ready = new Promise((ok, no) => {
      worker = new Worker('scan/worker.js'); worker.onerror = e => no(new Error(e.message || 'worker'));
      worker.onmessage = e => { const d = e.data; if (d.type === 'loading') onShare(d.share); else if (d.type === 'ready') ok(d); else if (d.type === 'line') { waiting.ok(d.symbols); } else if (d.type === 'error') { no(new Error(d.text)); if (waiting) waiting.no(new Error(d.text)); } };
      worker.postMessage({ type: 'open', ...SIZES });
    }).catch(e => { stop(); throw e; });
    return ready;
  }
  function stop() { if (worker) worker.terminate(); worker = null; ready = null; if (waiting) { waiting.no(new Error('stopped')); waiting = null; } }
  const ask = gray => new Promise((ok, no) => { waiting = { ok, no }; worker.postMessage({ type: 'line', gray }, [gray.buffer]); });

  /** Read a scanned pdf.js document. onProgress({ step: 'load' | 'find' | 'read', share, line, lines }) */
  async function readScan(doc, onProgress = () => {}) {
    const lines = [], systems = []; onShare = share => onProgress({ step: 'load', share });
    await start(); let lastPage = 0;
    for (let p = 1; p <= doc.numPages; p++) {
      onProgress({ step: 'find', page: p, pages: doc.numPages });
      const page = await doc.getPage(p), one = page.getViewport({ scale: 1 }), scale = 2400 / Math.max(one.width, one.height * .72), view = page.getViewport({ scale }), w = Math.round(view.width), h = Math.round(view.height), canvas = root.document.createElement('canvas');
      canvas.width = w; canvas.height = h; const c = canvas.getContext('2d', { willReadFrequently: true }); c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); await page.render({ canvasContext: c, viewport: view }).promise;
      const d = c.getImageData(0, 0, w, h).data, gray = new Uint8Array(w * h); for (let i = 0; i < gray.length; i++) gray[i] = (d[i * 4] * 77 + d[i * 4 + 1] * 151 + d[i * 4 + 2] * 28) >> 8; canvas.width = canvas.height = 0;
      const bits = ink(gray, w, h), staves = findStaves(bits, w, h), list = findSystems(staves, bits, w), k = 1 / scale;
      list.forEach((all, i) => {
        const s = all.slice(-2), a = s[0], b = s[s.length - 1], before = list[i - 1], after = list[i + 1], low = q => q[q.length - 1];     // with a singer on top, the piano is the lower pair
        const above = all.length > 2 ? all[all.length - 3] : before && low(before), below = after && after[0];
        lines.push({ ...cut(gray, w, h, s, above, below), single: s.length === 1, box: { k } });
        systems.push({ page: p, x0: Math.max(0, (a.x0 - a.gap * 3) * k), x1: Math.min(one.width, (a.x1 + a.gap * 2) * k), y0: Math.max(above ? (above.bottom + a.top) / 2 : 0, a.top - a.gap * 7) * k, y1: Math.min(below ? (b.bottom + below.top) / 2 : h, b.bottom + b.gap * 6) * k, top: a.top * k, bottom: b.bottom * k, gap: a.gap * k, width: one.width, height: one.height });
      });
      lastPage = p;
    }
    if (!lines.length) return null;
    for (let i = 0; i < lines.length; i++) { onProgress({ step: 'read', line: i + 1, lines: lines.length }); lines[i].symbols = await ask(lines[i].gray); waiting = null; delete lines[i].gray; }
    stop();                                                                    // give the memory back
    const measures = assemble(lines); if (!measures.some(m => m.notes.length)) return null;
    return { apolo: 1, kind: 'music', approx: true, own: true, pages: lastPage, systems, measures };
  }
  root.ApoloScan = { readScan, stop, ink, findStaves, findSystems, cut, assemble, sizes: SIZES };
})(typeof window !== 'undefined' ? window : globalThis);
