// Calendario de disponibilidad estilo When2meet.
// modo 'pintar': el jugador marca sus horas arrastrando. modo 'grupo': mapa de calor de todos.
import { h, icono, reemplazar } from './ui.js?v=7df3615d';
import * as T from './tiempo.js?v=7df3615d';

const L = window.Logica;
const POR_PAGINA = 7;

export function crearCalendario(op) {
  const cal = op.cal;
  const dim = L.dimensiones(cal);
  const modo = op.modo;
  let zona = op.zona || T.zonaActual();
  let inscritos = op.inscritos || [];
  const seleccion = op.seleccion instanceof Set ? op.seleccion : new Set();
  let destacados = new Set(op.destacados || []);
  let oficial = op.oficial || null;
  let pagina = 0;
  let activa = null;
  let mapa = null;
  const paginas = Math.ceil(dim.dias / POR_PAGINA);
  const todos = [];
  for (let d = 0; d < dim.dias; d++) for (let f = 0; f < dim.filas; f++) todos.push(L.slotInicio(cal, d, f));

  const conDetalle = modo === 'grupo' && op.detalle !== false;
  const raiz = h('div', { class: 'cal-envoltura' + (conDetalle ? ' con-detalle' : '') + (dim.dias <= 3 ? ' compacto' : ''), style: `--dias:${dim.dias}` });
  const izquierda = h('div', { class: 'pila' });
  const nav = h('div', { class: 'cal-nav' });
  const grid = h('div', { class: 'cal' + (modo === 'pintar' ? ' pintar' : ''), role: 'grid', 'aria-label': modo === 'pintar' ? 'Tu disponibilidad' : 'Disponibilidad de todos' });
  const leyenda = h('div', { class: 'cal-leyenda' });
  const detalle = conDetalle ? h('aside', { class: 'cal-detalle panel', 'aria-live': 'polite' }) : null;
  const cuenta = h('span', { class: 'cal-cuenta', 'aria-live': 'polite' });
  const rapidas = modo === 'pintar' ? h('div', { class: 'cal-rapidas' }, cuenta,
    h('button', { type: 'button', class: 'boton boton-chico', onclick: () => ponerTodo(true) }, 'Marcar todo'),
    h('button', { type: 'button', class: 'boton boton-chico', onclick: () => ponerTodo(false) }, 'Limpiar')) : null;
  if (rapidas) izquierda.append(rapidas);
  izquierda.append(nav, h('div', { style: 'overflow-x:auto' }, grid), leyenda);
  raiz.append(izquierda);
  if (detalle) raiz.append(detalle);

  function diasVisibles() {
    const desde = pagina * POR_PAGINA;
    return Array.from({ length: Math.min(POR_PAGINA, dim.dias - desde) }, (_, i) => desde + i);
  }

  function dibujarNav() {
    reemplazar(nav,
      op.selectorZona === false ? h('span') : T.selectorZona(zona, (z) => { zona = z; dibujar(); }),
      paginas > 1 ? h('div', { class: 'fila' },
        h('button', { type: 'button', class: 'boton boton-chico', disabled: pagina === 0 || null, 'aria-label': 'Semana anterior', onclick: () => { pagina--; dibujar(); } }, icono('izquierda')),
        h('span', { class: 'pequeno secundario' }, `Semana ${pagina + 1} de ${paginas}`),
        h('button', { type: 'button', class: 'boton boton-chico', disabled: pagina === paginas - 1 || null, 'aria-label': 'Semana siguiente', onclick: () => { pagina++; dibujar(); } }, icono('derecha'))) : null);
  }

  function nivel(n, total) {
    if (!n || !total) return '';
    return 'n' + Math.max(1, Math.min(5, Math.ceil((n / total) * 5)));
  }

  function dibujar() {
    mapa = modo === 'grupo' ? L.mapaCalor(cal, inscritos) : null;
    const dias = diasVisibles();
    grid.style.setProperty('--dias', dias.length);
    grid.classList.toggle('pocos-dias', dias.length <= 3);
    const hijos = [];
    const zonaNombre = (T.ZONAS.find((z) => z.id === zona) || T.ZONAS[0]).nombre;
    hijos.push(h('div', { class: 'cal-esquina', role: 'columnheader' }, zona === 'pe' ? 'Hora Perú' : 'Hora ' + zonaNombre));
    for (const d of dias) {
      const ini = L.slotInicio(cal, d, 0);
      const [nomDia, ...resto] = L.formatoDia(ini, L.PERU).split(' ');
      const etiqueta = [h('b', null, nomDia), resto.join(' ')];
      hijos.push(modo === 'pintar'
        ? h('button', { type: 'button', class: 'cal-dia', role: 'columnheader', title: 'Marcar o desmarcar todo el día', onclick: () => alternar(Array.from({ length: dim.filas }, (_, f) => L.slotInicio(cal, d, f))) }, etiqueta)
        : h('div', { class: 'cal-dia', role: 'columnheader' }, etiqueta));
    }
    for (let f = 0; f < dim.filas; f++) {
      const ref = L.slotInicio(cal, dias[0], f);
      const rel = L.diaRelativo(ref, T.offset(zona));
      const partesHora = T.hora(ref, zona).split('\u00a0');
      const textoHora = [h('span', null, partesHora[0], rel ? h('sup', { title: rel > 0 ? 'Del día siguiente' : 'Del día anterior' }, rel > 0 ? '+1' : '−1') : null), h('small', null, partesHora.slice(1).join('\u00a0'))];
      hijos.push(modo === 'pintar'
        ? h('button', { type: 'button', class: 'cal-hora', role: 'rowheader', title: 'Marcar o desmarcar esta hora todos los días', onclick: () => alternar(dias.map((d) => L.slotInicio(cal, d, f))) }, textoHora)
        : h('div', { class: 'cal-hora', role: 'rowheader' }, textoHora));
      for (const d of dias) {
        const s = L.slotInicio(cal, d, f);
        const clases = ['celda'];
        let etiqueta = T.fechaHora(s, zona);
        if (modo === 'pintar') {
          if (seleccion.has(s)) clases.push('sel');
          etiqueta += seleccion.has(s) ? ': puedes' : ': no puedes';
        } else {
          const c = mapa.celdas[d][f];
          const nv = nivel(c.n, mapa.total);
          if (nv) clases.push(nv);
          etiqueta += `: pueden ${c.n} de ${mapa.total}`;
        }
        if (destacados.has(s)) { clases.push('mejor'); etiqueta += ', uno de los mejores horarios'; }
        if (oficial === s) { clases.push('oficial'); etiqueta += ', hora oficial'; }
        if (activa === s) clases.push('activa');
        hijos.push(h('button', {
          type: 'button', class: clases.join(' '), role: 'gridcell', 'aria-label': etiqueta,
          'aria-pressed': modo === 'pintar' ? String(seleccion.has(s)) : null, tabindex: '-1',
          dataset: { s: String(s), d: String(d), f: String(f) },
        }));
      }
    }
    grid.replaceChildren(...hijos);
    const primera = grid.querySelector('.celda');
    if (primera) primera.tabIndex = 0;
    dibujarNav();
    dibujarLeyenda();
    if (detalle) mostrarDetalle(activa);
    contar();
  }

  function contar() {
    if (modo !== 'pintar') return;
    const horas = todos.filter((s) => seleccion.has(s)).length * (cal.bloque / 60);
    cuenta.textContent = horas ? `Marcaste ${String(horas).replace('.', ',')} ${horas === 1 ? 'hora' : 'horas'}` : 'Todavía no marcas horas';
  }

  function ponerTodo(marcar) {
    if (marcar) todos.forEach((s) => seleccion.add(s)); else seleccion.clear();
    dibujar();
    op.alCambiar && op.alCambiar(seleccion);
  }

  function dibujarLeyenda() {
    if (modo === 'pintar') {
      reemplazar(leyenda, h('span', { class: 'cal-escala' }, h('i', { style: 'background:var(--c-accent)' })), h('span', { class: 'cal-ayuda' }, 'Puedes jugar. Arrastra para marcar varias horas. Toca un día o una hora para marcar la fila entera. En celular, desliza sobre las horas para bajar la página.'));
      return;
    }
    const total = mapa ? mapa.total : 0;
    reemplazar(leyenda,
      h('span', null, `0/${total}`),
      h('span', { class: 'cal-escala', 'aria-hidden': 'true' },
        h('i', { style: 'background:var(--c-input)' }), ...[1, 2, 3, 4, 5].map((n) => h('i', { class: 'celda n' + n, style: 'min-height:0' }))),
      h('span', null, `${total}/${total} pueden`),
      destacados.size ? h('span', { class: 'fila' }, h('i', { class: 'celda mejor', style: 'width:22px;min-height:14px;display:inline-block' }), 'Mejores horarios') : null,
      oficial ? h('span', { class: 'fila' }, h('i', { class: 'celda oficial', style: 'width:22px;min-height:14px;display:inline-block' }), 'Hora oficial') : null);
  }

  function mostrarDetalle(s) {
    if (!detalle) return;
    if (s === null || !mapa) {
      reemplazar(detalle, h('h4', null, 'Quién puede'), h('p', { class: 'secundario' }, mapa && mapa.total ? 'Toca una casilla para ver quién puede a esa hora.' : 'Todavía nadie marcó horarios.'));
      return;
    }
    let celda = null;
    for (const col of mapa.celdas) for (const c of col) if (c.inicio === s) celda = c;
    if (!celda) return;
    const no = inscritos.map((i) => i.nick).filter((n) => !celda.nombres.includes(n));
    reemplazar(detalle,
      h('h4', null, T.fechaHora(s, zona)),
      h('p', { class: 'verde' }, `Pueden (${celda.n})`),
      celda.nombres.length ? h('ul', null, celda.nombres.map((n) => h('li', null, n))) : h('p', { class: 'tenue' }, 'Nadie.'),
      h('p', { class: 'secundario' }, `No pueden (${no.length})`),
      no.length ? h('ul', { class: 'tenue' }, no.map((n) => h('li', null, n))) : h('p', { class: 'tenue' }, 'Todos pueden.'),
      op.alTocar ? h('p', { class: 'pequeno oro' }, 'Toca la casilla para fijarla como hora oficial.') : null);
  }

  function alternar(slots) {
    const todos = slots.every((s) => seleccion.has(s));
    slots.forEach((s) => (todos ? seleccion.delete(s) : seleccion.add(s)));
    dibujar();
    op.alCambiar && op.alCambiar(seleccion);
  }

  // ---- Pintar arrastrando (mouse, dedo o lápiz) ----
  let pintando = null;
  function aplicar(c) {
    const s = Number(c.dataset.s);
    if (pintando === 'agregar') seleccion.add(s); else seleccion.delete(s);
    c.classList.toggle('sel', seleccion.has(s));
    c.setAttribute('aria-pressed', String(seleccion.has(s)));
    contar();
  }
  grid.addEventListener('pointerdown', (e) => {
    const c = e.target.closest('.celda');
    if (!c) return;
    if (modo !== 'pintar') return;
    e.preventDefault();
    pintando = seleccion.has(Number(c.dataset.s)) ? 'quitar' : 'agregar';
    aplicar(c);
    try { grid.setPointerCapture(e.pointerId); } catch (err) { /* sin captura */ }
  });
  grid.addEventListener('pointermove', (e) => {
    if (!pintando) return;
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const c = el && el.closest ? el.closest('.celda') : null;
    if (c && grid.contains(c)) aplicar(c);
  });
  const terminar = () => {
    if (!pintando) return;
    pintando = null;
    op.alCambiar && op.alCambiar(seleccion);
  };
  grid.addEventListener('pointerup', terminar);
  grid.addEventListener('pointercancel', terminar);
  grid.addEventListener('lostpointercapture', terminar);

  grid.addEventListener('click', (e) => {
    const c = e.target.closest('.celda');
    if (!c) return;
    const s = Number(c.dataset.s);
    if (modo === 'pintar') {
      if (e.detail === 0) { pintando = seleccion.has(s) ? 'quitar' : 'agregar'; aplicar(c); terminar(); }
      return;
    }
    activa = s;
    grid.querySelectorAll('.celda.activa').forEach((x) => x.classList.remove('activa'));
    c.classList.add('activa');
    mostrarDetalle(s);
    if (op.alTocar) op.alTocar(s);
  });
  if (modo === 'grupo') {
    grid.addEventListener('pointerover', (e) => {
      const c = e.target.closest('.celda');
      if (c && e.pointerType === 'mouse') mostrarDetalle(Number(c.dataset.s));
    });
    grid.addEventListener('pointerleave', () => mostrarDetalle(activa));
    grid.addEventListener('focusin', (e) => {
      const c = e.target.closest('.celda');
      if (c) mostrarDetalle(Number(c.dataset.s));
    });
  }
  // Moverse con las flechas del teclado
  grid.addEventListener('keydown', (e) => {
    const c = e.target.closest('.celda');
    if (!c) return;
    const mov = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key];
    if (!mov) return;
    e.preventDefault();
    const d = Number(c.dataset.d) + mov[0];
    const f = Number(c.dataset.f) + mov[1];
    const sig = grid.querySelector(`.celda[data-d="${d}"][data-f="${f}"]`);
    if (sig) { c.tabIndex = -1; sig.tabIndex = 0; sig.focus(); }
  });

  dibujar();

  return {
    el: raiz,
    seleccion: () => seleccion,
    actualizar(datos) {
      if (datos.inscritos) inscritos = datos.inscritos;
      if (datos.destacados) destacados = new Set(datos.destacados);
      if ('oficial' in datos) oficial = datos.oficial;
      if (!pintando) dibujar();
    },
  };
}
