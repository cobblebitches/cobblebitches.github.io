// Lo que se carga cuando la página ya está quieta: el ícono de la pestaña con el borde RGB girando, el aviso en la ranura de Torneos y la copia sin conexión.
import { tr, RAIZ } from './idioma.js?v=ba0f9ff8';

const COLORES = ['#8cea4c', '#ffd854', '#ff9137', '#ff2b3e', '#f0349a', '#a03be0', '#3f5bff', '#00a8e8', '#00d7eb', '#18d98a', '#8cea4c'];
const BORDE = 'M29.40 1.15A5.2 5.2 0 0 1 34.60 1.15L57.42 14.32A5.2 5.2 0 0 1 60.02 18.83L60.02 45.17A5.2 5.2 0 0 1 57.42 49.68L34.60 62.85A5.2 5.2 0 0 1 29.40 62.85L6.58 49.68A5.2 5.2 0 0 1 3.98 45.17L3.98 18.83A5.2 5.2 0 0 1 6.58 14.32Z';
const CUADROS = 20;
const PASO = 130; // ms por cuadro: una vuelta en 2,6 s

// Dibuja los cuadros una sola vez con las mismas formas del logo de la barra.
function dibujarCuadros() {
  const formas = [...document.querySelectorAll('#bola > *')].map((f) => {
    const p = new Path2D(f.getAttribute('d') || undefined);
    if (f.tagName === 'circle') p.arc(Number(f.getAttribute('cx')), Number(f.getAttribute('cy')), Number(f.getAttribute('r')), 0, Math.PI * 2);
    return [p, f.getAttribute('fill')];
  });
  const lienzo = document.createElement('canvas');
  lienzo.width = lienzo.height = 64;
  const c = lienzo.getContext('2d');
  if (!c || !c.createConicGradient || !formas.length) return [];
  const borde = new Path2D(BORDE);
  return Array.from({ length: CUADROS }, (_, k) => {
    c.clearRect(0, 0, 64, 64);
    const aro = c.createConicGradient((k / CUADROS) * Math.PI * 2 - Math.PI / 2, 32, 32);
    COLORES.forEach((x, i) => aro.addColorStop(i / (COLORES.length - 1), x));
    c.fillStyle = aro;
    c.fill(borde);
    for (const [p, color] of formas) { c.fillStyle = color; c.fill(p); }
    return lienzo.toDataURL('image/png');
  });
}

// En el celular la pestaña no se ve, y con movimiento reducido el ícono se queda quieto.
function animarIcono() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const cuadros = dibujarCuadros();
  if (!cuadros.length) return;
  const viejos = [...document.querySelectorAll('link[rel="icon"]')];
  const nuevo = document.createElement('link');
  nuevo.rel = 'icon';
  nuevo.type = 'image/png';
  let k = 0;
  let reloj = null;
  const mover = () => {
    clearInterval(reloj);
    if (quieto.matches || document.visibilityState !== 'visible') return;
    if (!nuevo.isConnected) { viejos.forEach((v) => v.remove()); document.head.append(nuevo); }
    reloj = setInterval(() => { k = (k + 1) % cuadros.length; nuevo.href = cuadros[k]; }, PASO);
  };
  document.addEventListener('visibilitychange', mover);
  quieto.addEventListener('change', mover);
  mover();
}

// Un número en la ranura de Torneos, como un montón de ítems: cuántos tienen inscripciones abiertas.
function avisarTorneos(ctx) {
  const ranura = document.querySelector('.ranuras a[data-seccion="torneos"]');
  const marca = document.createElement('b');
  marca.className = 'ranura-cuenta';
  const pintar = (d) => {
    const n = d.torneos.filter((t) => t.inscripcionesAbiertas).length;
    marca.textContent = n ? String(n) : '';
    ranura.toggleAttribute('data-abiertos', n > 0);
    if (n) { ranura.append(marca); ranura.setAttribute('aria-label', tr(`Torneos, ${n} con inscripciones abiertas`)); } else { marca.remove(); ranura.removeAttribute('aria-label'); }
  };
  const revisar = () => ctx.api.leer('estado', {}, (d) => { if (d) pintar(d); }).then((d) => { pintar(d); return d; });
  window.addEventListener('hashchange', () => { revisar().catch(() => { /* sin aviso */ }); });
  // El torneo en marcha es lo que más se abre: se trae una vez, y al tocarlo aparece al instante.
  revisar().then((d) => { const t = d.torneos.find((x) => x.estado !== 'finalizado'); if (t) ctx.api.adelantar('torneo', { id: t.id }); }).catch(() => { /* sin aviso */ });
}

// Solo en la página publicada: en la vista previa y en las pruebas estorbaría.
function guardarCopia() {
  if ('serviceWorker' in navigator && location.hostname.endsWith('.github.io')) navigator.serviceWorker.register(RAIZ + 'sw.js').catch(() => { /* la página funciona igual sin copia */ });
}

export function iniciar(ctx) {
  animarIcono();
  avisarTorneos(ctx);
  guardarCopia();
}
