// El recorrido por el server, cómo entrar y las novedades. Los textos están en datos.js.
import { h, icono, boton, enLinea } from './ui.js?v=ba0f9ff8';
import { cabecera, seccion, foto, datos, comando, plegables, fechaTexto, tarjetaDueno, conexion } from './piezas.js?v=ba0f9ff8';
import { FONDOS } from './fondos.js?v=ba0f9ff8';
import * as T from './tiempo.js?v=ba0f9ff8';
import { tr } from './idioma.js?v=ba0f9ff8';
import { SERVER, DUENO, PASOS_ENTRAR, PRIMEROS_PASOS, PREGUNTAS, PARADAS, RANGOS, FICHA, NOVEDADES } from './datos.js?v=ba0f9ff8';

// El reinicio está escrito en hora de Perú; a quien vive en otra se le dice también la suya.
const conHora = (texto) => (texto.includes(SERVER.reinicio) ? tr(texto.replace(SERVER.reinicio, '{0}')).replace('{0}', T.deTodosLosDias(360)) : texto);

// ---------- Recorrido ----------
function parada(p, i) {
  return h('section', { class: 'parada' + (i % 2 ? ' inversa' : ''), id: p.id, 'aria-labelledby': p.id + '-t' },
    h('div', { class: 'parada-foto' }, foto(p.foto, '', '(max-width: 700px) 80vw, 100vw', { foco: p.foco })),
    h('div', { class: 'contenedor' }, h('div', { class: 'parada-ficha panel' },
      h('h2', { id: p.id + '-t' }, p.titulo), h('p', { class: 'secundario' }, p.texto), datos(p.datos),
      p.enlace ? h('a', { class: 'mas-info', href: p.enlace[1] }, p.enlace[0], icono('derecha')) : null)));
}

export async function paginaServer(ctx, ancla) {
  const indice = PARADAS.filter((p) => p.id !== 'torneos').map((p) => [p.id, p.corto]).concat([['dueno', 'El dueño'], ['ficha', 'Ficha'], ['capturas', 'Capturas']]);
  const el = h('div', { 'data-ancla': ancla || null },
    cabecera('tundra', 'El server', 'Un mundo de Cobblemon con gimnasios, casino, torneos y claims, donde juega gente de Perú, Argentina y Chile.',
      h('nav', { class: 'indice', 'aria-label': 'Partes de esta página' }, indice.map(([id, t]) => h('a', { href: '#/server/' + id }, t)))),
    PARADAS.map(parada),
    seccion('dueno', 'Quién lleva el server', null, null,
      h('div', { class: 'rejilla-2' }, tarjetaDueno(DUENO, ctx),
        h('div', null, h('h3', { class: 'oro' }, 'Los rangos del chat'), h('ul', { class: 'rangos' }, RANGOS.map((r) => h('li', null, h('b', { style: `color:${r.color}` }, `[${r.nombre}]`), h('span', null, r.nota))))))),
    seccion('ficha', 'Ficha técnica', null, ['Cómo entrar', '#/entrar'], datos(FICHA.map(([a, b]) => [a, conHora(b)]), 'datos')),
    seccion('capturas', 'Capturas', `${FONDOS.length} fotos del mundo. Toca una para verla en grande.`, null, galeria()));
  el.cambiar = (p) => { el.dataset.ancla = p[1] || ''; return true; };
  return el;
}

// Mosaico de capturas: una de cada cinco va en grande.
const galeria = () => h('div', { class: 'mosaico' }, FONDOS.map((f, i) => {
  const grande = i % 5 === 0;
  return h('button', { type: 'button', class: 'mosaico-item galeria-item' + (grande ? ` grande ${i % 10 === 5 ? 'derecha' : 'izquierda'}` : ''), onclick: () => abrirVisor(i), 'aria-label': `Ver ${f.nombre}` },
    foto(f.slug, '', grande ? '(min-width: 900px) 580px, 100vw' : '(min-width: 900px) 290px, 50vw'), h('span', null, f.nombre));
}));

function abrirVisor(i) {
  let actual = i;
  const marco = h('figure');
  const pie = h('span', { 'aria-live': 'polite' });
  const mostrar = () => { const f = FONDOS[actual]; marco.replaceChildren(foto(f.slug, f.nombre, '100vw', { ya: true })); pie.textContent = tr(`${f.nombre} (${actual + 1} de ${FONDOS.length})`); };
  const ir = (n) => { actual = (actual + n + FONDOS.length) % FONDOS.length; mostrar(); };
  const b = (nombre, ic, fn) => h('button', { type: 'button', class: 'boton', onclick: fn, 'aria-label': nombre }, icono(ic));
  const d = h('dialog', { class: 'visor', 'aria-label': 'Captura del server' }, marco,
    h('div', { class: 'visor-pie contenedor' }, b('Anterior', 'izquierda', () => ir(-1)), pie, h('div', { class: 'fila' }, b('Siguiente', 'derecha', () => ir(1)), b('Cerrar', 'cruz', () => d.close()))));
  d.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') ir(1); if (e.key === 'ArrowLeft') ir(-1); });
  d.addEventListener('close', () => d.remove());
  d.addEventListener('click', (e) => { if (e.target === d || e.target.tagName === 'FIGURE') d.close(); });
  document.body.append(d);
  mostrar();
  d.showModal();
}

// ---------- Cómo entrar ----------
export async function paginaEntrar(ctx) {
  const discord = () => boton('Ir al Discord', { clase: 'boton-primario', href: ctx.config.DISCORD, externo: true, icono: 'chat' });
  const extra = [discord(), null, conexion(ctx, SERVER.ip), null];
  return h('div', null,
    cabecera('pueblo', 'Cómo entrar', 'Cuatro pasos. Sirve cualquier cuenta de Minecraft Java, premium o no.'),
    h('ol', { class: 'contenedor pasos-entrar' }, PASOS_ENTRAR.map((p, i) => h('li', null,
      h('span', { class: 'numero', 'aria-hidden': 'true' }, String(i + 1)),
      h('div', null, h('h2', null, p.titulo), h('p', { class: 'secundario' }, enLinea(p.texto))),
      h('div', { class: 'paso-extra' }, p.lista ? datos(p.lista) : null, p.comandos ? h('div', { class: 'comandos' }, p.comandos.map(([c, n]) => comando(c, n))) : null, extra[i])))),
    seccion('primero', 'Ya estás dentro. ¿Y ahora?', 'En este orden no te pierdes.', ['Todos los comandos', '#/guia'],
      h('ol', { class: 'primeros' }, PRIMEROS_PASOS.map(([t, n, c]) => h('li', null, h('div', null, h('h3', null, t), h('p', { class: 'pequeno secundario' }, n)), c ? comando(c) : null)))),
    seccion('preguntas', 'Preguntas de siempre', null, null, plegables(PREGUNTAS.map(([p, r]) => [p, conHora(r)]))));
}

// ---------- Novedades ----------
export async function paginaNovedades() {
  return h('div', null,
    cabecera('cerezos', 'Novedades', 'Lo que va cambiando en el server. Todo se anuncia primero en el Discord.'),
    h('ol', { class: 'contenedor seccion novedades' }, NOVEDADES.map((n) => h('li', null,
      h('time', { datetime: n.fecha }, fechaTexto(n.fecha)),
      h('div', null, h('h2', null, n.titulo), h('ul', null, n.puntos.map((x) => h('li', null, enLinea(x)))))))));
}
