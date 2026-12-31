'use strict';
/* Apollo core: what every part of the app shares. Language, storage, sound, microphone, staff drawing, keyboard, metronome. */
window.Apolo = (() => {
  const $ = id => document.getElementById(id);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  // Work worth keeping: a change to any of these, or to a saved piece or song, means the copy in Drive is behind.
  const WORK = ['learn', 'log', 'results', 'waiting', 'sources', 'cents']; let quiet = 0;
  const changed = () => { if (quiet) return; try { localStorage.setItem('apolo-dirty', Date.now() + '-' + Math.random()); } catch { /* storage is off */ } dispatchEvent(new Event('apolo-changed')); };
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('apolo.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { const now = JSON.stringify(v), was = localStorage.getItem('apolo.' + k); if (now === was) return; localStorage.setItem('apolo.' + k, now); if (WORK.includes(k)) changed(); } catch { /* storage is off */ } } };
  const NAMES = { en: 'C C♯ D E♭ E F F♯ G A♭ A B♭ B'.split(' '), pt: 'Dó Dó♯ Ré Mi♭ Mi Fá Fá♯ Sol Lá♭ Lá Si♭ Si'.split(' ') };
  const LETTER = { en: { c: 'C', d: 'D', e: 'E', f: 'F', g: 'G', a: 'A', b: 'B' }, pt: { c: 'Dó', d: 'Ré', e: 'Mi', f: 'Fá', g: 'Sol', a: 'Lá', b: 'Si' } };
  const STEP = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }, SIGN = { '': 0, '#': 1, b: -1, n: 0, '##': 2, bb: -2 };
  const A = { $, el, store, LETTER, lang: store.get('lang', /^pt/i.test(navigator.language) ? 'pt' : 'en'), cents: store.get('cents', 0), langHooks: [], leave: {} };

  /** 'f#4' → { letter, sign, octave, midi } */
  A.key = k => { const [, letter, sign, octave] = k.match(/^([a-g])(##|bb|[#bn]?)(\d)$/); return { letter, sign, octave: +octave, midi: STEP[letter] + SIGN[sign] + 12 * (+octave + 1) }; };
  A.nameOf = midi => NAMES[A.lang][midi % 12];
  A.spell = k => { const { letter, sign } = A.key(k); return LETTER[A.lang][letter] + ({ '#': '♯', b: '♭', '##': '♯♯', bb: '♭♭' }[sign] || ''); };
  A.setLang = l => {
    A.lang = l; store.set('lang', l); document.documentElement.lang = l === 'pt' ? 'pt-BR' : 'en';
    $('en').setAttribute('aria-pressed', l === 'en'); $('pt').setAttribute('aria-pressed', l === 'pt');
    A.langHooks.forEach(f => f());
  };

  // ---------- sound ----------
  let ctx;
  A.audio = async () => { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); await ctx.resume(); return ctx; };
  // Recordings of a grand piano, one every three semitones. Notes in between shift the nearest one by a semitone.
  const PIANO_GAIN = .9;
  let piano = null, loading = null;
  const loadPiano = () => loading = loading || (async () => {
    if (!window.ApoloPiano) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'piano.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
    const list = await Promise.all(Object.entries(window.ApoloPiano).map(async ([m, text]) => {
      const buffer = await ctx.decodeAudioData(Uint8Array.from(atob(text), c => c.charCodeAt(0)).buffer), d = buffer.getChannelData(0);
      let i = 0; while (i < d.length && Math.abs(d[i]) < .004) i++;                 // skip the silence that encoders add, so rhythm stays exact
      return { midi: +m, buffer, from: i / buffer.sampleRate };
    }));
    window.ApoloPiano = null; piano = list;
  })().catch(() => { loading = null; });
  /** Ready to play notes. Without the recordings (offline, for example) a plain tone is used. */
  A.sound = async () => { await A.audio(); await loadPiano(); return ctx; };
  /** One piano note, tuned to the learner's piano. */
  A.strike = (out, midi, at, dur) => {
    const g = ctx.createGain(); g.connect(out);
    if (piano) {
      const s = piano.reduce((a, b) => Math.abs(b.midi - midi) < Math.abs(a.midi - midi) ? b : a), n = ctx.createBufferSource();
      n.buffer = s.buffer; n.playbackRate.value = 2 ** ((midi - s.midi + A.cents / 100) / 12);
      g.gain.setValueAtTime(PIANO_GAIN, at); g.gain.setTargetAtTime(0, at + dur, .11);       // the damper falls when the key is released
      n.connect(g); n.start(at, s.from); n.stop(at + dur + .9); return;
    }
    const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = ApoloListen.freqOf(midi, A.cents);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.2, at + .006); g.gain.exponentialRampToValueAtTime(.0005, at + dur + .4);
    o.connect(g); o.start(at); o.stop(at + dur + .5);
  };
  A.click = (at, strong) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = strong ? 1800 : 1200; g.gain.setValueAtTime(strong ? .35 : .22, at); g.gain.exponentialRampToValueAtTime(.0005, at + .045);
    o.connect(g).connect(ctx.destination); o.start(at); o.stop(at + .05);
  };
  /** Play [{ at, sounds: [[midi, beats]] }]. Only the next second is queued, so a long piece stays light. */
  A.play = async (steps, beat, { onStep = () => {}, onEnd = () => {} } = {}) => {
    await A.sound();
    const out = ctx.createGain(), limit = ctx.createDynamicsCompressor(); limit.threshold.value = -8; limit.ratio.value = 12; limit.attack.value = .002; out.connect(limit).connect(ctx.destination);
    const t0 = ctx.currentTime + .15, zero = steps[0].at, last = steps.at(-1); let next = 0, shown = -1, tick = 0;
    const end = t0 + (last.at - zero + Math.min(4, Math.max(...last.sounds.map(q => q[1])))) * beat + .6;
    const stop = () => { if (!tick) return; clearInterval(tick); tick = 0; out.gain.setTargetAtTime(0, ctx.currentTime, .06); setTimeout(() => limit.disconnect(), 600); onEnd(); };
    const run = () => {
      const now = ctx.currentTime;
      while (next < steps.length && t0 + (steps[next].at - zero) * beat < now + 1) { const s = steps[next++]; for (const [m, b] of s.sounds) A.strike(out, m, Math.max(now, t0 + (s.at - zero) * beat), Math.min(6, b * beat)); }
      let i = -1; while (i + 1 < steps.length && t0 + (steps[i + 1].at - zero) * beat <= now) i++;
      if (i !== shown) { shown = i; onStep(i); }
      if (now > end) stop();
    };
    tick = setInterval(run, 60); run();
    return { stop };
  };

  // ---------- microphone ----------
  let open = null;
  A.mic = {
    get on() { return !!open; },
    /** onNote gets each strike, with `at` on the audio clock. raw: ignore the saved tuning. */
    async start(onNote, { raw = false, onLevel = () => {} } = {}) {
      A.mic.stop();
      if (!navigator.mediaDevices) throw new DOMException('', 'NotAllowedError');
      // Voice clean-up filters treat a held piano note as noise, so they are all turned off.
      const me = open = {};
      try {
        me.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 } });
        await A.audio();
      } catch (e) { if (open === me) open = null; throw e; }
      if (open !== me) { me.stream.getTracks().forEach(s => s.stop()); return false; }
      let zero = null;
      me.listener = new ApoloListen.Listener(ctx.sampleRate, ev => { ev.at = zero + ev.time; onNote(ev); }, raw ? 0 : A.cents);
      me.source = ctx.createMediaStreamSource(me.stream); me.node = ctx.createScriptProcessor(2048, 1, 1);
      me.node.onaudioprocess = e => {
        if (zero === null) zero = ctx.currentTime - e.inputBuffer.duration;
        me.listener.push(e.inputBuffer.getChannelData(0)); onLevel(Math.min(100, Math.max(0, 100 + 28 * Math.log10(me.listener.level + 1e-4))));
      };
      me.source.connect(me.node); me.node.connect(ctx.destination); me.onLevel = onLevel;
      return true;
    },
    flush() { if (open && open.listener) open.listener.flush(true); },
    stop() {
      const me = open; open = null; if (!me) return;
      if (me.node) { me.node.onaudioprocess = null; me.node.disconnect(); me.source.disconnect(); me.onLevel(0); }
      if (me.stream) me.stream.getTracks().forEach(s => s.stop());
    }
  };

  // ---------- staff ----------
  const BEATS = { w: 4, h: 2, q: 1, 8: .5, 16: .25, hd: 3, qd: 1.5, '8d': .75 };
  const parse = s => (s || '').split(' ').filter(Boolean).map(x => { const tie = x.endsWith('~'), [k, d] = x.replace('~', '').split(':'); return { keys: k === 'r' || k === 'x' ? [] : k.split('+'), rest: k === 'r', ghost: k === 'x', d, tie }; });
  /** keySig: a major key such as 'Eb'. under: { r, l }, words to write below each note, such as fingers or chord names.
      Draw bars. Each bar has r and/or l, such as { r: 'c4+e4:q r:q f#4:hd', l: 'c3:w' }. "x:q" is an empty beat and "~" ties to the next note.
      Returns what is struck at each moment: { at, midis, sounds, keys, x, top, heads }. */
  A.staff = (box, source, { time = '4/4', showTime = true, barWidth = 215, keySig = '', under = null } = {}) => {
    if (!window.Vex) return null;
    const [num, den] = time.split('/').map(Number), length = num * 4 / den, V = Vex.Flow;
    const bars = source.map(b => ({ r: parse(b.r), l: parse(b.l) })), parts = [bars.some(b => b.r.length) && 'r', bars.some(b => b.l.length) && 'l'].filter(Boolean);
    const byBeat = new Map(), held = {};
    bars.forEach((bar, i) => parts.forEach(h => { let at = i * length; for (const n of bar[h]) {
      const beats = BEATS[n.d], keys = n.keys.map(A.key);
      if (held[h]) for (const q of held[h]) q[1] += beats;                      // the second note of a tie is not struck again
      else if (keys.length) { const s = byBeat.get(at) || { at, midis: [], sounds: [], keys: [], notes: [], hands: [] }, now = keys.map(k => [k.midi, beats]); s.midis.push(...keys.map(k => k.midi)); s.keys.push(...n.keys); s.sounds.push(...now); s.notes.push(n); s.hands.push(h); n.sounds = now; byBeat.set(at, s); }
      held[h] = n.tie ? held[h] || n.sounds : null; at += beats;
    } }));
    const steps = [...byBeat.values()].sort((a, b) => a.at - b.at);
    const signs = keySig && V.keySignature ? V.keySignature(keySig).length * 11 : 0, head = (showTime ? 85 : 50) + signs, width = Math.max(300, box.clientWidth), perRow = Math.max(1, Math.min(bars.length, Math.floor((width - 70) / barWidth)));
    const rows = Math.ceil(bars.length / perRow), high = parts.length > 1 ? 260 : 150;
    const r = new V.Renderer(box, V.Renderer.Backends.SVG); r.resize(width, rows * high);
    const c = r.getContext(), order = { r: [], l: [] }, count = { r: 0, l: 0 };
    bars.forEach((bar, i) => {
      const row = Math.floor(i / perRow), col = i % perRow, first = col === 0, lead = i === 0 ? head : 45 + signs;
      const bw = (width - 24 - (row ? 45 + signs : head)) / perRow, x = 14 + (first ? 0 : (row ? 45 + signs : head)) + col * bw, w = bw + (first ? lead : 0), y = row * high + 32;
      const staves = parts.map((h, k) => {
        const s = new V.Stave(x, y + k * 100, w);
        if (first) s.addClef(h === 'r' ? 'treble' : 'bass');
        if (first && keySig) s.addKeySignature(keySig);
        if (i === 0 && showTime) s.addTimeSignature(time);
        if (i === bars.length - 1) s.setEndBarType(V.Barline.type.END);
        return s;
      });
      const start = Math.max(...staves.map(s => s.getNoteStartX()));
      staves.forEach(s => { s.setNoteStartX(start); s.setContext(c).draw(); });
      if (staves.length > 1) {
        const join = type => new V.StaveConnector(...staves).setType(type).setContext(c).draw(), K = V.StaveConnector.type;
        if (first) { join(K.BRACE); join(K.SINGLE_LEFT); }
        join(i === bars.length - 1 ? K.BOLD_DOUBLE_RIGHT : K.SINGLE_RIGHT);
      }
      const beams = [], voices = parts.map(h => {
        const notes = bar[h].map(n => {
          const base = n.d.replace('d', '');
          if (n.ghost) return n.sn = new V.GhostNote({ duration: base });
          const sn = new V.StaveNote({ clef: h === 'r' ? 'treble' : 'bass', keys: n.rest ? [h === 'r' ? 'b/4' : 'd/3'] : n.keys.map(k => { const q = A.key(k); return q.letter + q.sign.replace('n', '') + '/' + q.octave; }), duration: n.d + (n.rest ? 'r' : ''), auto_stem: true });
          if (n.d.endsWith('d')) V.Dot.buildAndAttach([sn], { all: true });
          n.keys.forEach((k, j) => { const { sign } = A.key(k); if (sign) sn.addModifier(new V.Accidental(sign), j); });
          if (under && under[h] && !n.rest) { const word = under[h][count[h]++]; if (word) sn.addModifier(new V.Annotation(String(word)).setFont('Figtree, sans-serif', 11, '700').setVerticalJustification(V.Annotation.VerticalJustify.BOTTOM), 0); }
          return n.sn = sn;
        });
        const real = notes.filter(n => n instanceof V.StaveNote);
        if (/8|16/.test(bar[h].map(n => n.d).join())) beams.push(...V.Beam.generateBeams(real, den === 8 ? { groups: [new V.Fraction(3, 8)] } : { groups: [new V.Fraction(1, 4)] }));
        order[h].push(...bar[h]);
        return new V.Voice({ num_beats: num, beat_value: den }).setMode(V.Voice.Mode.SOFT).addTickables(notes);
      });
      const f = new V.Formatter(); voices.forEach(v => f.joinVoices([v])); f.format(voices, x + w - start - 24);
      voices.forEach((v, k) => v.draw(c, staves[k])); beams.forEach(b => b.setContext(c).draw());
      for (const h of parts) for (const n of bar[h]) if (!n.ghost) { n.x = n.sn.getAbsoluteX() + 7; n.top = y - 18; }
    });
    for (const h of parts) order[h].forEach((n, i) => { const m = order[h][i + 1]; if (n.tie && m) new V.StaveTie({ first_note: n.sn, last_note: m.sn, first_indices: [0], last_indices: [0] }).setContext(c).draw(); });
    for (const s of steps) { s.x = s.notes[0].x; s.top = s.notes[0].top; s.host = box; s.heads = s.notes.map(n => document.getElementById('vf-' + n.sn.getAttribute('id'))).filter(Boolean); }
    return Object.assign(steps, { length_: length, beats: bars.length * length });
  };

  // ---------- keyboard ----------
  A.keyboard = (box, { lo = 48, hi = 84, onKey } = {}) => {
    const black = new Set([1, 3, 6, 8, 10]), all = Array.from({ length: hi - lo + 1 }, (_, i) => i + lo), total = all.filter(m => !black.has(m % 12)).length; let white = 0;
    box.textContent = '';
    const keys = new Map(all.map(m => {
      const dark = black.has(m % 12), k = el(onKey ? 'button' : 'div', dark ? 'black' : 'white');
      if (dark) { k.style.left = (white - .3) / total * 100 + '%'; k.style.width = .6 / total * 100 + '%'; } else { white++; if (m === 60) k.textContent = A.nameOf(60); }
      if (onKey) { k.setAttribute('aria-label', A.nameOf(m) + ' ' + (Math.floor(m / 12) - 1)); k.onclick = () => onKey(m); }
      box.append(k); return [m, k];
    }));
    return { paint(want = [], heard = []) { keys.forEach((k, m) => { k.classList.toggle('want', want.includes(m)); k.classList.toggle('heard', heard.includes(m)); }); } };
  };

  // ---------- metronome ----------
  /** Calls onBeat(i, time) as each beat sounds. `sound(i)` says whether that beat clicks. */
  A.beat = async ({ seconds, sound = () => true, strong = () => false, onBeat = () => {}, lead = .15 }) => {
    await A.audio();
    const t0 = ctx.currentTime + lead; let queued = 0, shown = -1;
    const run = () => {
      const now = ctx.currentTime;
      while (t0 + queued * seconds < now + .2) { const at = t0 + queued * seconds; if (at > now - .02 && sound(queued)) A.click(Math.max(at, now), strong(queued)); queued++; }
      const i = Math.floor((now - t0) / seconds + 1e-6); if (i > shown && i >= 0) { shown = i; onBeat(i, t0 + i * seconds); }
    };
    const tick = setInterval(run, 25); run();
    return { t0, stop: () => clearInterval(tick) };
  };
  A.now = () => ctx.currentTime;

  /** A store of records on this device, each with an `id`. run(kind, f) hands f the store and answers with its result. */
  A.records = (name, store) => ({
    open() { return this.p || (this.p = new Promise((ok, no) => { const r = indexedDB.open(name, 1); r.onupgradeneeded = () => r.result.createObjectStore(store, { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); })); },
    async run(kind, f) { const still = quiet; const d = await this.open(); return new Promise((ok, no) => { const x = d.transaction(store, kind), r = f(x.objectStore(store)); x.oncomplete = () => { if (kind === 'readwrite' && !still) changed(); ok(r.result); }; x.onerror = x.onabort = () => no(x.error); }); }
  });
  let pdfjs;
  /** Open a PDF. The reader is loaded the first time it is needed. */
  A.openPdf = async bytes => {
    if (!pdfjs) { pdfjs = await import('./pdf.min.js'); pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdf.worker.min.js', document.baseURI).href; A.pdfOps = pdfjs.OPS; }
    return pdfjs.getDocument({ data: new Uint8Array(bytes.slice(0)), isEvalSupported: false, verbosity: 0, fontExtraProperties: true }).promise;
  };

  A.to64 = bytes => { const b = new Uint8Array(bytes); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(s); };
  A.from64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
  /** Work done by f does not count as a change made by the learner. */
  A.quietly = async f => { quiet++; try { return await f(); } finally { quiet--; } };
  A.changed = changed;

  /** Save a file, through the host page where it is needed and as an ordinary download elsewhere. */
  A.saveFile = async (filename, text) => {
    if (window.claude && claude.use) { const d = await claude.use('downloads'); if (d) return d.save({ filename, data: text }); throw new Error('no downloads'); }
    const a = el('a'); a.href = URL.createObjectURL(text instanceof Blob ? text : new Blob([text], { type: 'application/json' })); a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
  return A;
})();
