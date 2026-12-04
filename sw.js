// Mi agenda: genera los archivos de calendario (.ics) desde esta misma página.
// El iPhone solo agrega eventos al Calendario cuando vienen de una dirección https real
// con tipo text/calendar; los enlaces data: ya no los abre. La app navega a
// cal/<nombre>.ics?d=<evento en base64url> y este service worker responde con el archivo.
const BASE = new URL('./', self.location).pathname;
const CACHE = 'mi-agenda-v2';
const APP = ['./', 'index.html', 'icon.png'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(APP)).catch(() => {}));
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

function leerB64(s) {
  s = s.replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  const bin = atob(s);
  return new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0)));
}

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.origin !== self.location.origin || e.request.method !== 'GET') return;

  if (u.pathname.startsWith(BASE + 'cal/') && u.pathname.endsWith('.ics')) {
    let txt = '';
    try { txt = leerB64(u.searchParams.get('d') || ''); } catch (err) { txt = ''; }
    if (!txt.startsWith('BEGIN:VCALENDAR')) {
      e.respondWith(Response.redirect(BASE, 302));
      return;
    }
    const nombre = u.pathname.slice(u.pathname.lastIndexOf('/') + 1).replace(/[^a-z0-9.-]/gi, '') || 'evento.ics';
    e.respondWith(new Response(txt, { headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': `inline; filename="${nombre}"`,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff'
    } }));
    return;
  }

  // La app en sí: primero internet (para tener siempre la última versión), si no hay, la copia guardada.
  if (APP.some(p => u.pathname === new URL(p, self.registration.scope).pathname)) {
    e.respondWith(fetch(e.request).then(r => {
      if (r.ok) { const c = r.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true })));
  }
});
