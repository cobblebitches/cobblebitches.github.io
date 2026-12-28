// Copia de la página en el celular: abre al instante la próxima vez y la guía se lee aunque se corte el internet.
// La versión y la lista las pone tools/build_publicar.js. Con cada publicación nueva se borra la copia anterior.
const VERSION = 'caec52a5';
const NUCLEO = ["./","config.js?v=caec52a5","css/app.css?v=caec52a5","css/tokens.css?v=caec52a5","js/api.js?v=caec52a5","js/app.js?v=caec52a5","js/ar.js?v=caec52a5","js/arranque.js?v=caec52a5","js/borrador.js?v=caec52a5","js/buscador.js?v=caec52a5","js/calendario.js?v=caec52a5","js/cl.js?v=caec52a5","js/datos.js?v=caec52a5","js/en.js?v=caec52a5","js/equipo.js?v=caec52a5","js/extras.js?v=caec52a5","js/fondos.js?v=caec52a5","js/fr.js?v=caec52a5","js/guia.js?v=caec52a5","js/historia.js?v=caec52a5","js/idioma.js?v=caec52a5","js/inicio.js?v=caec52a5","js/llave.js?v=caec52a5","js/llaves.js?v=caec52a5","js/logica.js?v=caec52a5","js/novedades.js?v=caec52a5","js/pe.js?v=caec52a5","js/piezas.js?v=caec52a5","js/reglas.js?v=caec52a5","js/servidor.js?v=caec52a5","js/tiempo.js?v=caec52a5","js/torneos.js?v=caec52a5","js/ui.js?v=caec52a5","js/wikis-datos.js?v=caec52a5","js/wikis.js?v=caec52a5","fonts/Monocraft.woff2","img/items.png?v=caec52a5","img/icono-32.png"];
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
