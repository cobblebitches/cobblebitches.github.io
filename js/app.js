// Arranque: rutas, fondo de capturas, menú y manejo de errores.
import { crearApi } from './api.js';
import { h, icono, cargando, vacio, boton } from './ui.js';
import { fondo as datosFondo, urlFondo, srcsetFondo } from './fondos.js';
import { paginaInicio, paginaTorneo, paginaHistorial, paginaRoad, paginaServer, paginaNoEncontrada } from './paginas.js';
import { paginaInscripcion } from './inscripcion.js';
import { paginaAdmin } from './admin.js';

const config = Object.assign({ DISCORD: 'https://discord.gg/SNbsVQajBe' }, window.CB_CONFIG || {});
const main = document.getElementById('contenido');
const capaFondo = document.querySelector('.fondo');
let limpiezas = [];
let rutaActual = null;
let turno = 0;
let yaNavego = false; // en la primera carga no se mueve el foco: no hubo navegación que anunciar
let claveFondo = null;
let pase = null;

const ctx = {
  api: crearApi(config),
  config,
  indice: window.Logica.indiceEspecies(window.CB_ESPECIES),
  alSalir: (fn) => limpiezas.push(fn),
  navegar(hash) { if (location.hash === hash) render(true); else location.hash = hash; },
  recargar() { render(true); },
  fondo: ponerFondo,
};

// ---------- Fondo con las capturas del server ----------
function ponerFondo(slugs, opciones = {}) {
  const lista = Array.isArray(slugs) ? slugs : [slugs];
  const clave = lista.join(',') + (opciones.inicio ? '|inicio' : '');
  capaFondo.classList.toggle('inicio', Boolean(opciones.inicio));
  if (clave === claveFondo) return;
  claveFondo = clave;
  clearInterval(pase);
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  capaFondo.classList.toggle('pase', Boolean(opciones.pase) && !reducido);
  let i = 0;
  const mostrar = (slug) => {
    const f = datosFondo(slug);
    const img = new Image();
    img.alt = '';
    img.decoding = 'async';
    img.sizes = '100vw';
    img.srcset = srcsetFondo(f.slug);
    img.src = urlFondo(f.slug, 1920);
    img.style.objectPosition = f.foco;
    img.addEventListener('load', () => {
      if (clave !== claveFondo) { img.remove(); return; }
      capaFondo.querySelectorAll('img.visible').forEach((v) => { v.classList.remove('visible'); setTimeout(() => v.remove(), 1400); });
      requestAnimationFrame(() => img.classList.add('visible'));
      document.querySelectorAll('[data-pie-foto]').forEach((el) => { el.textContent = f.nombre; });
    }, { once: true });
    capaFondo.append(img);
  };
  mostrar(lista[0]);
  if (lista.length > 1) {
    pase = setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      i = (i + 1) % lista.length;
      mostrar(lista[i]);
    }, reducido ? 12000 : 7000);
  }
}

// ---------- Rutas ----------
const partes = () => location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);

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

async function render(forzado) {
  const mio = ++turno;
  limpiezas.forEach((fn) => { try { fn(); } catch (e) { /* nada */ } });
  limpiezas = [];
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
    else if (p[0] === 'server') el = await paginaServer(ctx);
    else if (p[0] === 'admin') el = await paginaAdmin(ctx, p.slice(1));
    else el = await paginaNoEncontrada(ctx);
  } catch (e) {
    el = e.codigo === 'no-existe' ? await paginaNoEncontrada(ctx) : paginaError(e);
    if (!e.codigo) console.error(e);
  }
  clearTimeout(indicador);
  if (mio !== turno) return;
  main.replaceChildren(el);
  const h1 = main.querySelector('h1');
  document.title = h1 && h1.textContent !== 'Torneos Cobblebitches' ? `${h1.textContent} | Torneos Cobblebitches` : 'Torneos Cobblebitches';
  if (cambioDePagina && !forzado) {
    window.scrollTo(0, 0);
    if (h1 && yaNavego) { h1.tabIndex = -1; h1.focus({ preventScroll: true }); }
  }
  yaNavego = true;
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

window.addEventListener('hashchange', () => render(false));
render(false);
