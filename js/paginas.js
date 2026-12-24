// Páginas públicas: inicio, torneo, historial, Champions Road, galería del server y 404.
import { h, icono, bandera, boton, chipEstado, md, enLinea, vacio, aviso, avisoError, dialogo } from './ui.js?v=df5da587';
import * as T from './tiempo.js?v=df5da587';
import { FONDOS, urlFondo, srcsetFondo } from './fondos.js?v=df5da587';
import { crearCalendario } from './calendario.js?v=df5da587';
import { crearLlaves } from './llaves.js?v=df5da587';
import { verEquipo } from './equipo.js?v=df5da587';
import { borrarTodoLoGuardado } from './borrador.js?v=df5da587';
import { leerLlave, guardarLlave, olvidarLlave } from './llave.js?v=df5da587';
import { reglasDe, NOTA_REGLAS } from './reglas.js?v=df5da587';

const L = window.Logica;
const FONDOS_TARJETA = FONDOS.filter((f) => !['noche', 'tierras-muertas'].includes(f.slug)).map((f) => f.slug);

function portadaDe(t) {
  if (t.portada && FONDOS.some((f) => f.slug === t.portada)) return t.portada;
  let n = 0;
  for (const c of String(t.id)) n = (n * 31 + c.charCodeAt(0)) >>> 0;
  return FONDOS_TARJETA[n % FONDOS_TARJETA.length];
}

function foto(slug, alt, tamanos = '(min-width: 900px) 33vw, 100vw') {
  return h('img', { src: urlFondo(slug, 960), srcset: srcsetFondo(slug), sizes: tamanos, alt: alt || '', loading: 'lazy', decoding: 'async' });
}

const cuantosVan = (n) => (n === 0 ? 'Todavía no hay inscritos' : n === 1 ? 'Ya va 1 inscrito' : `Ya van ${n} inscritos`);

function cuandoTexto(t) {
  if (t.horaOficial) return T.enAmbasZonas(t.horaOficial);
  if (t.calendario && t.calendario.inicio) {
    const dias = t.calendario.dias;
    const ini = L.formatoDiaLargo(L.slotInicio(t.calendario, 0, 0), L.PERU);
    const fin = L.formatoDiaLargo(L.slotInicio(t.calendario, dias - 1, 0), L.PERU);
    if (dias === 1) return `${ini}, a la hora que más gente pueda`;
    // Se juega un solo día: "lunes 28 o martes 29 de diciembre".
    const mes = (x) => x.replace(/^.*? de /, '');
    if (dias === 2) return `${mes(ini) === mes(fin) ? ini.replace(/ de .*$/, '') : ini} o ${fin}, según cuándo pueda más gente`;
    return `Un día entre el ${ini} y el ${fin}, según cuándo pueda más gente`;
  }
  return 'Fecha por definir';
}
const mayuscula = (x) => x.charAt(0).toUpperCase() + x.slice(1);

// ---------- Barra de jefe ----------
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
    titulo.textContent = tit;
    pie.textContent = texto;
    relleno.style.width = (frac * 100).toFixed(1) + '%';
    barra.setAttribute('aria-valuenow', String(Math.round(frac * 100)));
    barra.setAttribute('aria-label', tit);
  }
  actualizar();
  const id = setInterval(actualizar, 30000);
  ctx.alSalir(() => clearInterval(id));
  return el;
}

// ---------- Piezas compartidas ----------
const enlaceTorneo = (id) => '#/t/' + encodeURIComponent(id);

// Una fila por torneo: captura, datos y, si terminó, su podio.
function filaTorneo(t) {
  const p = t.podio;
  const puesto = (n, nick) => h('li', { class: 'p' + n }, h('span', { class: 'num' }, String(n)), h('span', { class: 'nick' }, nick || 'Desierto'));
  return h('a', { class: 'fila-torneo', href: enlaceTorneo(t.id) },
    h('div', { class: 'fila-foto' }, foto(portadaDe(t), '', '(min-width: 720px) 240px, 100vw')),
    h('div', { class: 'fila-datos' },
      h('h3', null, t.nombre),
      h('div', { class: 'meta' },
        h('span', null, icono('calendario'), t.horaOficial ? L.formatoDiaLargo(t.horaOficial, L.PERU) : mayuscula(cuandoTexto(t))),
        h('span', null, icono('persona'), `${t.inscritos} ${t.estado === 'finalizado' ? 'jugador' : 'inscrito'}${t.inscritos === 1 ? '' : (t.estado === 'finalizado' ? 'es' : 's')}`),
        t.estado === 'abierto' && t.cierre && t.inscripcionesAbiertas ? h('span', null, icono('reloj'), 'Cierra en ' + T.duracion(new Date(t.cierre) - Date.now())) : null),
      t.tipo === 'final' ? h('span', { class: 'chip chip-oro' }, 'Final del mes') : null),
    p ? h('ol', { class: 'fila-podio', 'aria-label': 'Podio' }, puesto(1, p.campeon), puesto(2, p.subcampeon), puesto(3, p.tercero))
      : h('div', { class: 'fila-estado' }, chipEstado(t)));
}

// Mosaico de capturas: una de cada cinco va en grande.
function mosaico(slugs, crear) {
  return h('div', { class: 'mosaico' }, slugs.map((slug, i) => {
    const f = FONDOS.find((x) => x.slug === slug);
    const grande = i % 5 === 0;
    const el = crear(f, i, foto(slug, '', grande ? '(min-width: 900px) 580px, 100vw' : '(min-width: 900px) 290px, 50vw'));
    el.classList.add('mosaico-item');
    if (grande) el.classList.add('grande', i % 10 === 5 ? 'derecha' : 'izquierda');
    return el;
  }));
}

// El camino del mes: campeones semanales y, al fondo, la final.
function caminoRoad(road) {
  const mes = L.nombreMes(road.mes) || 'este mes';
  const f = road.final;
  const pasos = road.campeones.map((c) => h('li', { class: 'paso' },
    h('a', { href: enlaceTorneo(c.torneoId) }, h('span', { class: 'paso-nick' }, c.nick), h('span', { class: 'paso-nota' }, `Ganó el ${c.nombre}`))));
  if (!f) pasos.push(h('li', { class: 'paso pendiente' }, h('span', { class: 'paso-nick' }, 'Próximo campeón'), h('span', { class: 'paso-nota' }, 'Quien gane el siguiente torneo semanal')));
  const meta = f && f.campeon
    ? [h('span', { class: 'paso-nick' }, f.campeon), h('span', { class: 'paso-nota' }, `Campeón de ${mes}`)]
    : [h('span', { class: 'paso-nick' }, f ? f.nombre : `Final de ${mes}`), h('span', { class: 'paso-nota' }, f ? L.ESTADOS[f.estado] : 'Se anuncia cuando terminen los torneos semanales')];
  pasos.push(h('li', { class: 'paso final' + (f && f.campeon ? '' : ' pendiente') }, h('span', { class: 'paso-marca', 'aria-hidden': 'true' }, icono('trofeo')), f ? h('a', { href: enlaceTorneo(f.id) }, meta) : meta));
  return h('ol', { class: 'camino', style: `--pasos:${pasos.length}` }, pasos);
}

// ---------- Inicio ----------
export async function paginaInicio(ctx) {
  ctx.fondo(['spawn', 'estadio-afuera', 'tienda', 'cerezos', 'selva', 'coliseo', 'pueblo', 'aldea-colinas'], { pase: true, inicio: true });
  const d = await ctx.leer('estado');
  const vivos = d.torneos.filter((t) => t.estado !== 'finalizado');
  const destacado = vivos[0] || null;
  const c = d.campeonVigente;
  const raiz = h('div', { class: 'inicio' });
  const pie = h('p', { class: 'pie-foto', 'data-pie-foto': '' });

  // Un solo protagonista: el torneo en marcha o, si no hay, el campeón.
  if (destacado) {
    const abierto = destacado.inscripcionesAbiertas;
    const enlace = enlaceTorneo(destacado.id);
    raiz.append(h('section', { class: 'hero' }, h('div', { class: 'contenedor' },
      h('h1', null, destacado.nombre),
      h('p', { class: 'bajada' }, destacado.horaOficial ? `Se juega el ${cuandoTexto(destacado)}.` : `${mayuscula(cuandoTexto(destacado))}.`, abierto ? ' Inscríbete con tu equipo y marca todas las horas en que puedes jugar.' : ''),
      barraJefe(destacado, ctx),
      h('div', { class: 'fila' },
        abierto ? boton('Inscribirme', { clase: 'boton-primario', href: enlace + '/inscribirme', icono: 'espada' }) : null,
        boton(destacado.estado === 'llaves' ? 'Ver las llaves' : 'Ver el torneo', { clase: abierto ? '' : 'boton-primario', href: destacado.estado === 'llaves' ? enlace + '/llaves' : enlace }))), pie));
    ctx.api.adelantar('torneo', { id: destacado.id });
  } else if (c) {
    raiz.append(h('section', { class: 'hero' }, h('div', { class: 'contenedor' },
      h('h1', null, h('span', { class: 'oro' }, c.nick), ' es el campeón vigente'),
      h('p', { class: 'bajada' }, `Ganó el ${c.torneo}`, c.fecha ? ` el ${L.formatoDiaLargo(c.fecha, L.PERU)}` : '', '. El próximo torneo se anuncia en Discord.'),
      h('div', { class: 'fila' },
        boton('Ir al Discord', { clase: 'boton-primario', href: ctx.config.DISCORD, externo: true, icono: 'chat' }),
        boton('Ver cómo ganó', { href: enlaceTorneo(c.torneoId) + '/llaves', icono: 'trofeo' }))), pie));
    ctx.api.adelantar('torneo', { id: c.torneoId });
  } else {
    raiz.append(h('section', { class: 'hero' }, h('div', { class: 'contenedor' },
      h('h1', null, 'Torneos Pokémon cada semana'),
      h('p', { class: 'bajada' }, 'Inscríbete con tu equipo, marca las horas en que puedes jugar y sigue las llaves en vivo. El próximo torneo se anuncia en Discord.'),
      h('div', { class: 'fila' }, boton('Ir al Discord', { clase: 'boton-primario', href: ctx.config.DISCORD, externo: true, icono: 'chat' }))), pie));
  }

  // El equipo campeón, en su barra de objetos
  if (c && (destacado || c.equipo)) {
    raiz.append(h('section', { class: 'franja-campeon', 'aria-labelledby': 'campeon-titulo' }, h('div', { class: 'contenedor' },
      h('div', { class: 'franja-cabeza' }, h('img', { src: 'img/icono-180.png', alt: '', width: '48', height: '48' }),
        h('div', null,
          h('h2', { id: 'campeon-titulo' }, destacado ? [h('span', { class: 'oro' }, c.nick), ' es el campeón vigente'] : 'El equipo campeón'),
          destacado ? h('p', { class: 'secundario' }, `Ganó el ${c.torneo}. `, h('a', { href: enlaceTorneo(c.torneoId) + '/llaves' }, 'Ver cómo ganó')) : null)),
      c.equipo ? verEquipo(c.equipo, c.gimmicks, ctx.indice) : null)));
  }

  const mes = L.nombreMes(d.road.mes);
  raiz.append(h('section', { class: 'seccion contenedor', 'aria-labelledby': 'road-titulo' },
    h('div', { class: 'seccion-titulo' },
      h('div', null, h('h2', { id: 'road-titulo' }, 'Champions Road'), h('p', null, `Cada campeón semanal de ${mes || 'este mes'} va a la final. Quien la gane es el Campeón del mes.`)),
      h('a', { href: '#/road' }, 'Ver el camino completo')),
    caminoRoad(d.road)));

  const lista = vivos.concat(d.torneos.filter((t) => t.estado === 'finalizado').slice(0, 4));
  raiz.append(h('section', { class: 'seccion contenedor', 'aria-labelledby': 'torneos-titulo' },
    h('div', { class: 'seccion-titulo' }, h('h2', { id: 'torneos-titulo' }, 'Torneos'), h('a', { href: '#/historial' }, 'Ver el historial completo')),
    lista.length ? h('div', { class: 'filas' }, lista.map(filaTorneo)) : vacio('calendario', 'Todavía no hay torneos', 'Cuando el admin abra uno, aparece aquí.')));

  raiz.append(h('section', { class: 'seccion contenedor', 'aria-labelledby': 'reglas-titulo' },
    h('div', { class: 'seccion-titulo' }, h('div', null, h('h2', { id: 'reglas-titulo' }, 'Reglas'), h('p', null, 'Valen para todos los torneos del server.')), h('a', { href: '#/reglas' }, 'Ver todas las reglas')),
    verReglas(reglasDe(reglasVigentes(d)), 0)));

  raiz.append(h('section', { class: 'seccion contenedor', 'aria-labelledby': 'server-titulo' },
    h('div', { class: 'seccion-titulo' }, h('div', null, h('h2', { id: 'server-titulo' }, 'El server'), h('p', null, 'Todas son capturas del mundo de Cobblebitches.')), h('a', { href: '#/server' }, `Ver las ${FONDOS.length} capturas`)),
    mosaico(['tienda', 'estadio-arriba', 'cerezos', 'tundra', 'coliseo'], (f, i, img) => h('a', { class: 'galeria-item', href: '#/server', 'aria-label': f.nombre }, img, h('span', null, f.nombre)))));
  return raiz;
}

// ---------- Página de un torneo ----------
const PESTANAS = [
  { id: 'info', texto: 'Información', icono: 'info' },
  { id: 'inscritos', texto: 'Inscritos', icono: 'persona' },
  { id: 'disponibilidad', texto: 'Horarios', icono: 'calendario' },
  { id: 'llaves', texto: 'Llaves', icono: 'espada' },
];

export async function paginaTorneo(ctx, id, pestana) {
  const d = await ctx.leer('torneo', { id });
  const t = d.torneo;
  ctx.fondo(portadaDe(t) === 'estadio-arriba' || !t.portada ? 'estadio-arriba' : portadaDe(t));
  if (!PESTANAS.some((p) => p.id === pestana)) pestana = 'info';
  const base = '#/t/' + encodeURIComponent(t.id);

  const acciones = h('div', { class: 'fila' });
  if (t.inscripcionesAbiertas) acciones.append(boton('Inscribirme', { clase: 'boton-primario', href: base + '/inscribirme', icono: 'espada' }));
  if ((t.estado === 'abierto' || t.estado === 'cerrado') && !t.horaOficial && d.inscritos.length) {
    acciones.append(boton('Cambiar mis horarios', { icono: 'calendario', alPulsar: () => { try { sessionStorage.setItem('cb-editar', t.id); } catch (e) { /* sin almacenamiento */ } ctx.navegar(base + '/disponibilidad'); } }));
  }
  const cab = h('header', { class: 'cabecera contenedor' },
    h('nav', { class: 'migas', 'aria-label': 'Ruta' }, h('a', { href: '#/' }, 'Torneos'), h('span', { 'aria-hidden': 'true' }, '/'), h('span', null, t.nombre)),
    h('div', { class: 'titulo-fila' }, h('h1', null, t.nombre), chipEstado(t), t.tipo === 'final' ? h('span', { class: 'chip chip-oro' }, `Final de ${L.nombreMes(t.mes)}`) : null),
    h('div', { class: 'meta' },
      h('span', null, icono('calendario'), mayuscula(cuandoTexto(t))),
      h('span', null, icono('persona'), `${t.inscritos} de ${t.reglas.cupo} inscritos`),
      t.cierre && t.estado === 'abierto' ? h('span', null, icono('reloj'), `Inscripciones hasta el ${T.fechaHora(T.minutos(t.cierre), 'pe')} (Perú)`) : null),
    t.estado !== 'finalizado' ? barraJefe(t, ctx) : null,
    acciones);

  const visibles = PESTANAS.filter((p) => p.id !== 'llaves' || t.llaves);
  const hotbar = h('nav', { class: 'hotbar', 'aria-label': 'Secciones del torneo' }, visibles.map((p) =>
    h('a', { href: base + '/' + p.id, 'aria-current': p.id === pestana ? 'page' : null }, icono(p.icono), p.texto,
      p.id === 'inscritos' ? h('span', { class: 'contador' }, String(d.inscritos.length)) : null)));
  const contenido = h('div', { class: 'seccion' });
  const raiz = h('div', null, cab, h('div', { class: 'contenedor' }, hotbar, contenido));

  if (pestana === 'inscritos') contenido.append(vistaInscritos(ctx, d));
  else if (pestana === 'disponibilidad') contenido.append(vistaDisponibilidad(ctx, d, (v) => { ctx.editando = v; }));
  else if (pestana === 'llaves') contenido.append(vistaLlaves(ctx, d));
  else contenido.append(vistaInfo(ctx, d));

  return raiz;
}

function podio(p, nota) {
  if (!p) return null;
  const puesto = (n, nick) => h('li', { class: `podio-puesto podio-${n}${nick ? '' : ' podio-vacio'}` },
    h('span', { class: 'podio-nick' }, nick || 'Desierto'), h('span', { class: 'podio-bloque' }, String(n)));
  return h('div', { class: 'pila' },
    h('ol', { class: 'podio', 'aria-label': 'Podio' }, puesto(1, p.campeon), puesto(2, p.subcampeon), puesto(3, p.tercero)),
    nota ? h('p', { class: 'secundario' }, nota) : null);
}

// Premios escritos como "- **1.º:** cosa · cosa": una columna por puesto. Con otro formato se muestran tal cual.
const ORDINALES = { 1: '1.er puesto', 2: '2.º puesto', 3: '3.er puesto' };
export function leerPremios(texto) {
  const lineas = String(texto || '').split('\n').map((l) => l.trim()).filter(Boolean);
  const res = lineas.map((l) => {
    const m = /^[-•]\s+\*\*\s*([123])\s*\.?\s*(?:[ºo°]|er|do)?\s*(?:puesto|lugar)?\s*:?\s*\*\*\s*:?\s*(.+)$/i.exec(l);
    return m ? { puesto: Number(m[1]), cosas: m[2].split(/\s+·\s+/).filter(Boolean) } : null;
  });
  return res.length && res.every(Boolean) && new Set(res.map((r) => r.puesto)).size === res.length ? res.sort((x, y) => x.puesto - y.puesto) : null;
}

function verPremios(texto) {
  const premios = leerPremios(texto);
  if (!premios) return h('div', { class: 'panel texto' }, md(texto));
  return h('div', { class: 'premios' }, premios.map((p) => h('section', { class: 'premio premio-' + p.puesto },
    h('h3', null, ORDINALES[p.puesto]), h('ul', null, p.cosas.map((x) => h('li', null, enLinea(x)))))));
}

// Reglas en grupos plegables. "abiertos": cuántos grupos se muestran abiertos de entrada.
export function verReglas(grupos, abiertos) {
  return h('div', { class: 'reglas' }, grupos.map((g, i) => h('details', { open: i < abiertos || null },
    h('summary', null, h('span', null, g.titulo), h('span', { class: 'pequeno tenue' }, g.reglas.length === 1 ? '1 regla' : `${g.reglas.length} reglas`)),
    h('dl', null, g.reglas.map((r) => h('div', null, r.tema ? h('dt', null, r.tema) : null,
      h('dd', null, enLinea(mayuscula(r.texto)), r.lista ? h('ul', null, r.lista.map((x) => h('li', null, enLinea(x)))) : null)))))),
  h('p', { class: 'reglas-nota' }, NOTA_REGLAS));
}
const enPc = () => matchMedia('(min-width: 900px)').matches;

// Los números del torneo en marcha o, si no hay, los del último.
function reglasVigentes(d) {
  const t = d && (d.torneos.find((x) => x.estado !== 'finalizado') || d.torneos[0]);
  return Object.assign({}, L.REGLAS_DEF, t ? t.reglas : null);
}

function vistaInfo(ctx, d) {
  const t = d.torneo;
  const r = t.reglas;
  const bloque = (titulo, ...hijos) => h('section', { class: 'bloque' }, h('h2', null, titulo), hijos);
  const dato = (nombre, valor) => h('div', null, h('dt', null, nombre), h('dd', null, valor));
  const raiz = h('div', { class: 'info-torneo' });
  if (t.estado === 'finalizado') raiz.append(bloque('Podio', podio(t.podio, t.nota)));
  if (t.textos.premios) raiz.append(bloque('Premios', verPremios(t.textos.premios)));
  raiz.append(bloque('En resumen',
    t.textos.descripcion ? h('div', { class: 'texto' }, md(t.textos.descripcion)) : null,
    h('dl', { class: 'datos' },
      dato('Formato', 'Singles 6v6'),
      dato('Nivel', String(r.nivel)),
      dato('Cupo', `${r.cupo} jugadores`),
      dato('Iniciales', `Máximo ${r.maxIniciales}`),
      dato('Legendarios', `Máximo ${r.maxLegendarios}${r.legendariosExclusivos ? ', exclusivos' : ''}`),
      dato('Gimmicks', `Hasta ${r.maxGimmicks}`)),
    r.legendariosExclusivos ? h('p', { class: 'pequeno secundario' }, 'Míticos, ultraentes y paradoja cuentan como legendarios. El primero que se inscribe con uno se lo queda.') : null,
    r.especiesRepetidas ? null : h('p', { class: 'pequeno secundario' }, 'No se puede repetir especie.'),
    t.requiereCodigo ? h('p', { class: 'pequeno secundario' }, 'Para inscribirte necesitas el código que se da en Discord o en el server.') : null));
  if (t.tipo === 'final') {
    raiz.append(bloque('Clasificados', d.clasificados && d.clasificados.length ? h('ul', { class: 'clasificados' }, d.clasificados.map((n) => h('li', null, n))) : h('p', { class: 'secundario' }, 'Todavía no hay clasificados.')));
  }
  raiz.append(bloque('Reglas', verReglas(reglasDe(r, t.textos.reglas), enPc() ? 9 : 1)));
  return raiz;
}

const nombreEspecie = (ctx, id) => { const e = L.especie(ctx.indice, id); return e ? e.nombre : id; };

function vistaInscritos(ctx, d) {
  const t = d.torneo;
  if (!d.inscritos.length) {
    return vacio('persona', 'Todavía no hay inscritos', t.inscripcionesAbiertas ? 'Sé el primero en anotarte.' : null,
      t.inscripcionesAbiertas ? boton('Inscribirme', { clase: 'boton-primario', href: `#/t/${encodeURIComponent(t.id)}/inscribirme` }) : null);
  }
  const tomados = Object.entries(d.tomados || {});
  const lista = h('ol', { class: 'inscritos', style: 'list-style:none;padding:0;max-width:none' }, d.inscritos.map((i, n) => h('li', { class: 'inscrito' },
    h('div', { class: 'inscrito-fila' },
      h('span', { class: 'inscrito-num' }, String(n + 1)),
      bandera(i.pais),
      h('span', { class: 'inscrito-nick' }, i.nick),
      i.legendarios.length ? h('span', { class: 'inscrito-legendarios' }, i.legendarios.join(', ')) : null,
      h('span', { class: 'pequeno tenue' }, T.hace(i.creado))),
    t.equiposVisibles && i.equipo ? h('details', null, h('summary', null, 'Ver equipo'), h('div', { style: 'margin-top:var(--s-3)' }, verEquipo(i.equipo, i.gimmicks, ctx.indice))) : null)));
  return h('div', { class: 'pila' },
    t.equiposVisibles ? null : h('div', { class: 'aviso aviso-oro' }, icono('ojo'), h('p', null, 'Los equipos completos se muestran cuando se publican las llaves. Mientras tanto solo se ve qué legendarios ya están tomados, sin decir de quién son.')),
    tomados.length && t.reglas.legendariosExclusivos ? h('section', { class: 'bloque' }, h('h2', null, 'Legendarios tomados'),
      t.equiposVisibles
        ? h('dl', { class: 'tomados' }, tomados.map(([base, nick]) => h('div', null, h('dt', null, nombreEspecie(ctx, base)), h('dd', null, nick))))
        : h('p', null, tomados.map(([base]) => nombreEspecie(ctx, base)).join(', '))) : null,
    lista);
}

function vistaDisponibilidad(ctx, d, alEditar) {
  const t = d.torneo;
  const raiz = h('div', { class: 'pila' });
  const puedeEditar = (t.estado === 'abierto' || t.estado === 'cerrado') && !t.horaOficial && d.inscritos.length > 0;
  const mejores = L.mejoresHorarios(t.calendario, d.inscritos, 3, t.estado === 'finalizado' ? 0 : Date.now());
  if (t.horaOficial) raiz.append(h('div', { class: 'aviso aviso-oro' }, icono('estrella'), h('p', null, h('strong', null, 'Hora oficial: '), T.enAmbasZonas(t.horaOficial))));
  else if (!d.inscritos.length) raiz.append(h('div', { class: 'aviso' }, icono('info'), h('p', null, 'El calendario se llena a medida que la gente se inscribe y marca sus horarios.')));

  if (mejores.length && !t.horaOficial) {
    const horas = t.calendario.duracion / 60;
    raiz.append(h('section', { class: 'pila' },
      h('div', null, h('h2', null, 'Mejores horarios'), h('p', { class: 'secundario', style: 'margin-top:var(--s-2)' }, `Donde más gente puede jugar las ${horas % 1 ? horas.toFixed(1) : horas} horas que dura el torneo.`)),
      h('div', { class: 'mejores' }, mejores.map((m, i) => h('div', { class: 'mejor-item' },
        h('span', { class: 'num' }, String(i + 1)),
        h('span', { class: 'cuando' }, h('span', null, `${mayuscula(L.formatoDiaLargo(m.inicio, L.PERU).replace(/ de .*$/, ''))}, ${L.formatoHora(m.inicio, L.PERU)}`), h('small', null, T.enVecinos(m.inicio))),
        h('span', { class: 'verde' }, `${m.n} de ${d.inscritos.length}`))))));
  }

  const grupo = crearCalendario({ cal: t.calendario, modo: 'grupo', inscritos: d.inscritos, destacados: t.horaOficial ? [] : mejores.map((m) => m.inicio), oficial: t.horaOficial });
  raiz.append(h('section', { class: 'pila' }, h('h2', null, 'Disponibilidad de todos'), grupo.el));

  if (puedeEditar) {
    const zonaEdicion = h('section', { class: 'panel', id: 'mis-horarios' });
    const cancelar = () => { alEditar(false); dibujarInicio(); };
    const empezar = async () => {
      const guardado = leerLlave(t.id);
      if (!guardado) { pedirPin(); return; }
      alEditar(true);
      try {
        const r = await ctx.api.post('disponibilidad', { torneoId: t.id, ...guardado, soloVerificar: true });
        editar(r.nick, { llave: guardado.llave }, r.disponibilidad);
      } catch (err) {
        if (err.codigo === 'llave') { olvidarLlave(t.id); pedirPin(); }
        else alEditar(false);
        avisoError(err.message);
      }
    };
    const pedirPin = () => {
      const nick = h('input', { type: 'text', id: 'ed-nick', autocomplete: 'username', maxlength: '16', required: true });
      const pin = h('input', { type: 'text', class: 'pin', id: 'ed-pin', inputmode: 'numeric', pattern: '[0-9]{4,6}', maxlength: '6', autocomplete: 'off', required: true });
      const enviar = h('button', { type: 'submit', class: 'boton boton-primario' }, 'Continuar');
      const form = h('form', { class: 'formulario' },
        h('div', { class: 'doble' },
          h('div', { class: 'campo' }, h('label', { for: 'ed-nick' }, 'Tu nick'), nick),
          h('div', { class: 'campo' }, h('label', { for: 'ed-pin' }, 'Tu PIN'), pin, h('span', { class: 'ayuda' }, 'El que elegiste al inscribirte. Si lo olvidaste, pídele al admin que lo reinicie.'))),
        h('div', { class: 'fila' }, enviar, h('button', { type: 'button', class: 'boton boton-discreto', onclick: cancelar }, 'Cancelar')));
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        enviar.disabled = true; enviar.classList.add('cargando');
        try {
          const r = await ctx.api.post('disponibilidad', { torneoId: t.id, nick: nick.value.trim(), pin: pin.value, soloVerificar: true });
          guardarLlave(t.id, r.nick, r.llave || '');
          editar(r.nick, { pin: pin.value }, r.disponibilidad);
        } catch (err) {
          avisoError(err.message);
          enviar.disabled = false; enviar.classList.remove('cargando');
        }
      });
      zonaEdicion.replaceChildren(h('h2', { style: 'margin-bottom:var(--s-4)' }, 'Cambiar mis horarios'), form);
      alEditar(true);
      nick.focus();
    };
    const editar = (nick, acceso, rangos) => {
      const sel = L.slotsDesdeRangos(t.calendario, rangos);
      const cal = crearCalendario({ cal: t.calendario, modo: 'pintar', seleccion: sel });
      const guardar = h('button', { type: 'button', class: 'boton boton-primario' }, icono('check'), 'Guardar mis horarios');
      guardar.addEventListener('click', async () => {
        const rang = L.rangosDesdeSlots(cal.seleccion(), t.calendario.bloque);
        if (!rang.length) { avisoError('Marca al menos una hora en la que puedas jugar.'); return; }
        guardar.disabled = true; guardar.classList.add('cargando');
        try {
          await ctx.api.post('disponibilidad', { torneoId: t.id, nick, ...acceso, disponibilidad: rang });
          aviso('Horarios guardados', 'Ya aparecen en el calendario de todos.', { icono: 'calendario' });
          alEditar(false);
          ctx.recargar();
        } catch (err) {
          avisoError(err.message);
          guardar.disabled = false; guardar.classList.remove('cargando');
        }
      });
      zonaEdicion.replaceChildren(h('h2', null, `Horarios de ${nick}`), h('p', { class: 'secundario', style: 'margin:var(--s-2) 0 var(--s-4)' }, 'Pinta en verde las horas en que puedes jugar y guarda.'), cal.el,
        h('div', { class: 'fila', style: 'margin-top:var(--s-4)' }, guardar, h('button', { type: 'button', class: 'boton boton-discreto', onclick: cancelar }, 'Cancelar'),
          acceso.llave ? h('button', { type: 'button', class: 'boton boton-discreto', onclick: () => { olvidarLlave(t.id); pedirPin(); } }, `No soy ${nick}`) : null));
    };
    const dibujarInicio = () => zonaEdicion.replaceChildren(
      h('div', { class: 'fila', style: 'justify-content:space-between' },
        h('div', null, h('h2', null, '¿Ya estás inscrito?'), h('p', { class: 'secundario', style: 'margin-top:var(--s-2)' }, 'Puedes cambiar tus horarios con tu nick y tu PIN hasta que se fije la hora oficial.')),
        boton('Cambiar mis horarios', { icono: 'lapiz', alPulsar: empezar })));
    dibujarInicio();
    raiz.append(zonaEdicion);
    let pedido = false;
    if (location.hash.endsWith('/disponibilidad')) {
      try { pedido = sessionStorage.getItem('cb-editar') === t.id; if (pedido) sessionStorage.removeItem('cb-editar'); } catch (e) { /* sin almacenamiento */ }
    }
    if (pedido) empezar();
  }
  return raiz;
}

function vistaLlaves(ctx, d) {
  const t = d.torneo;
  if (!t.llaves) return vacio('espada', 'Las llaves todavía no se publican', 'Se publican cuando cierren las inscripciones y se fije la hora.');
  return h('div', { class: 'info-torneo' },
    t.estado === 'finalizado' ? h('section', { class: 'bloque' }, h('h2', null, 'Podio'), podio(t.podio, t.nota)) : null,
    h('section', { class: 'bloque' }, h('h2', null, 'Llaves'), crearLlaves({ llaves: t.llaves })));
}

// ---------- Historial ----------
export async function paginaHistorial(ctx) {
  ctx.fondo('coliseo');
  const d = await ctx.leer('estado');
  const fin = d.torneos.filter((t) => t.estado === 'finalizado');
  const filas = h('div', { class: 'filas' }, fin.map(filaTorneo));
  let quedan = d.anteriores || 0;
  let pagina = 0;
  // El resumen trae los más recientes; los demás se piden por tandas.
  const mas = quedan ? h('div', { style: 'margin-top:var(--s-5)' }, boton('Ver torneos anteriores', { icono: 'abajo', alPulsar: async () => {
    try {
      const r = await ctx.api.get('historial', { pagina: String(pagina + 1) });
      pagina++;
      quedan = r.quedan;
      filas.append(...r.torneos.map(filaTorneo));
      if (!quedan) mas.remove();
    } catch (e) { avisoError(e.message); }
  } })) : null;
  return h('div', null,
    h('header', { class: 'cabecera contenedor' }, h('h1', null, 'Historial'), h('p', { class: 'secundario' }, 'Todos los torneos que ya se jugaron, con su podio.')),
    h('div', { class: 'contenedor' }, fin.length ? [filas, mas] : vacio('trofeo', 'Todavía no hay torneos terminados', 'El primer campeón aparece aquí.')));
}

// ---------- Champions Road ----------
export async function paginaRoad(ctx, mesPedido) {
  ctx.fondo('estadio-afuera');
  const d = await ctx.leer('estado');
  // Con muchos torneos, el mes más viejo del resumen puede venir incompleto: no se ofrece.
  const cortado = d.anteriores ? d.torneos[d.torneos.length - 1].mes : null;
  const meses = [...new Set(d.torneos.filter((t) => t.mes && t.mes !== cortado && (t.estado === 'finalizado' || t.tipo === 'final')).map((t) => t.mes).concat(d.road.mes))].sort().reverse();
  const mes = meses.includes(mesPedido) ? mesPedido : d.road.mes;
  const road = L.championsRoad(d.torneos, mes);
  const campeones = new Set(road.campeones.map((c) => L.claveNick(c.nick)));
  const comodines = road.clasificados.filter((n) => !campeones.has(L.claveNick(n)));
  return h('div', null,
    h('header', { class: 'cabecera contenedor' },
      h('h1', null, 'Champions Road'),
      h('p', { class: 'bajada', style: 'max-width:56ch' }, 'Cada campeón semanal clasifica a la final del mes. Quien gane la final es el Campeón del mes.'),
      meses.length > 1 ? h('div', { class: 'opciones', role: 'group', 'aria-label': 'Mes' }, meses.map((m) => h('a', { class: 'boton boton-chico' + (m === mes ? ' boton-primario' : ''), href: '#/road/' + m, 'aria-current': m === mes ? 'page' : null }, L.nombreMes(m)))) : null),
    h('div', { class: 'contenedor seccion' },
      h('section', { class: 'camino-grande', 'aria-label': `Camino de ${L.nombreMes(mes)}` }, h('h2', null, `Camino de ${L.nombreMes(mes)}`), caminoRoad(road)),
      comodines.length ? h('p', null, 'También van a la final como invitados: ', h('span', { class: 'oro' }, comodines.join(', ')), '.') : null,
      h('p', { class: 'pequeno secundario' }, 'Si alguien gana más de una semana ocupa un solo cupo. El admin puede sumar invitados.')));
}

// ---------- Reglas ----------
export async function paginaReglas(ctx) {
  ctx.fondo('estadio-arriba');
  // El texto no depende del servidor: si tarda, se muestra ya y solo se repinta si cambian los números.
  const pedido = ctx.leer('estado').catch(() => null);
  const d = await Promise.race([pedido, new Promise((r) => setTimeout(() => r(null), 250))]);
  const r = reglasVigentes(d);
  if (!d) pedido.then((x) => { if (x && location.hash === '#/reglas' && ['maxIniciales', 'maxLegendarios', 'maxGimmicks', 'nivel', 'legendariosExclusivos', 'especiesRepetidas'].some((k) => reglasVigentes(x)[k] !== r[k])) ctx.recargar(); });
  return h('div', null,
    h('header', { class: 'cabecera contenedor' }, h('h1', null, 'Reglas'), h('p', { class: 'bajada', style: 'max-width:56ch' }, 'Valen para todos los torneos del server. Si un torneo tiene alguna regla propia, sale en su página.')),
    h('div', { class: 'contenedor seccion' }, verReglas(reglasDe(r), enPc() ? 9 : 1)));
}

// ---------- Privacidad ----------
export async function paginaPrivacidad(ctx) {
  ctx.fondo('noche');
  const bloque = (titulo, ...hijos) => h('section', { class: 'bloque' }, h('h2', null, titulo), hijos);
  const puntos = (...xs) => h('ul', null, xs.map((x) => h('li', null, enLinea(x))));
  return h('div', null,
    h('header', { class: 'cabecera contenedor' }, h('h1', null, 'Privacidad'), h('p', { class: 'bajada', style: 'max-width:56ch' }, 'Qué datos usa la página de torneos, quién los ve y cuánto duran.')),
    h('div', { class: 'contenedor seccion info-torneo' },
      bloque('Qué es público', puntos('Tu nick, tu país y los horarios que marcas, desde que te inscribes.', 'Tu equipo y tus gimmicks, cuando se publican las llaves.', 'Tus resultados. El aviso de tu inscripción (nick y país) también sale en el Discord del server.')),
      bloque('Qué ve solo el admin', puntos('Tu usuario de Discord y tu comentario. Se usan para avisarte de tu partida y organizar el torneo.', 'El PIN que eliges no lo ve nadie, ni el admin: se guarda transformado y no se puede leer. Si lo olvidas, el admin te crea otro.')),
      bloque('Dónde y cuánto tiempo', puntos('Todo se guarda en una hoja de cálculo de Google que maneja el admin.', 'Tu Discord, tu comentario y tu PIN se borran unos **30 días** después del torneo.', 'Tu nick, tu equipo y tus resultados se quedan en el historial.', 'Lo que ya se publicó en Discord no se borra desde aquí.')),
      bloque('Tus opciones', h('p', null, 'Para ver, corregir o borrar tus datos, escríbele al admin en ', h('a', { href: ctx.config.DISCORD, target: '_blank', rel: 'noopener noreferrer' }, 'el Discord del server'), '.'),
        h('p', null, 'En este navegador se guarda tu borrador de inscripción (7 días), tu acceso para cambiar horarios y una copia de la página para que abra rápido. No hay publicidad ni programas que te sigan.'),
        h('div', null, boton('Borrar lo guardado en este navegador', { icono: 'papelera', alPulsar: () => { borrarTodoLoGuardado(); aviso('Listo', 'Se borró lo guardado en este navegador.', { icono: 'papelera' }); } })))));
}

// ---------- El server (galería) ----------
export async function paginaServer(ctx) {
  ctx.fondo('spawn');
  const abrir = (i) => {
    let actual = i;
    const img = h('img', { alt: '' });
    const pie = h('span');
    const mostrar = () => {
      const f = FONDOS[actual];
      img.src = urlFondo(f.slug, 1920);
      img.alt = f.nombre;
      pie.textContent = `${f.nombre} (${actual + 1} de ${FONDOS.length})`;
    };
    const ir = (n) => { actual = (actual + n + FONDOS.length) % FONDOS.length; mostrar(); };
    const d = h('dialog', { class: 'visor', 'aria-label': 'Captura del server' },
      h('figure', null, img),
      h('div', { class: 'visor-pie contenedor' },
        h('button', { type: 'button', class: 'boton', onclick: () => ir(-1), 'aria-label': 'Anterior' }, icono('izquierda')),
        pie,
        h('div', { class: 'fila' },
          h('button', { type: 'button', class: 'boton', onclick: () => ir(1), 'aria-label': 'Siguiente' }, icono('derecha')),
          h('button', { type: 'button', class: 'boton', onclick: () => d.close(), 'aria-label': 'Cerrar' }, icono('cruz')))));
    d.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') ir(1); if (e.key === 'ArrowLeft') ir(-1); });
    d.addEventListener('close', () => d.remove());
    d.addEventListener('click', (e) => { if (e.target === d || e.target.tagName === 'FIGURE') d.close(); });
    document.body.append(d);
    mostrar();
    d.showModal();
  };
  return h('div', null,
    h('header', { class: 'cabecera contenedor' }, h('h1', null, 'El server'), h('p', { class: 'secundario' }, `${FONDOS.length} capturas de Cobblebitches. Toca una para verla en grande.`)),
    h('div', { class: 'contenedor' }, mosaico(FONDOS.map((f) => f.slug), (f, i, img) =>
      h('button', { type: 'button', class: 'galeria-item', onclick: () => abrir(i), 'aria-label': `Ver ${f.nombre}` }, img, h('span', null, f.nombre)))));
}

export async function paginaNoEncontrada(ctx) {
  ctx.fondo('tierras-muertas');
  return h('div', { class: 'contenedor seccion' }, vacio('alerta', 'Aquí no hay nada', 'Esa página no existe o el torneo se borró.', boton('Volver al inicio', { clase: 'boton-primario', href: '#/' })));
}

export { dialogo };
