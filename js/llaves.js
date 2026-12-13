// Dibujo de las llaves (eliminación directa) a partir del estado guardado.
import { h, icono } from './ui.js';

const L = window.Logica;

export function crearLlaves({ llaves, alTocar }) {
  const res = L.resolverLlaves(llaves);
  const total = res.rondas.length;
  const filas = res.rondas[0].length;
  const cont = h('div', { class: 'llaves' });

  res.rondas.forEach((ronda, i) => {
    const span = Math.pow(2, i);
    const partidas = h('div', { class: 'ronda-partidas', style: `--filas:${filas}` });
    ronda.forEach((m, k) => {
      const clases = ['partida-celda'];
      if (i > 0) clases.push('con-origen');
      if (i < total - 1) clases.push('con-destino');
      partidas.append(h('div', { class: clases.join(' '), style: `grid-row:${k * span + 1} / span ${span}` }, tarjeta(m, alTocar)));
    });
    const col = h('section', { class: 'ronda', 'aria-label': L.nombreRonda(i, total) }, h('h3', { class: 'ronda-titulo' }, L.nombreRonda(i, total)), partidas);
    if (i === total - 1 && res.tercer) {
      col.append(h('div', { class: 'tercer-puesto' }, h('h3', { class: 'ronda-titulo' }, 'Tercer puesto'), tarjeta(res.tercer, alTocar)));
    }
    cont.append(col);
  });
  return h('div', { class: 'llaves-scroll', tabindex: '0', 'aria-label': 'Llaves del torneo' }, cont);
}

function tarjeta(m, alTocar) {
  const editable = Boolean(alTocar) && m.lista;
  const lado = (nick) => {
    let clase = 'partida-lado';
    let texto = nick;
    if (!nick) { clase += ' pendiente'; texto = m.bye ? 'Pase directo' : 'Por definir'; }
    else if (m.ganador === nick) clase += ' gano';
    else if (m.ganador) clase += ' perdio';
    const gano = nick && m.ganador === nick;
    return h('div', { class: clase },
      h('span', { class: 'nick' }, texto),
      gano && m.wo ? h('span', { class: 'chip' }, 'W.O.') : null,
      gano && m.marcador ? h('span', null, m.marcador) : null,
      gano ? icono('estrella') : null);
  };
  const etiqueta = m.ganador ? `${m.a || 'Por definir'} contra ${m.b || 'Por definir'}: ganó ${m.ganador}` : `${m.a || 'Por definir'} contra ${m.b || (m.bye ? 'pase directo' : 'Por definir')}`;
  return h(editable ? 'button' : 'div', {
    type: editable ? 'button' : null, class: 'partida' + (m.bye ? ' bye' : ''), 'aria-label': editable ? 'Reportar: ' + etiqueta : etiqueta,
    onclick: editable ? () => alTocar(m) : null,
  }, lado(m.a), lado(m.b));
}
