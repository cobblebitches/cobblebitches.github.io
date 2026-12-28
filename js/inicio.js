// Inicio: qué es el server, el torneo en marcha, el cofre con todo lo que hay, cómo entrar, el campeón y quién lo lleva.
import { h, icono, boton, chipEstado } from './ui.js?v=fe049313';
import * as T from './tiempo.js?v=fe049313';
import { tr, trx } from './idioma.js?v=fe049313';
import { item, foto, seccion, cuandoTexto, mayuscula, enlaceTorneo, accionesTorneo, chipInscrito, cuantosVan, fechaTexto, tarjetaDueno, conexion, legendariosTomados } from './piezas.js?v=fe049313';
import { SERVER, COFRE, MITADES, COMANDOS, PASOS_ENTRAR, NOVEDADES, DUENO } from './datos.js?v=fe049313';

const L = window.Logica;

// ---------- El cofre: todo lo que hay en el server, en ranuras ----------
function cofre(ctx) {
  const total = String(COMANDOS.reduce((n, [, xs]) => n + xs.length, 0));
  const ranuras = COFRE.map((c) => {
    const n = c.n === 'todos' ? total : c.n;
    const fuera = c.href === 'discord';
    return h('li', null, h('a', { class: 'slot-cofre', href: fuera ? ctx.config.DISCORD : c.href, target: fuera ? '_blank' : null, rel: fuera ? 'noopener noreferrer' : null, 'data-tip': c.texto },
      h('span', { class: 'slot-cofre-item' }, item(c.item), n ? h('b', { 'aria-hidden': 'true' }, n) : null),
      h('span', { class: 'slot-cofre-nombre' }, c.nombre), h('span', { class: 'oculto-visual' }, `. ${n && c.de ? `${n} ${tr(c.de)}. ` : ''}${tr(c.texto)}`)));
  });
  const el = h('section', { class: 'cofre-zona', 'aria-labelledby': 'cofre-t' },
    foto('tienda', '', '(max-width: 700px) 320px, 100vw', { clase: 'cofre-foto' }),
    h('div', { class: 'contenedor' }, h('div', { class: 'cofre' }, h('h2', { id: 'cofre-t' }, 'Qué hay en el server'), h('ul', null, ranuras))));
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) globos(el, ctx);
  return el;
}

// Globo de ítem que sigue al mouse, como en el inventario. Solo repite lo que cuenta la página de destino.
function globos(zona, ctx) {
  const nombre = h('b');
  const texto = h('span');
  const globo = h('div', { class: 'globo', 'aria-hidden': 'true' }, nombre, texto);
  document.body.append(globo);
  ctx.alSalir(() => globo.remove());
  let actual = null;
  const mostrar = (a, x, y) => {
    if (a !== actual) { actual = a; globo.classList.toggle('visible', Boolean(a)); if (!a) return; nombre.textContent = a.querySelector('.slot-cofre-nombre').textContent; texto.textContent = a.dataset.tip; }
    if (!a) return;
    const w = globo.offsetWidth;
    const alto = globo.offsetHeight;
    globo.style.transform = `translate(${Math.round(Math.max(8, Math.min(innerWidth - w - 8, x + 18)))}px, ${Math.round(Math.max(8, Math.min(innerHeight - alto - 8, y - alto - 6)))}px)`;
  };
  zona.addEventListener('pointermove', (e) => mostrar(e.target.closest('.slot-cofre'), e.clientX, e.clientY));
  zona.addEventListener('pointerleave', () => mostrar(null));
  zona.addEventListener('focusin', (e) => { const a = e.target.closest('.slot-cofre'); if (a && a.matches(':focus-visible')) { const r = a.getBoundingClientRect(); mostrar(a, r.left, r.top); } });
  zona.addEventListener('focusout', () => mostrar(null));
}

// ---------- Aventura y Cobblemon, mitad y mitad ----------
const mitades = () => h('section', { class: 'contenedor seccion mitades-zona', 'aria-labelledby': 'mitades-t' },
  h('h2', { id: 'mitades-t' }, 'Dos juegos en un mismo mundo'),
  h('div', { class: 'mitades' }, MITADES.map((m) => h('article', { class: 'mitad panel' }, h('div', { class: 'mitad-foto' }, foto(m.foto, '', '(min-width: 900px) 600px, 100vw', { foco: m.foco })),
    h('div', { class: 'mitad-datos' }, h('h3', null, m.titulo), h('p', { class: 'secundario' }, m.texto),
      h('ul', null, m.lista.map(([ic, x]) => h('li', null, item(ic), h('span', null, x)))),
      h('a', { class: 'mas-info', href: m.enlace[1] }, m.enlace[0], icono('derecha')))))));

// ---------- Torneo en marcha ----------
// Arriba, sobre la foto, una barra de jefe chica; debajo, la ficha con sus botones.
function jefeDePortada(t) {
  const cierre = t.cierre ? new Date(t.cierre).getTime() : null;
  const ahora = Date.now();
  let estado = 'inscripciones cerradas';
  let texto = 'Falta fijar la hora oficial';
  let frac = 1;
  if (t.inscripcionesAbiertas) {
    estado = 'inscripciones abiertas';
    texto = cierre ? `Cierran en ${T.duracion(cierre - ahora)}` : cuantosVan(t.inscritos);
    if (cierre) frac = (cierre - ahora) / Math.max(1, cierre - Math.min(new Date(t.creado).getTime(), cierre - 864e5));
  } else if (t.horaOficial && t.horaOficial * 60000 > ahora) { estado = 'ya tiene hora'; texto = `Empieza en ${T.duracion(t.horaOficial * 60000 - ahora)}`; frac = Math.min(1, (t.horaOficial * 60000 - ahora) / (7 * 864e5)); } else if (t.estado === 'llaves') { estado = 'en juego'; texto = 'Mira las llaves'; }
  return h('a', { class: 'jefe', href: enlaceTorneo(t.id) }, h('span', { class: 'jefe-titulo' }, trx('{0}: {1}', t.nombre, estado)), h('span', { class: 'jefe-barra', 'aria-hidden': 'true' }, h('span', { class: 'jefe-relleno', style: `transform:scaleX(${Math.max(0, Math.min(1, frac)).toFixed(3)})` })), h('span', { class: 'jefe-pie' }, texto));
}

// Los legendarios que ya no quedan, en la misma tarjeta. Necesita la lista de especies: llega un poco después.
function tomadosDeFicha(t, ctx) {
  if (!t.reglas.legendariosExclusivos || !t.inscritos || !/^(abierto|cerrado)$/.test(t.estado)) return null;
  const p = h('p', { class: 'secundario tomados-linea' }, 'Legendarios tomados:', ' …');
  Promise.all([ctx.api.leer('torneo', { id: t.id }), ctx.cargarIndice()]).then(([d, indice]) => {
    const xs = legendariosTomados(d, indice) || [];
    p.replaceChildren(...(xs.length ? [tr('Legendarios tomados:'), ' ', h('b', null, xs.join(', '))] : [tr('Legendarios tomados: ninguno todavía')]));
  }).catch(() => p.remove());
  return p;
}
const fichaTorneo = (t, ctx) => [item('trofeo'),
  h('div', { class: 'vivo-datos' }, h('h2', null, h('a', { href: enlaceTorneo(t.id) }, t.nombre), chipEstado(t), chipInscrito(t)),
    h('p', { class: 'secundario' }, `${mayuscula(cuandoTexto(t))}. ${tr(cuantosVan(t.inscritos))}.`), tomadosDeFicha(t, ctx)),
  accionesTorneo(ctx, t, { ver: true })];

// ---------- El campeón ----------
function bandaCampeon(c, d, ctx) {
  const equipo = h('div', { class: 'campeon-equipo' });
  const van = [...new Set(d.road.campeones.map((x) => x.nick))];
  const el = h('section', { class: 'parada campeon', 'aria-labelledby': 'campeon-t' },
    h('div', { class: 'parada-foto' }, foto('estadio-afuera', '', '100vw')),
    h('div', { class: 'contenedor' }, h('div', { class: 'parada-ficha panel' },
      h('h2', { id: 'campeon-t' }, h('span', { class: 'oro' }, c.nick), ' es el campeón'),
      h('p', { class: 'secundario' }, `Ganó el ${c.torneo} con este equipo. `, h('a', { href: enlaceTorneo(c.torneoId) + '/llaves' }, 'Ver cómo ganó')),
      equipo,
      van.length ? h('p', { class: 'secundario campeon-road' }, `Van a la final de ${L.nombreMes(d.road.mes) || 'este mes'}: ${van.join(', ')}. `, h('a', { href: '#/road' }, 'Champions Road')) : null)));
  // El equipo necesita la lista de especies (pesa): se trae solo si se llega a ver.
  if (c.equipo) {
    equipo.classList.add('esperando');
    const ojo = new IntersectionObserver((xs) => {
      if (!xs.some((x) => x.isIntersecting)) return;
      ojo.disconnect();
      Promise.all([import('./equipo.js?v=fe049313'), ctx.cargarIndice()]).then(([m, indice]) => { equipo.classList.remove('esperando'); equipo.replaceChildren(m.verEquipo(c.equipo, c.gimmicks, indice)); }).catch(() => equipo.remove());
    }, { rootMargin: '400px' });
    ojo.observe(equipo);
    ctx.alSalir(() => ojo.disconnect());
  }
  return el;
}

export async function paginaInicio(ctx) {
  const jefe = ctx.portada.querySelector('.portada-jefe');
  const vivo = h('section', { class: 'vivo panel esperando', 'aria-label': 'Torneo en marcha', 'aria-busy': 'true' }, item('trofeo'), h('div', { class: 'vivo-datos' }, h('p', { class: 'secundario' }, 'Buscando el torneo de la semana')));
  const campeon = h('div', { class: 'campeon-zona' });
  const pintarVivo = (...xs) => { vivo.classList.remove('esperando'); vivo.removeAttribute('aria-busy'); vivo.replaceChildren(...xs); };

  ctx.vivo('estado', undefined, (d) => {
    const t = d.torneos.find((x) => x.estado !== 'finalizado');
    const c = d.campeonVigente;
    jefe.replaceChildren(...(t ? [jefeDePortada(t)] : []));
    if (t) { pintarVivo(...fichaTorneo(t, ctx)); ctx.api.adelantar('torneo', { id: t.id }); }
    else pintarVivo(item('trofeo'), h('div', { class: 'vivo-datos' }, h('h2', null, 'No hay torneo abierto'), h('p', { class: 'secundario' }, 'El próximo se anuncia en el Discord.')),
      h('div', { class: 'fila' }, boton('Ver los torneos', { href: '#/torneos' })));
    campeon.replaceChildren(...(c ? [bandaCampeon(c, d, ctx)] : []));
  }, (e) => {
    pintarVivo(item('trofeo'), h('div', { class: 'vivo-datos' }, h('h2', null, 'No se pudo cargar el torneo'), h('p', { class: 'secundario' }, e.message)), h('div', { class: 'fila' }, boton('Reintentar', { icono: 'recargar', alPulsar: () => ctx.recargar() })));
  });

  return h('div', { class: 'inicio' }, ctx.portada,
    h('div', { class: 'contenedor' }, vivo),
    mitades(),
    cofre(ctx),
    seccion('entrar', 'Entras en cuatro pasos', null, ['Verlos con detalle', '#/entrar'],
      h('ol', { class: 'pasos-cortos' }, PASOS_ENTRAR.map((p, i) => h('li', null, h('span', { class: 'numero', 'aria-hidden': 'true' }, String(i + 1)), h('div', null, h('h3', null, p.corto), h('p', { class: 'pequeno secundario' }, p.nota))))), conexion(ctx, SERVER.ip)),
    campeon,
    h('div', { class: 'contenedor seccion inicio-final' },
      h('section', { 'aria-labelledby': 'nov-t' }, h('div', { class: 'seccion-titulo' }, h('h2', { id: 'nov-t' }, 'Lo último'), h('a', { href: '#/novedades' }, 'Historia y novedades')),
        h('ol', { class: 'ultimas' }, NOVEDADES.slice(0, 3).map((n) => h('li', null, h('time', { datetime: n.fecha }, fechaTexto(n.fecha)), h('h3', null, n.titulo), h('p', { class: 'pequeno secundario' }, n.resumen))))),
      h('section', { 'aria-labelledby': 'dueno-t' }, tarjetaDueno(DUENO, ctx, h('h2', { id: 'dueno-t' }, 'Quién lo lleva')))));
}
