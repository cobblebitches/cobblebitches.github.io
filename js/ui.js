// Utilidades de interfaz: elementos, íconos pixelados, avisos de logro, diálogos y texto con formato.
import { tr } from './idioma.js?v=0295735f';

const TEXTUALES = new Set(['aria-label', 'placeholder', 'title', 'alt', 'data-tip']); // atributos que alguien lee
export function h(tag, attrs, ...hijos) {
  const el = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v === null || v === undefined || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k === 'dataset') Object.assign(el.dataset, v);
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
      else if (k === 'value' && 'value' in el) el.value = v;
      else if (v === true) el.setAttribute(k, '');
      else el.setAttribute(k, TEXTUALES.has(k) ? tr(String(v)) : String(v));
    }
  }
  agregar(el, hijos);
  return el;
}

// Reemplaza los hijos ignorando null/false (replaceChildren escribiría "null").
export function reemplazar(el, ...hijos) {
  el.replaceChildren();
  return agregar(el, hijos);
}

export function agregar(el, hijos) {
  for (const c of [hijos].flat(Infinity)) {
    if (c === null || c === undefined || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(tr(String(c))));
  }
  return el;
}

// ---------- Íconos pixelados 9×9 (misma grilla que la fuente) ----------
const ICONOS = {
  calendario: ['.#.....#.', '#########', '#########', '#.......#', '#.##.##.#', '#.......#', '#.##.##.#', '#.......#', '#########'],
  persona: ['...###...', '..#####..', '..#####..', '...###...', '.........', '.#######.', '#########', '#########', '#########'],
  reloj: ['..#####..', '.#.....#.', '#...#...#', '#...#...#', '#...###.#', '#.......#', '#.......#', '.#.....#.', '..#####..'],
  trofeo: ['#########', '#.#####.#', '#.#####.#', '.#.###.#.', '..#####..', '...###...', '....#....', '..#####..', '.#######.'],
  espada: ['.......##', '......###', '.....###.', '....###..', '.#.###...', '..###....', '..##.....', '.#..#....', '#........'],
  estrella: ['....#....', '...###...', '...###...', '#########', '.#######.', '..#####..', '..##.##..', '.##...##.', '.#.....#.'],
  libro: ['.#######.', '#.......#', '#.#####.#', '#.......#', '#.###...#', '#.......#', '#########', '#.......#', '.########'],
  escudo: ['#########', '#.......#', '#.##.##.#', '#.#####.#', '#..###..#', '.#..#..#.', '..#...#..', '...#.#...', '....#....'],
  candado: ['..#####..', '.##...##.', '.#.....#.', '.#.....#.', '#########', '####.####', '####.####', '#########', '#########'],
  lapiz: ['......##.', '.....####', '....####.', '...####..', '..####...', '.####....', '.###.....', '##.......', '#........'],
  check: ['.........', '........#', '.......##', '......##.', '#....##..', '##..##...', '.####....', '..##.....', '.........'],
  cruz: ['#.......#', '##.....##', '.##...##.', '..##.##..', '...###...', '..##.##..', '.##...##.', '##.....##', '#.......#'],
  derecha: ['.........', '.....#...', '.....##..', '########.', '#########', '########.', '.....##..', '.....#...', '.........'],
  izquierda: ['.........', '...#.....', '..##.....', '.########', '#########', '.########', '..##.....', '...#.....', '.........'],
  externo: ['....#####', '......###', '.....####', '....###.#', '...###...', '#.###....', '#.##.....', '#........', '#######..'],
  chat: ['#########', '#.......#', '#.#.#.#.#', '#.......#', '#########', '.##......', '.#.......', '.........', '.........'],
  menu: ['.........', '#########', '#########', '.........', '#########', '#########', '.........', '#########', '#########'],
  mas: ['...###...', '...###...', '...###...', '#########', '#########', '#########', '...###...', '...###...', '...###...'],
  papelera: ['...###...', '#########', '.........', '.#######.', '.#.#.#.#.', '.#.#.#.#.', '.#.#.#.#.', '.#.#.#.#.', '.#######.'],
  copiar: ['#####....', '#...#....', '#.#####..', '#.#...#..', '###...#..', '..#...#..', '..#####..', '.........', '.........'],
  recargar: ['..####.#.', '.#....##.', '#....###.', '#........', '#.......#', '#.......#', '.#.....#.', '..#####..', '.........'],
  info: ['..#####..', '.#..#..#.', '#.......#', '#...#...#', '#...#...#', '#...#...#', '#...#...#', '.#.....#.', '..#####..'],
  alerta: ['....#....', '...###...', '...#.#...', '..##.##..', '..##.##..', '.#######.', '.###.###.', '#########', '.........'],
  casa: ['....#....', '...###...', '..#####..', '.#######.', '#########', '.##...##.', '.##.#.##.', '.##...##.', '.#######.'],
  imagen: ['#########', '#.......#', '#.##....#', '#.##..#.#', '#....####', '#...#####', '#..######', '#########', '.........'],
  bandera: ['##.......', '#####....', '########.', '#########', '#####....', '##.......', '#........', '#........', '#........'],
  ojo: ['.........', '..#####..', '.#.....#.', '#..###..#', '#..###..#', '.#.....#.', '..#####..', '.........', '.........'],
  salir: ['#####....', '#........', '#....#...', '#....##..', '#.######.', '#....##..', '#....#...', '#........', '#####....'],
  arriba: ['....#....', '...###...', '..#####..', '.#######.', '...###...', '...###...', '...###...', '...###...', '.........'],
  abajo: ['.........', '...###...', '...###...', '...###...', '...###...', '.#######.', '..#####..', '...###...', '....#....'],
  dados: ['#########', '#.......#', '#.##.##.#', '#.##.##.#', '#.......#', '#.##.##.#', '#.##.##.#', '#.......#', '#########'],
};

const cacheIconos = new Map();
export function icono(nombre, clase) {
  if (!cacheIconos.has(nombre)) {
    const mapa = ICONOS[nombre] || ICONOS.info;
    let d = '';
    mapa.forEach((fila, y) => {
      let x = 0;
      while (x < 9) {
        if (fila[x] === '#') {
          let fin = x;
          while (fin < 9 && fila[fin] === '#') fin++;
          d += `M${x} ${y}h${fin - x}v1h-${fin - x}z`;
          x = fin;
        } else x++;
      }
    });
    cacheIconos.set(nombre, d);
  }
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 9 9');
  svg.setAttribute('class', 'icono' + (clase ? ' ' + clase : ''));
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const p = document.createElementNS(ns, 'path');
  p.setAttribute('d', cacheIconos.get(nombre));
  p.setAttribute('fill', 'currentColor');
  svg.append(p);
  return svg;
}

// ---------- Banderas pixeladas (12×8) ----------
const BANDERAS = {
  PE: { nombre: 'Perú', pintar: (x) => (x < 4 || x > 7 ? '#d91023' : '#ffffff') },
  AR: { nombre: 'Argentina', pintar: (x, y) => (y < 3 || y > 4 ? '#74acdf' : (y >= 3 && y <= 4 && x >= 5 && x <= 6 ? '#f6b40e' : '#ffffff')) },
  CL: { nombre: 'Chile', pintar: (x, y) => (y >= 4 ? '#d52b1e' : x < 4 ? ((x === 1 || x === 2) && (y === 1 || y === 2) ? '#ffffff' : '#0039a6') : '#ffffff') },
};
export function bandera(codigo) {
  if (!Object.prototype.hasOwnProperty.call(BANDERAS, codigo)) return null;
  const b = BANDERAS[codigo];
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 12 8');
  svg.setAttribute('class', 'bandera');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', tr(b.nombre));
  // Un trazo por color en vez de 96 cuadritos por bandera.
  const colores = new Map();
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 12;) {
      const color = b.pintar(x, y);
      let fin = x;
      while (fin < 12 && b.pintar(fin, y) === color) fin++;
      colores.set(color, (colores.get(color) || '') + `M${x} ${y}h${fin - x}v1h-${fin - x}z`);
      x = fin;
    }
  }
  colores.forEach((d, color) => {
    const trazo = document.createElementNS(ns, 'path');
    trazo.setAttribute('d', d);
    trazo.setAttribute('fill', color);
    svg.append(trazo);
  });
  return svg;
}

// ---------- Avisos de logro ----------
let contenedorLogros = null;
export function aviso(titulo, texto, opciones = {}) {
  if (!contenedorLogros) {
    contenedorLogros = h('div', { class: 'logros', role: 'status', 'aria-live': 'polite' });
    document.body.append(contenedorLogros);
  }
  const el = h('div', { class: 'logro' + (opciones.error ? ' error' : '') },
    icono(opciones.icono || (opciones.error ? 'alerta' : 'trofeo')),
    h('div', null, h('div', { class: 'logro-titulo' }, titulo), texto ? h('div', { class: 'logro-texto' }, texto) : null));
  contenedorLogros.append(el);
  const quitar = () => { el.classList.add('saliendo'); setTimeout(() => el.remove(), 260); };
  setTimeout(quitar, opciones.duracion || (opciones.error ? 7000 : 4500));
  el.addEventListener('click', quitar);
  return el;
}
export const avisoError = (texto, titulo = 'No se pudo completar') => aviso(titulo, texto, { error: true });

// ---------- Diálogos ----------
export function dialogo({ titulo, contenido, acciones = [], clase = 'modal' }) {
  return new Promise((resolver) => {
    const d = h('dialog', { class: clase, 'aria-labelledby': 'dlg-titulo' });
    const botones = acciones.map((a) => h('button', {
      type: 'button', class: 'boton ' + (a.clase || ''),
      onclick: async () => {
        if (a.alPulsar) {
          const b = botones[acciones.indexOf(a)];
          b.disabled = true; b.classList.add('cargando');
          try {
            const r = await a.alPulsar();
            if (r === false) { b.disabled = false; b.classList.remove('cargando'); return; }
            cerrar(r === undefined ? a.valor : r);
          } catch (e) {
            b.disabled = false; b.classList.remove('cargando');
            avisoError(e.message);
          }
        } else cerrar(a.valor);
      },
    }, a.texto));
    d.append(h('div', { class: 'panel' }, h('h2', { id: 'dlg-titulo' }, titulo), contenido, h('div', { class: 'modal-acciones' }, botones)));
    document.body.append(d);
    let valor;
    const cerrar = (v) => { valor = v; d.close(); };
    d.addEventListener('close', () => { d.remove(); resolver(valor); });
    d.addEventListener('click', (e) => { if (e.target === d) cerrar(undefined); });
    d.showModal();
  });
}

export function confirmar(titulo, texto, textoSi = 'Confirmar', peligro = false) {
  return dialogo({
    titulo, contenido: h('p', null, texto),
    acciones: [{ texto: 'Cancelar', clase: 'boton-discreto', valor: false }, { texto: textoSi, clase: peligro ? 'boton-peligro' : 'boton-primario', valor: true }],
  });
}

// ---------- Texto con formato mínimo (seguro: nunca usa innerHTML) ----------
// **negrita**, listas con "- ", párrafos con línea en blanco, enlaces https como texto clicable.
export function md(texto) {
  const frag = document.createDocumentFragment();
  const bloques = String(texto || '').replace(/\r/g, '').split(/\n{2,}/);
  for (const bloque of bloques) {
    const lineas = bloque.split('\n').filter((l) => l.trim() !== '');
    if (!lineas.length) continue;
    if (lineas.every((l) => /^\s*[-•]\s+/.test(l))) {
      frag.append(h('ul', null, lineas.map((l) => h('li', null, enLinea(l.replace(/^\s*[-•]\s+/, ''))))));
    } else if (lineas.length === 1 && /^#{1,3}\s+/.test(lineas[0])) {
      frag.append(h('h3', null, lineas[0].replace(/^#{1,3}\s+/, '')));
    } else {
      const p = h('p');
      lineas.forEach((l, i) => { if (i) p.append(h('br')); p.append(enLinea(l)); });
      frag.append(p);
    }
  }
  return frag;
}

export function enLinea(original) {
  const texto = tr(original);
  const frag = document.createDocumentFragment();
  const re = /\*\*([^*]+)\*\*|(https:\/\/[^\s<>"')]+)/g;
  let ultimo = 0;
  let m;
  while ((m = re.exec(texto))) {
    if (m.index > ultimo) frag.append(texto.slice(ultimo, m.index));
    if (m[1]) frag.append(h('strong', null, m[1]));
    else frag.append(h('a', { href: m[2], target: '_blank', rel: 'noopener noreferrer' }, m[2]));
    ultimo = re.lastIndex;
  }
  if (ultimo < texto.length) frag.append(texto.slice(ultimo));
  return frag;
}

// ---------- Varios ----------
// El logo de la barra, otra vez: el dibujo está escrito una sola vez en index.html.
export function logo(tam) {
  const l = document.querySelector('.marca .logo').cloneNode(true);
  l.querySelector('#bola').removeAttribute('id');
  if (tam) l.style.setProperty('--l', tam);
  return l;
}

export function cargando(texto = 'Cargando') {
  return h('div', { class: 'cargando-pagina', role: 'status' }, logo(), h('p', null, texto));
}

export function vacio(nombreIcono, titulo, texto, accion, nivel = 'h2') {
  return h('div', { class: 'vacio panel' }, icono(nombreIcono), h(nivel, null, titulo), texto ? h('p', null, texto) : null, accion || null);
}

export function descargar(nombre, contenido, tipo) {
  const url = URL.createObjectURL(new Blob([contenido], { type: tipo }));
  const a = h('a', { href: url, download: nombre });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

export async function copiar(texto) {
  try {
    await navigator.clipboard.writeText(texto);
    aviso('Copiado', texto.length > 60 ? null : texto, { icono: 'copiar' });
  } catch (e) {
    avisoError('Tu navegador no dejó copiar. Selecciona el texto y cópialo a mano.');
  }
}

export function chipEstado(t) {
  const clase = { abierto: 'chip-abierto', cerrado: '', llaves: 'chip-llaves', finalizado: 'chip-finalizado', borrador: 'chip-borrador' }[t.estado] || '';
  let texto = Logica.ESTADOS[t.estado] || t.estado;
  if (t.estado === 'abierto' && t.inscripcionesAbiertas === false) texto = 'Plazo vencido';
  return h('span', { class: 'chip ' + clase }, texto);
}

// Mientras la acción no termina, los toques repetidos no hacen nada.
function unaVez(accion) {
  let ocupado = false;
  return async (e) => {
    if (ocupado) return;
    const b = e && e.currentTarget;
    ocupado = true;
    if (b) b.setAttribute('aria-disabled', 'true');
    try { await accion(e); } finally { ocupado = false; if (b) b.removeAttribute('aria-disabled'); }
  };
}

export function boton(texto, opciones = {}) {
  const tag = opciones.href ? 'a' : 'button';
  const attrs = { class: 'boton ' + (opciones.clase || ''), type: tag === 'button' ? (opciones.tipo || 'button') : null, href: opciones.href || null, onclick: opciones.alPulsar ? unaVez(opciones.alPulsar) : null, disabled: opciones.deshabilitado || null };
  if (opciones.externo) { attrs.target = '_blank'; attrs.rel = 'noopener noreferrer'; }
  return h(tag, attrs, opciones.icono ? icono(opciones.icono) : null, texto, opciones.externo ? icono('externo') : null);
}
