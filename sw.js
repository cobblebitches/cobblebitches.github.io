// Copia de la página en el celular: abre al instante la próxima vez y la guía se lee aunque se corte el internet.
// La versión y la lista las pone tools/build_publicar.js. Con cada publicación nueva se borra la copia anterior.
const VERSION = 'c94c3c4f';
const NUCLEO = ["./","config.js?v=c94c3c4f","css/app.css?v=c94c3c4f","css/tokens.css?v=c94c3c4f","js/api.js?v=c94c3c4f","js/app.js?v=c94c3c4f","js/ar.js?v=c94c3c4f","js/arranque.js?v=c94c3c4f","js/borrador.js?v=c94c3c4f","js/buscador.js?v=c94c3c4f","js/calendario.js?v=c94c3c4f","js/cl.js?v=c94c3c4f","js/datos.js?v=c94c3c4f","js/en.js?v=c94c3c4f","js/equipo.js?v=c94c3c4f","js/esp.js?v=c94c3c4f","js/extras.js?v=c94c3c4f","js/fondos.js?v=c94c3c4f","js/fr.js?v=c94c3c4f","js/guia.js?v=c94c3c4f","js/historia.js?v=c94c3c4f","js/idioma.js?v=c94c3c4f","js/inicio.js?v=c94c3c4f","js/llave.js?v=c94c3c4f","js/llaves.js?v=c94c3c4f","js/logica.js?v=c94c3c4f","js/novedades.js?v=c94c3c4f","js/pe.js?v=c94c3c4f","js/piezas.js?v=c94c3c4f","js/reglas.js?v=c94c3c4f","js/servidor.js?v=c94c3c4f","js/tiempo.js?v=c94c3c4f","js/torneos.js?v=c94c3c4f","js/tx.js?v=c94c3c4f","js/ui.js?v=c94c3c4f","js/uk.js?v=c94c3c4f","js/wikis-datos.js?v=c94c3c4f","js/wikis.js?v=c94c3c4f","fonts/Monocraft.woff2","img/items.png?v=c94c3c4f","img/icono-32.png"];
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
