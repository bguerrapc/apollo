/* Apollo sheet reader. Turns a PDF exported from music software into notes, with no guessing from pixels:
   the PDF already holds each symbol, line and beam as an object. No page dependency, so it can be tested alone. */
(function (root) {
  'use strict';

  // ---------- which character is which symbol ----------
  // Older music fonts (Sibelius Opus/Helsinki, Finale Maestro, Sonata) use ordinary characters for symbols.
  const CLASSIC = { '&': 'treble', '?': 'bass', 'œ': 'black', 'Ï': 'black', '˙': 'half', 'ú': 'half', 'w': 'whole', '#': 'sharp', 'b': 'flat', 'n': 'natural', '‹': 'dsharp', '∫': 'dflat',
    'Œ': 'rest4', 'Î': 'rest4', 'Ó': 'rest2', 'î': 'rest2', '∑': 'rest1', '·': 'rest1', '‰': 'rest8', 'ä': 'rest8', '≈': 'rest16', 'Å': 'rest16', '®': 'rest32', 'j': 'flag1', 'J': 'flag1', 'r': 'flag2', 'R': 'flag2', '™': 'dot', '.': 'dot', 'k': 'dot', 'c': 'common', 'C': 'cut', 'Ÿ': 'trill', 'm': 'mordent', 'M': 'mordent', 'T': 'turn' };
  // Newer fonts (MuseScore, Dorico, current Finale) share the SMuFL numbering.
  const SMUFL = { 0xE050: 'treble', 0xE062: 'bass', 0xE0A4: 'black', 0xE0A3: 'half', 0xE0A2: 'whole', 0xE260: 'flat', 0xE261: 'natural', 0xE262: 'sharp', 0xE263: 'dsharp', 0xE264: 'dflat',
    0xE4E3: 'rest1', 0xE4E4: 'rest2', 0xE4E5: 'rest4', 0xE4E6: 'rest8', 0xE4E7: 'rest16', 0xE4E8: 'rest32', 0xE240: 'flag1', 0xE241: 'flag1', 0xE242: 'flag2', 0xE243: 'flag2', 0xE244: 'flag3', 0xE245: 'flag3', 0xE1E7: 'dot', 0xE044: 'dot', 0xE08A: 'common', 0xE08B: 'cut', 0xE566: 'trill', 0xE567: 'turn', 0xE568: 'turn', 0xE56C: 'mordent', 0xE56D: 'mordent', 0xE043: 'dots2', 0xE883: 'digit3', 0xE885: 'digit5', 0xE886: 'digit6', 0xE887: 'digit7' };
  const OTTAVA = { 0xE510: '8', 0xE511: '8va', 0xE512: '8vb', 0xE513: '8vb', 0xE51C: '8vb', 0xE514: '15', 0xE515: '15ma', 0xE516: '15mb', 0xE51D: '15mb' };
  // LilyPond numbers its symbols afresh in every file, but keeps their names.
  const NAMED = { 'noteheads.s2': 'black', 'noteheads.s1': 'half', 'noteheads.s0': 'whole', 'dots.dot': 'dot', 'accidentals.sharp': 'sharp', 'accidentals.flat': 'flat', 'accidentals.natural': 'natural', 'accidentals.doublesharp': 'dsharp', 'accidentals.flatflat': 'dflat',
    'rests.0': 'rest1', 'rests.1': 'rest2', 'rests.2': 'rest4', 'rests.3': 'rest8', 'rests.4': 'rest16', 'rests.5': 'rest32', 'rests.0o': 'rest1', 'rests.1o': 'rest2', 'timesig.C44': 'common', 'timesig.C22': 'cut', 'scripts.trill': 'trill', 'scripts.turn': 'turn', 'scripts.reverseturn': 'turn', 'scripts.prall': 'mordent', 'scripts.mordent': 'mordent', 'scripts.prallprall': 'mordent' };
  const DIGITS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
  function named(font, code) {
    const n = (font.differences && font.differences[code]) || (font.defaultEncoding && font.defaultEncoding[code]) || '', k = DIGITS.indexOf(n);
    if (NAMED[n]) return NAMED[n];
    if (/^clefs\.G/.test(n)) return 'treble'; if (/^clefs\.F/.test(n)) return 'bass';
    if (/^flags\.[ud][3-5]$/.test(n)) return 'flag' + (n[7] - 2);
    if (k >= 0) return 'digit' + k;
    return /^fattened\./.test(n) ? 'word' + DIGITS.indexOf(n.slice(9)) : null;
  }
  function symbol(ch, fontName) {
    let c = ch.codePointAt(0);
    if (SMUFL[c]) return SMUFL[c];
    if (c >= 0xE080 && c <= 0xE089) return 'digit' + (c - 0xE080);
    if (!/hels|opus|sonata|maestro|petrucci|inkpen|reprise|engraver|jazz|broadway|chaconne|november|tamburo|music/i.test(fontName) || /text|chord/i.test(fontName)) return null;
    if (c >= 0xF000 && c <= 0xF0FF) c -= 0xF000;
    const s = String.fromCodePoint(c);
    return CLASSIC[s] || (/\d/.test(s) ? 'digit' + s : null);
  }

  // ---------- pull the drawing out of the page ----------
  const mul = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
  const at = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

  /** Everything drawn on a page, in page units with y going down. */
  async function extract(page, OPS) {
    const list = await page.getOperatorList(), view = page.getViewport({ scale: 1 });
    const out = { width: view.width, height: view.height, glyphs: [], lines: [], shapes: [], curves: [], words: [], images: 0, text: 0 };
    const letter = (c, x, y, x1) => { const last = out.words[out.words.length - 1]; if (last && Math.abs(last.y - y) < .5 && x - last.x1 < 1.2 && x > last.x0 && c !== ' ') { last.s += c; last.x1 = x1; } else if (c !== ' ') out.words.push({ s: c, x0: x, x1, y }); };
    let ctm = view.transform.slice(), stack = [], width = 1, tm = [1, 0, 0, 1, 0, 0], lm = tm, size = 1, name = '', font = null, cs = 0, ws = 0, hs = 1, path = null;
    const flush = (stroke, fill) => {
      if (!path) return;
      const k = Math.sqrt(Math.abs(ctm[0] * ctm[3] - ctm[1] * ctm[2]));
      for (const p of path) {
        if (p.pts.length < 2) continue;
        const xs = p.pts.map(q => q[0]), ys = p.pts.map(q => q[1]);
        const b = { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys), pts: p.pts, w: width * k };
        if (p.curved) out.curves.push(b);
        else if (stroke && !fill && p.pts.length === 2) out.lines.push(b);
        else if (fill && Math.min(b.x1 - b.x0, b.y1 - b.y0) < 1.1 && Math.max(b.x1 - b.x0, b.y1 - b.y0) > 5) {
          // a thin filled rectangle is a line
          const flat = b.x1 - b.x0 > b.y1 - b.y0; b.w = flat ? b.y1 - b.y0 : b.x1 - b.x0;
          if (flat) b.y0 = b.y1 = (b.y0 + b.y1) / 2; else b.x0 = b.x1 = (b.x0 + b.x1) / 2;
          out.lines.push(b);
        } else if (fill) out.shapes.push(b);
        else for (let i = 1; i < p.pts.length; i++) { const [a, c] = [p.pts[i - 1], p.pts[i]]; out.lines.push({ x0: Math.min(a[0], c[0]), x1: Math.max(a[0], c[0]), y0: Math.min(a[1], c[1]), y1: Math.max(a[1], c[1]), pts: [a, c], w: width * k }); }
      }
      path = null;
    };
    const move = (x, y) => { lm = mul(lm, [1, 0, 0, 1, x, y]); tm = lm; };
    let lead = 0;
    list.fnArray.forEach((fn, n) => {
      const a = list.argsArray[n];
      switch (fn) {
        case OPS.save: stack.push([ctm, width, size, name, font, cs, ws, hs]); break;
        case OPS.restore: if (stack.length) [ctm, width, size, name, font, cs, ws, hs] = stack.pop(); break;
        case OPS.transform: ctm = mul(ctm, a); break;
        case OPS.paintFormXObjectBegin: stack.push([ctm, width, size, name, font, cs, ws, hs]); if (a[0]) ctm = mul(ctm, a[0]); break;
        case OPS.paintFormXObjectEnd: if (stack.length) [ctm, width, size, name, font, cs, ws, hs] = stack.pop(); break;
        case OPS.setLineWidth: width = a[0]; break;
        case OPS.constructPath: {
          path = path || []; let i = 0, cur = null; const c = a[1];
          const add = (x, y) => { const p = at(ctm, x, y); if (cur) cur.pts.push(p); };
          for (const op of a[0]) {
            if (op === OPS.moveTo) { cur = { pts: [], curved: false }; path.push(cur); add(c[i], c[i + 1]); i += 2; }
            else if (op === OPS.lineTo) { add(c[i], c[i + 1]); i += 2; }
            else if (op === OPS.curveTo) { if (cur) cur.curved = true; add(c[i + 4], c[i + 5]); i += 6; }
            else if (op === OPS.curveTo2 || op === OPS.curveTo3) { if (cur) cur.curved = true; add(c[i + 2], c[i + 3]); i += 4; }
            else if (op === OPS.rectangle) { const [x, y, w, h] = [c[i], c[i + 1], c[i + 2], c[i + 3]]; cur = { pts: [], curved: false }; path.push(cur); add(x, y); add(x + w, y); add(x + w, y + h); add(x, y + h); i += 4; }
          }
          break;
        }
        case OPS.stroke: case OPS.closeStroke: flush(true, false); break;
        case OPS.fill: case OPS.eoFill: flush(false, true); break;
        case OPS.fillStroke: case OPS.eoFillStroke: case OPS.closeFillStroke: case OPS.closeEOFillStroke: flush(true, true); break;
        case OPS.endPath: path = null; break;
        case OPS.beginText: tm = lm = [1, 0, 0, 1, 0, 0]; break;
        case OPS.setFont: { size = a[1]; let f = null; try { f = page.commonObjs.get(a[0]); } catch { /* not loaded: treated as plain text */ } name = f && f.name || ''; font = f; break; }
        case OPS.setTextMatrix: lm = tm = a.length === 1 ? Array.from(a[0]) : Array.from(a); break;
        case OPS.moveText: move(a[0], a[1]); break;
        case OPS.setLeading: lead = -a[0]; break;
        case OPS.setLeadingMoveText: lead = a[1]; move(a[0], a[1]); break;
        case OPS.nextLine: move(0, lead); break;
        case OPS.setCharSpacing: cs = a[0]; break;
        case OPS.setWordSpacing: ws = a[0]; break;
        case OPS.setHScale: hs = a[0] / 100; break;
        case OPS.showText: for (const g of a[0]) {
          if (typeof g === 'number') { tm = mul(tm, [1, 0, 0, 1, -g / 1000 * size * hs, 0]); continue; }
          if (!g || !g.unicode) continue;
          const m = mul(ctm, tm), [x, y] = at(m, 0, 0), adv = g.width / 1000 * size * hs, s = /emmentaler|gonville|feta/i.test(name) ? named(font, g.originalCharCode) : symbol(g.unicode, name), x1 = at(m, adv, 0)[0], big = OTTAVA[g.unicode.codePointAt(0)];
          if (big) out.words.push({ s: big, x0: x, x1, y }); else if (s && /^word/.test(s)) letter(s.slice(4), x, y, x1); else if (s) out.glyphs.push({ sym: s, x, y, w: at(m, adv, 0)[0] - x }); else { out.text++; letter(g.unicode, x, y, x1); if (/\d/.test(g.unicode)) out.glyphs.push({ sym: 'text' + g.unicode, x, y, w: 0 }); }
          tm = mul(tm, [1, 0, 0, 1, adv + (cs + (g.isSpace ? ws : 0)) * hs, 0]);
        } break;
        case OPS.paintImageXObject: case OPS.paintInlineImageXObject: case OPS.paintImageMaskXObject: {
          const [x0, y0] = at(ctm, 0, 0), [x1, y1] = at(ctm, 1, 1);
          if (Math.abs((x1 - x0) * (y1 - y0)) > view.width * view.height * 0.4) out.images++;
        }
      }
    });
    return out;
  }

  // ---------- staves and systems ----------
  function findStaves(d) {
    const flat = d.lines.filter(l => l.y1 - l.y0 < 0.6 && l.x1 - l.x0 > 20).sort((a, b) => a.y0 - b.y0), rows = [];
    for (const l of flat) {
      const r = rows.find(r => Math.abs(r.y - l.y0) < 0.5);
      if (r) { r.x0 = Math.min(r.x0, l.x0); r.x1 = Math.max(r.x1, l.x1); r.ink += l.x1 - l.x0; } else rows.push({ y: l.y0, x0: l.x0, x1: l.x1, ink: l.x1 - l.x0 });
    }
    const long = rows.filter(r => r.x1 - r.x0 > d.width * 0.2 && r.ink > (r.x1 - r.x0) * .7).sort((a, b) => a.y - b.y), staves = [];
    for (let i = 0; i + 4 < long.length;) {
      const five = long.slice(i, i + 5), gap = (five[4].y - five[0].y) / 4;
      const even = gap > 2 && gap < 14 && five.every((r, k) => Math.abs(r.y - five[0].y - k * gap) < gap * 0.15 && Math.abs(r.x0 - five[0].x0) < gap * 2);
      if (even) { staves.push({ top: five[0].y, bottom: five[4].y, gap, x0: Math.min(...five.map(r => r.x0)), x1: Math.max(...five.map(r => r.x1)) }); i += 5; } else i++;
    }
    return staves;
  }
  const upright = d => d.lines.filter(l => l.x1 - l.x0 < 0.6 && l.y1 - l.y0 > 3);
  function findSystems(d, staves) {
    const systems = []; let cur = null;
    staves.forEach((s, i) => {
      const prev = staves[i - 1];
      const joined = prev && upright(d).some(l => l.y0 < prev.bottom - prev.gap && l.y1 > s.top + s.gap && l.y0 <= prev.top + prev.gap);
      if (joined) cur.staves.push(s); else systems.push(cur = { staves: [s] });
    });
    return systems;
  }

  /** Decide which staff each head, its accidental and each octave line belong to, also where two lines of music nearly touch. */
  function settle(d, staves) {
    d.ottavas = []; if (!staves.length) return;
    const heads = d.glyphs.filter(o => ['black', 'half', 'whole'].includes(o.sym)), flat = d.lines.filter(l => l.y1 - l.y0 < .6), away = (s, y) => y < s.top ? s.top - y : y > s.bottom ? y - s.bottom : 0;
    for (const h of heads) {
      const c = h.x + h.w / 2, two = [...staves].sort((a, b) => away(a, h.y) - away(b, h.y)).slice(0, 2);
      const led = s => { const n = Math.floor(away(s, h.y) / s.gap + .2); if (!n) return 1; let k = 0; for (let j = 1; j <= n; j++) { const y = h.y < s.top ? s.top - j * s.gap : s.bottom + j * s.gap; if (flat.some(l => Math.abs(l.y0 - y) < s.gap * .2 && l.x0 < c && l.x1 > c)) k++; } return k / n; };
      h.own = two[1] && led(two[1]) > led(two[0]) + .4 ? two[1] : two[0];
    }
    for (const a of d.glyphs) if (['sharp', 'flat', 'natural', 'dsharp', 'dflat'].includes(a.sym)) { const h = heads.filter(h => Math.abs(h.y - a.y) < h.own.gap * .3 && h.x > a.x && h.x - a.x - a.w < h.own.gap * 2.6).sort((p, q) => p.x - q.x)[0]; if (h) a.own = h.own; }
    // "8va" with its dashed line
    const g = staves[0].gap, found = [];
    for (const o of d.words) {
      const m = /^\(?(8|15)(v|m)?(a|b)?(bassa)?\)?$/.exec(o.s); if (!m) continue;
      // follow the dashes, all at one height, so ledger lines are not taken for them
      let end = o.x1, y = o.y; const close = flat.filter(l => l.y0 > o.y - g * 2.4 && l.y0 < o.y + g * .6 && l.x1 > o.x1 && !staves.some(s => !away(s, l.y0))).sort((a, b) => a.x0 - b.x0);
      for (const level of new Set(close.map(l => l.y0))) { let e = o.x1; for (const l of close) if (Math.abs(l.y0 - level) < .3 && l.x0 - e < g * 2.6) e = Math.max(e, l.x1); if (e > end + .5) { end = e; y = level; } }
      const line = end > o.x1 + g * 1.5; if (!line && !m[2]) continue;
      const hook = line && upright(d).concat(d.lines.filter(l => l.x1 - l.x0 < .6)).find(l => Math.abs(l.x0 - end) < g * .8 && l.y1 - l.y0 < g * 3 && l.y1 - l.y0 > g * .3 && (Math.abs(l.y0 - y) < g * .3 || Math.abs(l.y1 - y) < g * .3));
      found.push({ o, m, end, line, dir: m[4] || m[3] === 'b' ? -1 : m[2] ? 1 : hook ? (Math.abs(hook.y0 - y) < g * .3 ? 1 : -1) : 0 });
    }
    found.sort((a, b) => b.o.y - a.o.y);
    for (const f of found) {
      const over = staves.filter(s => s.bottom < f.o.y).pop(), under = staves.find(s => s.top > f.o.y), c = x => x > f.o.x0 - g && x < f.end + g;
      if (!f.dir) { // the line goes on: ask its continuation, or else the notes right beside it
        const next = found.filter(q => q.dir && q.o.y > f.o.y + g * 6 && q.o.x0 < staves[0].x0 + g * 10 && q.m[1] === f.m[1]).pop(), gapTo = s => Math.min(...heads.filter(h => h.own === s && c(h.x)).map(h => Math.abs(h.y - f.o.y)), 1e4);
        f.dir = next && f.end > staves[0].x1 - g * 4 ? next.dir : !over ? 1 : !under ? -1 : gapTo(under) <= gapTo(over) ? 1 : -1;
      }
      const staff = f.dir > 0 ? under : over; if (staff) d.ottavas.push({ staff, x0: f.o.x0 - g, x1: f.end + g * .3, by: 12 * f.dir * (f.m[1] === '15' ? 2 : 1), sure: f.line });
    }
  }

  // ---------- notes ----------
  const LETTERS = [0, 2, 4, 5, 7, 9, 11], SHIFT = { sharp: 1, flat: -1, natural: 0, dsharp: 2, dflat: -2 };
  const REST = { rest1: 4, rest2: 2, rest4: 1, rest8: .5, rest16: .25, rest32: .125 };
  const near = (a, b, tol) => Math.abs(a - b) <= tol;

  function readSystem(d, sys, state) {
    const S = sys.staves, g = S[0].gap, top = S[0].top, bottom = S[S.length - 1].bottom;
    // Symbols are shared out by height, but heads belong to the staff that their ledger lines lead to, and stems, flags, beams, dots and accidentals follow their heads.
    const limitUp = sys.wideUp, limitDown = sys.wideDown, own = o => o.y > sys.limitUp && o.y < sys.limitDown;
    const inside = o => (o.own ? S.includes(o.own) : /^(flag|dot)/.test(o.sym) ? o.y > limitUp && o.y < limitDown : own(o)) && o.x > S[0].x0 - g && o.x < S[0].x1 + g;
    const glyphs = d.glyphs.filter(inside).map(o => ({ ...o, cx: o.x + o.w / 2 }));
    const staffOf = y => S.reduce((b, s, i) => { const v = y < s.top ? s.top - y : y > s.bottom ? y - s.bottom : 0; return v < b.v ? { v, i } : b; }, { v: Infinity, i: 0 }).i;
    const ups = upright(d).filter(l => l.y1 > limitUp && l.y0 < limitDown);
    // bar lines run exactly from the top line to the bottom line
    const isBar = l => near(l.y0, top, g * 0.35) && near(l.y1, bottom, g * 0.35) || (S.length === 1 || true) && S.some(s => near(l.y0, s.top, g * 0.12) && near(l.y1, s.bottom, g * 0.12));
    const small = o => o.sym === 'black' && o.w < state.headW * .82, heads = glyphs.filter(o => ['black', 'half', 'whole'].includes(o.sym) && !small(o)), graces = glyphs.filter(small);
    const touches = (l, h) => (near(l.x0, h.x, g * 0.3) || near(l.x0, h.x + h.w, g * (h.sym === 'half' ? 0.75 : 0.55))) && h.y >= l.y0 - g * 0.6 && h.y <= l.y1 + g * 0.6;
    let bars = ups.filter(l => isBar(l) && (l.y1 - l.y0 > g * 5 || !heads.some(h => touches(l, h)))).map(l => l.x0);
    for (const s of d.shapes) if (s.x1 - s.x0 < g && s.y0 <= top + g * .4 && s.y1 >= S[0].bottom - g * .4 && s.y1 - s.y0 > g * 3) bars.push((s.x0 + s.x1) / 2);
    bars.sort((a, b) => a - b);
    bars = bars.filter((x, i) => i === 0 || x - bars[i - 1] > g * 1.6 || (bars[i] = bars[i - 1], false));
    bars = bars.filter(x => x > S[0].x0 + g * 2); if (!bars.length || S[0].x1 - bars[bars.length - 1] > g * 3) bars.push(S[0].x1);

    // stems, then the heads on each stem make a chord
    const stems = ups.filter(l => !isBar(l) || heads.some(h => touches(l, h))).filter(l => l.y1 - l.y0 > g * 1.5).map(l => ({ x: l.x0, y0: l.y0, y1: l.y1, heads: [] }));
    const chords = [], loose = [];
    for (const h of heads) {
      const near1 = h.sym === 'whole' ? [] : stems.filter(s => touches({ x0: s.x, y0: s.y0, y1: s.y1 }, h));
      // a head on the right of a stem hangs down from it, a head on the left stands up
      const best = near1.sort((a, b) => Math.min(Math.abs(a.x - h.x), Math.abs(a.x - h.x - h.w)) - Math.min(Math.abs(b.x - h.x), Math.abs(b.x - h.x - h.w)))[0];
      if (best) best.heads.push(h); else loose.push(h);
    }
    const beams = d.shapes.filter(s => s.x1 - s.x0 > g * 0.7 && s.y1 > limitUp && s.y0 < limitDown && s.y1 - s.y0 < g * 6);
    const beamY = (b, x) => { // middle of the beam at x
      const l = b.pts.filter(p => p[0] - b.x0 < (b.x1 - b.x0) * .25), r = b.pts.filter(p => b.x1 - p[0] < (b.x1 - b.x0) * .25), m = q => q.reduce((s, p) => s + p[1], 0) / q.length;
      const a = m(l), c = m(r); return a + (c - a) * Math.min(1, Math.max(0, (x - b.x0) / (b.x1 - b.x0)));
    };
    const flags = glyphs.filter(o => /^flag/.test(o.sym)), dots = glyphs.filter(o => o.sym === 'dot');
    for (const s of stems) {
      if (!s.heads.length) continue;
      const ys = s.heads.map(h => h.y), up = Math.min(...ys) - s.y0 > s.y1 - Math.max(...ys), tip = up ? s.y0 : s.y1;
      let hooks = 0;
      if (s.heads[0].sym === 'black') {
        hooks = beams.filter(b => s.x > b.x0 - g * .2 && s.x < b.x1 + g * .2 && Math.abs(beamY(b, s.x) - tip) < g * 2.6 && (up ? beamY(b, s.x) < Math.min(...ys) - g * .8 : beamY(b, s.x) > Math.max(...ys) + g * .8)).length;
        const f = flags.find(f => near(f.x, s.x, g * .5) && near(f.y, tip, g * 1.5) && !f.used);
        if (!hooks && f) { f.used = true; hooks = +f.sym.slice(4); }
      }
      chords.push({ heads: s.heads, up, beats: (s.heads[0].sym === 'half' ? 2 : 1) / 2 ** hooks });
    }
    loose.sort((a, b) => a.x - b.x);
    for (const h of loose) {
      const c = chords.find(c => c.loose === h.sym && near(c.heads[0].x, h.x, g) && staffOf(c.heads[0].y) === staffOf(h.y));
      if (c) c.heads.push(h); else chords.push({ heads: [h], loose: h.sym, up: null, beats: h.sym === 'whole' ? 4 : h.sym === 'half' ? 2 : 1, odd: h.sym !== 'whole' });
    }
    const items = chords.map(c => ({ ...c, x: Math.min(...c.heads.map(h => h.x)), staff: Math.max(0, S.indexOf(c.heads[0].own)) }));
    for (const r of glyphs) if (REST[r.sym]) items.push({ rest: true, heads: [], x: r.x, y: r.y, w: r.w, beats: REST[r.sym], whole: r.sym === 'rest1', staff: staffOf(r.y) });
    for (const it of items) {
      const right = it.rest ? it.x + it.w : Math.max(...it.heads.map(h => h.x + h.w)), ys = it.rest ? [it.y] : it.heads.map(h => h.y);
      const n = dots.filter(o => o.x > right - g * .2 && o.x < right + g * 2.2 && ys.some(y => near(o.y, y, g * .75)) && !bars.some(b => b > right && o.x > b - g * 1.6));
      const count = Math.min(2, new Set(n.map(o => Math.round(o.x / (g * .5)))).size);
      it.dots = count; it.beats *= count === 2 ? 1.75 : count ? 1.5 : 1;
    }

    // clefs, key and time
    const clefs = glyphs.filter(o => o.sym === 'treble' || o.sym === 'bass').map(o => ({ x: o.x, staff: staffOf(o.y), sym: o.sym }));
    const clefAt = (staff, x) => { const c = clefs.filter(c => c.staff === staff && c.x <= x).sort((a, b) => b.x - a.x)[0]; return c ? c.sym : state.clef[staff] || (staff ? 'bass' : 'treble'); };
    const place = (staff, x, y) => { const s = S[staff], k = Math.round((s.bottom - y) / (s.gap / 2)); return k + (clefAt(staff, x) === 'bass' ? 18 : 30); }; // white keys counted from C0
    const allHeads = items.flatMap(i => i.heads.map(h => (h.staff = i.staff, h)));
    const signs = glyphs.filter(o => o.sym in SHIFT).map(o => ({ ...o, staff: o.own ? S.indexOf(o.own) : staffOf(o.y) }));
    const key = S.map(() => ({})), hasKey = S.map(() => false);
    // Tightly set music puts the key signature right before the first note, so the usual order of its signs tells them apart.
    const firstOf = Math.min(...allHeads.map(h => h.x), Infinity), ORDER = { sharp: [3, 0, 4, 1, 5, 2, 6], flat: [6, 2, 5, 1, 4, 0, 3] };
    S.forEach((_, i) => {
      const line = signs.filter(a => a.staff === i && a.x < firstOf && ORDER[a.sym]).sort((a, b) => a.x - b.x); let prev = null, k = 0;
      for (const a of line) {
        const p = place(i, a.x, a.y) % 7; if (p !== ORDER[a.sym][k] || prev && (a.sym !== prev.sym || a.x - prev.x > g * 2)) break;
        if (!prev && !(state.key[i] && state.key[i][p]) && allHeads.some(h => near(h.y, a.y, g * .3) && h.x > a.x && h.x - a.x - a.w < g * 1.2)) break;
        a.inKey = true; prev = a; k++;
      }
    });
    for (const a of signs) {
      const h = a.inKey ? null : allHeads.filter(h => near(h.y, a.y, g * .3) && h.x > a.x && h.x - a.x - a.w < g * 2.6).sort((p, q) => p.x - q.x)[0];
      if (h && !(h.sign && h.sign.x > a.x)) h.sign = a;
      else if (!h) { a.key = true; const p = place(a.staff, a.x, a.y); if (a.x < Math.min(...allHeads.map(h => h.x), Infinity)) { hasKey[a.staff] = true; key[a.staff][p % 7] = SHIFT[a.sym]; } }
    }
    const firstHead = Math.min(...items.map(i => i.x), Infinity);
    S.forEach((_, i) => { if (hasKey[i] || clefs.some(c => c.staff === i && c.x < firstHead)) state.key[i] = key[i]; });
    const digits = glyphs.filter(o => /^digit/.test(o.sym) && staffOf(o.y) === 0 && o.y > S[0].top - g && o.y < S[0].bottom + g * 1.5);
    const meters = [];
    for (const a of digits) for (const b of digits) if (near(a.cx, b.cx, g) && b.y - a.y > g * 1.2) meters.push({ x: a.x, beats: +a.sym.slice(5) * 4 / +b.sym.slice(5), num: +a.sym.slice(5), den: +b.sym.slice(5) });
    for (const o of glyphs) if (o.sym === 'common' || o.sym === 'cut') meters.push({ x: o.x, beats: 4, num: o.sym === 'cut' ? 2 : 4, den: o.sym === 'cut' ? 2 : 4 });

    // "8va" with its dashed line: these notes sound an octave away from where they are written
    const flat = d.lines.filter(l => l.y1 - l.y0 < .6 && !S.some(s => l.y0 > s.top - g * .4 && l.y0 < s.bottom + g * .4)), ottavas = d.ottavas.filter(o => S.includes(o.staff)).map(o => ({ ...o, staff: S.indexOf(o.staff), x1: o.sure ? o.x1 : bars.find(b => b > o.x1) || Infinity }));
    const ottava = (staff, x) => ottavas.find(o => o.staff === staff && x > o.x0 && x < o.x1);
    // ornaments: the notes beside the written one may sound too, as often as the player likes
    const ornaments = glyphs.filter(o => ['trill', 'mordent', 'turn'].includes(o.sym)).map(o => ({ x: o.cx, y: o.y })).concat(d.words.filter(o => /^tr\.?$/.test(o.s) && own(o)).map(o => ({ x: (o.x0 + o.x1) / 2, y: o.y })));
    for (const o of ornaments) { const it = items.filter(i => !i.rest && Math.abs(i.x + i.heads[0].w / 2 - o.x) < g * 2.2).map(i => ({ i, v: Math.min(...i.heads.map(h => h.y > o.y ? h.y - o.y : (o.y - h.y) * 1.5)) })).sort((a, b) => a.v - b.v)[0]; if (it && it.v < g * 9) it.i.ornament = true; }
    const midiAt = (staff, x, y, mem) => { const p = place(staff, x, y), a = p in mem ? mem[p] : (state.key[staff] || {})[p % 7] || 0, o = ottava(staff, x); return 12 + 12 * Math.floor(p / 7) + LETTERS[p % 7] + a + (o ? o.by : 0); };
    for (const c of graces) {
      const staff = Math.max(0, S.indexOf(c.own)), sign = signs.find(a => near(a.y, c.y, g * .3) && c.x > a.x && c.x - a.x - a.w < g * 1.6), it = items.filter(i => !i.rest && i.staff === staff && i.x > c.x && i.x - c.x < g * 14).sort((a, b) => a.x - b.x)[0];
      if (it) (it.before = it.before || []).push(midiAt(staff, c.x, c.y, sign ? { [place(staff, c.x, c.y)]: SHIFT[sign.sym] } : {}));
    }
    // repeats: two dots in the middle of the staff, before the first note or after the last one of a bar
    const dotPairs = []; for (const o of glyphs) if (o.sym === 'dots2') dotPairs.push(o.cx); else if (o.sym === 'dot') { const mid = (S[0].top + S[0].bottom) / 2; if (near(o.y, mid - g / 2, g * .3) && dots.some(q => near(q.x, o.x, g * .15) && near(q.y, mid + g / 2, g * .3))) dotPairs.push(o.x); }
    // first and second endings: a number under a bracket
    const endings = []; for (const o of d.words) { if (!/^[1-9]([.,–-][1-9]?)*\.?$/.test(o.s) || o.y > top - g * .8 || o.y < sys.limitUp - g * 2) continue; const l = flat.filter(l => l.y0 < o.y - g * .3 && l.y0 > o.y - g * 4 && l.x0 < o.x0 + g * .5 && l.x0 > o.x0 - g * 3 && l.x1 - l.x0 > g * 4)[0]; if (l) endings.push({ of: o.s.match(/\d/g).map(Number), x0: l.x0, x1: l.x1 }); }

    // a small 3 (or 5, 6, 7) in the middle of a beam or a bracket: that many notes in the time of fewer
    const tuplets = [];
    for (const o of d.words.concat(d.glyphs.filter(q => /^digit/.test(q.sym)).map(q => ({ s: q.sym.slice(5), x0: q.x, x1: q.x + q.w, y: q.y })))) {
      if (!/^[3567]$/.test(o.s) || o.y < sys.limitUp || o.y > sys.limitDown) continue; const c = (o.x0 + o.x1) / 2, n = +o.s;
      const beam = beams.filter(b => c > b.x0 && c < b.x1 && Math.abs(beamY(b, c) - o.y) < g * 4).sort((a, b) => (b.x1 - b.x0) - (a.x1 - a.x0))[0], side = flat.filter(l => Math.abs(l.y0 - o.y) < g * 1.6 && l.x1 - l.x0 > g * .5 && (Math.abs(l.x1 - o.x0) < g * 2 || Math.abs(l.x0 - o.x1) < g * 2));
      const near2 = i => i.rest ? Math.abs(i.y - o.y) : Math.min(...i.heads.map(h => Math.abs(h.y - o.y))), staff = items.filter(i => Math.abs(i.x - c) < g * 6).sort((a, b) => near2(a) - near2(b))[0]; if (!staff) continue;
      const range = side.length > 1 ? [Math.min(...side.map(l => l.x0)) - g, Math.max(...side.map(l => l.x1)) + g * .3] : null;
      const by = range ? items.filter(i => i.staff === staff.staff && i.x > range[0] && i.x < range[1]) : beam ? items.filter(i => !i.rest && i.staff === staff.staff && i.x + (i.up ? i.heads[0].w : 0) > beam.x0 - g * .3 && i.x + (i.up ? i.heads[0].w : 0) < beam.x1 + g * .3) : [];
      if (by.length > 1) tuplets.push({ items: by, by: { 3: 2 / 3, 5: 4 / 5, 6: 4 / 6, 7: 4 / 7 }[n] });
    }

    // measures
    const found = [];
    let left = S[0].x0;
    bars.forEach((right, i) => {
      const its = items.filter(o => o.x > left - g * .3 && o.x < right).sort((a, b) => a.x - b.x);
      const meter = meters.filter(m => m.x > left - g && m.x < right)[0]; if (meter) state.meter = meter;
      if (its.length) {
        const m = measure(its, left, right), first = its[0].x, last = its[its.length - 1].x, c = (left + right) / 2, e = endings.find(e => c > e.x0 && c < e.x1);
        if (dotPairs.some(x => x > left + g * .1 && x < first)) m.start = true; if (dotPairs.some(x => x > last && x < right + g * .5)) m.end = true; if (e) m.ending = e.of;
        found.push(m);
      }
      left = right;
    });
    function measure(its, x0, x1) {
      const beats = state.meter.beats, held = S.map((_, i) => ({}));
      its.filter(i => i.whole).forEach(i => i.beats = beats);
      const cols = [];
      for (const it of its) { if (it.whole) continue; const c = cols[cols.length - 1]; if (c && it.x - c.x < g * .95) c.items.push(it); else cols.push({ x: it.x, items: [it] }); }
      // Something new starts whenever the earliest sounding note ends, so each column takes that time.
      const lay = () => {
        let t = 0, active = [], fine = true;
        cols.forEach((c, k) => {
          if (k) { const ends = active.filter(e => e > t + 1e-6); if (ends.length) t = Math.min(...ends); else fine = false; active = active.filter(e => e > t + 1e-6); }
          for (const it of c.items) { it.t = t; active.push(t + it.beats); }
        });
        return fine && near(active.length ? Math.max(...active) : beats, beats, 1e-3) && active.every(e => e < beats + 1e-3);
      };
      let ok = lay();
      // Small numbers can be fingerings too, so they only count when they make the bar add up.
      const groups = tuplets.filter(q => q.items.some(i => its.includes(i)));
      if (!ok && groups.length) { const all = new Map(); for (const q of groups) for (const it of q.items) all.set(it, q.by); const was = [...all.keys()].map(it => [it, it.beats]); for (const [it, by] of all) it.beats *= by; ok = lay(); if (!ok) { for (const [it, b] of was) it.beats = b; lay(); } }
      const notes = [];
      for (const it of its) {
        if (it.odd) ok = false;
        if (it.rest) continue;
        for (const h of it.heads) {
          const p = place(it.staff, h.x, h.y), mem = held[it.staff];
          if (h.sign) mem[p] = SHIFT[h.sign.sym];
          const alter = p in mem ? mem[p] : state.key[it.staff][p % 7] || 0;
          const o = ottava(it.staff, h.x + h.w / 2); if (o && !o.sure) ok = false;
          notes.push({ midi: 12 + 12 * Math.floor(p / 7) + LETTERS[p % 7] + alter + (o ? o.by : 0), ...(it.ornament ? { ornament: true } : {}), ...(it.before ? { before: it.before } : {}), t: it.t, beats: it.beats, hand: S.length > 1 && it.staff === S.length - 1 ? 'l' : S.length > 1 ? 'r' : clefAt(it.staff, h.x) === 'bass' ? 'l' : 'r', x: h.x, y: h.y, w: h.w, up: it.up, tied: false, p, staff: it.staff });
        }
      }
      return { x0, x1, beats, ok, notes: notes.sort((a, b) => a.t - b.t || a.midi - b.midi) };
    }
    S.forEach((_, i) => { state.clef[i] = clefAt(i, Infinity); });

    // A tie joins two neighbouring heads of the same pitch. Any other curve is a slur.
    const arcs = d.curves.filter(c => c.x1 - c.x0 > g * .8 && c.y1 > limitUp && c.y0 < limitDown && c.y1 - c.y0 < g * 4);
    const seq = found.flatMap(m => m.notes);
    for (const c of arcs) {
      const ends = [c.pts.reduce((a, p) => p[0] < a[0] ? p : a), c.pts.reduce((a, p) => p[0] > a[0] ? p : a)];
      const close = (n, e) => Math.hypot(n.x + n.w / 2 - e[0], n.y - e[1]) < g * 2;
      let best = null;
      for (const a of seq) for (const b of seq) if (a !== b && a.staff === b.staff && a.p === b.p && b.x > a.x && close(a, ends[0]) && close(b, ends[1])) {
        if (seq.some(n => n.staff === a.staff && n.p === a.p && n.x > a.x && n.x < b.x)) continue;
        const v = Math.hypot(a.x + a.w / 2 - ends[0][0], a.y - ends[0][1]) + Math.hypot(b.x + b.w / 2 - ends[1][0], b.y - ends[1][1]);
        if (!best || v < best.v) best = { v, a, b };
      }
      if (best) { best.b.tied = true; best.b.midi = best.a.midi; }
    }
    return found;
  }

  /** The order in which bars are played, as indexes: repeats and first and second endings written out. */
  function playOrder(ms, from = 0, to = ms.length - 1) {
    const out = [], full = i => ms[i].ending; let begin = from, pass = 1;
    for (let i = from; i <= to && out.length < ms.length * 6;) {
      const m = ms[i]; if (m.start && begin !== i) { begin = i; pass = 1; }
      if (m.ending && !m.ending.includes(pass)) { const now = String(full(i)); while (i <= to && String(full(i)) === now) { const stop = ms[i].end; i++; if (stop) break; } if (i > to || !ms[i].ending) pass = 1; continue; }
      out.push(i);
      const last = m.ending ? Math.max(...m.ending, ...(ms[i + 1] && ms[i + 1].ending || [])) : 2;
      if (m.end && pass < last) { pass++; i = begin; } else { if (m.end || m.ending && !(ms[i + 1] || {}).ending) { pass = 1; begin = i + 1; } i++; }
    }
    return out;
  }

  /** Read a pdf.js document. Returns { kind: 'music' | 'scan' | 'none', pages, measures } */
  async function readPdf(doc, OPS) {
    const state = { clef: [], key: [{}, {}, {}, {}], meter: { beats: 4, num: 4, den: 4 } }, systems = [], measures = [];
    let images = 0, heads = 0;
    for (let n = 1; n <= doc.numPages; n++) {
      const page = await doc.getPage(n), d = await extract(page, OPS), staves = findStaves(d); settle(d, staves);
      const list = findSystems(d, staves), widths = d.glyphs.filter(o => o.sym === 'black').map(o => o.w).sort((a, b) => b - a); state.headW = widths[Math.floor(widths.length * .2)] || 0;
      images += d.images; heads += d.glyphs.filter(o => ['black', 'half', 'whole'].includes(o.sym)).length;
      list.forEach((s, i) => {
        const g = s.staves[0].gap, top = s.staves[0].top, low = s.staves[s.staves.length - 1].bottom, before = list[i - 1], after = list[i + 1];
        s.limitUp = before ? Math.max(top - g * 9, (before.staves[before.staves.length - 1].bottom + top) / 2) : top - g * 9;
        s.limitDown = after ? Math.min(low + g * 9, (low + after.staves[0].top) / 2) : low + g * 9;
        s.wideUp = before ? before.staves[before.staves.length - 1].top : s.limitUp; s.wideDown = after ? after.staves[0].bottom : s.limitDown;
        const ms = readSystem(d, s, state), sys = { page: n, x0: s.staves[0].x0 - g * 3, x1: s.staves[0].x1 + g * 2, y0: s.limitUp, y1: s.limitDown, top, bottom: low, gap: g, width: d.width, height: d.height };
        systems.push(sys);
        for (const m of ms) { m.system = systems.length - 1; m.number = measures.length + 1; measures.push(m); }
      });
    }
    // Trim each strip to what is drawn in it.
    for (const [i, s] of systems.entries()) { const ys = measures.filter(m => m.system === i).flatMap(m => m.notes.map(n => n.y)); s.y0 = Math.max(s.y0, Math.min(s.top, ...ys) - s.gap * 5); s.y1 = Math.min(s.y1, Math.max(s.bottom, ...ys) + s.gap * 3.5); }
    return { kind: measures.length && heads ? 'music' : images ? 'scan' : 'none', systems, measures };
  }
  root.ApoloReader = { readPdf, playOrder, extract, findStaves, findSystems };
})(typeof window !== 'undefined' ? window : globalThis);
