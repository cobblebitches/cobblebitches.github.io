// Arranque: rutas, carga de cada página cuando se necesita, barra de ranuras y manejo de errores.
import { crearApi } from './api.js?v=fe852b90';
import { h, icono, cargando, vacio, boton, dialogo } from './ui.js?v=fe852b90';
import { limpiarBorradores } from './borrador.js?v=fe852b90';
import { hace } from './tiempo.js?v=fe852b90';
import { guardarLlave } from './llave.js?v=fe852b90';
import { cabecera } from './piezas.js?v=fe852b90';
import { tr, RAIZ, irAIdioma } from './idioma.js?v=fe852b90';

// Si el navegador guardó la página anterior (sin esta barra), se pide la nueva una sola vez.
if (!document.querySelector('.ranuras')) {
  if (!location.search.includes('nueva')) location.replace(`${location.pathname}?nueva${location.hash}`);
  throw new Error('Página anterior: se vuelve a cargar.');
}

// En pantalla, los mismos nombres que se ven dentro del server.
Object.assign(window.Logica.GIMMICKS, { mega: 'Mega', z: 'Z-Move', tera: 'Tera', dinamax: 'Dynamax' });
Object.assign(window.Logica.NOMBRE_TIPO, { fuego: 'Fire', agua: 'Water', planta: 'Grass', electrico: 'Electric', hielo: 'Ice', lucha: 'Fighting', veneno: 'Poison', tierra: 'Ground', volador: 'Flying', psiquico: 'Psychic', bicho: 'Bug', roca: 'Rock', fantasma: 'Ghost', dragon: 'Dragon', siniestro: 'Dark', acero: 'Steel', hada: 'Fairy', astral: 'Stellar' });

const config = Object.assign({ DISCORD: 'https://discord.gg/SNbsVQajBe' }, window.CB_CONFIG || {});
const main = document.getElementById('contenido');
const portada = main.querySelector('.portada'); // viene escrita en index.html: se ve antes que cualquier script
const TITULO = document.title; // el de la portada, escrito en index.html
let limpiezas = [];
let paginaActual = null;
let turno = 0;
let yaNavego = false; // en la primera carga no se mueve el foco: no hubo navegación que anunciar
let yaOlvide = false;
let lecturas = []; // lo que muestra la página actual, para mantenerlo al día

const ctx = {
  api: crearApi(config, () => pintarAntiguedad()),
  config,
  portada,
  indice: null, // especies: se cargan solo en las páginas que muestran equipos
  alSalir: (fn) => limpiezas.push(fn),
  navegar(hash) { if (location.hash === hash) render(true); else location.hash = hash; },
  recargar() { render(true); },
  sinGuardar: null, // función que dice si hay cambios sin guardar (editor del admin)
  editando: false, // mientras alguien edita, lo nuevo del servidor no le repinta la página
  // Datos para una página: al instante si ya se vieron, y se repinta sola si cambiaron.
  leer(accion, params) {
    const mio = turno;
    if (!lecturas.some((x) => x.accion === accion)) lecturas.push({ accion, params });
    // Si justo está escribiendo, el cambio espera a que termine en vez de perderse.
    const repintar = () => { if (mio !== turno) return; if (ocupado()) setTimeout(repintar, 3000); else render(true); };
    return ctx.api.leer(accion, params, repintar);
  },
  // Lo mismo, para una página que ya se está viendo: rellena su parte cuando lleguen los datos.
  vivo(accion, params, pintar, alFallar) {
    const mio = turno;
    ctx.leer(accion, params).then((d) => { if (mio === turno) pintar(d); }).catch((e) => {
      if (mio !== turno) return;
      // Un error al dibujar puede venir de una copia dañada: se borra y se pide de nuevo, una vez.
      if (!e.codigo && !yaOlvide) { yaOlvide = true; ctx.api.olvidar(); render(true); return; }
      if (!e.codigo) console.error(e);
      alFallar(e);
    });
  },
  cargarIndice,
};

let pedidoIndice = null;
function cargarIndice() {
  if (!pedidoIndice) {
    pedidoIndice = (window.CB_ESPECIES ? Promise.resolve() : cargarScript('js/especies.js?v=fe852b90')).then(() => { ctx.indice = window.Logica.indiceEspecies(window.CB_ESPECIES); return ctx.indice; });
    pedidoIndice.catch(() => { pedidoIndice = null; });
  }
  return pedidoIndice;
}
function cargarScript(src) {
  return new Promise((si, no) => {
    const falla = () => { const e = new Error('No se pudo cargar una parte de la página. Revisa tu internet e inténtalo otra vez.'); e.codigo = 'red'; no(e); };
    document.head.append(h('script', { src: RAIZ + src, onload: si, onerror: falla }));
  });
}

// ---------- Al día ----------
const CADA = 45000;
const VIEJO = 5 * 60000;
const barraVieja = h('div', { class: 'datos-viejos', role: 'status', hidden: true });
document.body.append(barraVieja);

function pintarAntiguedad() {
  const ms = Math.max(0, ...lecturas.map((x) => ctx.api.antiguedad(x.accion, x.params)));
  barraVieja.hidden = ms < VIEJO;
  if (ms >= VIEJO) barraVieja.textContent = tr(`Datos de ${hace(Date.now() - ms)}. ${navigator.onLine === false ? 'No tienes conexión.' : 'Buscando lo último.'}`);
}

// Al volver a la app y cada 45 segundos. Si algo cambió, la página se repinta sola.
function refrescar() {
  if (document.visibilityState !== 'visible') return;
  pintarAntiguedad();
  if (!ocupado()) lecturas.forEach((x) => ctx.leer(x.accion, x.params).catch(() => { /* se reintenta en la próxima vuelta */ }));
}
setInterval(refrescar, CADA);
document.addEventListener('visibilitychange', refrescar);
window.addEventListener('online', refrescar);

function ocupado() {
  if (ctx.editando || document.querySelector('dialog[open]')) return true;
  const a = document.activeElement;
  return Boolean(a && main.contains(a) && /^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName));
}

// ---------- Rutas ----------
const partes = () => location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
// Si se cortó el internet a mitad, el navegador recuerda el módulo como fallido: hay que recargar.
const parte = (cargar) => () => cargar().catch((e) => { throw Object.assign(new Error('No se pudo cargar esta parte de la página. Revisa tu internet e inténtalo otra vez.', { cause: e }), { codigo: 'modulo' }); });
const inicio = parte(() => import('./inicio.js?v=fe852b90'));
const torneos = parte(() => import('./torneos.js?v=fe852b90'));
const servidor = parte(() => import('./servidor.js?v=fe852b90'));
const novedades = parte(() => import('./novedades.js?v=fe852b90'));
const guia = parte(() => import('./guia.js?v=fe852b90'));
const wikis = parte(() => import('./wikis.js?v=fe852b90'));
const inscripcion = parte(() => import('./inscripcion.js?v=fe852b90'));
const panel = parte(() => import('./admin.js?v=fe852b90'));
const PAGINAS = {
  inicio: () => inicio().then((m) => m.paginaInicio(ctx)),
  server: (p) => servidor().then((m) => m.paginaServer(ctx, p[1])),
  entrar: () => servidor().then((m) => m.paginaEntrar(ctx)),
  novedades: (p) => novedades().then((m) => m.paginaNovedades(ctx, p[1])),
  guia: (p) => guia().then((m) => m.paginaGuia(ctx, p[1])),
  reglas: (p) => guia().then((m) => m.paginaReglas(ctx, p[1])),
  wikis: (p) => wikis().then((m) => m.paginaWikis(ctx, p[1])),
  privacidad: () => guia().then((m) => m.paginaPrivacidad(ctx)),
  torneos: () => torneos().then((m) => m.paginaTorneos(ctx)),
  historial: () => torneos().then((m) => m.paginaTorneos(ctx, 'historial')),
  road: (p) => torneos().then((m) => m.paginaTorneos(ctx, 'road', p[1])),
  t: async (p) => {
    let id;
    try { id = decodeURIComponent(p[1] || ''); } catch (e) { return noEncontrada(); }
    const [m] = await Promise.all([p[2] === 'inscribirme' ? inscripcion() : torneos(), cargarIndice()]);
    return p[2] === 'inscribirme' ? m.paginaInscripcion(ctx, id) : m.paginaTorneo(ctx, id, p[2]);
  },
  admin: async (p) => { const [m] = await Promise.all([panel(), cargarIndice()]); return m.paginaAdmin(ctx, p.slice(1)); },
};
// A qué ranura pertenece cada página, y cuáles son la misma página con otra parte a la vista.
const RANURA = { t: 'torneos', historial: 'torneos', road: 'torneos', reglas: 'guia' };
const nombrePagina = (p) => (!p.length ? 'inicio' : p[0] === 't' ? `t/${p[1]}${p[2] === 'inscribirme' ? '/inscribirme' : ''}` : p[0] === 'admin' ? p.slice(0, 3).join('/') : /^(torneos|historial|road)$/.test(p[0]) ? 'torneos' : p[0]);

// Enlace personal (#/t/ID/mi-enlace/NICK/CLAVE): guarda el acceso y quita la clave de la barra y del historial.
function abrirEnlacePersonal(p) {
  let id;
  try { id = decodeURIComponent(p[1]); } catch (e) { return; }
  if (guardarLlave(id, p[3] || '', p[4] || '')) {
    try { sessionStorage.setItem('cb-editar', id); } catch (e) { /* sin almacenamiento */ }
  }
  history.replaceState(null, '', `#/t/${p[1]}/disponibilidad`);
}

const ranuras = document.querySelector('.ranuras');
// Cada ranura mide lo que mide su palabra: el marco copia el sitio y el ancho de la elegida, y se vuelve a medir si cambian la letra o la pantalla.
function ponerMarco() {
  const a = ranuras.querySelector('[aria-current]');
  if (!a || !a.offsetWidth) return;
  const marco = ranuras.querySelector('.ranura-marco').style;
  marco.setProperty('--mx', a.offsetLeft + 'px'); marco.setProperty('--mw', a.offsetWidth + 'px'); marco.visibility = '';
}
if (window.ResizeObserver) { const mira = new ResizeObserver(ponerMarco); [ranuras, ...ranuras.querySelectorAll('a')].forEach((x) => mira.observe(x)); }
function marcarNav(p) {
  const seccion = RANURA[p[0]] || p[0] || 'inicio';
  const enlaces = [...ranuras.querySelectorAll('a')];
  enlaces.forEach((a) => { if (a.dataset.seccion === seccion) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  const i = enlaces.findIndex((a) => a.dataset.seccion === seccion);
  document.documentElement.classList.toggle('sin-marca', i < 0);
  ponerMarco();
  document.documentElement.dataset.ruta = p[0] || 'inicio';
  document.documentElement.classList.toggle('sin-ranuras', p[2] === 'inscribirme' || p[0] === 'admin');
}

// Mientras llegan los datos se ve la cabecera de la página, no una pantalla vacía.
const FOTO_ESPERA = { t: 'estadio-arriba', torneos: 'estadio-afuera', historial: 'estadio-afuera', road: 'estadio-afuera' };
function espera(p) {
  if (!FOTO_ESPERA[p[0]] || p[2] === 'inscribirme') return cargando();
  return h('div', null, cabecera(FOTO_ESPERA[p[0]], p[0] === 't' ? 'Torneo' : 'Torneos', 'Buscando los datos del torneo.'), h('div', { class: 'contenedor seccion' }, cargando()));
}

function paginaError(e) {
  const sinConfig = e.codigo === 'config';
  return h('div', { class: 'contenedor seccion' }, vacio(sinConfig ? 'info' : 'alerta',
    sinConfig ? 'La página todavía no está conectada' : 'No se pudo cargar',
    e.message,
    h('div', { class: 'fila' }, boton('Reintentar', { clase: 'boton-primario', icono: 'recargar', alPulsar: () => (e.codigo === 'modulo' ? location.reload() : render(true)) }), boton('Ir al Discord', { href: config.DISCORD, externo: true }))));
}
const noEncontrada = () => h('div', { class: 'contenedor seccion' }, vacio('alerta', 'Aquí no hay nada', 'Esa página no existe o el torneo se borró.', boton('Volver al inicio', { clase: 'boton-primario', href: '#/' }), 'h1'));

function titular(p) {
  const h1 = main.querySelector('h1');
  const parte = main.firstElementChild && main.firstElementChild.dataset.titulo;
  document.title = h1 && p.length ? `${parte ? tr(parte) + ' | ' : ''}${h1.textContent} | Cobblebitches` : TITULO;
  return h1;
}

// Baja hasta la parte de la página que pide la dirección (#/server/casino), o arriba si no pide ninguna.
function bajarA(ancla, suave) {
  const el = ancla && document.getElementById(ancla);
  if (el && main.contains(el)) el.scrollIntoView({ behavior: suave && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant', block: 'start' });
  return Boolean(el);
}

async function render(forzado, reintento) {
  if (partes()[0] === 't' && partes()[2] === 'mi-enlace') abrirEnlacePersonal(partes());
  const p = partes();
  const nombre = nombrePagina(p);
  const cambioDePagina = nombre !== paginaActual;
  const vista = main.firstElementChild;
  marcarNav(p);
  // La misma página con otra parte a la vista: no se vuelve a dibujar.
  if (!forzado && !cambioDePagina && vista && vista.cambiar && vista.cambiar(p)) {
    titular(p);
    bajarA(vista.dataset.ancla, true);
    return;
  }

  const mio = ++turno;
  limpiezas.forEach((fn) => { try { fn(); } catch (e) { /* nada */ } });
  limpiezas = [];
  ctx.editando = false;
  ctx.sinGuardar = null;
  lecturas = [];
  paginaActual = nombre;
  const esperar = () => { if (mio === turno && cambioDePagina) main.replaceChildren(espera(p)); };
  const indicador = yaNavego || !p.length ? setTimeout(esperar, 180) : esperar();
  let el;
  try {
    const pagina = Object.prototype.hasOwnProperty.call(PAGINAS, p[0] || 'inicio') ? PAGINAS[p[0] || 'inicio'] : null;
    el = pagina ? await pagina(p) : noEncontrada();
  } catch (e) {
    // Un error al dibujar puede venir de una copia dañada: se borran las copias y se pide todo de nuevo, una vez.
    if (!e.codigo && !reintento && mio === turno) { clearTimeout(indicador); ctx.api.olvidar(); render(forzado, true); return; }
    el = e.codigo === 'no-existe' ? noEncontrada() : paginaError(e);
    if (!e.codigo) console.error(e);
  }
  clearTimeout(indicador);
  if (mio !== turno) return;
  const alto = window.scrollY;
  const abiertos = cambioDePagina ? [] : [...main.querySelectorAll('details')].map((d) => d.open);
  el.classList.toggle('entra', cambioDePagina && yaNavego);
  main.replaceChildren(el);
  const nuevos = main.querySelectorAll('details');
  if (abiertos.length === nuevos.length) nuevos.forEach((d, i) => { d.open = abiertos[i]; });
  const h1 = titular(p);
  if (cambioDePagina && !forzado) {
    if (yaNavego || el.dataset.ancla) { window.scrollTo(0, 0); bajarA(el.dataset.ancla); }
    if (h1 && yaNavego) { h1.tabIndex = -1; h1.focus({ preventScroll: true }); }
  } else if (window.scrollY !== alto) window.scrollTo(0, alto);
  if (cambioDePagina) document.documentElement.classList.remove('barra-fija');
  yaNavego = true;
  requestAnimationFrame(() => document.documentElement.classList.add('lista')); // desde aquí, el marco se desliza
  pintarAntiguedad();
}

// ---------- Barra ----------
document.querySelectorAll('[data-icono]').forEach((el) => el.prepend(icono(el.dataset.icono)));
document.querySelectorAll('a[data-discord]').forEach((a) => { a.href = config.DISCORD; });
// Arriba la barra flota sobre la foto; al bajar se pone sólida.
const alBajar = () => document.documentElement.classList.toggle('barra-fija', window.scrollY > 24);
window.addEventListener('scroll', alBajar, { passive: true });

// El idioma se cambia arriba o en el pie, y se queda en la misma página.
document.querySelector('.idioma select').addEventListener('change', (e) => irAIdioma(e.target.value));
document.querySelectorAll('.pie a[hreflang]').forEach((a) => a.addEventListener('click', (e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); irAIdioma(a.hreflang); }));

// ---------- Vista previa ----------
if (window.CB_DEMO) {
  document.body.prepend(h('div', { class: 'demo-banner', role: 'note' }, h('div', { class: 'contenedor' },
    h('span', null, 'Vista previa: los torneos son de prueba. Clave de admin: ', h('b', null, window.CB_DEMO.password)),
    h('button', { type: 'button', onclick: () => { window.CB_DEMO.reiniciar(); location.hash = '#/'; location.reload(); } }, 'Reiniciar'))));
}

// Al apuntar o tocar un enlace se pide lo que esa página va a necesitar, antes de que se abra.
const MODULO = { server: servidor, entrar: servidor, novedades, guia, reglas: guia, wikis, torneos, historial: torneos, road: torneos, t: torneos };
function adelantarEnlace(e) {
  const a = e.target.closest && e.target.closest('a[href^="#/"]');
  if (!a) return;
  const p = a.getAttribute('href').slice(2).split('/');
  if (MODULO[p[0]]) MODULO[p[0]]().catch(() => { /* se vuelve a pedir al entrar */ });
  if (p[0] === 't') try { ctx.api.adelantar('torneo', { id: decodeURIComponent(p[1]) }); cargarIndice().catch(() => {}); } catch (err) { /* enlace raro */ }
}
document.addEventListener('pointerenter', adelantarEnlace, { capture: true, passive: true });
document.addEventListener('touchstart', adelantarEnlace, { capture: true, passive: true });

// ---------- Cambios sin guardar ----------
document.addEventListener('click', async (e) => {
  const a = ctx.sinGuardar && e.target.closest && e.target.closest('a[href^="#"]');
  if (!a || !ctx.sinGuardar()) return;
  e.preventDefault();
  e.stopPropagation();
  const salir = await dialogo({
    titulo: 'Tienes cambios sin guardar', contenido: h('p', null, 'Si sales ahora, se pierde lo que escribiste.'),
    acciones: [{ texto: 'Salir sin guardar', clase: 'boton-discreto boton-peligro', valor: true }, { texto: 'Seguir editando', clase: 'boton-primario', valor: false }],
  });
  if (!salir) return;
  if (ctx.sinGuardar) ctx.sinGuardar(true); // descarta el borrador
  ctx.sinGuardar = null;
  ctx.navegar(a.getAttribute('href'));
}, true);
window.addEventListener('beforeunload', (e) => { if (ctx.sinGuardar && ctx.sinGuardar()) e.preventDefault(); });

// "Saltar al contenido" es un ancla: no debe cambiar de página.
document.querySelector('.saltar').addEventListener('click', (e) => { e.preventDefault(); main.focus(); });

limpiarBorradores();
window.addEventListener('hashchange', () => render(false));
render(false);

// Lo que no hace falta para ver la página, cuando ya está quieta.
const enCalma = window.requestIdleCallback || ((fn) => setTimeout(fn, 1500));
window.addEventListener('load', () => enCalma(() => import('./extras.js?v=fe852b90').then((m) => m.iniciar(ctx)).catch(() => { /* son adornos */ })), { once: true });
