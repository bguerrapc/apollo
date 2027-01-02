/* Keeps Apollo working offline. The newest version comes from the network; the saved copy answers when the network is slow or gone. */
const CACHE = 'apollo-4';
const FILES = ['./', 'index.html', 'fonts.css', 'fonts/figtree-latin.woff2', 'fonts/figtree-latin-ext.woff2', 'fonts/libre-caslon-display-latin.woff2', 'fonts/libre-caslon-display-latin-ext.woff2',
  'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'vexflow-bravura.js', 'listen.js', 'reader.js', 'core.js', 'lessons.js', 'scales.js', 'chords.js', 'practice.js', 'learn.js', 'academy-lessons.js', 'academy-course.js', 'library-data.js', 'score.js', 'academy.js', 'config.js', 'gate.js', 'account.js', 'login.html', 'chordchart.js', 'sources.js', 'genres.js', 'drive.js', 'songs.js', 'scan.js', 'scan/worker.js',
  'piano.js', 'osmd.min.js', 'pdf.min.js', 'pdf.worker.min.js'];
// These only change together with the name of the cache, so the saved copy is always good.
// The reader for scans is large, so it is saved the first time it is used.
const FIXED = /(piano|osmd\.min|pdf\.min|pdf\.worker\.min|vexflow-bravura|ort\.wasm\.min)\.js$|\.woff2$|\.png$|\/scan\/(encoder|decoder)-\d\.bin$|\/scan\/ort-|\/scan\/words\.json$/;
// Lets the reader for scans use several processor cores.
const open = r => { if (r.type === 'opaque' || r.status === 0) return r; const h = new Headers(r.headers); h.set('Cross-Origin-Opener-Policy', 'same-origin'); h.set('Cross-Origin-Embedder-Policy', 'require-corp'); h.set('Cross-Origin-Resource-Policy', 'same-origin'); return new Response(r.body, { status: r.status, statusText: r.statusText, headers: h }); };

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(all => Promise.all(all.filter(k => k.startsWith('apollo-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url); if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (/\/drive\.html$/.test(url.pathname)) return;                                       // Google's sign-in window needs a page without the headers added above
  const plain = /\/login\.html$/.test(url.pathname) ? r => r : open;                          // the same goes for the sign-in page, but it is kept for days without internet
  e.respondWith((async () => plain(await (async () => {
    const cache = await caches.open(CACHE), saved = await cache.match(e.request, { ignoreSearch: true });
    if (saved && FIXED.test(url.pathname)) return saved;
    const fresh = fetch(e.request).then(r => { if (r.ok) cache.put(e.request, r.clone()); return r; });
    if (!saved) return fresh;
    e.waitUntil(fresh.catch(() => {}));
    return Promise.race([fresh.catch(() => saved), new Promise(done => setTimeout(done, 3000, saved))]);
  })()))());
});
