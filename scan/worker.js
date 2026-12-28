/* Runs the note recognition away from the page, so Apollo stays responsive. One message per line of music, one answer back. */
'use strict';
importScripts('ort.wasm.min.js');
const HEADS = 8, LAYERS = 32, DIM = 64, STOP = 2, MOST = 608;
let encoder, decoder, words;

async function load(parts, sizes, onBytes) {
  const all = new Uint8Array(sizes); let n = 0;
  for (const p of parts) {
    const r = await fetch(p); if (!r.ok) throw new Error('model ' + r.status);
    const read = r.body.getReader(); for (;;) { const { done, value } = await read.read(); if (done) break; all.set(value, n); n += value.length; onBytes(value.length); }
  }
  if (n !== sizes) throw new Error('model size'); return all;
}
async function open({ encoderSize, decoderSize }) {
  ort.env.wasm.wasmPaths = new URL('./', location.href).href; ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 1) : 1;
  let got = 0, told = 0; const total = encoderSize + decoderSize, onBytes = n => { got += n; if (got - told > total / 100) { told = got; postMessage({ type: 'loading', share: got / total }); } };
  words = await (await fetch('words.json')).json();
  const make = b => ort.InferenceSession.create(b, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
  encoder = await make(await load(['encoder-0.bin'], encoderSize, onBytes)); decoder = await make(await load(['decoder-0.bin', 'decoder-1.bin'], decoderSize, onBytes));
  postMessage({ type: 'ready', threads: ort.env.wasm.numThreads });
}
const whole = v => new ort.Tensor('int64', BigInt64Array.from([BigInt(v)]), [1, 1]);
const best = t => { const d = t.data, n = t.dims[t.dims.length - 1], from = d.length - n; let k = 0; for (let i = 1; i < n; i++) if (d[from + i] > d[from + k]) k = i; return k; };
/** How much less likely each other accidental is than the chosen one. */
const doubt = (t, k) => { const n = t.dims[t.dims.length - 1], d = t.data, from = d.length - n; return Object.fromEntries(words.lift.map((w, i) => [w, d[from + k] - d[from + i]])); };
async function read(gray) {
  const x = new Float32Array(gray.length); for (let i = 0; i < x.length; i++) x[i] = (gray[i] / 255 - .7931) / .1738;
  const seen = (await encoder.run({ input: new ort.Tensor('float32', x, [1, 1, 256, 1280]) }));
  const context = seen[encoder.outputNames[0]], small = new ort.Tensor('float32', context.data.slice(0, context.dims[2]), [1, 1, context.dims[2]]), out = [];
  let cache = Array.from({ length: LAYERS }, () => new ort.Tensor('float32', new Float32Array(0), [1, HEADS, 0, DIM])), now = [1, 0, 0, 0, 0];
  for (let k = 0; k < MOST; k++) {
    const feed = { rhythms: whole(now[0]), pitchs: whole(now[1]), lifts: whole(now[2]), articulations: whole(now[3]), slurs: whole(now[4]), context: k ? small : context, cache_len: new ort.Tensor('int64', BigInt64Array.from([BigInt(k)]), [1]) };
    cache.forEach((c, i) => { feed['cache_in' + i] = c; });
    const r = await decoder.run(feed), [rh, pi, li, po, ar, sl] = ['out_rhythms', 'out_pitchs', 'out_lifts', 'out_positions', 'out_articulations', 'out_slurs'].map(n => best(r[n]));
    if (rh === STOP) break;
    cache = cache.map((_, i) => r['cache_out' + i]);
    out.push({ rhythm: words.rhythm[rh], pitch: words.pitch[pi], lift: words.lift[li], doubt: doubt(r.out_lifts, li), position: words.position[po], mark: words.articulation[ar], slur: words.slur[sl], x: r.attention.data[0], y: r.attention.data[1] });
    now = [rh, pi, li, ar, sl];
  }
  return out;
}
let queue = Promise.resolve();
onmessage = e => { queue = queue.then(async () => { try { if (e.data.type === 'open') await open(e.data); else postMessage({ type: 'line', id: e.data.id, symbols: await read(e.data.gray) }); } catch (err) { postMessage({ type: 'error', text: String(err && err.message || err) }); } }); };
