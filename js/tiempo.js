// Zonas horarias y formatos de tiempo. El calendario del torneo se arma en hora de Perú;
// el selector solo cambia cómo se leen las horas.
import { h } from './ui.js?v=ba0f9ff8';
import { trx } from './idioma.js?v=ba0f9ff8';

const L = window.Logica;
export const ZONAS = [
  { id: 'pe', nombre: 'Perú', zona: 'America/Lima' },
  { id: 'ar', nombre: 'Argentina', zona: 'America/Argentina/Buenos_Aires' },
  { id: 'cl', nombre: 'Chile', zona: 'America/Santiago' },
  { id: 'local', nombre: 'Mi dispositivo', zona: null },
];

// Minutos de diferencia con UTC que tiene una zona en esa fecha (Chile cambia la hora en abril y en septiembre).
const formatos = new Map();
function desfase(min, zona) {
  try {
    if (!formatos.has(zona)) formatos.set(zona, new Intl.DateTimeFormat('en-US', { timeZone: zona, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }));
    const p = {};
    for (const x of formatos.get(zona).formatToParts(new Date(min * 60000))) p[x.type] = Number(x.value);
    return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) / 60000 - min;
  } catch (e) { return zona === 'America/Lima' ? L.PERU : -180; }
}

// La zona del celular. Punta Arenas y Aysén no cambian la hora como Santiago: usan la del dispositivo.
function zonaDelDispositivo() {
  let z = '';
  try { z = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { /* navegador viejo */ }
  if (z === 'America/Santiago') return 'cl';
  if (z === 'America/Punta_Arenas' || z === 'America/Coyhaique') return 'local';
  if (/^America\/(Argentina\/|Buenos_Aires|Cordoba|Mendoza|Rosario)/.test(z)) return 'ar';
  // Quien está en otro país ve su propia hora. Si su reloj va igual que el de Perú (Colombia, Ecuador, Panamá), se deja la de Perú.
  const ano = new Date().getFullYear();
  const igual = [0, 6].every((mes) => -new Date(ano, mes, 1).getTimezoneOffset() === L.PERU);
  return !z || z === 'UTC' || igual ? 'pe' : 'local';
}
// ¿Lee en una hora que no es la de Perú, Argentina ni Chile?
const deLejos = (min) => zonaActual() === 'local' && offset('local', min) !== L.PERU;

export function zonaActual() {
  let z = null;
  try { z = localStorage.getItem('cb-zona'); } catch (e) { /* almacenamiento bloqueado */ }
  if (ZONAS.some((x) => x.id === z)) return z;
  const propia = zonaDelDispositivo();
  return z === 'arcl' && propia === 'pe' ? 'ar' : propia; // antes era una sola opción: "Argentina / Chile"
}

export function guardarZona(z) {
  try { localStorage.setItem('cb-zona', z); } catch (e) { /* sin almacenamiento */ }
}

export function offset(z, min) {
  const zona = ZONAS.find((x) => x.id === z) || ZONAS[0];
  return zona.zona ? desfase(min, zona.zona) : -new Date(min * 60000).getTimezoneOffset();
}

export const minutos = (iso) => Math.floor(new Date(iso).getTime() / 60000);
export const hora = (min, z) => L.formatoHora(min, offset(z, min));
export const dia = (min, z) => L.formatoDia(min, offset(z, min));
export const diaLargo = (min, z) => L.formatoDiaLargo(min, offset(z, min));
export const fechaHora = (min, z) => diaLargo(min, z) + ', ' + hora(min, z);

// "10:00 p. m.", o "1:00 a. m. del dom 20 dic" si allá ya es otro día.
const conDia = (min, d) => (L.diaRelativo(min, d) ? trx('{0} del {1}', L.formatoHora(min, d), L.formatoDia(min, d)) : L.formatoHora(min, d));
// "10:00 p. m. en Argentina y Chile" o "10:00 p. m. en Argentina y 9:00 p. m. en Chile"
export function enVecinos(min) {
  if (deLejos(min)) return trx('{0} en tu hora', conDia(min, offset('local', min)));
  return [].concat(L.horaVecinos(min, offset('ar', min), offset('cl', min), (d, donde) =>
    trx('{0} en {1}', conDia(min, d), donde))).reduce((a, b) => trx('{0} y {1}', a, b));
}

// "sábado 19 de diciembre, 8:00 p. m. en Perú (10:00 p. m. en Argentina y Chile)"
export function enAmbasZonas(min) {
  if (deLejos(min)) {
    const d = offset('local', min);
    return trx('{0}, {1} en tu hora ({2} en Perú)', L.formatoDiaLargo(min, d), L.formatoHora(min, d), L.diaRelativo(min, d) ? trx('{0} del {1}', L.formatoHora(min, L.PERU), L.formatoDia(min, L.PERU)) : L.formatoHora(min, L.PERU));
  }
  return trx('{0}, {1} en Perú ({2})', L.formatoDiaLargo(min, L.PERU), L.formatoHora(min, L.PERU), enVecinos(min));
}

// Una hora para elegir, en dos renglones: la principal y, abajo, la de los demás.
export function enDosRenglones(min) {
  const lejos = deLejos(min);
  const d = lejos ? offset('local', min) : L.PERU;
  return [`${L.formatoDiaLargo(min, d).replace(/ de .*$/, '')}, ${L.formatoHora(min, d)}`, lejos ? trx('{0} en {1}', L.formatoHora(min, L.PERU), 'Perú') : enVecinos(min)];
}

// Una hora fija de Perú (minutos del día) para quien lee: "6:00 a. m. de Perú (12:00 p. m. para ti)".
export function deTodosLosDias(minutosPeru) {
  const min = Math.floor((Date.now() / 60000 + L.PERU) / 1440) * 1440 + minutosPeru - L.PERU;
  const d = offset(zonaActual(), min);
  const alla = L.formatoHora(min, L.PERU);
  return d === L.PERU ? trx('{0} de Perú', alla) : trx('{0} de Perú ({1} para ti)', alla, L.formatoHora(min, d));
}

export function duracion(ms) {
  const s = Math.max(0, Math.round(ms / 1000));
  const d = Math.floor(s / 86400);
  const hh = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (d) return `${d} d ${hh} h`;
  if (hh) return `${hh} h ${m} min`;
  if (m) return `${m} min`;
  return 'menos de 1 min';
}

export function hace(iso) {
  const ms = Date.now() - new Date(iso).getTime();
  if (!isFinite(ms)) return '';
  if (ms < 60000) return 'hace un momento';
  return 'hace ' + duracion(ms);
}

let contadorSelector = 0;
export function selectorZona(actual, alCambiar) {
  const id = 'zona-' + ++contadorSelector;
  const sel = h('select', { id, onchange: (e) => { guardarZona(e.target.value); alCambiar(e.target.value); } },
    ZONAS.map((z) => h('option', { value: z.id, selected: z.id === actual || null }, z.nombre)));
  return h('div', { class: 'zona' }, h('label', { for: id }, 'Ver horas de'), sel);
}
