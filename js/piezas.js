// Piezas visuales que comparten varias páginas: fotos, cabeceras, ítems, comandos, barra de jefe, podio y reglas.
import { h, icono, enLinea, md, copiar, boton, aviso } from './ui.js?v=c94c3c4f';
import { tr, trx, fechaTexto } from './idioma.js?v=c94c3c4f';
import * as T from './tiempo.js?v=c94c3c4f';
import { FONDOS, fondo } from './fondos.js?v=c94c3c4f';
import { leerLlave } from './llave.js?v=c94c3c4f';

const L = window.Logica;

// ---------- Ítems pixelados 16×16 (img/items.png, una tira) ----------
const ITEMS = ['casa', 'mundo', 'puerta', 'trofeo', 'libro', 'medalla', 'huevo', 'ala', 'espadas', 'dado', 'disco', 'gema', 'moneda', 'cofre', 'escudo', 'consola', 'cartel', 'voz', 'campana', 'chat', 'brujula', 'calavera', 'torre', 'portal', 'cristal'];
export const item = (nombre, clase) => h('i', { class: 'item' + (clase ? ' ' + clase : ''), style: `--i:${Math.max(0, ITEMS.indexOf(nombre))}`, 'aria-hidden': 'true' });

// ---------- Fotos ----------
const juego = (slug, ext) => [480, 960, 1920].map((a) => `img/fondos/${slug}-${a}.${ext} ${a}w`).join(', ');
export function foto(slug, alt = '', sizes = '100vw', { ya = false, clase, foco } = {}) {
  const f = fondo(slug);
  return h('picture', { class: clase || null },
    h('source', { type: 'image/avif', srcset: juego(f.slug, 'avif'), sizes }),
    h('img', { loading: ya ? null : 'lazy', fetchpriority: ya ? 'high' : null, decoding: ya ? 'sync' : 'async', alt, width: '1920', height: '1057', style: `object-position:${foco || f.foco};background-color:${f.color}`, sizes, srcset: juego(f.slug, 'webp'), src: `img/fondos/${f.slug}-960.webp` }));
}

// Cabecera de página: una captura del server y el título apoyado en ella.
export function cabecera(slug, titulo, bajada, ...extra) {
  return h('header', { class: 'banda' },
    h('div', { class: 'banda-foto', 'aria-hidden': 'true' }, foto(slug, '', '(max-width: 700px) 60vw, 100vw', { ya: true })),
    h('div', { class: 'contenedor' }, typeof titulo === 'string' ? h('h1', null, titulo) : titulo, bajada ? h('p', { class: 'bajada' }, bajada) : null, extra));
}

export const seccion = (id, titulo, bajada, enlace, ...hijos) => h('section', { class: 'seccion contenedor', id, 'aria-labelledby': id + '-t' },
  h('div', { class: 'seccion-titulo' }, h('div', null, h('h2', { id: id + '-t' }, titulo), bajada ? h('p', null, bajada) : null), enlace ? h('a', { href: enlace[1] }, enlace[0]) : null), hijos);

// ---------- Texto ----------
export const mayuscula = (x) => x.charAt(0).toUpperCase() + x.slice(1);
export const miles = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
export const enPc = () => matchMedia('(min-width: 900px)').matches;
export const datos = (pares, clase = 'datos-lista') => h('dl', { class: clase }, pares.map(([a, b]) => h('div', null, h('dt', null, a), h('dd', null, /^\/\w/.test(b) ? h('code', null, b) : enLinea(b)))));

// Un comando que se copia al tocarlo. Lo que va entre < > lo completa el jugador.
export function comando(original, nota) {
  const texto = tr(original);
  const partes = texto.split(/(<[^>]+>)/).filter(Boolean).map((x) => (x[0] === '<' ? h('span', { class: 'hueco' }, x) : x));
  const limpio = texto.replace(/\s*<[^>]+>/g, '').trim() + (/</.test(texto) ? ' ' : '');
  const pie = h('span', { class: 'comando-pie' }, icono('copiar'));
  let reloj = null;
  const el = h('button', { type: 'button', class: 'comando', 'aria-label': `Copiar ${texto}`, onclick: async () => {
    try { await navigator.clipboard.writeText(limpio); } catch (e) { copiar(limpio); return; } // sin permiso: que lo explique el aviso
    el.classList.add('hecho');
    pie.replaceChildren(icono('check'), h('span', { role: 'status' }, 'Copiado'));
    clearTimeout(reloj);
    reloj = setTimeout(() => { el.classList.remove('hecho'); pie.replaceChildren(icono('copiar')); }, 1600);
  } }, h('code', null, partes), nota ? h('span', { class: 'comando-nota' }, nota) : null, pie);
  return el;
}

// La IP para copiar, con el Discord al lado para quien quiera saber más.
export const conexion = (ctx, ip) => h('div', { class: 'conexion' },
  ip ? comando(ip, 'IP del server. Toca para copiarla') : h('p', { class: 'secundario' }, 'La IP está en el Discord, junto al modpack.'),
  h('div', { class: 'conexion-ayuda' }, h('p', { class: 'pequeno secundario' }, '¿Quieres más información o algo falla?'),
    h('div', { class: 'fila' }, boton('Invitar a alguien', { clase: 'boton-chico', icono: 'persona', alPulsar: () => invitar(ip) }),
      boton('Pregunta en el Discord', { clase: 'boton-chico', href: ctx.config.DISCORD, externo: true, icono: 'chat' }))));

// Invitar: el menú de compartir del celular, o la invitación copiada para pegarla en un chat.
async function invitar(ip) {
  const texto = tr('Cobblebitches: aventura y Pokémon en el mismo Minecraft. Más de 500 estructuras, jefes, gimnasios y torneos cada semana. Entras con cuenta premium o sin ella.') + (ip ? `\nIP: ${ip}` : '');
  const url = location.origin + location.pathname;
  if (navigator.share && matchMedia('(pointer: coarse)').matches) {
    try { await navigator.share({ title: 'Cobblebitches', text: texto, url }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  try { await navigator.clipboard.writeText(`${texto}\n${url}`); aviso('Invitación copiada', 'Pégala donde quieras.', { icono: 'copiar' }); } catch (e) { copiar(`${texto}\n${url}`); }
}

// ---------- Torneos ----------
const FONDOS_TARJETA = FONDOS.filter((f) => !['noche', 'tierras-muertas'].includes(f.slug)).map((f) => f.slug);
export function portadaDe(t) {
  if (t.portada && FONDOS.some((f) => f.slug === t.portada)) return t.portada;
  let n = 0;
  for (const c of String(t.id)) n = (n * 31 + c.charCodeAt(0)) >>> 0;
  return FONDOS_TARJETA[n % FONDOS_TARJETA.length];
}
export const enlaceTorneo = (id) => '#/t/' + encodeURIComponent(id);
export const cuantosVan = (n) => (n === 0 ? 'Todavía no hay inscritos' : n === 1 ? 'Ya va 1 inscrito' : `Ya van ${n} inscritos`);

export function cuandoTexto(t) {
  if (t.horaOficial) return T.enAmbasZonas(t.horaOficial);
  if (t.calendario && t.calendario.inicio) {
    const dias = t.calendario.dias;
    const ini = L.formatoDiaLargo(L.slotInicio(t.calendario, 0, 0), L.PERU);
    const fin = L.formatoDiaLargo(L.slotInicio(t.calendario, dias - 1, 0), L.PERU);
    if (dias === 1) return trx('{0}, a la hora que más gente pueda', ini);
    // Se juega un solo día: "lunes 28 o martes 29 de diciembre".
    const mes = (x) => x.replace(/^.*? de /, '');
    if (dias === 2) return trx('{0} o {1}, según cuándo pueda más gente', mes(ini) === mes(fin) ? ini.replace(/ de .*$/, '') : ini, fin);
    return trx('Un día entre el {0} y el {1}, según cuándo pueda más gente', ini, fin);
  }
  return tr('Fecha por definir');
}

// Barra de jefe: cuánto falta para que cierre o empiece.
export function barraJefe(t, ctx) {
  const titulo = h('div', { class: 'jefe-titulo' });
  const relleno = h('div', { class: 'jefe-relleno' });
  const barra = h('div', { class: 'jefe-barra', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100' }, relleno);
  const pie = h('div', { class: 'jefe-pie' });
  const el = h('div', { class: 'jefe' }, titulo, barra, pie);
  function actualizar() {
    const ahora = Date.now();
    let frac = 1;
    let tit = t.nombre;
    let texto = '';
    const cierre = t.cierre ? new Date(t.cierre).getTime() : null;
    if (t.estado === 'abierto' && L.inscripcionesAbiertas(t, ahora)) {
      tit = 'Inscripciones abiertas';
      if (cierre) {
        const ini = Math.min(new Date(t.creado).getTime(), cierre - 864e5);
        frac = (cierre - ahora) / Math.max(1, cierre - ini);
        texto = `Cierran en ${T.duracion(cierre - ahora)}. ${cuantosVan(t.inscritos)}.`;
      } else {
        texto = `${cuantosVan(t.inscritos)}.`;
      }
    } else if (t.horaOficial && t.horaOficial * 60000 > ahora && t.estado !== 'finalizado') {
      const fin = t.horaOficial * 60000;
      frac = Math.min(1, (fin - ahora) / (7 * 864e5));
      tit = `Empieza en ${T.duracion(fin - ahora)}`;
      texto = T.enAmbasZonas(t.horaOficial);
    } else if (t.estado === 'llaves') {
      tit = 'En juego';
      texto = 'Las llaves están en marcha.';
    } else if (t.estado === 'finalizado') {
      frac = 0;
      tit = 'Terminado';
      texto = t.podio ? `Campeón: ${t.podio.campeon}` : '';
    } else {
      frac = 0.5;
      tit = 'Inscripciones cerradas';
      texto = t.horaOficial ? 'Falta publicar las llaves.' : 'Falta fijar el día y la hora oficial.';
    }
    frac = Math.max(0, Math.min(1, frac));
    titulo.textContent = tr(tit);
    pie.textContent = tr(texto);
    relleno.style.transform = `scaleX(${frac.toFixed(3)})`;
    barra.setAttribute('aria-valuenow', String(Math.round(frac * 100)));
    barra.setAttribute('aria-label', tr(tit));
  }
  actualizar();
  const id = setInterval(actualizar, 30000);
  ctx.alSalir(() => clearInterval(id));
  return el;
}

// Botones según el momento del torneo y si en este navegador ya se inscribió alguien.
export function accionesTorneo(ctx, t, { ver = false } = {}) {
  const base = enlaceTorneo(t.id);
  const yo = leerLlave(t.id);
  const editable = (t.estado === 'abierto' || t.estado === 'cerrado') && !t.horaOficial;
  const cambiar = (clase) => boton('Cambiar mis horarios', { clase, icono: 'calendario', alPulsar: () => { try { sessionStorage.setItem('cb-editar', t.id); } catch (e) { /* sin almacenamiento */ } ctx.navegar(base + '/disponibilidad'); } });
  const lista = [];
  const equipo = () => boton('Ver mi equipo', { href: base + '/mi-equipo', icono: 'candado' });
  if (yo && editable) lista.push(cambiar('boton-primario'));
  if (yo) lista.push(equipo());
  if (t.inscripcionesAbiertas) lista.push(boton(yo ? 'Inscribir a otra persona' : 'Inscribirme', { clase: yo ? 'boton-discreto' : 'boton-primario', href: base + '/inscribirme', icono: yo ? null : 'espada' }));
  if (!yo && editable && t.inscritos) lista.push(cambiar(''));
  if (!yo && t.inscritos && t.estado !== 'finalizado') lista.push(equipo());
  if (t.estado === 'llaves') lista.push(boton('Ver las llaves', { clase: 'boton-primario', href: base + '/llaves', icono: 'espada' }));
  if (ver) lista.push(boton('Ver el torneo', { clase: lista.length ? '' : 'boton-primario', href: base }));
  return h('div', { class: 'fila' }, lista);
}
// Qué legendarios ya no se pueden elegir, sin decir de quién son: los demás arman su equipo con esto. `null` si el torneo no los hace exclusivos.
export function legendariosTomados(d, indice) {
  const t = d.torneo;
  if (!t.reglas.legendariosExclusivos || t.estado === 'finalizado' || t.estado === 'llaves') return null;
  return Object.keys(d.tomados || {}).map((base) => { const e = L.especie(indice, base); return e ? e.nombre : base; }).sort((a, b) => a.localeCompare(b));
}
export const avisoTomados = (nombres) => (nombres.length
  ? [h('ul', { class: 'tomados-lista' }, nombres.map((n) => h('li', { class: 'chip chip-oro' }, n))), h('p', { class: 'pequeno secundario' }, 'Estos ya no se pueden elegir. No decimos de quién son.')]
  : [h('p', { class: 'secundario' }, 'Ninguno todavía: puedes elegir el que quieras.')]);
export const chipInscrito = (t) => { const yo = leerLlave(t.id); return yo ? h('span', { class: 'chip chip-abierto' }, icono('check'), `Estás inscrito como ${yo.nick}`) : null; };

// El camino del mes: campeones semanales y, al fondo, la final.
export function caminoRoad(road) {
  const mes = L.nombreMes(road.mes) || 'este mes';
  const f = road.final;
  const pasos = road.campeones.map((c) => h('li', { class: 'paso' },
    h('a', { href: enlaceTorneo(c.torneoId) }, h('span', { class: 'paso-nick' }, c.nick), h('span', { class: 'paso-nota' }, `Ganó el ${c.nombre}`))));
  if (!f) pasos.push(h('li', { class: 'paso pendiente' }, h('span', { class: 'paso-nick' }, 'Próximo campeón'), h('span', { class: 'paso-nota' }, 'Quien gane el siguiente torneo semanal')));
  const meta = f && f.campeon
    ? [h('span', { class: 'paso-nick' }, f.campeon), h('span', { class: 'paso-nota' }, `Campeón de ${mes}`)]
    : [h('span', { class: 'paso-nick' }, f ? f.nombre : `Final de ${mes}`), h('span', { class: 'paso-nota' }, f ? L.ESTADOS[f.estado] : 'Se anuncia cuando terminen los torneos semanales')];
  pasos.push(h('li', { class: 'paso final' + (f && f.campeon ? '' : ' pendiente') }, h('span', { class: 'paso-marca', 'aria-hidden': 'true' }, item('trofeo')), f ? h('a', { href: enlaceTorneo(f.id) }, meta) : meta));
  return h('ol', { class: 'camino', style: `--pasos:${pasos.length}` }, pasos);
}

export function podio(p, nota) {
  if (!p) return null;
  const puesto = (n, nick) => h('li', { class: `podio-puesto podio-${n}${nick ? '' : ' podio-vacio'}` },
    h('span', { class: 'podio-nick' }, nick || 'Desierto'), h('span', { class: 'podio-bloque' }, String(n)));
  return h('div', { class: 'pila' },
    h('ol', { class: 'podio', 'aria-label': 'Podio' }, puesto(1, p.campeon), puesto(2, p.subcampeon), puesto(3, p.tercero)),
    nota ? h('p', { class: 'secundario' }, nota) : null);
}

// Reglas en grupos plegables. "abiertos": cuántos grupos se muestran abiertos de entrada.
export function verReglas(grupos, abiertos, nota) {
  return h('div', { class: 'reglas' }, grupos.map((g, i) => h('details', { open: i < abiertos || null },
    h('summary', null, h('span', null, g.titulo), h('span', { class: 'pequeno tenue' }, g.reglas.length === 1 ? '1 regla' : `${g.reglas.length} reglas`)),
    h('dl', null, g.reglas.map((r) => h('div', null, r.tema ? h('dt', null, r.tema) : null,
      h('dd', null, enLinea(mayuscula(tr(r.texto))), r.lista ? h('ul', null, r.lista.map((x) => h('li', null, enLinea(x)))) : null)))))),
  nota ? h('p', { class: 'reglas-nota' }, nota) : null);
}

// Preguntas y novedades: el mismo plegable, con texto libre.
export const plegables = (pares, abiertos = 0) => h('div', { class: 'reglas' }, pares.map(([titulo, texto], i) => h('details', { open: i < abiertos || null },
  h('summary', null, h('span', null, titulo)), h('div', { class: 'texto plegable-texto' }, typeof texto === 'string' ? md(texto) : texto))));

// ---------- Server ----------
export { fechaTexto };

// El dueño, con su skin y su nombre flotando encima, como se ve dentro del juego.
export const tarjetaDueno = (d, ctx, titulo) => h('div', { class: 'dueno' },
  h('div', { class: 'dueno-escena' }, foto('sabana', '', '320px'),
    h('div', { class: 'dueno-figura' }, h('span', { class: 'etiqueta-nick' }, h('b', null, `[${d.rango}]`), ' ' + d.nick), h('img', { src: 'img/luchito280.png', width: '16', height: '32', alt: `Skin de ${d.nick}`, loading: 'lazy' }))),
  h('div', { class: 'dueno-datos' }, titulo, h('p', { class: 'dueno-nick' }, d.nick), h('p', { class: 'secundario' }, d.texto),
    h('div', { class: 'fila' }, h('a', { class: 'boton boton-chico', href: ctx.config.DISCORD, target: '_blank', rel: 'noopener noreferrer' }, icono('chat'), 'Escríbele en el Discord'))));
