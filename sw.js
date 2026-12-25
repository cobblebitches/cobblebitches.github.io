// Copia de la página en el celular: abre al instante la próxima vez y la guía se lee aunque se corte el internet.
// La versión y la lista las pone tools/build_publicar.js. Con cada publicación nueva se borra la copia anterior.
const VERSION = '8e547b28';
const NUCLEO = ["./","config.js?v=8e547b28","css/app.css?v=8e547b28","css/tokens.css?v=8e547b28","js/api.js?v=8e547b28","js/app.js?v=8e547b28","js/arranque.js?v=8e547b28","js/borrador.js?v=8e547b28","js/buscador.js?v=8e547b28","js/calendario.js?v=8e547b28","js/datos.js?v=8e547b28","js/equipo.js?v=8e547b28","js/extras.js?v=8e547b28","js/fondos.js?v=8e547b28","js/guia.js?v=8e547b28","js/inicio.js?v=8e547b28","js/llave.js?v=8e547b28","js/llaves.js?v=8e547b28","js/logica.js?v=8e547b28","js/piezas.js?v=8e547b28","js/reglas.js?v=8e547b28","js/servidor.js?v=8e547b28","js/tiempo.js?v=8e547b28","js/torneos.js?v=8e547b28","js/ui.js?v=8e547b28","js/wikis-datos.js?v=8e547b28","js/wikis.js?v=8e547b28","fonts/Monocraft.woff2","img/items.png?v=8e547b28","img/icono-32.png"];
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
