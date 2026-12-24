// Copia de la página en el celular: abre al instante la próxima vez y la guía se lee aunque se corte el internet.
// La versión y la lista las pone tools/build_publicar.js. Con cada publicación nueva se borra la copia anterior.
const VERSION = 'b1c83dfd';
const NUCLEO = ["./","config.js?v=b1c83dfd","css/app.css?v=b1c83dfd","css/tokens.css?v=b1c83dfd","js/api.js?v=b1c83dfd","js/app.js?v=b1c83dfd","js/arranque.js?v=b1c83dfd","js/borrador.js?v=b1c83dfd","js/calendario.js?v=b1c83dfd","js/datos.js?v=b1c83dfd","js/equipo.js?v=b1c83dfd","js/extras.js?v=b1c83dfd","js/fondos.js?v=b1c83dfd","js/guia.js?v=b1c83dfd","js/inicio.js?v=b1c83dfd","js/llave.js?v=b1c83dfd","js/llaves.js?v=b1c83dfd","js/logica.js?v=b1c83dfd","js/piezas.js?v=b1c83dfd","js/reglas.js?v=b1c83dfd","js/servidor.js?v=b1c83dfd","js/tiempo.js?v=b1c83dfd","js/torneos.js?v=b1c83dfd","js/ui.js?v=b1c83dfd","fonts/Monocraft.woff2","img/items.png","img/icono-32.png"];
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
