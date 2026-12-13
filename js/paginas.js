// Páginas públicas: inicio, torneo, historial, Champions Road, galería del server y 404.
import { h, icono, bandera, boton, chipEstado, md, vacio, aviso, avisoError, dialogo } from './ui.js';
import * as T from './tiempo.js';
import { FONDOS, urlFondo, srcsetFondo } from './fondos.js';
import { crearCalendario } from './calendario.js';
import { crearLlaves } from './llaves.js';
import { verEquipo } from './equipo.js';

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

function cuandoTexto(t) {
  if (t.horaOficial) return T.enAmbasZonas(t.horaOficial);
  if (t.calendario && t.calendario.inicio) {
    const ini = L.slotInicio(t.calendario, 0, 0);
    const fin = L.slotInicio(t.calendario, t.calendario.dias - 1, 0);
    return t.calendario.dias > 1 ? `Entre el ${L.formatoDia(ini, L.PERU)} y el ${L.formatoDia(fin, L.PERU)} (hora por votar)` : `${L.formatoDiaLargo(ini, L.PERU)} (hora por votar)`;
  }
  return 'Fecha por definir';
}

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
      tit = `${t.nombre}: inscripciones abiertas`;
      if (cierre) {
        const ini = Math.min(new Date(t.creado).getTime(), cierre - 864e5);
        frac = (cierre - ahora) / Math.max(1, cierre - ini);
        texto = `Cierran en ${T.duracion(cierre - ahora)}. Ya van ${t.inscritos} inscritos.`;
      } else {
        texto = `Ya van ${t.inscritos} inscritos.`;
      }
    } else if (t.horaOficial && t.horaOficial * 60000 > ahora && t.estado !== 'finalizado') {
      const fin = t.horaOficial * 60000;
      frac = Math.min(1, (fin - ahora) / (7 * 864e5));
      tit = `${t.nombre} empieza en ${T.duracion(fin - ahora)}`;
      texto = T.enAmbasZonas(t.horaOficial);
    } else if (t.estado === 'llaves') {
      tit = `${t.nombre}: en juego`;
      texto = 'Las llaves están en marcha.';
    } else if (t.estado === 'finalizado') {
      frac = 0;
      tit = `${t.nombre}: terminado`;
      texto = t.podio ? `Campeón: ${t.podio.campeon}` : '';
    } else {
      frac = 0.5;
      tit = `${t.nombre}: inscripciones cerradas`;
      texto = 'Falta fijar la hora oficial. Mira el calendario de horarios.';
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

function tarjetaTorneo(t) {
  const enlace = '#/t/' + encodeURIComponent(t.id);
  return h('a', { class: 'tarjeta', href: enlace },
    h('div', { class: 'tarjeta-foto' }, foto(portadaDe(t), ''), chipEstado(t)),
    h('div', { class: 'tarjeta-cuerpo' },
      h('span', { class: 'tarjeta-titulo' }, t.nombre),
      h('div', { class: 'meta' },
        h('span', null, icono('calendario'), t.horaOficial ? T.fechaHora(t.horaOficial, T.zonaActual()) : cuandoTexto(t)),
        h('span', null, icono('persona'), `${t.inscritos} inscritos`),
        t.podio ? h('span', { class: 'oro' }, icono('trofeo'), t.podio.campeon) : null,
        t.estado === 'abierto' && t.cierre && t.inscripcionesAbiertas ? h('span', null, icono('reloj'), 'Cierra en ' + T.duracion(new Date(t.cierre) - Date.now())) : null),
      t.tipo === 'final' ? h('span', { class: 'chip chip-oro' }, 'Final del mes') : null));
}

// ---------- Inicio ----------
export async function paginaInicio(ctx) {
  ctx.fondo(['spawn', 'estadio-afuera', 'tienda', 'cerezos', 'selva', 'coliseo', 'pueblo', 'aldea-colinas'], { pase: true, inicio: true });
  const d = await ctx.api.get('estado');
  const vivos = d.torneos.filter((t) => t.estado !== 'finalizado');
  const destacado = vivos[0] || null;
  const raiz = h('div');

  const acciones = h('div', { class: 'fila' });
  if (destacado) {
    if (destacado.inscripcionesAbiertas) {
      acciones.append(boton('Inscribirme', { clase: 'boton-primario', href: `#/t/${encodeURIComponent(destacado.id)}/inscribirme`, icono: 'espada' }));
      acciones.append(boton('Ver el torneo', { href: `#/t/${encodeURIComponent(destacado.id)}` }));
    } else {
      acciones.append(boton('Ver el torneo', { clase: 'boton-primario', href: `#/t/${encodeURIComponent(destacado.id)}` }));
    }
  } else {
    acciones.append(boton('Ir al Discord', { clase: 'boton-primario', href: ctx.config.DISCORD, externo: true, icono: 'chat' }));
    acciones.append(boton('Ver campeones', { href: '#/historial', icono: 'trofeo' }));
  }
  raiz.append(h('section', { class: 'hero' }, h('div', { class: 'contenedor' },
    h('p', { class: 'pie-foto', 'data-pie-foto': '' }),
    h('h1', null, 'Torneos Cobblebitches'),
    h('p', { class: 'bajada' }, 'Torneos Pokémon cada semana en el server. Inscríbete con tu equipo, marca las horas en que puedes jugar y sigue las llaves en vivo.'),
    destacado ? barraJefe(destacado, ctx) : h('p', { class: 'bajada secundario' }, 'No hay torneos abiertos ahora. El próximo se anuncia en Discord.'),
    acciones)));

  // Campeón vigente + Champions Road
  const bloque = h('div', { class: 'rejilla-2' });
  const c = d.campeonVigente;
  if (c) {
    bloque.append(h('article', { class: 'panel panel-oro campeon', 'aria-labelledby': 'campeon-titulo' },
      h('div', { class: 'campeon-cabeza' }, h('img', { src: 'img/icono-180.png', alt: '' }),
        h('div', null, h('h2', { id: 'campeon-titulo', class: 'pequeno secundario', style: 'text-shadow:none' }, 'Campeón vigente'),
          h('div', { class: 'campeon-nick' }, c.nick))),
      h('p', { class: 'secundario' }, `Ganó el ${c.torneo}`, c.fecha ? `, ${L.formatoDiaLargo(c.fecha, L.PERU)}` : '', '.'),
      c.equipo ? verEquipo(c.equipo, c.gimmicks, ctx.indice) : null,
      h('div', null, boton('Ver ese torneo', { href: `#/t/${encodeURIComponent(c.torneoId)}`, clase: 'boton-chico' }))));
  }
  bloque.append(resumenRoad(d));
  raiz.append(h('section', { class: 'seccion contenedor' }, bloque));

  // Torneos
  const lista = vivos.concat(d.torneos.filter((t) => t.estado === 'finalizado').slice(0, 6 - Math.min(vivos.length, 3)));
  raiz.append(h('section', { class: 'seccion contenedor', 'aria-labelledby': 'torneos-titulo' },
    h('div', { class: 'seccion-titulo' }, h('h2', { id: 'torneos-titulo' }, 'Torneos'), h('a', { href: '#/historial' }, 'Ver el historial completo')),
    lista.length ? h('div', { class: 'torneos' }, lista.map(tarjetaTorneo)) : vacio('calendario', 'Todavía no hay torneos', 'Cuando el admin abra uno, aparece aquí.')));

  // El server
  const muestra = ['estadio-arriba', 'tienda', 'cerezos', 'tundra', 'coliseo', 'noche'];
  raiz.append(h('section', { class: 'seccion contenedor', 'aria-labelledby': 'server-titulo' },
    h('div', { class: 'seccion-titulo' }, h('div', null, h('h2', { id: 'server-titulo' }, 'El server'), h('p', null, 'Así se ve Cobblebitches. Todas son capturas del mundo.')), h('a', { href: '#/server' }, 'Ver las 15 capturas')),
    h('div', { class: 'tira' }, muestra.map((slug) => {
      const f = FONDOS.find((x) => x.slug === slug);
      return h('a', { class: 'galeria-item', href: '#/server', 'aria-label': f.nombre }, foto(slug, f.nombre, '(min-width: 900px) 16vw, 33vw'));
    }))));
  return raiz;
}

function resumenRoad(d) {
  const r = d.road;
  const mes = L.nombreMes(r.mes);
  const panel = h('article', { class: 'panel', 'aria-labelledby': 'road-titulo' },
    h('div', { class: 'panel-titulo' }, icono('bandera', 'oro'), h('h2', { id: 'road-titulo' }, 'Champions Road')),
    h('p', { class: 'secundario' }, `Cada campeón semanal de ${mes || 'este mes'} va a la final del mes. Quien la gane es el Campeón del mes.`));
  const camino = h('div', { class: 'camino' });
  r.campeones.forEach((c) => camino.append(h('div', { class: 'paso-camino' }, h('span', { class: 'oro' }, c.nick), h('div', { class: 'pequeno secundario' }, `Ganó el ${c.nombre}`))));
  if (!r.final || !r.final.campeon) camino.append(h('div', { class: 'paso-camino pendiente' }, h('span', { class: 'secundario' }, 'Próximo campeón semanal'), h('div', { class: 'pequeno tenue' }, 'Puede ser tú.')));
  camino.append(h('div', { class: 'paso-camino final' + (r.final && r.final.campeon ? '' : ' pendiente') },
    h('span', null, r.final && r.final.campeon ? `${r.final.campeon}, Campeón de ${mes}` : `Final de ${mes || 'mes'}`),
    h('div', { class: 'pequeno tenue' }, r.final ? Logica.ESTADOS[r.final.estado] : 'Se juega cuando terminen los torneos del mes.')));
  panel.append(camino, h('a', { href: '#/road' }, 'Ver el Champions Road'));
  return panel;
}

// ---------- Página de un torneo ----------
const PESTANAS = [
  { id: 'info', texto: 'Información', icono: 'info' },
  { id: 'inscritos', texto: 'Inscritos', icono: 'persona' },
  { id: 'disponibilidad', texto: 'Horarios', icono: 'calendario' },
  { id: 'llaves', texto: 'Llaves', icono: 'espada' },
];

export async function paginaTorneo(ctx, id, pestana) {
  let d = await ctx.api.get('torneo', { id });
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
      h('span', null, icono('calendario'), cuandoTexto(t)),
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

  let editando = false;
  const pintar = () => {
    if (pestana === 'info') contenido.replaceChildren(vistaInfo(ctx, d));
    else if (pestana === 'inscritos') contenido.replaceChildren(vistaInscritos(ctx, d));
    else if (pestana === 'disponibilidad') contenido.replaceChildren(vistaDisponibilidad(ctx, d, (v) => { editando = v; }));
    else if (pestana === 'llaves') contenido.replaceChildren(vistaLlaves(ctx, d));
  };
  pintar();

  if (pestana !== 'info' && t.estado !== 'finalizado') {
    const intervalo = setInterval(async () => {
      if (document.visibilityState !== 'visible' || editando) return;
      try {
        d = await ctx.api.get('torneo', { id });
        if (!editando) pintar();
      } catch (e) { /* se reintenta en la próxima vuelta */ }
    }, 40000);
    ctx.alSalir(() => clearInterval(intervalo));
  }
  return raiz;
}

function podio(p, nota) {
  if (!p) return null;
  const puesto = (n, nick, num) => h('div', { class: `podio-puesto podio-${n}${nick ? '' : ' podio-vacio'}` },
    h('span', { class: 'podio-nick' }, nick || 'Desierto'), h('div', { class: 'podio-bloque' }, num));
  return h('div', { class: 'pila' },
    h('div', { class: 'podio', role: 'list', 'aria-label': 'Podio' }, puesto(2, p.subcampeon, '2'), puesto(1, p.campeon, '1'), puesto(3, p.tercero, '3')),
    nota ? h('p', { class: 'secundario' }, nota) : null);
}

function vistaInfo(ctx, d) {
  const t = d.torneo;
  const r = t.reglas;
  const izquierda = h('div', { class: 'pila' });
  if (t.estado === 'finalizado') izquierda.append(h('section', { class: 'panel' }, h('h2', { style: 'margin-bottom:var(--s-5)' }, 'Podio'), podio(t.podio, t.nota)));
  if (t.textos.descripcion) izquierda.append(h('section', { class: 'panel texto' }, md(t.textos.descripcion)));
  if (t.textos.reglas) izquierda.append(h('section', { class: 'panel texto' }, h('h2', { style: 'margin-bottom:var(--s-4)' }, 'Reglas'), md(t.textos.reglas)));
  const derecha = h('div', { class: 'pila' });
  derecha.append(h('section', { class: 'panel' }, h('h2', { style: 'margin-bottom:var(--s-4)' }, 'En resumen'),
    h('ul', { class: 'texto' },
      h('li', null, `Singles 6v6, nivel ${r.nivel}.`),
      h('li', null, `Máximo ${r.maxIniciales} inicial y ${r.maxLegendarios} legendarios, míticos, ultraentes o paradoja.`),
      r.legendariosExclusivos ? h('li', null, 'Los legendarios son exclusivos: el primero que se inscribe se lo queda.') : null,
      h('li', null, `Hasta ${r.maxGimmicks} gimmicks, fijos todo el torneo.`),
      r.especiesRepetidas ? null : h('li', null, 'No se puede repetir especie.'),
      h('li', null, `Cupo: ${r.cupo} jugadores.`),
      t.requiereCodigo ? h('li', null, 'Para inscribirte necesitas el código que se da en Discord o en el server.') : null)));
  if (t.textos.premios) derecha.append(h('section', { class: 'panel panel-oro texto' }, h('h2', { style: 'margin-bottom:var(--s-4)' }, 'Premios'), md(t.textos.premios)));
  if (t.tipo === 'final') {
    derecha.append(h('section', { class: 'panel' }, h('h2', { style: 'margin-bottom:var(--s-4)' }, 'Clasificados'),
      d.clasificados && d.clasificados.length ? h('ul', null, d.clasificados.map((n) => h('li', null, n))) : h('p', { class: 'secundario' }, 'Todavía no hay clasificados.')));
  }
  return h('div', { class: 'rejilla-2' }, izquierda, derecha);
}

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
      i.legendarios.map((l) => h('span', { class: 'chip chip-oro' }, l)),
      h('span', { class: 'pequeno tenue' }, T.hace(i.creado))),
    t.equiposVisibles && i.equipo ? h('details', null, h('summary', null, 'Ver equipo'), h('div', { style: 'margin-top:var(--s-3)' }, verEquipo(i.equipo, i.gimmicks, ctx.indice))) : null)));
  return h('div', { class: 'pila' },
    t.equiposVisibles ? null : h('div', { class: 'aviso aviso-oro' }, icono('ojo'), h('p', null, 'Los equipos completos se muestran cuando se publican las llaves. Mientras tanto solo se ven los legendarios, porque son exclusivos.')),
    tomados.length && t.reglas.legendariosExclusivos ? h('section', { class: 'panel' }, h('h2', { style: 'margin-bottom:var(--s-3)' }, 'Legendarios tomados'),
      h('div', { class: 'fila' }, tomados.map(([base, nick]) => {
        const e = L.especie(ctx.indice, base);
        return h('span', { class: 'chip chip-oro' }, `${e ? e.nombre : base}: ${nick}`);
      }))) : null,
    lista);
}

function vistaDisponibilidad(ctx, d, alEditar) {
  const t = d.torneo;
  const raiz = h('div', { class: 'pila' });
  const puedeEditar = (t.estado === 'abierto' || t.estado === 'cerrado') && !t.horaOficial && d.inscritos.length > 0;
  const mejores = L.mejoresHorarios(t.calendario, d.inscritos, 3);
  if (t.horaOficial) raiz.append(h('div', { class: 'aviso aviso-oro' }, icono('estrella'), h('p', null, h('strong', null, 'Hora oficial: '), T.enAmbasZonas(t.horaOficial))));
  else if (!d.inscritos.length) raiz.append(h('div', { class: 'aviso' }, icono('info'), h('p', null, 'El calendario se llena a medida que la gente se inscribe y marca sus horarios.')));

  if (mejores.length && !t.horaOficial) {
    const horas = t.calendario.duracion / 60;
    raiz.append(h('section', { class: 'pila' },
      h('div', null, h('h2', null, 'Mejores horarios'), h('p', { class: 'secundario', style: 'margin-top:var(--s-2)' }, `Donde más gente puede jugar las ${horas % 1 ? horas.toFixed(1) : horas} horas que dura el torneo.`)),
      h('div', { class: 'mejores' }, mejores.map((m, i) => h('div', { class: 'mejor-item' },
        h('span', { class: 'num' }, String(i + 1)),
        h('span', { class: 'cuando' }, h('span', null, `${L.formatoDiaLargo(m.inicio, L.PERU)}, ${L.formatoHora(m.inicio, L.PERU)}`), h('small', null, `${L.formatoHora(m.inicio, -180)} en Argentina y Chile`)),
        h('span', { class: 'verde' }, `${m.n} de ${d.inscritos.length}`))))));
  }

  const grupo = crearCalendario({ cal: t.calendario, modo: 'grupo', inscritos: d.inscritos, destacados: t.horaOficial ? [] : mejores.map((m) => m.inicio), oficial: t.horaOficial });
  raiz.append(h('section', { class: 'pila' }, h('h2', null, 'Disponibilidad de todos'), grupo.el));

  if (puedeEditar) {
    const zonaEdicion = h('section', { class: 'panel', id: 'mis-horarios' });
    const empezar = () => {
      const nick = h('input', { type: 'text', id: 'ed-nick', autocomplete: 'username', maxlength: '16', required: true });
      const pin = h('input', { type: 'password', id: 'ed-pin', inputmode: 'numeric', pattern: '[0-9]{4}', maxlength: '4', autocomplete: 'current-password', required: true });
      const enviar = h('button', { type: 'submit', class: 'boton boton-primario' }, 'Continuar');
      const form = h('form', { class: 'formulario' },
        h('div', { class: 'doble' },
          h('div', { class: 'campo' }, h('label', { for: 'ed-nick' }, 'Tu nick'), nick),
          h('div', { class: 'campo' }, h('label', { for: 'ed-pin' }, 'Tu PIN'), pin, h('span', { class: 'ayuda' }, 'El PIN de 4 números que elegiste al inscribirte. Si lo olvidaste, pídele al admin que lo reinicie.'))),
        h('div', { class: 'fila' }, enviar, h('button', { type: 'button', class: 'boton boton-discreto', onclick: () => { alEditar(false); dibujarInicio(); } }, 'Cancelar')));
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        enviar.disabled = true; enviar.classList.add('cargando');
        try {
          const r = await ctx.api.post('disponibilidad', { torneoId: t.id, nick: nick.value.trim(), pin: pin.value, soloVerificar: true });
          editar(r.nick, pin.value, r.disponibilidad);
        } catch (err) {
          avisoError(err.message);
          enviar.disabled = false; enviar.classList.remove('cargando');
        }
      });
      zonaEdicion.replaceChildren(h('h2', { style: 'margin-bottom:var(--s-4)' }, 'Cambiar mis horarios'), form);
      alEditar(true);
      nick.focus();
    };
    const editar = (nick, pin, rangos) => {
      const sel = L.slotsDesdeRangos(t.calendario, rangos);
      const cal = crearCalendario({ cal: t.calendario, modo: 'pintar', seleccion: sel });
      const guardar = h('button', { type: 'button', class: 'boton boton-primario' }, icono('check'), 'Guardar mis horarios');
      guardar.addEventListener('click', async () => {
        const rang = L.rangosDesdeSlots(cal.seleccion(), t.calendario.bloque);
        if (!rang.length) { avisoError('Marca al menos una hora en la que puedas jugar.'); return; }
        guardar.disabled = true; guardar.classList.add('cargando');
        try {
          await ctx.api.post('disponibilidad', { torneoId: t.id, nick, pin, disponibilidad: rang });
          aviso('Horarios guardados', 'Ya aparecen en el calendario de todos.', { icono: 'calendario' });
          alEditar(false);
          ctx.recargar();
        } catch (err) {
          avisoError(err.message);
          guardar.disabled = false; guardar.classList.remove('cargando');
        }
      });
      zonaEdicion.replaceChildren(h('h2', null, `Horarios de ${nick}`), h('p', { class: 'secundario', style: 'margin:var(--s-2) 0 var(--s-4)' }, 'Pinta en verde las horas en que puedes jugar y guarda.'), cal.el,
        h('div', { class: 'fila', style: 'margin-top:var(--s-4)' }, guardar, h('button', { type: 'button', class: 'boton boton-discreto', onclick: () => { alEditar(false); dibujarInicio(); } }, 'Cancelar')));
    };
    const dibujarInicio = () => zonaEdicion.replaceChildren(
      h('div', { class: 'fila', style: 'justify-content:space-between' },
        h('div', null, h('h2', null, '¿Ya estás inscrito?'), h('p', { class: 'secundario', style: 'margin-top:var(--s-2)' }, 'Puedes cambiar tus horarios con tu nick y tu PIN hasta que se fije la hora oficial.')),
        h('button', { type: 'button', class: 'boton', onclick: empezar }, icono('lapiz'), 'Cambiar mis horarios')));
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
  return h('div', { class: 'pila' },
    t.estado === 'finalizado' ? h('section', { class: 'panel' }, h('h2', { style: 'margin-bottom:var(--s-5)' }, 'Podio'), podio(t.podio, t.nota)) : null,
    h('section', { class: 'pila' }, h('h2', null, 'Llaves'), crearLlaves({ llaves: t.llaves })));
}

// ---------- Historial ----------
export async function paginaHistorial(ctx) {
  ctx.fondo('coliseo');
  const d = await ctx.api.get('estado');
  const fin = d.torneos.filter((t) => t.estado === 'finalizado');
  return h('div', null,
    h('header', { class: 'cabecera contenedor' }, h('h1', null, 'Historial'), h('p', { class: 'secundario' }, 'Todos los torneos que ya se jugaron y sus campeones.')),
    h('div', { class: 'contenedor' }, fin.length
      ? h('div', { class: 'torneos' }, fin.map((t) => h('a', { class: 'tarjeta', href: '#/t/' + encodeURIComponent(t.id) },
        h('div', { class: 'tarjeta-foto' }, foto(portadaDe(t), ''), chipEstado(t)),
        h('div', { class: 'tarjeta-cuerpo' },
          h('span', { class: 'tarjeta-titulo' }, t.nombre),
          h('div', { class: 'meta' }, h('span', null, icono('calendario'), t.horaOficial ? L.formatoDiaLargo(t.horaOficial, L.PERU) : cuandoTexto(t)), h('span', null, icono('persona'), `${t.inscritos} jugadores`)),
          t.podio ? h('div', { class: 'pila', style: 'gap:var(--s-1)' },
            h('span', { class: 'oro' }, icono('trofeo'), ' ', t.podio.campeon),
            h('span', { class: 'pequeno secundario' }, `Subcampeón: ${t.podio.subcampeon || '—'}`),
            h('span', { class: 'pequeno secundario' }, `Tercer puesto: ${t.podio.tercero || 'desierto'}`)) : null))))
      : vacio('trofeo', 'Todavía no hay torneos terminados', 'El primer campeón aparece aquí.')));
}

// ---------- Champions Road ----------
export async function paginaRoad(ctx, mesPedido) {
  ctx.fondo('estadio-afuera');
  const d = await ctx.api.get('estado');
  const meses = [...new Set(d.torneos.filter((t) => t.mes && (t.estado === 'finalizado' || t.tipo === 'final')).map((t) => t.mes).concat(d.road.mes))].sort().reverse();
  const mes = meses.includes(mesPedido) ? mesPedido : d.road.mes;
  const road = L.championsRoad(d.torneos, mes);
  const nombre = L.nombreMes(mes);
  const camino = h('div', { class: 'camino' });
  road.campeones.forEach((c, i) => camino.append(h('div', { class: 'paso-camino' },
    h('div', { class: 'pequeno tenue' }, `Semana ${i + 1}`),
    h('a', { href: '#/t/' + encodeURIComponent(c.torneoId), class: 'oro' }, c.nick),
    h('div', { class: 'pequeno secundario' }, `Campeón del ${c.nombre}`))));
  if (!road.final || !road.final.campeon) camino.append(h('div', { class: 'paso-camino pendiente' }, h('span', { class: 'secundario' }, 'Próximo campeón semanal'), h('div', { class: 'pequeno tenue' }, 'Cada torneo de la semana suma un clasificado.')));
  camino.append(h('div', { class: 'paso-camino final' + (road.final && road.final.campeon ? '' : ' pendiente') },
    road.final ? h('a', { href: '#/t/' + encodeURIComponent(road.final.id) }, road.final.nombre) : h('span', null, `Final de ${nombre}`),
    h('div', { class: road.final && road.final.campeon ? 'oro' : 'pequeno tenue' }, road.final && road.final.campeon ? `Campeón del mes: ${road.final.campeon}` : road.final ? Logica.ESTADOS[road.final.estado] : 'Se anuncia cuando terminen los torneos semanales.')));
  return h('div', null,
    h('header', { class: 'cabecera contenedor' },
      h('h1', null, 'Champions Road'),
      h('p', { class: 'bajada', style: 'max-width:56ch' }, 'Cada campeón semanal clasifica a la final del mes. Quien gane la final es el Campeón del mes.'),
      meses.length > 1 ? h('div', { class: 'opciones', role: 'group', 'aria-label': 'Mes' }, meses.map((m) => h('a', { class: 'boton boton-chico' + (m === mes ? ' boton-primario' : ''), href: '#/road/' + m, 'aria-current': m === mes ? 'page' : null }, L.nombreMes(m)))) : null),
    h('div', { class: 'contenedor' }, h('div', { class: 'rejilla-2' },
      h('section', { class: 'panel', 'aria-labelledby': 'camino-titulo' }, h('h2', { id: 'camino-titulo', style: 'margin-bottom:var(--s-5)' }, `Camino de ${nombre}`), camino),
      h('section', { class: 'panel' }, h('h2', { style: 'margin-bottom:var(--s-4)' }, 'Clasificados a la final'),
        road.clasificados.length ? h('ol', null, road.clasificados.map((n) => h('li', null, n))) : h('p', { class: 'secundario' }, 'Todavía nadie. El primer campeón semanal del mes abre la lista.'),
        h('p', { class: 'pequeno tenue' }, 'Si alguien gana más de una semana ocupa un solo cupo; el admin puede sumar comodines.')))));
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
    h('div', { class: 'contenedor' }, h('div', { class: 'galeria' }, FONDOS.map((f, i) =>
      h('button', { type: 'button', class: 'galeria-item', onclick: () => abrir(i), 'aria-label': `Ver ${f.nombre}` }, foto(f.slug, '', '(min-width: 900px) 30vw, 100vw'), h('span', null, f.nombre))))));
}

export async function paginaNoEncontrada(ctx) {
  ctx.fondo('tierras-muertas');
  return h('div', { class: 'contenedor seccion' }, vacio('alerta', 'Aquí no hay nada', 'Esa página no existe o el torneo se borró.', boton('Volver al inicio', { clase: 'boton-primario', href: '#/' })));
}

export { dialogo };
