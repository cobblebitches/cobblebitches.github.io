// Arranque: rutas, fondo de capturas, menú y manejo de errores.
import { crearApi } from './api.js?v=df5da587';
import { h, icono, cargando, vacio, boton, dialogo } from './ui.js?v=df5da587';
import { limpiarBorradores } from './borrador.js?v=df5da587';
import { hace } from './tiempo.js?v=df5da587';
import { fondo as datosFondo, urlFondo, srcsetFondo } from './fondos.js?v=df5da587';
import { paginaInicio, paginaTorneo, paginaHistorial, paginaRoad, paginaReglas, paginaServer, paginaPrivacidad, paginaNoEncontrada } from './paginas.js?v=df5da587';
import { paginaInscripcion } from './inscripcion.js?v=df5da587';
import { paginaAdmin } from './admin.js?v=df5da587';
import { guardarLlave } from './llave.js?v=df5da587';

const config = Object.assign({ DISCORD: 'https://discord.gg/SNbsVQajBe' }, window.CB_CONFIG || {});
const main = document.getElementById('contenido');
const capaFondo = document.querySelector('.fondo');
let limpiezas = [];
let rutaActual = null;
let turno = 0;
let yaNavego = false; // en la primera carga no se mueve el foco: no hubo navegación que anunciar
let claveFondo = null;
let pase = null;
let lecturas = []; // lo que muestra la página actual, para mantenerlo al día

const ctx = {
  api: crearApi(config, () => pintarAntiguedad()),
  config,
  indice: window.Logica.indiceEspecies(window.CB_ESPECIES),
  alSalir: (fn) => limpiezas.push(fn),
  navegar(hash) { if (location.hash === hash) render(true); else location.hash = hash; },
  recargar() { render(true); },
  fondo: ponerFondo,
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
};

// ---------- Al día ----------
const CADA = 45000;
const VIEJO = 5 * 60000;
const barraVieja = h('div', { class: 'datos-viejos', role: 'status', hidden: true });
document.body.append(barraVieja);

function pintarAntiguedad() {
  const ms = Math.max(0, ...lecturas.map((x) => ctx.api.antiguedad(x.accion, x.params)));
  barraVieja.hidden = ms < VIEJO;
  if (ms >= VIEJO) barraVieja.textContent = `Datos de ${hace(Date.now() - ms)}. ${navigator.onLine === false ? 'No tienes conexión.' : 'Buscando lo último.'}`;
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

// ---------- Fondo con las capturas del server ----------
function ponerFondo(slugs, opciones = {}) {
  const lista = Array.isArray(slugs) ? slugs : [slugs];
  const clave = lista.join(',') + (opciones.inicio ? '|inicio' : '');
  capaFondo.classList.toggle('inicio', Boolean(opciones.inicio));
  if (clave === claveFondo) return;
  claveFondo = clave;
  clearInterval(pase);
  let i = 0;
  const mostrar = (slug) => {
    const f = datosFondo(slug);
    const img = new Image();
    img.alt = '';
    img.decoding = 'async';
    // Fuera del inicio la captura va muy oscurecida: en celular alcanza la mediana.
    img.sizes = opciones.inicio ? '100vw' : '(max-width: 700px) 50vw, 100vw';
    img.srcset = srcsetFondo(f.slug);
    img.src = urlFondo(f.slug, 1920);
    img.style.objectPosition = f.foco;
    img.addEventListener('load', () => {
      if (clave !== claveFondo) { img.remove(); return; }
      capaFondo.querySelectorAll('img.visible').forEach((v) => { v.classList.remove('visible'); setTimeout(() => v.remove(), 900); });
      requestAnimationFrame(() => img.classList.add('visible'));
      document.querySelectorAll('[data-pie-foto]').forEach((el) => { el.textContent = f.nombre; });
    }, { once: true });
    capaFondo.append(img);
  };
  mostrar(lista[0]);
  const ahorro = navigator.connection && navigator.connection.saveData;
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (lista.length > 1 && !ahorro && !reducido) {
    pase = setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      i = (i + 1) % lista.length;
      mostrar(lista[i]);
    }, 12000);
  }
}

// ---------- Rutas ----------
const partes = () => location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);

// Enlace personal (#/t/ID/mi-enlace/NICK/CLAVE): guarda el acceso y quita la clave de la barra y del historial.
function abrirEnlacePersonal(p) {
  let id;
  try { id = decodeURIComponent(p[1]); } catch (e) { return; }
  if (guardarLlave(id, p[3] || '', p[4] || '')) {
    try { sessionStorage.setItem('cb-editar', id); } catch (e) { /* sin almacenamiento */ }
  }
  history.replaceState(null, '', `#/t/${p[1]}/disponibilidad`);
}

function marcarNav(p) {
  const seccion = !p.length || p[0] === 't' ? 'torneos' : p[0];
  document.querySelectorAll('.nav a[data-seccion]').forEach((a) => {
    if (a.dataset.seccion === seccion) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  cerrarMenu();
}

function paginaError(e) {
  const sinConfig = e.codigo === 'config';
  return h('div', { class: 'contenedor seccion' }, vacio(sinConfig ? 'info' : 'alerta',
    sinConfig ? 'La página todavía no está conectada' : 'No se pudo cargar',
    e.message,
    h('div', { class: 'fila' }, boton('Reintentar', { clase: 'boton-primario', icono: 'recargar', alPulsar: () => render(true) }), boton('Ir al Discord', { href: config.DISCORD, externo: true }))));
}

async function render(forzado, reintento) {
  const mio = ++turno;
  limpiezas.forEach((fn) => { try { fn(); } catch (e) { /* nada */ } });
  limpiezas = [];
  ctx.editando = false;
  ctx.sinGuardar = null;
  lecturas = [];
  if (partes()[0] === 't' && partes()[2] === 'mi-enlace') abrirEnlacePersonal(partes());
  const p = partes();
  const ruta = p.slice(0, 2).join('/');
  const cambioDePagina = ruta !== rutaActual;
  rutaActual = ruta;
  marcarNav(p);
  const indicador = setTimeout(() => { if (mio === turno && cambioDePagina) main.replaceChildren(cargando()); }, 180);
  let el;
  try {
    if (!p.length) el = await paginaInicio(ctx);
    else if (p[0] === 't' && p[1]) el = p[2] === 'inscribirme' ? await paginaInscripcion(ctx, decodeURIComponent(p[1])) : await paginaTorneo(ctx, decodeURIComponent(p[1]), p[2]);
    else if (p[0] === 'historial') el = await paginaHistorial(ctx);
    else if (p[0] === 'road') el = await paginaRoad(ctx, p[1]);
    else if (p[0] === 'reglas') el = await paginaReglas(ctx);
    else if (p[0] === 'server') el = await paginaServer(ctx);
    else if (p[0] === 'privacidad') el = await paginaPrivacidad(ctx);
    else if (p[0] === 'admin') el = await paginaAdmin(ctx, p.slice(1));
    else el = await paginaNoEncontrada(ctx);
  } catch (e) {
    // Un error al dibujar puede venir de una copia dañada: se borran las copias y se pide todo de nuevo, una vez.
    if (!e.codigo && !reintento && mio === turno) { clearTimeout(indicador); ctx.api.olvidar(); render(forzado, true); return; }
    el = e.codigo === 'no-existe' ? await paginaNoEncontrada(ctx) : paginaError(e);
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
  if (!cambioDePagina && window.scrollY !== alto) window.scrollTo(0, alto);
  const h1 = main.querySelector('h1');
  document.title = h1 && p.length ? `${h1.textContent} | Torneos Cobblebitches` : 'Torneos Cobblebitches';
  if (cambioDePagina && !forzado) {
    window.scrollTo(0, 0);
    if (h1 && yaNavego) { h1.tabIndex = -1; h1.focus({ preventScroll: true }); }
  }
  yaNavego = true;
  pintarAntiguedad();
}

// ---------- Menú móvil ----------
const nav = document.querySelector('.nav');
const botonMenu = document.querySelector('.menu-boton');
function cerrarMenu() {
  nav.classList.remove('abierto');
  botonMenu.setAttribute('aria-expanded', 'false');
}
botonMenu.append(icono('menu'));
botonMenu.addEventListener('click', () => {
  const abierto = nav.classList.toggle('abierto');
  botonMenu.setAttribute('aria-expanded', String(abierto));
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrarMenu(); });
document.querySelectorAll('[data-icono]').forEach((el) => el.prepend(icono(el.dataset.icono)));
document.querySelectorAll('a[data-discord]').forEach((a) => { a.href = config.DISCORD; });

// ---------- Vista previa ----------
if (window.CB_DEMO) {
  document.body.prepend(h('div', { class: 'demo-banner', role: 'note' }, h('div', { class: 'contenedor' },
    h('span', null, 'Vista previa con datos de prueba: nada se guarda en tu Google Sheet. Contraseña de admin: ', h('b', null, window.CB_DEMO.password)),
    h('button', { type: 'button', onclick: () => { window.CB_DEMO.reiniciar(); location.hash = '#/'; location.reload(); } }, 'Reiniciar demo'))));
}

// Al apuntar o tocar un torneo se piden sus datos antes de que se abra.
function adelantarEnlace(e) {
  const a = e.target.closest && e.target.closest('a[href^="#/t/"]');
  if (!a) return;
  try { ctx.api.adelantar('torneo', { id: decodeURIComponent(a.getAttribute('href').split('/')[2]) }); } catch (err) { /* enlace raro */ }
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

limpiarBorradores();
window.addEventListener('hashchange', () => render(false));
render(false);
