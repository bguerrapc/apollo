/* Apollo listening engine. No page or browser dependency, so it can be tested alone.
   Audio goes in as Float32 blocks; note events come out. */
(function (root) {
  'use strict';
  const MIN_MIDI = 26, MAX_MIDI = 96;

  // ---------- spectrum ----------
  const plans = {};
  function plan(n) {
    if (plans[n]) return plans[n];
    const cos = new Float64Array(n / 2), sin = new Float64Array(n / 2), rev = new Uint32Array(n);
    for (let i = 0; i < n / 2; i++) { cos[i] = Math.cos(2 * Math.PI * i / n); sin[i] = Math.sin(2 * Math.PI * i / n); }
    const bits = Math.log2(n);
    for (let i = 0; i < n; i++) { let r = 0; for (let b = 0; b < bits; b++) if (i & (1 << b)) r |= 1 << (bits - 1 - b); rev[i] = r; }
    return (plans[n] = { cos, sin, rev, re: new Float64Array(n), im: new Float64Array(n) });
  }
  /** Magnitude spectrum of buf[start, start+len), Hann windowed, zero padded to n. A 1.0 sine reads about 1. */
  function spectrum(buf, start, len, n) {
    const { cos, sin, rev, re, im } = plan(n);
    re.fill(0); im.fill(0);
    for (let i = 0; i < len; i++) {
      const j = start + i, x = j >= 0 && j < buf.length ? buf[j] : 0;
      re[rev[i]] = x * (0.5 - 0.5 * Math.cos(2 * Math.PI * (i + 0.5) / len));
    }
    for (let size = 2; size <= n; size <<= 1) {
      const h = size >> 1, step = n / size;
      for (let i = 0; i < n; i += size) for (let k = 0; k < h; k++) {
        const c = cos[k * step], s = sin[k * step], a = i + k, b = a + h;
        const tr = re[b] * c + im[b] * s, ti = im[b] * c - re[b] * s;
        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
      }
    }
    const m = new Float32Array(n / 2), g = 4 / len;
    for (let i = 0; i < n / 2; i++) m[i] = Math.hypot(re[i], im[i]) * g;
    return m;
  }

  // ---------- pitch ----------
  const freqOf = (midi, cents) => 440 * Math.pow(2, (midi - 69 + (cents || 0) / 100) / 12);
  // Piano strings are stiff, so upper partials run sharp. B is a typical value for the register.
  const stiffness = midi => midi < 48 ? 0.0002 : 0.0002 * Math.pow(2, (midi - 48) / 9);
  const partial = (f0, h, midi) => f0 * h * Math.sqrt(1 + stiffness(midi) * (h * h - 1));

  /** Strongest value within `cents` of f, and where it is. */
  function peakNear(mag, f, binHz, cents) {
    const w = Math.max(f * (Math.pow(2, cents / 1200) - 1), binHz * 0.75);
    const lo = Math.max(1, Math.round((f - w) / binHz)), hi = Math.min(mag.length - 2, Math.round((f + w) / binHz));
    let bi = lo, bv = 0;
    for (let i = lo; i <= hi; i++) if (mag[i] > bv) { bv = mag[i]; bi = i; }
    // A slope from a neighbouring note is not a peak.
    const isPeak = bv > 0 && mag[bi] >= mag[bi - 1] && mag[bi] >= mag[bi + 1];
    return { v: isPeak ? bv : bv * 0.35, i: bi, isPeak };
  }

  function salience(mag, midi, binHz, cents, floor) {
    const f0 = freqOf(midi, cents);
    const H = midi < 55 ? 10 : midi < 72 ? 7 : midi < 84 ? 5 : 3;
    let sum = 0, odd = 0, even = 0, found = 0, used = 0;
    for (let h = 1; h <= H; h++) {
      const f = partial(f0, h, midi);
      if (f > 6500) break;
      used++;
      const p = peakNear(mag, f, binHz, 32);
      if (p.v <= floor) continue;
      if (p.isPeak) found++;
      const v = Math.sqrt(p.v) * Math.pow(0.86, h - 1);
      sum += v;
      if (h % 2) odd += v; else even += v;
    }
    // Only even partials means the real note is an octave higher.
    const balance = even > 0 ? Math.min(1, odd / (0.75 * even)) : 1;
    return sum * balance * (0.4 + 0.6 * found / Math.max(1, used));
  }

  /** Take one note's partials out of the spectrum so the notes under it can be seen. */
  function removeNote(mag, midi, binHz, cents) {
    const f0 = freqOf(midi, cents);
    let env = Infinity;
    for (let h = 1; h <= 16; h++) {
      const f = partial(f0, h, midi);
      if (f > 7000) break;
      const p = peakNear(mag, f, binHz, 32);
      // A partial much stronger than the one before it is probably shared with another note: remove only our share.
      const share = h === 1 ? p.v : Math.min(p.v, env * 1.1);
      env = h === 1 ? p.v * 1.4 : Math.max(share, env * 0.6);
      const keep = p.v > 0 ? Math.max(0, 1 - share / p.v) * 0.8 : 0;
      const r = Math.ceil(9 / binHz);
      for (let i = Math.max(0, p.i - r); i <= Math.min(mag.length - 1, p.i + r); i++) mag[i] *= keep;
    }
  }

  /** What was struck at `onset`. Returns notes with strengths relative to the strongest one. */
  function analyse(buf, onset, end, sr, cents) {
    const N = 16384, binHz = sr / N;
    const from = onset + Math.round(0.018 * sr);
    const len = Math.max(2048, Math.min(end - from, Math.round(0.19 * sr)));
    const post = spectrum(buf, from, len, N);
    const pre = spectrum(buf, onset - Math.round(0.012 * sr) - len, len, N);
    const mag = new Float32Array(post.length);
    let max = 0;
    // Remove what was already ringing before this strike.
    for (let i = 0; i < mag.length; i++) {
      mag[i] = Math.max(post[i] - 0.95 * pre[i], 0);
      if (i * binHz > 55 && i * binHz < 4500 && mag[i] > max) max = mag[i];
    }
    const floor = max * 0.012;
    const strength = new Float32Array(128);
    for (let m = MIN_MIDI; m <= MAX_MIDI; m++) strength[m] = salience(mag, m, binHz, cents, floor);
    const work = mag.slice(), notes = [];
    let first = 0;
    for (let k = 0; k < 6; k++) {
      let best = -1, bv = 0;
      for (let m = MIN_MIDI; m <= MAX_MIDI; m++) {
        const v = salience(work, m, binHz, cents, floor);
        if (v > bv) { bv = v; best = m; }
      }
      if (k === 0) first = bv;
      if (best < 0 || bv < first * 0.3) break;
      if (!notes.some(n => n.midi === best)) notes.push({ midi: best, s: bv / first });
      removeNote(work, best, binHz, cents);
    }
    let top = 0;
    for (const v of strength) if (v > top) top = v;
    if (top) for (let i = 0; i < 128; i++) strength[i] /= top;
    return { notes, strength, level: max, mag, binHz };
  }

  /** Cents between the piano and A = 440, from one struck note we were told about. Null if it was not heard. */
  function tuningFrom(ev, midi) {
    let sum = 0, w = 0;
    for (let h = 1; h <= 3; h++) {
      const f = partial(freqOf(midi, 0), h, midi), p = peakNear(ev.mag, f, ev.binHz, 75);
      if (!p.isPeak) continue;
      const a = Math.log(ev.mag[p.i - 1] + 1e-12), b = Math.log(ev.mag[p.i] + 1e-12), c = Math.log(ev.mag[p.i + 1] + 1e-12);
      const d = (a - 2 * b + c) ? 0.5 * (a - c) / (a - 2 * b + c) : 0;
      sum += p.v * 1200 * Math.log2((p.i + d) * ev.binHz / f); w += p.v;
    }
    return w ? sum / w : null;
  }

  // ---------- strikes ----------
  class Listener {
    /** onNote({time, notes, strength, ...}) is called about a fifth of a second after each strike. */
    constructor(sr, onNote, cents) {
      this.sr = sr; this.onNote = onNote; this.cents = cents || 0;
      this.cap = Math.ceil(sr * 4); this.buf = new Float32Array(this.cap);
      this.base = 0; this.len = 0;          // buf[0] is sample number `base`
      this.hop = Math.round(sr * 0.0107); this.next = 2048;
      this.prev = []; this.flux = []; this.noise = 1e-4; this.level = 0;
      this.last = -1e9; this.pending = []; this.frames = 0;
    }
    push(block) {
      if (this.len + block.length > this.cap) {
        const drop = Math.min(this.len, Math.max(block.length, this.cap >> 1));
        this.buf.copyWithin(0, drop, this.len); this.base += drop; this.len -= drop;
      }
      this.buf.set(block, this.len); this.len += block.length;
      while (this.base + this.len >= this.next) { this.frame(this.next); this.next += this.hop; }
      this.flush(false);
    }
    frame(end) {
      const s = spectrum(this.buf, end - 2048 - this.base, 2048, 2048), binHz = this.sr / 2048;
      const lo = Math.round(70 / binHz), hi = Math.round(5000 / binHz);
      let e = 0;
      for (let i = lo; i < hi; i++) e += s[i] * s[i];
      const rms = Math.sqrt(e);
      this.level = rms;
      this.frames++;
      this.noise = this.frames < 20 ? Math.max(this.frames < 2 ? 0 : this.noise, rms)
        : rms < this.noise ? this.noise * 0.9 + rms * 0.1 : this.noise * 1.0015;
      const g = 1 / Math.max(this.noise * 0.5, 2e-5), L = new Float32Array(hi);
      for (let i = lo; i < hi; i++) L[i] = Math.log1p(s[i] * g);
      const ref = this.prev.length > 2 ? this.prev[this.prev.length - 3] : null;
      let f = 0;
      if (ref) for (let i = lo; i < hi; i++) { const d = L[i] - Math.max(ref[i - 1] || 0, ref[i], ref[i + 1] || 0); if (d > 0) f += d; }
      f /= hi - lo;
      this.prev.push(L); if (this.prev.length > 4) this.prev.shift();
      this.flux.push(f); if (this.flux.length > 40) this.flux.shift();
      const n = this.flux.length;
      if (n < 8 || this.frames < 20) return;
      const peak = this.flux[n - 2], sorted = this.flux.slice(0, -3).sort((a, b) => a - b);
      const med = sorted[sorted.length >> 1];
      const isPeak = peak >= this.flux[n - 1] && peak > this.flux[n - 3];
      if (isPeak && peak > med * 2.2 + 0.055 && rms > this.noise * 2.5) {
        const at = end - this.hop * 2 - 700;         // roughly where the strike starts
        if (at - this.last > this.sr * 0.085) { this.last = at; this.pending.push(at); }
      }
    }
    flush(all) {
      const now = this.base + this.len;
      while (this.pending.length) {
        const at = this.pending[0], next = this.pending[1];
        const full = at + Math.round(this.sr * 0.21);
        const stop = next !== undefined ? Math.min(full, next + 400) : full;
        if (now < stop && !all) return;
        this.pending.shift();
        const ev = analyse(this.buf.subarray(0, this.len), at - this.base, Math.min(stop, now) - this.base, this.sr, this.cents);
        ev.time = at / this.sr;
        if (ev.notes.length) this.onNote(ev);
      }
    }
  }

  // ---------- comparing with the sheet ----------
  const HARMONIC = new Set([12, 19, 24, 28, 31, 36]);
  /** Compare one strike with the notes written at one place. status: right | wrong | unsure */
  function judge(ev, want) {
    if (want.near) { const free = ev.notes.filter(n => want.includes(n.midi) || !want.near.includes(n.midi)); if (free.length) ev = { ...ev, notes: free }; }   // notes of an ornament are welcome
    const got = new Map(ev.notes.map(n => [n.midi, n.s]));
    const per = want.map(m => {
      if (got.has(m)) return 'right';
      const s = ev.strength[m];
      return s > 0.72 ? 'right' : s > 0.42 ? 'unsure' : 'wrong';
    });
    const extra = ev.notes.filter(n => !want.includes(n.midi) && n.s > 0.5
      && !want.some(m => HARMONIC.has(Math.abs(n.midi - m))));
    let status;
    if (want.length === 1) {
      const top = ev.notes[0].midi, s = ev.strength[want[0]];
      if (top === want[0]) status = extra.some(n => n.s > 0.75) ? 'unsure' : 'right';
      else if (Math.abs(top - want[0]) === 12) status = s > 0.8 ? 'unsure' : 'wrong';
      else status = s > 0.85 ? 'unsure' : 'wrong';
    } else {
      const bad = per.filter(p => p === 'wrong').length, dim = per.filter(p => p === 'unsure').length;
      const strong = extra.filter(n => n.s > 0.6).length;
      // In a thick chord the inner notes hide behind the others, so most of it being there is enough.
      const slack = want.length > 3 ? Math.ceil(want.length * 0.4) : 0;
      status = bad && strong && bad > slack - 1 ? 'wrong' : bad > Math.max(1, slack) ? 'wrong'
        : slack && !strong && bad + dim <= slack ? 'right' : bad || dim || strong ? 'unsure' : 'right';
    }
    // Room is left for hidden notes above, but a thick chord with notes clearly missing is not called right.
    if (want.length > 3 && status === 'right' && want.filter(m => ev.strength[m] < 0.18).length) status = 'unsure';
    return { status, per, extra: extra.map(n => n.midi) };
  }

  /** Line up every strike with the written notes. `done` = the player has finished, so notes at the end can be missed. */
  function align(events, score, done) {
    const E = events.length, S = score.length, SKIP = 1.05, COST = { right: 0, unsure: 0.45, wrong: 1 };
    // A long piece is lined up again after every strike, so each comparison is kept.
    const j = events.map(ev => { if (ev.for !== score) { ev.for = score; ev.row = score.map(w => (w.octaves ? judgeChord : judge)(ev, w)); } return ev.row; });
    // trills, turns and grace notes add strikes that are no mistake
    const inList = (a, list) => !!list && list.includes(events[a].notes[0].midi), fits = (a, b) => b > 0 && inList(a, score[b - 1].near) || b < S && (inList(a, score[b].near) || inList(a, score[b].before));
    const D = Array.from({ length: E + 1 }, () => new Float64Array(S + 1)), from = Array.from({ length: E + 1 }, () => new Uint8Array(S + 1));
    for (let a = 0; a <= E; a++) for (let b = 0; b <= S; b++) {
      if (!a && !b) continue;
      let best = Infinity, w = 0;
      if (a && b) { best = D[a - 1][b - 1] + COST[j[a - 1][b - 1].status]; w = 1; }
      if (b && D[a][b - 1] + SKIP < best) { best = D[a][b - 1] + SKIP; w = 2; }
      const pass = a && fits(a - 1, b) ? 0.04 : SKIP;
      if (a && D[a - 1][b] + pass < best) { best = D[a - 1][b] + pass; w = 3; }
      D[a][b] = best; from[a][b] = w;
    }
    let b = S;
    if (!done) for (let k = b = 0; k <= S; k++) if (D[E][k] < D[E][b] - 1e-9) b = k;
    const marks = score.map(() => null), extra = [], place = b;
    for (let a = E; a || b;) {
      const w = from[a][b];
      if (w === 1) { a--; b--; marks[b] = { ...j[a][b], event: a }; }
      else if (w === 2) { b--; marks[b] = { status: 'missed', event: -1 }; }
      else { a--; if (!fits(a, b)) extra.push(a); }
    }
    return { marks, extra: extra.reverse(), place };
  }

  const median = a => { a = a.slice().sort((x, y) => x - y); return a.length % 2 ? a[a.length >> 1] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2; };
  /** Judge timing without a fixed tempo. Each gap between notes is compared with the player's own pace around it, so slow practice and gentle changes are fine.
      points: [{ at: beats, time: seconds, loose: rhythm not known well here }]. Returns marks ('early' | 'late' | '' for each point), bpm, and drift (above 0: got faster). */
  function timing(points) {
    const marks = points.map(() => ''), gaps = points.slice(1).map((p, i) => ({ beats: p.at - points[i].at, secs: p.time - points[i].time, loose: p.loose || points[i].loose }));
    const rate = g => g.secs / g.beats, solid = gaps.filter(g => !g.loose && g.beats > 0); if (solid.length < 4) return { marks, bpm: 0, drift: 0 };
    let before = 0;
    gaps.forEach((g, k) => {
      const near = gaps.slice(Math.max(0, k - 4), k + 5).filter(o => o !== g && !o.loose && o.beats > 0); if (g.loose || !(g.beats > 0) || near.length < 3) { before = 0; return; }
      const due = median(near.map(rate)) * g.beats, off = g.secs - due, slack = Math.min(.35, Math.max(.1, .22 * due));
      if (Math.abs(off) <= slack || before && Math.abs(off + before) <= slack) { before = 0; return; }   // after a late note, coming back on the beat is not a second mistake
      marks[k + 1] = off > 0 ? 'late' : 'early'; before = off;
    });
    const half = solid.length >> 1, a = median(solid.slice(0, half).map(rate)), b = median(solid.slice(half).map(rate));
    return { marks, bpm: Math.round(60 / median(solid.map(rate))), drift: solid.length < 8 ? 0 : a / b - 1 };
  }

  /**
   * Judge one chord on its own, as the chord exercises do. Every note has to be there, and nothing strange beside it.
   * On recorded piano chords the weakest note that was played stays above .3, and one that was not played stays below.
   */
  function judgeChord(ev, want) {
    if (want.length === 1) return judge(ev, want);
    const strong = judge(ev, want).extra.filter(m => ev.notes.find(n => n.midi === m).s > 0.6);
    if (want.every(m => (m - want[0]) % 12 === 0)) {           // octaves: one note hides behind the other
      const near = want.includes(ev.notes[0].midi); return { status: near && !strong.length ? 'right' : near ? 'unsure' : 'wrong', missing: [], extra: strong };
    }
    const missing = want.filter(m => ev.strength[m] < 0.3);
    return { status: strong.length || missing.some(m => ev.strength[m] < 0.18) || missing.length > 1 ? 'wrong' : missing.length ? 'unsure' : 'right', missing, extra: strong };
  }
  root.ApoloListen = { Listener, analyse, judge, judgeChord, align, timing, tuningFrom, freqOf, spectrum };
})(typeof window !== 'undefined' ? window : globalThis);
