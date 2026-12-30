// Páginas de torneos: la lista con la Champions Road y el historial, y la página de cada torneo.
import { h, icono, bandera, boton, chipEstado, md, enLinea, vacio, aviso, avisoError } from './ui.js?v=54106cbb';
import * as T from './tiempo.js?v=54106cbb';
import { cabecera, seccion, foto, item, mayuscula, enPc, portadaDe, enlaceTorneo, cuandoTexto, barraJefe, caminoRoad, podio, verReglas, accionesTorneo, chipInscrito, legendariosTomados, avisoTomados } from './piezas.js?v=54106cbb';
import { crearCalendario } from './calendario.js?v=54106cbb';
import { crearLlaves } from './llaves.js?v=54106cbb';
import { verEquipo } from './equipo.js?v=54106cbb';
import { leerLlave, guardarLlave, olvidarLlave } from './llave.js?v=54106cbb';
import { reglasDe, NOTA_REGLAS } from './reglas.js?v=54106cbb';

const L = window.Logica;

// ---------- Lista de torneos ----------
// Una fila por torneo terminado: captura, datos y su podio.
function filaTorneo(t) {
  const p = t.podio;
  const puesto = (n, nick) => h('li', { class: 'p' + n }, h('span', { class: 'num' }, String(n)), h('span', { class: 'nick' }, nick || 'Desierto'));
  return h('a', { class: 'fila-torneo', href: enlaceTorneo(t.id) },
    foto(portadaDe(t), '', '(min-width: 720px) 240px, 40vw', { clase: 'fila-foto' }),
    h('div', { class: 'fila-datos' },
      h('h3', null, t.nombre),
      h('div', { class: 'meta' },
        h('span', null, icono('calendario'), t.horaOficial ? L.formatoDiaLargo(t.horaOficial, L.PERU) : mayuscula(cuandoTexto(t))),
        h('span', null, icono('persona'), `${t.inscritos} ${t.inscritos === 1 ? 'jugador' : 'jugadores'}`)),
      t.tipo === 'final' ? h('span', { class: 'chip chip-oro' }, 'Final del mes') : null),
    p ? h('ol', { class: 'fila-podio', 'aria-label': 'Podio' }, puesto(1, p.campeon), puesto(2, p.subcampeon), puesto(3, p.tercero))
      : h('div', { class: 'fila-estado' }, chipEstado(t)));
}

function enMarcha(t, ctx) {
  return h('article', { class: 'torneo-vivo' },
    foto(portadaDe(t), '', '(min-width: 900px) 520px, 100vw', { clase: 'torneo-vivo-foto', ya: true }),
    h('div', { class: 'torneo-vivo-datos' },
      h('h2', null, h('a', { href: enlaceTorneo(t.id) }, t.nombre)),
      h('p', { class: 'secundario' }, mayuscula(cuandoTexto(t)) + '.'),
      barraJefe(t, ctx), chipInscrito(t), accionesTorneo(ctx, t, { ver: true })));
}

export async function paginaTorneos(ctx, ancla, mesPedido) {
  const d = await ctx.leer('estado');
  const vivos = d.torneos.filter((t) => t.estado !== 'finalizado');
  const fin = d.torneos.filter((t) => t.estado === 'finalizado');
  vivos.slice(0, 1).forEach((t) => ctx.api.adelantar('torneo', { id: t.id }));

  // Champions Road. Con muchos torneos, el mes más viejo del resumen puede venir incompleto: no se ofrece.
  const cortado = d.anteriores ? d.torneos[d.torneos.length - 1].mes : null;
  const meses = [...new Set(d.torneos.filter((t) => t.mes && t.mes !== cortado && (t.estado === 'finalizado' || t.tipo === 'final')).map((t) => t.mes).concat(d.road.mes))].sort().reverse();
  const mes = meses.includes(mesPedido) ? mesPedido : d.road.mes;
  const road = L.championsRoad(d.torneos, mes);
  const campeones = new Set(road.campeones.map((c) => L.claveNick(c.nick)));
  const comodines = road.clasificados.filter((n) => !campeones.has(L.claveNick(n)));

  // El resumen trae los más recientes; los demás se piden por tandas.
  const filas = h('div', { class: 'filas' }, fin.map(filaTorneo));
  let quedan = d.anteriores || 0;
  let pagina = 0;
  const mas = quedan ? h('div', { style: 'margin-top:var(--s-5)' }, boton('Ver torneos anteriores', { icono: 'abajo', alPulsar: async () => {
    try {
      const r = await ctx.api.get('historial', { pagina: String(pagina + 1) });
      pagina++;
      quedan = r.quedan;
      filas.append(...r.torneos.map(filaTorneo));
      if (!quedan) mas.remove();
    } catch (e) { avisoError(e.message); }
  } })) : null;

  return h('div', { 'data-ancla': ancla || null },
    cabecera('estadio-afuera', 'Torneos', 'Singles 6v6 en nivel 50. Te inscribes con tu equipo, marcas tus horas y se juega cuando pueda más gente.'),
    h('div', { class: 'contenedor torneos-vivos' }, vivos.length ? vivos.map((t) => enMarcha(t, ctx))
      : vacio('calendario', 'No hay ningún torneo en marcha', 'El próximo se anuncia en el Discord.', boton('Ir al Discord', { clase: 'boton-primario', href: ctx.config.DISCORD, externo: true, icono: 'chat' }))),
    h('p', { class: 'contenedor torneos-reglas' }, h('a', { href: '#/reglas/torneos' }, item('cartel'), 'Reglas de los torneos')),
    seccion('road', 'Champions Road', `Cada campeón semanal de ${L.nombreMes(mes)} va a la final. Quien la gane es el Campeón del mes.`, null,
      meses.length > 1 ? h('div', { class: 'opciones', role: 'group', 'aria-label': 'Mes', style: 'margin-bottom:var(--s-5)' }, meses.map((m) => h('a', { class: 'boton boton-chico' + (m === mes ? ' boton-primario' : ''), href: '#/road/' + m, 'aria-current': m === mes ? 'page' : null }, L.nombreMes(m)))) : null,
      caminoRoad(road),
      comodines.length ? h('p', { style: 'margin-top:var(--s-5)' }, 'También van a la final como invitados: ', h('span', { class: 'oro' }, comodines.join(', ')), '.') : null),
    seccion('historial', 'Torneos anteriores', null, null, fin.length ? [filas, mas] : vacio('trofeo', 'Todavía no hay torneos terminados', 'El primer campeón aparece aquí.')));
}

// ---------- Página de un torneo ----------
const PESTANAS = [
  { id: 'info', texto: 'Información', icono: 'info' },
  { id: 'inscritos', texto: 'Inscritos', icono: 'persona' },
  { id: 'disponibilidad', texto: 'Horarios', icono: 'calendario' },
  { id: 'mi-equipo', texto: 'Mi equipo', icono: 'candado' },
  { id: 'llaves', texto: 'Llaves', icono: 'espada' },
];

export async function paginaTorneo(ctx, id, pedida) {
  const d = await ctx.leer('torneo', { id });
  const t = d.torneo;
  // Sin pestaña en la dirección, se abre lo que importa en ese momento.
  const pestana = PESTANAS.some((p) => p.id === pedida) ? pedida : (t.estado === 'llaves' && t.llaves ? 'llaves' : 'info');
  const base = enlaceTorneo(t.id);
  const cab = cabecera(t.portada ? portadaDe(t) : 'estadio-arriba', [
    h('nav', { class: 'migas', 'aria-label': 'Ruta' }, h('a', { href: '#/torneos' }, 'Torneos'), h('span', { 'aria-hidden': 'true' }, '/'), h('span', null, t.nombre)),
    h('div', { class: 'titulo-fila' }, h('h1', null, t.nombre), chipEstado(t), t.tipo === 'final' ? h('span', { class: 'chip chip-oro' }, `Final de ${L.nombreMes(t.mes)}`) : null, t.estado !== 'finalizado' ? chipInscrito(t) : null)], null,
    h('div', { class: 'meta' },
      h('span', null, icono('calendario'), mayuscula(cuandoTexto(t))),
      h('span', null, icono('persona'), `${t.inscritos} de ${t.reglas.cupo} inscritos`),
      t.cierre && t.estado === 'abierto' ? h('span', null, icono('reloj'), T.zonaActual() === 'local' ? `Inscripciones hasta el ${T.fechaHora(T.minutos(t.cierre), 'local')} en tu hora` : `Inscripciones hasta el ${T.fechaHora(T.minutos(t.cierre), 'pe')} (Perú)`) : null),
    t.estado !== 'finalizado' ? barraJefe(t, ctx) : null,
    accionesTorneo(ctx, t));

  // Cuando el torneo termina, los equipos ya son públicos: la pestaña propia queda para quien entró en este navegador.
  const visibles = PESTANAS.filter((p) => (p.id === 'llaves' ? t.llaves : p.id !== 'mi-equipo' || p.id === pestana || t.estado !== 'finalizado' || leerLlave(t.id)));
  const hotbar = h('nav', { class: 'hotbar hotbar-torneo', 'aria-label': 'Secciones del torneo' }, visibles.map((p) =>
    h('a', { href: base + '/' + p.id, 'aria-current': p.id === pestana ? 'page' : null }, icono(p.icono), p.texto,
      p.id === 'inscritos' ? h('span', { class: 'contador' }, String(d.inscritos.length)) : null)));
  hotbar.style.setProperty('--letras', hotbar.textContent.replace(/\d/g, '').length);
  const contenido = h('div', { class: 'seccion' });
  if (pestana === 'inscritos') contenido.append(vistaInscritos(ctx, d));
  else if (pestana === 'disponibilidad') contenido.append(vistaDisponibilidad(ctx, d, (v) => { ctx.editando = v; }));
  else if (pestana === 'mi-equipo') contenido.append(vistaMiEquipo(ctx, t, (v) => { ctx.editando = v; }));
  else if (pestana === 'llaves') contenido.append(vistaLlaves(ctx, d));
  else contenido.append(vistaInfo(ctx, d));
  return h('div', null, cab, h('div', { class: 'contenedor' }, hotbar, contenido));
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

function vistaInfo(ctx, d) {
  const t = d.torneo;
  const r = t.reglas;
  const bloque = (titulo, ...hijos) => h('section', { class: 'bloque' }, h('h2', null, titulo), hijos);
  const dato = (nombre, valor) => h('div', null, h('dt', null, nombre), h('dd', null, valor));
  const raiz = h('div', { class: 'info-torneo' });
  if (t.estado === 'finalizado') raiz.append(bloque('Podio', podio(t.podio, t.nota)));
  const tomados = legendariosTomados(d, ctx.indice);
  if (tomados) raiz.append(bloque('Legendarios tomados', avisoTomados(tomados)));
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
    t.requiereCodigo ? h('p', { class: 'pequeno secundario' }, 'Para inscribirte aquí necesitas el código que se da en Discord. En el server no hace falta: usa /torneo inscribirme.') : null));
  if (t.tipo === 'final') {
    raiz.append(bloque('Clasificados', d.clasificados && d.clasificados.length ? h('ul', { class: 'clasificados' }, d.clasificados.map((n) => h('li', null, n))) : h('p', { class: 'secundario' }, 'Todavía no hay clasificados.')));
  }
  raiz.append(bloque('Reglas', verReglas(reglasDe(r, t.textos.reglas), enPc() ? 2 : 0, NOTA_REGLAS)));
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
      h('span', { class: 'inscrito-nick' }, h('span', null, i.nick), i.descalificado ? h('span', { class: 'chip' }, 'Descalificado') : i.debeCambiar ? h('span', { class: 'chip' }, 'Tiene que cambiar un legendario') : null),
      i.legendarios.length ? h('span', { class: 'inscrito-legendarios' }, i.legendarios.join(', ')) : null,
      h('span', { class: 'pequeno tenue' }, T.hace(i.creado))),
    i.descalificado ? h('p', { class: 'pequeno secundario' }, i.descalificado) : null,
    t.equiposVisibles && i.equipo ? h('details', null, h('summary', null, 'Ver equipo'), h('div', { style: 'margin-top:var(--s-3)' }, verEquipo(i.equipo, i.gimmicks, ctx.indice))) : null)));
  return h('div', { class: 'pila' },
    t.equiposVisibles ? null : h('div', { class: 'aviso aviso-oro' }, icono('ojo'), h('p', null, 'Los equipos completos se muestran cuando se publican las llaves. Mientras tanto solo se ve qué legendarios ya están tomados, sin decir de quién son.')),
    tomados.length && t.reglas.legendariosExclusivos ? h('section', { class: 'bloque' }, h('h2', null, 'Legendarios tomados'),
      t.equiposVisibles
        ? h('dl', { class: 'tomados' }, tomados.map(([base, nick]) => h('div', null, h('dt', null, nombreEspecie(ctx, base)), h('dd', null, nick))))
        : avisoTomados(legendariosTomados(d, ctx.indice) || tomados.map(([base]) => nombreEspecie(ctx, base)))) : null,
    lista);
}

// ---------- Entrar con nick y PIN: sirve para ver el equipo y para cambiar los horarios ----------
// Lo que ya se pidió vive solo en memoria: ni el equipo ni el PIN se guardan en el navegador.
const vistos = {};
const salir = (id) => { olvidarLlave(id); delete vistos[id]; };

function formularioAcceso(ctx, t, prefijo, alEntrar, ...extra) {
  const nick = h('input', { type: 'text', id: prefijo + '-nick', autocomplete: 'username', maxlength: '16', required: true });
  const pin = h('input', { type: 'text', class: 'pin', id: prefijo + '-pin', inputmode: 'numeric', pattern: '[0-9]{4,6}', maxlength: '6', autocomplete: 'off', required: true });
  const enviar = h('button', { type: 'submit', class: 'boton boton-primario' }, 'Continuar');
  const form = h('form', { class: 'formulario' },
    h('div', { class: 'doble' },
      h('div', { class: 'campo' }, h('label', { for: prefijo + '-nick' }, 'Tu nick'), nick),
      h('div', { class: 'campo' }, h('label', { for: prefijo + '-pin' }, 'Tu PIN'), pin, h('span', { class: 'ayuda' }, 'El que elegiste al inscribirte. Si lo olvidaste, pídele al admin que lo reinicie.'))),
    h('div', { class: 'fila' }, enviar, extra));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    enviar.disabled = true; enviar.classList.add('cargando');
    try {
      const r = await ctx.api.post('disponibilidad', { torneoId: t.id, nick: nick.value.trim(), pin: pin.value, soloVerificar: true });
      guardarLlave(t.id, r.nick, r.llave || '');
      vistos[t.id] = r;
      alEntrar(r, pin.value);
    } catch (err) {
      avisoError(err.message);
      enviar.disabled = false; enviar.classList.remove('cargando');
    }
  });
  return { form, nick };
}

function vistaMiEquipo(ctx, t, alEditar) {
  const zona = h('div', { class: 'pila', id: 'mi-equipo' });
  const pedir = () => {
    const { form } = formularioAcceso(ctx, t, 'me', (r) => { alEditar(false); mostrar(r); });
    form.addEventListener('input', () => alEditar(true)); // lo nuevo del servidor no borra lo que se está escribiendo
    zona.replaceChildren(h('section', { class: 'panel' }, h('h2', null, 'Mira tu equipo'),
      h('p', { class: 'secundario', style: 'margin:var(--s-2) 0 var(--s-4)' }, 'Entra con el nick y el PIN de tu inscripción. Es el mismo PIN con el que cambias tus horarios.'), form));
  };
  const cargar = async (yo) => {
    zona.replaceChildren(h('p', { class: 'secundario', role: 'status' }, 'Buscando tu equipo.'));
    try {
      const r = await ctx.api.post('disponibilidad', { torneoId: t.id, ...yo, soloVerificar: true });
      vistos[t.id] = r;
      mostrar(r);
    } catch (err) {
      if (err.codigo === 'llave') { salir(t.id); pedir(); avisoError(err.message); return; }
      zona.replaceChildren(vacio('alerta', 'No se pudo cargar tu equipo', err.message, boton('Reintentar', { clase: 'boton-primario', icono: 'recargar', alPulsar: () => cargar(yo) })));
    }
  };
  const mostrar = (r) => {
    const i = r.inscripcion;
    if (!i) { zona.replaceChildren(vacio('alerta', 'No se pudo cargar tu equipo', 'Inténtalo de nuevo en unos minutos.')); return; }
    const editable = (t.estado === 'abierto' || t.estado === 'cerrado') && !t.horaOficial;
    const especies = i.equipo.map((p) => L.especie(ctx.indice, p.especie));
    const cuantos = (cat) => especies.filter((e) => e && e.cat === cat).length;
    const tarjeta = (p, n) => {
      const e = especies[n];
      const clase = L.categoria(e);
      const gs = i.gimmicks.filter((g) => g.slot === n);
      return h('li', { class: 'mio slot' + (gs.length ? ' slot-especial' : '') },
        h('h3', null, e ? e.nombre : p.especie),
        h('p', { class: 'slot-objeto' }, e ? e.tipos.map((x, k) => [k ? ' / ' : '', h('span', null, L.NOMBRE_TIPO[x] || x)]) : null),
        h('dl', { class: 'mio-datos' },
          h('div', null, h('dt', null, 'Objeto'), h('dd', null, p.objeto || 'Sin objeto')),
          clase ? h('div', null, h('dt', null, 'Cuenta como'), h('dd', null, clase)) : null,
          gs.map((g) => h('div', { class: 'mio-gimmick' }, h('dt', null, 'Gimmick'), h('dd', null, g.tipo === 'tera' ? `Tera ${L.NOMBRE_TIPO[g.tera] || ''}` : L.GIMMICKS[g.tipo])))));
    };
    const dato = (a, b) => h('div', null, h('dt', null, a), h('dd', null, b));
    const horas = L.normalizarRangos(r.disponibilidad || []).map(([a, b]) => h('li', null, `${mayuscula(T.diaLargo(a, T.zonaActual()))}, ${T.hora(a, T.zonaActual())} - ${T.hora(b, T.zonaActual())}`));
    zona.replaceChildren(
      i.conflicto ? h('div', { class: 'aviso aviso-oro' }, icono('alerta'), h('div', { class: 'pila' }, h('p', null, h('strong', null, `Tienes que cambiar ${i.conflicto.join(' y ')}. `), 'El campeón tiene prioridad y lo eligió. Si no lo cambias antes de que cierren las inscripciones, quedas fuera.'), h('p', { class: 'secundario' }, 'Inscríbete otra vez con el mismo nick y el mismo PIN: tu equipo nuevo reemplaza al anterior.'), h('div', { class: 'fila' }, boton('Cambiar mi equipo', { clase: 'boton-primario', icono: 'lapiz', href: enlaceTorneo(t.id) + '/inscribirme' })))) : '',
      h('div', null, h('h2', null, `Equipo de ${r.nick}`),
        h('p', { class: 'secundario', style: 'margin-top:var(--s-2)' }, t.equiposVisibles ? 'Las llaves ya se publicaron, así que ahora todos pueden ver los equipos en Inscritos.' : 'Solo lo ves tú con tu PIN, y el admin. Los demás lo verán cuando se publiquen las llaves.'),
        !t.equiposVisibles && t.reglas.legendariosExclusivos && cuantos(2) ? h('p', { class: 'secundario', style: 'margin-top:var(--s-2)' }, 'Tus legendarios sí salen como tomados, sin tu nombre, para que los demás sepan cuáles quedan.') : null),
      h('ul', { class: 'mio-equipo' }, i.equipo.map(tarjeta)),
      h('dl', { class: 'datos' },
        dato('Iniciales', `${cuantos(1)} de ${t.reglas.maxIniciales}`), dato('Legendarios', `${cuantos(2)} de ${t.reglas.maxLegendarios}`), dato('Gimmicks', `${i.gimmicks.length} de ${t.reglas.maxGimmicks}`),
        dato('Tu Discord', i.discord || 'Ya se borró'), i.pais ? dato('Tu país', L.nombrePais(i.pais)) : null, dato('Te inscribiste', T.hace(i.creado)),
        i.comentario ? dato('Tu comentario', h('span', { translate: 'no' }, i.comentario)) : null),
      horas.length ? h('section', { class: 'bloque' }, h('h2', null, 'Tus horarios'), h('ul', { class: 'mio-horas' }, horas)) : null,
      editable ? h('p', { class: 'secundario' }, 'El equipo no se cambia después de inscribirte (Team Lock). Si ves un error, escríbele al admin en Discord antes de que cierren las inscripciones.') : null,
      h('div', { class: 'fila' },
        editable ? boton('Cambiar mis horarios', { clase: 'boton-primario', icono: 'calendario', alPulsar: () => { try { sessionStorage.setItem('cb-editar', t.id); } catch (e) { /* sin almacenamiento */ } ctx.navegar(enlaceTorneo(t.id) + '/disponibilidad'); } }) : null,
        h('button', { type: 'button', class: 'boton boton-discreto salir', onclick: () => { salir(t.id); pedir(); } }, `No soy ${r.nick}`)));
  };
  const yo = leerLlave(t.id);
  if (!yo) pedir();
  else if (vistos[t.id] && vistos[t.id].nick === yo.nick && vistos[t.id].llave === yo.llave) mostrar(vistos[t.id]);
  else cargar(yo);
  return zona;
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
        h('span', { class: 'cuando' }, h('span', null, mayuscula(T.enDosRenglones(m.inicio)[0])), h('small', null, T.enDosRenglones(m.inicio)[1])),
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
        if (err.codigo === 'llave') { salir(t.id); pedirPin(); }
        else alEditar(false);
        avisoError(err.message);
      }
    };
    const pedirPin = () => {
      const { form, nick } = formularioAcceso(ctx, t, 'ed', (r, pin) => editar(r.nick, { pin }, r.disponibilidad), boton('Cancelar', { clase: 'boton-discreto', alPulsar: cancelar }));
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
          delete vistos[t.id];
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
          acceso.llave ? h('button', { type: 'button', class: 'boton boton-discreto', onclick: () => { salir(t.id); pedirPin(); } }, `No soy ${nick}`) : null));
    };
    const dibujarInicio = () => zonaEdicion.replaceChildren(
      h('div', { class: 'fila', style: 'justify-content:space-between' },
        h('div', null, h('h2', null, '¿Ya estás inscrito?'), h('p', { class: 'secundario', style: 'margin-top:var(--s-2)' }, 'Con tu nick y tu PIN ves tu equipo, y cambias tus horarios hasta que se fije la hora oficial.')),
        h('div', { class: 'fila' }, boton('Cambiar mis horarios', { icono: 'lapiz', alPulsar: empezar }), boton('Ver mi equipo', { icono: 'candado', href: enlaceTorneo(t.id) + '/mi-equipo' }))));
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
