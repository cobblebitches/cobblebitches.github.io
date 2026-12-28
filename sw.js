// Copia de la página en el celular: abre al instante la próxima vez y la guía se lee aunque se corte el internet.
// La versión y la lista las pone tools/build_publicar.js. Con cada publicación nueva se borra la copia anterior.
const VERSION = 'fe049313';
const NUCLEO = ["./","config.js?v=fe049313","css/app.css?v=fe049313","css/tokens.css?v=fe049313","js/api.js?v=fe049313","js/app.js?v=fe049313","js/ar.js?v=fe049313","js/arranque.js?v=fe049313","js/borrador.js?v=fe049313","js/buscador.js?v=fe049313","js/calendario.js?v=fe049313","js/cl.js?v=fe049313","js/datos.js?v=fe049313","js/en.js?v=fe049313","js/equipo.js?v=fe049313","js/esp.js?v=fe049313","js/extras.js?v=fe049313","js/fondos.js?v=fe049313","js/fr.js?v=fe049313","js/guia.js?v=fe049313","js/historia.js?v=fe049313","js/idioma.js?v=fe049313","js/inicio.js?v=fe049313","js/llave.js?v=fe049313","js/llaves.js?v=fe049313","js/logica.js?v=fe049313","js/novedades.js?v=fe049313","js/pe.js?v=fe049313","js/piezas.js?v=fe049313","js/reglas.js?v=fe049313","js/servidor.js?v=fe049313","js/tiempo.js?v=fe049313","js/torneos.js?v=fe049313","js/tx.js?v=fe049313","js/ui.js?v=fe049313","js/uk.js?v=fe049313","js/wikis-datos.js?v=fe049313","js/wikis.js?v=fe049313","fonts/Monocraft.woff2","img/items.png?v=fe049313","img/icono-32.png"];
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
