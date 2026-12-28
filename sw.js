// Copia de la página en el celular: abre al instante la próxima vez y la guía se lee aunque se corte el internet.
// La versión y la lista las pone tools/build_publicar.js. Con cada publicación nueva se borra la copia anterior.
const VERSION = '45cbc4b5';
const NUCLEO = ["./","config.js?v=45cbc4b5","css/app.css?v=45cbc4b5","css/tokens.css?v=45cbc4b5","js/api.js?v=45cbc4b5","js/app.js?v=45cbc4b5","js/arranque.js?v=45cbc4b5","js/borrador.js?v=45cbc4b5","js/buscador.js?v=45cbc4b5","js/calendario.js?v=45cbc4b5","js/datos.js?v=45cbc4b5","js/equipo.js?v=45cbc4b5","js/extras.js?v=45cbc4b5","js/fondos.js?v=45cbc4b5","js/guia.js?v=45cbc4b5","js/historia.js?v=45cbc4b5","js/idioma.js?v=45cbc4b5","js/inicio.js?v=45cbc4b5","js/llave.js?v=45cbc4b5","js/llaves.js?v=45cbc4b5","js/logica.js?v=45cbc4b5","js/novedades.js?v=45cbc4b5","js/piezas.js?v=45cbc4b5","js/reglas.js?v=45cbc4b5","js/servidor.js?v=45cbc4b5","js/tiempo.js?v=45cbc4b5","js/torneos.js?v=45cbc4b5","js/ui.js?v=45cbc4b5","js/wikis-datos.js?v=45cbc4b5","js/wikis.js?v=45cbc4b5","fonts/Monocraft.woff2","img/items.png?v=45cbc4b5","img/icono-32.png"];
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
