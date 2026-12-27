// Historia y novedades: un registro del server y otro de la página. Los textos están en historia.js.
import { h, enLinea } from './ui.js?v=8dbb382b';
import { cabecera, fechaTexto } from './piezas.js?v=8dbb382b';
import { idioma } from './idioma.js?v=8dbb382b';
import { HISTORIA } from './historia.js?v=8dbb382b';

const L = { es: 0, en: 1, fr: 2 }[idioma] || 0;
const GRUPOS = [['nuevo', 'Nuevo'], ['cambio', 'Cambió'], ['arreglo', 'Arreglado']];
const PARTES = [['server', 'El server', '#/novedades'], ['pagina', 'La página', '#/novedades/pagina']];
const dia = (f) => h('time', { datetime: f }, fechaTexto(f));

const entrada = (e, i) => h('li', null,
  h('p', { class: 'historia-fecha' }, dia(e.fecha), e.hasta ? [' – ', dia(e.hasta)] : null),
  h('details', { open: i < 3 || null },
    h('summary', null, h('h2', null, e.titulo[L])),
    h('div', { class: 'historia-grupos' }, GRUPOS.filter(([g]) => e[g]).map(([g, nombre]) => h('section', { class: 'historia-' + g },
      h('h3', null, nombre), h('ul', null, e[g].map((x) => h('li', null, enLinea(x[L])))))))));

export async function paginaNovedades(ctx, pedida) {
  const nav = h('nav', { class: 'indice historia-partes', 'aria-label': 'Partes de esta página' }, PARTES.map(([id, texto, href]) => h('a', { href, 'data-parte': id }, texto)));
  const lista = h('ol', { class: 'historia' });
  const cajas = () => [...lista.querySelectorAll('details')];
  const todo = h('button', { type: 'button', class: 'boton boton-chico historia-todo', onclick: () => { const abrir = cajas().some((d) => !d.open); cajas().forEach((d) => { d.open = abrir; }); rotular(); } });
  const rotular = () => todo.replaceChildren(h('span', null, cajas().some((d) => !d.open) ? 'Abrir todo' : 'Cerrar todo'));
  lista.addEventListener('toggle', rotular, true);
  const el = h('div', null,
    cabecera('cerezos', 'Historia y novedades', 'Todo lo que cambió desde el primer día, de lo más nuevo a lo más viejo.', nav),
    h('div', { class: 'contenedor seccion' }, todo, lista));
  const poner = (id) => {
    const parte = PARTES.find((x) => x[0] === id) || PARTES[0];
    nav.querySelectorAll('a').forEach((a) => { if (a.dataset.parte === parte[0]) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    lista.replaceChildren(...HISTORIA[parte[0]].map(entrada));
    rotular();
  };
  poner(pedida);
  el.cambiar = (p) => { poner(p[1]); return true; };
  return el;
}
