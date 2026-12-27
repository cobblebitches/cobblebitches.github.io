// Copia de la página en el celular: abre al instante la próxima vez y la guía se lee aunque se corte el internet.
// La versión y la lista las pone tools/build_publicar.js. Con cada publicación nueva se borra la copia anterior.
const VERSION = 'ba0f9ff8';
const NUCLEO = ["./","config.js?v=ba0f9ff8","css/app.css?v=ba0f9ff8","css/tokens.css?v=ba0f9ff8","js/api.js?v=ba0f9ff8","js/app.js?v=ba0f9ff8","js/arranque.js?v=ba0f9ff8","js/borrador.js?v=ba0f9ff8","js/buscador.js?v=ba0f9ff8","js/calendario.js?v=ba0f9ff8","js/datos.js?v=ba0f9ff8","js/equipo.js?v=ba0f9ff8","js/extras.js?v=ba0f9ff8","js/fondos.js?v=ba0f9ff8","js/guia.js?v=ba0f9ff8","js/idioma.js?v=ba0f9ff8","js/inicio.js?v=ba0f9ff8","js/llave.js?v=ba0f9ff8","js/llaves.js?v=ba0f9ff8","js/logica.js?v=ba0f9ff8","js/piezas.js?v=ba0f9ff8","js/reglas.js?v=ba0f9ff8","js/servidor.js?v=ba0f9ff8","js/tiempo.js?v=ba0f9ff8","js/torneos.js?v=ba0f9ff8","js/ui.js?v=ba0f9ff8","js/wikis-datos.js?v=ba0f9ff8","js/wikis.js?v=ba0f9ff8","fonts/Monocraft.woff2","img/items.png?v=ba0f9ff8","img/icono-32.png"];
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
  if (e.request.mode === 'navigate') e.respondWith(primeroInternet(e.request, u.pathname));
  else if (u.pathname.endsWith('/config.js') && !u.search) e.respondWith(primeroInternet(e.request, e.request));
  else if (/\/(js|css|img|fonts)\//.test(u.pathname) || u.search) e.respondWith(primeroCopia(e.request));
});
