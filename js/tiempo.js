// Zonas horarias y formatos de tiempo. El calendario del torneo se arma en hora de Perú;
// el selector solo cambia cómo se leen las horas.
import { h } from './ui.js?v=bfddf210';

const L = window.Logica;
const offsetLocal = () => -new Date().getTimezoneOffset();

export const ZONAS = [
  { id: 'pe', nombre: 'Perú', offset: -300 },
  { id: 'arcl', nombre: 'Argentina / Chile', offset: -180 },
  { id: 'local', nombre: 'Mi dispositivo', offset: null },
];

export function zonaActual() {
  try {
    const z = localStorage.getItem('cb-zona');
    if (ZONAS.some((x) => x.id === z)) return z;
  } catch (e) { /* almacenamiento bloqueado */ }
  return offsetLocal() === -180 ? 'arcl' : 'pe';
}

export function guardarZona(z) {
  try { localStorage.setItem('cb-zona', z); } catch (e) { /* sin almacenamiento */ }
}

export function offset(z) {
  const zona = ZONAS.find((x) => x.id === z) || ZONAS[0];
  return zona.offset === null ? offsetLocal() : zona.offset;
}

export const minutos = (iso) => Math.floor(new Date(iso).getTime() / 60000);
export const hora = (min, z) => L.formatoHora(min, offset(z));
export const dia = (min, z) => L.formatoDia(min, offset(z));
export const diaLargo = (min, z) => L.formatoDiaLargo(min, offset(z));
export const fechaHora = (min, z) => diaLargo(min, z) + ', ' + hora(min, z);

// "sábado 19 de diciembre, 8:00 p. m. en Perú (10:00 p. m. en Argentina y Chile)"
export function enAmbasZonas(min) {
  const ar = L.formatoHora(min, -180) + (L.diaRelativo(min, -180) ? ' del ' + L.formatoDia(min, -180) : '');
  return L.formatoDiaLargo(min, -300) + ', ' + L.formatoHora(min, -300) + ' en Perú (' + ar + ' en Argentina y Chile)';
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
