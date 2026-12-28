// Copia de la página en el celular: abre al instante la próxima vez y la guía se lee aunque se corte el internet.
// La versión y la lista las pone tools/build_publicar.js. Con cada publicación nueva se borra la copia anterior.
const VERSION = '0295735f';
const NUCLEO = ["./","config.js?v=0295735f","css/app.css?v=0295735f","css/tokens.css?v=0295735f","js/api.js?v=0295735f","js/app.js?v=0295735f","js/ar.js?v=0295735f","js/arranque.js?v=0295735f","js/borrador.js?v=0295735f","js/buscador.js?v=0295735f","js/calendario.js?v=0295735f","js/cl.js?v=0295735f","js/datos.js?v=0295735f","js/en.js?v=0295735f","js/equipo.js?v=0295735f","js/esp.js?v=0295735f","js/extras.js?v=0295735f","js/fondos.js?v=0295735f","js/fr.js?v=0295735f","js/guia.js?v=0295735f","js/historia.js?v=0295735f","js/idioma.js?v=0295735f","js/inicio.js?v=0295735f","js/llave.js?v=0295735f","js/llaves.js?v=0295735f","js/logica.js?v=0295735f","js/novedades.js?v=0295735f","js/pe.js?v=0295735f","js/piezas.js?v=0295735f","js/reglas.js?v=0295735f","js/servidor.js?v=0295735f","js/tiempo.js?v=0295735f","js/torneos.js?v=0295735f","js/tx.js?v=0295735f","js/ui.js?v=0295735f","js/uk.js?v=0295735f","js/wikis-datos.js?v=0295735f","js/wikis.js?v=0295735f","fonts/Monocraft.woff2","img/items.png?v=0295735f","img/icono-32.png"];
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
