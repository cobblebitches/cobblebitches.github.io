// Copia de la página en el celular: abre al instante la próxima vez y la guía se lee aunque se corte el internet.
// La versión y la lista las pone tools/build_publicar.js. Con cada publicación nueva se borra la copia anterior.
const VERSION = 'fe852b90';
const NUCLEO = ["./","config.js?v=fe852b90","css/app.css?v=fe852b90","css/tokens.css?v=fe852b90","js/api.js?v=fe852b90","js/app.js?v=fe852b90","js/arranque.js?v=fe852b90","js/borrador.js?v=fe852b90","js/buscador.js?v=fe852b90","js/calendario.js?v=fe852b90","js/datos.js?v=fe852b90","js/equipo.js?v=fe852b90","js/extras.js?v=fe852b90","js/fondos.js?v=fe852b90","js/guia.js?v=fe852b90","js/historia.js?v=fe852b90","js/idioma.js?v=fe852b90","js/inicio.js?v=fe852b90","js/llave.js?v=fe852b90","js/llaves.js?v=fe852b90","js/logica.js?v=fe852b90","js/novedades.js?v=fe852b90","js/piezas.js?v=fe852b90","js/reglas.js?v=fe852b90","js/servidor.js?v=fe852b90","js/tiempo.js?v=fe852b90","js/torneos.js?v=fe852b90","js/ui.js?v=fe852b90","js/wikis-datos.js?v=fe852b90","js/wikis.js?v=fe852b90","fonts/Monocraft.woff2","img/items.png?v=fe852b90","img/icono-32.png"];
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
