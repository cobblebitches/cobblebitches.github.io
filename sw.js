// Copia de la página en el celular: abre al instante la próxima vez y la guía se lee aunque se corte el internet.
// La versión y la lista las pone tools/build_publicar.js. Con cada publicación nueva se borra la copia anterior.
const VERSION = 'ffb0e76a';
const NUCLEO = ["./","config.js?v=ffb0e76a","css/app.css?v=ffb0e76a","css/tokens.css?v=ffb0e76a","js/api.js?v=ffb0e76a","js/app.js?v=ffb0e76a","js/arranque.js?v=ffb0e76a","js/borrador.js?v=ffb0e76a","js/buscador.js?v=ffb0e76a","js/calendario.js?v=ffb0e76a","js/datos.js?v=ffb0e76a","js/equipo.js?v=ffb0e76a","js/extras.js?v=ffb0e76a","js/fondos.js?v=ffb0e76a","js/guia.js?v=ffb0e76a","js/inicio.js?v=ffb0e76a","js/llave.js?v=ffb0e76a","js/llaves.js?v=ffb0e76a","js/logica.js?v=ffb0e76a","js/piezas.js?v=ffb0e76a","js/reglas.js?v=ffb0e76a","js/servidor.js?v=ffb0e76a","js/tiempo.js?v=ffb0e76a","js/torneos.js?v=ffb0e76a","js/ui.js?v=ffb0e76a","js/wikis-datos.js?v=ffb0e76a","js/wikis.js?v=ffb0e76a","fonts/Monocraft.woff2","img/items.png?v=ffb0e76a","img/icono-32.png"];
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
