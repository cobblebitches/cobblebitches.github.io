// Inscripción en 5 pasos: Jugador, Equipo, Gimmicks, Horarios y Confirmar.
// El borrador (sin el PIN) se guarda en el navegador para no perder nada si se cierra la página.
import { h, icono, bandera, boton, aviso, vacio, dialogo } from './ui.js?v=11c107ce';
import { reglasDe } from './reglas.js?v=11c107ce';
import { verReglas } from './paginas.js?v=11c107ce';
import { crearSelectorEquipo, verEquipo } from './equipo.js?v=11c107ce';
import { crearCalendario } from './calendario.js?v=11c107ce';

const L = window.Logica;
const PASOS = ['Jugador', 'Equipo', 'Gimmicks', 'Horarios', 'Confirmar'];
const PASO_DE_ERROR = { duplicado: 0, codigo: 0, 'no-clasificado': 0, equipo: 1, gimmicks: 2, disponibilidad: 3 };

function leerBorrador(clave) {
  try { return JSON.parse(localStorage.getItem(clave) || 'null'); } catch (e) { return null; }
}

export async function paginaInscripcion(ctx, id) {
  const d = await ctx.api.get('torneo', { id });
  const t = d.torneo;
  const base = '#/t/' + encodeURIComponent(t.id);
  ctx.fondo('aldea-colinas');
  const cabecera = h('header', { class: 'cabecera contenedor' },
    h('nav', { class: 'migas', 'aria-label': 'Ruta' }, h('a', { href: '#/' }, 'Torneos'), h('span', { 'aria-hidden': 'true' }, '/'), h('a', { href: base }, t.nombre), h('span', { 'aria-hidden': 'true' }, '/'), h('span', null, 'Inscripción')),
    h('h1', null, 'Inscripción'),
    h('p', { class: 'secundario' }, `${t.nombre}. Te toma unos 3 minutos.`));

  if (!t.inscripcionesAbiertas) {
    return h('div', null, cabecera, h('div', { class: 'contenedor' }, vacio('candado', 'Las inscripciones están cerradas', 'Ya no se puede inscribir en este torneo. Mira el calendario o espera el próximo.', boton('Ver el torneo', { clase: 'boton-primario', href: base }))));
  }

  const clave = 'cb-insc-' + t.id;
  const b = Object.assign({ paso: 0, nick: '', discord: '', pais: '', codigo: '', equipo: [], gimmicks: [], slots: [], comentario: '', acepta: {} }, leerBorrador(clave) || {});
  let pin = '';
  let pin2 = '';
  const guardar = () => { try { localStorage.setItem(clave, JSON.stringify(b)); } catch (e) { /* sin almacenamiento */ } };

  const pasos = h('ol', { class: 'pasos', 'aria-label': 'Pasos de la inscripción' });
  const errores = h('div', { role: 'alert', 'aria-live': 'assertive' });
  const cuerpo = h('div', { class: 'panel' });
  const raiz = h('div', null, cabecera, h('div', { class: 'contenedor pila' }, pasos, errores, cuerpo));

  const selector = crearSelectorEquipo({
    indice: ctx.indice, reglas: t.reglas, tomados: L.tomadosPorBase(d.tomados, ctx.indice), miNick: () => b.nick, valor: b.equipo,
    alCambiar: (v) => { b.equipo = v; guardar(); },
  });
  // Si el admin movió las fechas, las horas del borrador que ya no existen se descartan.
  const dim = L.dimensiones(t.calendario);
  const validos = new Set();
  for (let dd = 0; dd < dim.dias; dd++) for (let ff = 0; ff < dim.filas; ff++) validos.add(L.slotInicio(t.calendario, dd, ff));
  b.slots = (b.slots || []).filter((s) => validos.has(s));
  const calendario = crearCalendario({
    cal: t.calendario, modo: 'pintar', seleccion: new Set(b.slots),
    alCambiar: (sel) => { b.slots = [...sel]; guardar(); },
  });

  const mostrarErrores = (lista) => {
    errores.replaceChildren(lista.length ? h('div', { class: 'aviso aviso-error' }, icono('alerta'), lista.length === 1 ? h('p', null, lista[0]) : h('ul', { style: 'margin:0' }, lista.map((e) => h('li', null, e)))) : '');
    if (lista.length) errores.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };

  function irA(n) {
    b.paso = Math.max(0, Math.min(PASOS.length - 1, n));
    guardar();
    mostrarErrores([]);
    pintar();
    const tit = cuerpo.querySelector('h2');
    if (tit) { tit.tabIndex = -1; tit.focus({ preventScroll: true }); }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function validarPaso(n) {
    if (n === 0) {
      const e = L.validarJugador({ nick: b.nick, discord: b.discord, pais: b.pais, pin });
      if (/^\d{4}$/.test(pin) && pin !== pin2) e.push('Los dos PIN no coinciden.');
      if (t.requiereCodigo && !b.codigo.trim()) e.push('Escribe el código de inscripción.');
      if (d.inscritos.some((i) => L.claveNick(i.nick) === L.claveNick(b.nick))) e.push(`Ya hay una inscripción con el nick ${b.nick}.`);
      if (t.tipo === 'final' && d.clasificados && !d.clasificados.some((n) => L.claveNick(n) === L.claveNick(b.nick))) e.push('Esta final es solo para los clasificados del Champions Road.');
      return e;
    }
    if (n === 1) return selector.errores();
    if (n === 2) return L.validarGimmicks(b.gimmicks, selector.valor(), t.reglas);
    if (n === 3) return calendario.seleccion().size ? [] : ['Marca al menos una hora en la que puedas jugar.'];
    return [];
  }

  function siguiente() {
    const e = validarPaso(b.paso);
    if (e.length) { mostrarErrores(e); return; }
    irA(b.paso + 1);
  }

  function navegacion(textoSiguiente = 'Siguiente') {
    return h('div', { class: 'paso-acciones' },
      b.paso > 0 ? h('button', { type: 'button', class: 'boton', onclick: () => irA(b.paso - 1) }, icono('izquierda'), 'Anterior') : h('a', { class: 'boton boton-discreto', href: base }, 'Cancelar'),
      h('button', { type: 'button', class: 'boton boton-primario', onclick: siguiente }, textoSiguiente, icono('derecha')));
  }

  // ---- Paso 1: Jugador ----
  function pasoJugador() {
    const campo = (idc, etiqueta, input, ayuda) => h('div', { class: 'campo' }, h('label', { for: idc }, etiqueta), input, ayuda ? h('span', { class: 'ayuda' }, ayuda) : null);
    const nick = h('input', { type: 'text', id: 'in-nick', maxlength: '16', autocomplete: 'username', spellcheck: 'false', value: b.nick, oninput: (e) => { b.nick = e.target.value.trim(); guardar(); } });
    const discord = h('input', { type: 'text', id: 'in-discord', maxlength: '40', spellcheck: 'false', value: b.discord, oninput: (e) => { b.discord = e.target.value; guardar(); } });
    const pinA = h('input', { type: 'password', id: 'in-pin', inputmode: 'numeric', maxlength: '4', autocomplete: 'new-password', value: pin, oninput: (e) => { pin = e.target.value.replace(/\D/g, '').slice(0, 4); e.target.value = pin; } });
    const pinB = h('input', { type: 'password', id: 'in-pin2', inputmode: 'numeric', maxlength: '4', autocomplete: 'new-password', value: pin2, oninput: (e) => { pin2 = e.target.value.replace(/\D/g, '').slice(0, 4); e.target.value = pin2; } });
    const paises = h('div', { class: 'opciones', role: 'radiogroup', 'aria-labelledby': 'et-pais' }, Object.entries(L.PAISES).map(([cod, nombre]) =>
      h('label', { class: 'opcion' }, h('input', { type: 'radio', name: 'pais', value: cod, checked: b.pais === cod || null, onchange: () => { b.pais = cod; guardar(); } }), h('span', null, bandera(cod), nombre))));
    return [
      h('h2', null, 'Tus datos'),
      h('div', { class: 'formulario', style: 'margin-top:var(--s-5)' },
        h('div', { class: 'doble' },
          campo('in-nick', 'Nick de Minecraft', nick, 'Exactamente como aparece en el server.'),
          campo('in-discord', 'Usuario de Discord', discord, 'Para avisarte de tu partida.')),
        h('div', { class: 'campo' }, h('span', { class: 'etiqueta', id: 'et-pais' }, 'País'), paises),
        h('div', { class: 'doble' },
          campo('in-pin', 'Elige un PIN de 4 números', pinA, 'Lo usas para cambiar tus horarios después. No uses uno que uses en otro lado.'),
          campo('in-pin2', 'Repite el PIN', pinB)),
        t.requiereCodigo ? campo('in-codigo', 'Código de inscripción', h('input', { type: 'text', id: 'in-codigo', maxlength: '20', value: b.codigo, oninput: (e) => { b.codigo = e.target.value; guardar(); } }), 'Lo da el admin en Discord o en el server.') : null),
      navegacion(),
    ];
  }

  const leerReglas = () => dialogo({ titulo: `Reglas de ${t.nombre}`, contenido: verReglas(reglasDe(t.reglas, t.textos.reglas), 0), acciones: [{ texto: 'Cerrar', clase: 'boton-primario' }], clase: 'modal modal-largo' });

  // ---- Paso 2: Equipo ----
  function pasoEquipo() {
    const r = t.reglas;
    return [
      h('h2', null, 'Tu equipo'),
      h('p', { class: 'secundario', style: 'margin:var(--s-2) 0 var(--s-5)' },
        `6 Pokémon, nivel ${r.nivel}. Máximo ${r.maxIniciales} inicial (cuenta toda su línea y formas regionales; otro jugador puede llevar el mismo) y ${r.maxLegendarios} legendarios, míticos, ultraentes o paradoja, distintos entre sí.`,
        r.legendariosExclusivos ? ' Los legendarios son exclusivos: si alguien ya lo eligió, aparece como tomado.' : ''),
      selector.el,
      h('div', { class: 'aviso aviso-oro', style: 'margin-top:var(--s-5)' }, icono('candado'), h('p', null, 'Team Lock: al inscribirte el equipo queda bloqueado todo el torneo, incluidos movimientos, objetos, naturaleza y habilidad.')),
      navegacion(),
    ];
  }

  // ---- Paso 3: Gimmicks ----
  function pasoGimmicks() {
    const nombres = selector.nombres();
    const max = t.reglas.maxGimmicks;
    const lista = h('div', { class: 'pila' });
    const pintarLista = () => {
      lista.replaceChildren(...Object.entries(L.GIMMICKS).map(([tipo, nombre]) => {
        const actual = b.gimmicks.find((g) => g.tipo === tipo);
        const lleno = b.gimmicks.length >= max && !actual;
        const casilla = h('input', { type: 'checkbox', checked: actual ? true : null, disabled: lleno || null,
          onchange: (e) => {
            if (e.target.checked) b.gimmicks.push({ tipo, slot: -1, tera: tipo === 'tera' ? '' : undefined });
            else b.gimmicks = b.gimmicks.filter((g) => g.tipo !== tipo);
            guardar(); pintarLista();
          } });
        const detalle = actual ? h('div', { class: 'gimmick-detalle' },
          h('div', { class: 'campo' }, h('label', { for: 'gm-' + tipo }, '¿Qué Pokémon lo usa?'),
            h('select', { id: 'gm-' + tipo, onchange: (e) => { actual.slot = Number(e.target.value); guardar(); } },
              h('option', { value: '-1' }, 'Elige uno de tu equipo'),
              nombres.map((n, i) => (n ? h('option', { value: String(i), selected: actual.slot === i || null }, n) : null)))),
          tipo === 'tera' ? h('div', { class: 'campo' }, h('label', { for: 'gm-tera' }, 'Tipo Tera'),
            h('select', { id: 'gm-tera', onchange: (e) => { actual.tera = e.target.value; guardar(); } },
              h('option', { value: '' }, 'Elige el tipo'),
              L.TIPOS_TERA.map((tt) => h('option', { value: tt, selected: actual.tera === tt || null }, L.NOMBRE_TIPO[tt])))) : null) : null;
        return h('div', { class: 'gimmick' }, h('label', { class: 'casilla' }, casilla, h('span', null, nombre, lleno ? h('span', { class: 'pequeno tenue' }, ` (ya elegiste ${max})`) : null)), detalle);
      }));
    };
    pintarLista();
    return [
      h('h2', null, 'Gimmicks'),
      h('p', { class: 'secundario', style: 'margin:var(--s-2) 0 var(--s-5)' }, `Elige hasta ${max} y qué Pokémon usa cada uno. Quedan fijos todo el torneo. Si no usas ninguno, sigue nomás.`),
      lista,
      navegacion(),
    ];
  }

  // ---- Paso 4: Horarios ----
  function pasoHorarios() {
    return [
      h('h2', null, '¿Cuándo puedes jugar?'),
      h('p', { class: 'secundario', style: 'margin:var(--s-2) 0 var(--s-5)' }, t.calendario.dias > 1 ? 'Marca en verde todas las horas en que podrías jugar, en cualquiera de los días. El torneo se juega un solo día: el que le sirva a más gente.' : 'Marca en verde todas las horas en que podrías jugar. Con esto se elige el horario que le sirve a más gente.'),
      calendario.el,
      navegacion(),
    ];
  }

  // ---- Paso 5: Confirmar ----
  function pasoConfirmar() {
    const acepta = b.acepta || (b.acepta = {});
    const check = (k, texto) => h('label', { class: 'casilla' }, h('input', { type: 'checkbox', checked: acepta[k] || null, onchange: (e) => { acepta[k] = e.target.checked; guardar(); } }), h('span', null, texto));
    const equipo = selector.valor();
    const horas = calendario.seleccion().size * (t.calendario.bloque / 60);
    const enviar = h('button', { type: 'submit', class: 'boton boton-primario' }, icono('check'), 'Inscribirme');
    const trampa = h('div', { class: 'trampa', 'aria-hidden': 'true' }, h('label', null, 'Sitio web', h('input', { type: 'text', name: 'sitio_web', tabindex: '-1', autocomplete: 'off' })));
    const comentario = h('textarea', { id: 'in-com', maxlength: '500', rows: '3', oninput: (e) => { b.comentario = e.target.value; guardar(); } }, b.comentario);
    const form = h('form', { class: 'formulario' },
      h('h2', null, 'Revisa y confirma'),
      h('div', { class: 'rejilla-2' },
        h('div', { class: 'pila' },
          h('div', { class: 'fila' }, bandera(b.pais), h('span', { class: 'oro' }, b.nick), h('span', { class: 'secundario' }, `Discord: ${b.discord}`)),
          verEquipo(equipo, b.gimmicks, ctx.indice)),
        h('div', { class: 'pila' },
          h('p', null, `Marcaste ${horas % 1 ? horas.toFixed(1) : horas} horas disponibles en el calendario.`),
          h('div', { class: 'pila', style: 'gap:var(--s-3)' },
            check('reglas', 'Leí y acepto las reglas del torneo.'),
            check('teamLock', 'Entiendo que mi equipo queda bloqueado todo el torneo.'),
            check('puntualidad', 'Si no llego después de 3 llamados en 10 minutos, pierdo por W.O.'),
            h('button', { type: 'button', class: 'boton boton-discreto', onclick: leerReglas }, icono('libro'), 'Leer las reglas')),
          h('div', { class: 'campo' }, h('label', { for: 'in-com' }, 'Comentario o duda (opcional)'), comentario))),
      trampa,
      h('div', { class: 'paso-acciones' }, h('button', { type: 'button', class: 'boton', onclick: () => irA(b.paso - 1) }, icono('izquierda'), 'Anterior'), enviar));
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (enviar.disabled) return;
      const faltan = [];
      if (!acepta.reglas || !acepta.teamLock || !acepta.puntualidad) faltan.push('Marca las tres casillas de confirmación.');
      for (let p = 0; p < 4; p++) if (validarPaso(p).length) { faltan.length = 0; irA(p); mostrarErrores(validarPaso(p)); return; }
      if (faltan.length) { mostrarErrores(faltan); return; }
      enviar.disabled = true;
      enviar.classList.add('cargando');
      try {
        const r = await ctx.api.post('inscribir', {
          torneoId: t.id, nick: b.nick, discord: b.discord, pais: b.pais, pin, codigo: b.codigo,
          equipo: selector.valor(), gimmicks: b.gimmicks, comentario: b.comentario, acepta,
          disponibilidad: L.rangosDesdeSlots(calendario.seleccion(), t.calendario.bloque),
          sitio_web: trampa.querySelector('input').value,
        });
        try { localStorage.removeItem(clave); } catch (err) { /* nada */ }
        exito(r.inscrito.nick);
      } catch (err) {
        enviar.disabled = false;
        enviar.classList.remove('cargando');
        const paso = PASO_DE_ERROR[err.codigo];
        if (paso !== undefined && paso !== b.paso) irA(paso);
        mostrarErrores([err.message]);
      }
    });
    return [form];
  }

  function exito(nick) {
    aviso('Logro desbloqueado', `Inscrito en ${t.nombre}`, { icono: 'trofeo', duracion: 7000 });
    pasos.remove();
    mostrarErrores([]);
    cuerpo.className = 'panel panel-oro';
    cuerpo.replaceChildren(h('div', { class: 'pila' },
      h('div', { class: 'campeon-cabeza' }, h('img', { src: 'img/icono-180.png', alt: '' }), h('h2', { tabindex: '-1' }, `${nick}, ya estás inscrito`)),
      h('p', null, 'Tu PIN es ', h('strong', null, pin), '. Guárdalo: lo necesitas para cambiar tus horarios hasta que se fije la hora oficial.'),
      h('p', { class: 'secundario' }, 'Las llaves y la hora oficial se anuncian en Discord y aparecen en esta página.'),
      h('div', { class: 'fila' },
        boton('Ver horarios de todos', { clase: 'boton-primario', href: base + '/disponibilidad', icono: 'calendario' }),
        boton('Ver inscritos', { href: base + '/inscritos', icono: 'persona' }),
        boton('Unirme al Discord', { clase: 'boton-discreto', href: ctx.config.DISCORD, externo: true }))));
    cuerpo.querySelector('h2').focus();
  }

  function pintar() {
    pasos.replaceChildren(...PASOS.map((nombre, i) => h('li', { class: i === b.paso ? 'actual' : i < b.paso ? 'hecho' : '', 'aria-current': i === b.paso ? 'step' : null },
      h('span', null, i < b.paso ? icono('check') : String(i + 1)), h('small', null, nombre))));
    const vistas = [pasoJugador, pasoEquipo, pasoGimmicks, pasoHorarios, pasoConfirmar];
    cuerpo.replaceChildren(...vistas[b.paso]());
  }

  // Si el borrador quedó en un paso avanzado, se vuelve al primero porque el PIN no se guarda.
  if (b.paso > 0) b.paso = 0;
  ctx.editando = true; // lo nuevo del servidor no debe repintar el formulario
  pintar();
  return raiz;
}
