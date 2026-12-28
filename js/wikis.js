// Wikis: un buscador para todos los mods, lo que cambia en este server y lo que ya está en la guía.
import { h, icono } from './ui.js?v=0295735f';
import { cabecera, comando } from './piezas.js?v=0295735f';
import { crearBuscador } from './buscador.js?v=0295735f';
import { WIKIS, SECCIONES, campos, delServer } from './wikis-datos.js?v=0295735f';
import * as S from './datos.js?v=0295735f';
import { tr } from './idioma.js?v=0295735f';

const buscarWiki = crearBuscador(WIKIS, campos);
const buscarServer = crearBuscador(delServer(S), campos);
const POCOS = 5; // resultados del server a la vista antes de pedir más

const sitio = (u) => (/modrinth\.com/.test(u) ? 'página en Modrinth' : /docs\.google/.test(u) ? 'guía' : 'wiki');
function verWiki(w) {
  return h('li', { class: 'wiki' },
    h('h3', null, h('a', { href: w.u, target: '_blank', rel: 'noopener noreferrer' }, w.n, h('span', { class: 'oculto-visual' }, ` (abre su ${sitio(w.u)})`), icono('externo'))),
    h('p', null, w.d),
    w.s ? h('div', { class: 'wiki-aqui' }, h('b', null, 'En Cobblebitches'), h('ul', null, w.s.map((x) => h('li', null, x))), w.ir ? h('a', { href: w.ir[1] }, w.ir[0]) : null) : null);
}
const verDato = (x) => h('li', null, x.comando ? comando(x.n, x.d) : h('a', { class: 'dato', href: x.href }, h('b', null, x.n), h('small', null, x.tipo), h('span', null, x.d)));

export async function paginaWikis(ctx, pedido) {
  const filas = new Map(WIKIS.map((w) => [w, verWiki(w)])); // se dibujan una vez y después solo se ordenan
  const FILTROS = [['todo', 'Todo', () => true], ['aqui', 'Cambiado aquí', (w) => Boolean(w.s)], ...SECCIONES.map(([id, t]) => [id, t, (w) => w.c === id])];
  let filtro = 'todo';
  let reloj = null;

  const caja = h('input', { type: 'search', id: 'buscar-wiki', placeholder: 'carros, mochila, mega stone', autocomplete: 'off', autocapitalize: 'none', spellcheck: 'false', enterkeyhint: 'search', 'aria-keyshortcuts': '/' });
  const cuenta = h('p', { class: 'wiki-cuenta', role: 'status' });
  const botones = FILTROS.map(([id, t]) => { const n = h('b'); const el = h('button', { type: 'button', onclick: () => { filtro = id; pintar(); subir(); } }, t + ' ', n); return { id, el, n }; });
  const zona = h('div');

  function pintar() {
    const texto = caja.value.trim();
    const r = texto ? buscarWiki(texto) : { lista: WIKIS, parcial: false };
    const s = texto ? buscarServer(texto) : { lista: [], parcial: false };
    // Si un lado encontró todas las palabras, lo aproximado del otro sobra.
    if (r.parcial && s.lista.length && !s.parcial) r.lista = [];
    if (s.parcial && r.lista.length && !r.parcial) s.lista = [];
    const pasa = (id) => r.lista.filter(FILTROS.find((f) => f[0] === id)[2]);
    if (filtro !== 'todo' && !pasa(filtro).length) filtro = 'todo';
    for (const b of botones) {
      const n = pasa(b.id).length + (b.id === 'todo' ? s.lista.length : 0);
      b.n.textContent = String(n);
      b.el.hidden = !n && b.id !== 'todo';
      b.el.setAttribute('aria-pressed', String(b.id === filtro));
    }
    const lista = pasa(filtro);
    const datos = filtro === 'todo' ? s.lista : [];
    const total = lista.length + datos.length;
    cuenta.textContent = tr(!texto ? `${lista.length} wikis y guías` : !total ? '' : r.parcial || s.parcial ? 'Nada tiene todas esas palabras. Esto es lo más parecido:' : total === 1 ? '1 resultado' : `${total} resultados`);

    const partes = [];
    if (datos.length) partes.push(verServer(datos));
    if (texto) { if (lista.length) partes.push(grupo('Wikis', lista, ' por-orden')); } else for (const [id, t] of SECCIONES) { const xs = lista.filter((w) => w.c === id); if (xs.length) partes.push(grupo(t, xs)); }
    if (!total) partes.push(h('p', { class: 'secundario wiki-grupo' }, `No hay nada con «${texto}». Prueba con otra palabra, o `, h('a', { href: ctx.config.DISCORD, target: '_blank', rel: 'noopener noreferrer' }, 'pregunta en el Discord'), '.'));
    zona.replaceChildren(...partes);
  }
  const grupo = (titulo, xs, clase = '') => h('section', { class: 'wiki-grupo' }, h('h2', null, titulo), h('ul', { class: 'wiki-lista' + clase }, xs.map((w) => filas.get(w))));
  function verServer(xs) {
    const ul = h('ul', null, xs.slice(0, POCOS).map(verDato));
    const resto = xs.length - POCOS;
    const mas = resto > 0 ? h('button', { type: 'button', class: 'boton boton-chico', style: 'margin-top:var(--s-3)', onclick: () => { ul.append(...xs.slice(POCOS).map(verDato)); mas.remove(); ul.children[POCOS].querySelector('a, button').focus(); } }, `Ver ${resto} más`) : null;
    return h('section', { class: 'del-server' }, h('h2', null, 'En el server'), ul, mas);
  }

  // La búsqueda queda en la dirección, para poder pasarla por Discord.
  const anotar = () => {
    const q = caja.value.trim();
    const hash = q ? '#/wikis/' + encodeURIComponent(q) : '#/wikis';
    if (/^#\/wikis(\/|$)/.test(location.hash) && location.hash !== hash) history.replaceState(null, '', hash);
  };
  // Si estaba más abajo, vuelve al primer resultado.
  const subir = () => { const falta = barra.getBoundingClientRect().bottom - filtros.getBoundingClientRect().top; if (falta > 0) window.scrollBy({ top: -falta, behavior: 'instant' }); };
  caja.addEventListener('input', () => { pintar(); subir(); clearTimeout(reloj); reloj = setTimeout(anotar, 250); });
  const form = h('form', { role: 'search', onsubmit: (e) => { e.preventDefault(); caja.blur(); } }, // en el celular, Buscar esconde el teclado
    h('label', { for: 'buscar-wiki' }, 'Buscar en todo el server', h('span', { class: 'wiki-tecla' }, 'Tecla /')), caja);
  const alPulsar = (e) => {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) return;
    e.preventDefault();
    caja.focus();
    caja.select();
  };
  document.addEventListener('keydown', alPulsar);
  ctx.alSalir(() => { document.removeEventListener('keydown', alPulsar); clearTimeout(reloj); });

  const barra = h('div', { class: 'wiki-barra' }, form, cuenta);
  const filtros = h('div', { class: 'wiki-filtros', role: 'group', 'aria-label': 'Secciones' }, botones.map((b) => b.el));
  const poner = (q) => { let t = ''; try { t = decodeURIComponent(q || ''); } catch (e) { /* dirección cortada */ } if (t !== caja.value.trim()) caja.value = t.slice(0, 80); pintar(); };
  poner(pedido);
  const el = h('div', null, cabecera('bosque-azul', 'Wikis', 'Todos los mods del server en un buscador: qué hace cada uno, qué cambia aquí y dónde leer más.'),
    h('div', { class: 'contenedor seccion' }, barra, filtros, zona));
  el.cambiar = (p) => { poner(p[1]); return true; };
  return el;
}
