// Busca sempre a versão nova; sem internet (ou internet lenta), abre a última guardada.
const CAIXA = 'caixa-de1tudo';
const ARQUIVOS = ['PDV-Loja.html', 'manifest.webmanifest', 'icone-192.png', 'icone-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CAIXA).then(c => c.addAll(ARQUIVOS.map(a => new Request(a, {cache:'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CAIXA);
    const nova = fetch(e.request.url, {cache:'no-cache'}).then(async r => { if (r.ok) await c.put(u.pathname, r.clone()); return r; });
    e.waitUntil(nova.catch(() => {}));
    const guardada = await c.match(u.pathname);
    if (!guardada) return nova;
    const demora = new Promise(ok => setTimeout(() => ok(guardada), 4000));
    return Promise.race([nova.then(r => r.ok ? r : guardada, () => guardada), demora]);
  })());
});
