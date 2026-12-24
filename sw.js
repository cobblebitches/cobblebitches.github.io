// Copia de la página en el celular: abre al instante la próxima vez y la guía se lee aunque se corte el internet.
// La versión y la lista las pone tools/build_publicar.js. Con cada publicación nueva se borra la copia anterior.
const VERSION = 'c0ceb233';
const NUCLEO = ["./","config.js?v=c0ceb233","css/app.css?v=c0ceb233","css/tokens.css?v=c0ceb233","js/api.js?v=c0ceb233","js/app.js?v=c0ceb233","js/arranque.js?v=c0ceb233","js/borrador.js?v=c0ceb233","js/buscador.js?v=c0ceb233","js/calendario.js?v=c0ceb233","js/datos.js?v=c0ceb233","js/equipo.js?v=c0ceb233","js/extras.js?v=c0ceb233","js/fondos.js?v=c0ceb233","js/guia.js?v=c0ceb233","js/inicio.js?v=c0ceb233","js/llave.js?v=c0ceb233","js/llaves.js?v=c0ceb233","js/logica.js?v=c0ceb233","js/piezas.js?v=c0ceb233","js/reglas.js?v=c0ceb233","js/servidor.js?v=c0ceb233","js/tiempo.js?v=c0ceb233","js/torneos.js?v=c0ceb233","js/ui.js?v=c0ceb233","js/wikis-datos.js?v=c0ceb233","js/wikis.js?v=c0ceb233","fonts/Monocraft.woff2","img/items.png","img/icono-32.png"];
const COPIA = 'cb-pagina-' + VERSION;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(COPIA).then((c) => c.addAll(NUCLEO)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('cb-pagina-') && k !== COPIA).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

const guardar = (pedido, r) => { if (r.ok && r.type === 'basic') { const copia = r.clone(); caches.open(COPIA).then((c) => c.put(pedido, copia)).catch(() => { /* sin espacio */ }); } return r; };

// La página y su configuración: siempre la de internet; la copia solo si no responde.
async function primeroInternet(pedido, clave) {
  const red = fetch(pedido).then((r) => guardar(clave, r));
  red.catch(() => { /* se resuelve abajo */ });
  const copia = await caches.match(clave);
  if (!copia) return red;
  return Promise.race([red.catch(() => copia), new Promise((si) => setTimeout(() => si(copia.clone()), 3000))]);
}
// Lo demás lleva la versión en la dirección o se borra con ella: la copia manda.
const primeroCopia = async (pedido) => (await caches.match(pedido)) || fetch(pedido).then((r) => guardar(pedido, r));

self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return; // los datos del torneo van directo al servidor
  if (e.request.mode === 'navigate') e.respondWith(primeroInternet(e.request, './'));
  else if (u.pathname.endsWith('/config.js') && !u.search) e.respondWith(primeroInternet(e.request, e.request));
  else if (/\/(js|css|img|fonts)\//.test(u.pathname) || u.search) e.respondWith(primeroCopia(e.request));
});
