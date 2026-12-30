// Vista de admin: torneos, inscritos, hora oficial, llaves y ajustes. La sesión dura 6 horas.
import { h, icono, boton, chipEstado, aviso, avisoError, dialogo, confirmar, copiar, descargar, vacio, bandera, md } from './ui.js?v=54106cbb';
import { crearCalendario } from './calendario.js?v=54106cbb';
import { crearLlaves } from './llaves.js?v=54106cbb';
import { verEquipo } from './equipo.js?v=54106cbb';
import { FONDOS, urlFondo } from './fondos.js?v=54106cbb';
import * as T from './tiempo.js?v=54106cbb';

const L = window.Logica;
const CLAVE = 'cb-admin-token';
const leerToken = () => { try { return sessionStorage.getItem(CLAVE) || ''; } catch (e) { return ''; } };
const guardarToken = (t) => { try { if (t) sessionStorage.setItem(CLAVE, t); else sessionStorage.removeItem(CLAVE); } catch (e) { /* nada */ } };

// Lo escrito en el editor, por si se recarga la página o se sale sin querer. Sin el código de inscripción.
const BORRADOR = 'cb-adm-borrador-';
const leerEdicion = (id) => { try { const g = JSON.parse(sessionStorage.getItem(BORRADOR + id) || 'null'); return g && typeof g === 'object' && !Array.isArray(g) ? g : null; } catch (e) { return null; } };
const guardarEdicion = (id, valores) => { try { if (valores) sessionStorage.setItem(BORRADOR + id, JSON.stringify(valores)); else sessionStorage.removeItem(BORRADOR + id); } catch (e) { /* nada */ } };
const olvidarEdiciones = () => { try { Object.keys(sessionStorage).filter((k) => k.startsWith(BORRADOR)).forEach((k) => sessionStorage.removeItem(k)); } catch (e) { /* nada */ } };

const PLANTILLA = {
  descripcion: 'Torneo semanal de **Cobblebitches**. Formato **Singles 6v6**, nivel fijo 50 y eliminación directa. Si somos impares, hay pase directo por sorteo.',
  reglas: '',
  premios: ['- **1.º:** Rango Champ · 500.000 CobbleDollars · 20 Rare Candy · Un Pokémon tuyo se vuelve shiny · Megapiedra, Red Orb, Blue Orb o cristal Z a elección · Prioridad para elegir legendarios en el próximo torneo · Tu personaje como NPC «Campeón vigente» con tu skin',
    '- **2.º:** Ítem exclusivo del admin · 250.000 CobbleDollars · 10 Rare Candy · Un Pokémon tuyo se vuelve shiny · Cristal Z al azar',
    '- **3.º:** 100.000 CobbleDollars · 5 Rare Candy · Un Pokémon tuyo se vuelve shiny'].join('\n'),
};

// Fecha y hora de Perú <-> ISO
function isoDesdePeru(fecha, hora) {
  const t = L.epochDia(fecha);
  const m = /^(\d{2}):(\d{2})$/.exec(hora || '');
  if (isNaN(t) || !m) return null;
  return new Date((t + Number(m[1]) * 60 + Number(m[2]) - L.PERU) * 60000).toISOString();
}
function peruDesdeIso(iso) {
  if (!iso) return { fecha: '', hora: '' };
  const d = new Date(new Date(iso).getTime() + L.PERU * 60000);
  const dos = (n) => String(n).padStart(2, '0');
  return { fecha: `${d.getUTCFullYear()}-${dos(d.getUTCMonth() + 1)}-${dos(d.getUTCDate())}`, hora: `${dos(d.getUTCHours())}:${dos(d.getUTCMinutes())}` };
}
const aHora = (min) => `${String(Math.floor((min % 1440) / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
const deHora = (txt) => { const m = /^(\d{2}):(\d{2})$/.exec(txt || ''); return m ? Number(m[1]) * 60 + Number(m[2]) : NaN; };

// Mismo formato que crea el servidor: sin letras ni números que se confundan.
function nuevoCodigo() {
  const letras = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
  const azar = crypto.getRandomValues(new Uint8Array(12));
  return Array.from(azar, (x) => letras[x % letras.length]).join('').replace(/(.{4})(?=.)/g, '$1-');
}

// La sesión venció a mitad de algo: se pide la clave encima de la misma pantalla, para no perder lo escrito.
let pidiendo = null;
function pedirClave(ctx) {
  if (pidiendo) return pidiendo;
  const pw = h('input', { type: 'password', id: 'sesion-pw', autocomplete: 'current-password' });
  const error = h('p', { class: 'error-texto', role: 'alert' });
  pw.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); pw.closest('dialog').querySelector('.boton-primario').click(); } });
  pidiendo = dialogo({
    titulo: 'Tu sesión venció',
    contenido: h('div', { class: 'pila' }, h('p', { class: 'secundario' }, 'Escribe tu contraseña para seguir donde estabas. No se perdió nada.'), h('div', { class: 'campo' }, h('label', { for: 'sesion-pw' }, 'Contraseña'), pw), error),
    acciones: [{ texto: 'Cancelar', clase: 'boton-discreto', valor: false }, { texto: 'Entrar', clase: 'boton-primario', alPulsar: async () => {
      try {
        const r = await ctx.api.post('login', { password: pw.value });
        guardarToken(r.token);
        return true;
      } catch (e) { error.textContent = e.message; pw.select(); return false; }
    } }],
  }).finally(() => { pidiendo = null; });
  setTimeout(() => pw.focus(), 50);
  return pidiendo;
}

export async function paginaAdmin(ctx, partes) {
  // Dentro de otra web alguien podría poner botones falsos encima del panel.
  if (window.top !== window.self && !window.CB_DEMO) {
    return h('div', { class: 'contenedor seccion' }, vacio('alerta', 'El panel no se abre dentro de otra página', 'Por seguridad, ábrelo directamente en tu navegador.', boton('Abrir el panel', { clase: 'boton-primario', href: location.href, externo: true })));
  }
  if (!leerToken()) return login(ctx);
  const adminApi = async (op, extra = {}) => {
    try {
      return await ctx.api.post('admin', { token: leerToken(), op, ...extra });
    } catch (e) {
      if (e.codigo !== 'sesion' || op === 'datos') throw e;
      guardarToken('');
      if (op === 'cambiarPassword') { avisoError(e.message, 'Sesión cerrada'); ctx.recargar(); throw e; }
      if (!(await pedirClave(ctx))) throw e;
      return ctx.api.post('admin', { token: leerToken(), op, ...extra });
    }
  };
  let datos;
  try {
    datos = await adminApi('datos');
  } catch (e) {
    if (e.codigo === 'sesion') { guardarToken(''); return login(ctx, e.message); }
    if (e.codigo === 'cambiar-password') return h('div', { class: 'contenedor seccion', style: 'max-width:760px' }, formPassword(adminApi, () => ctx.recargar()));
    throw e;
  }
  const seccion = partes[0] === 'ajustes' ? 'ajustes' : 'torneos';
  const raiz = h('div', null,
    h('header', { class: 'cabecera contenedor' },
      h('div', { class: 'titulo-fila' }, icono('escudo', 'oro'), h('h1', null, 'Panel de admin')),
      h('div', { class: 'fila' },
        boton('Ver la página pública', { href: '#/', clase: 'boton-chico' }),
        h('button', { type: 'button', class: 'boton boton-chico boton-discreto', onclick: () => { ctx.api.post('admin', { token: leerToken(), op: 'salir' }).catch(() => { /* igual se cierra aquí */ }); guardarToken(''); olvidarEdiciones(); ctx.sinGuardar = null; aviso('Sesión cerrada', null, { icono: 'salir' }); ctx.navegar('#/'); } }, icono('salir'), 'Cerrar sesión'))),
    h('div', { class: 'contenedor' },
      h('nav', { class: 'hotbar', 'aria-label': 'Secciones de admin' },
        h('a', { href: '#/admin', 'aria-current': seccion === 'torneos' ? 'page' : null }, icono('trofeo'), 'Torneos'),
        h('a', { href: '#/admin/ajustes', 'aria-current': seccion === 'ajustes' ? 'page' : null }, icono('chat'), 'Discord y contraseña')),
      h('div', { class: 'seccion' })));
  const cuerpo = raiz.querySelector('.seccion');
  if (seccion === 'ajustes') cuerpo.append(vistaAjustes(ctx, datos, adminApi));
  else if (partes[0] === 't' && partes[1]) cuerpo.append(vistaTorneo(ctx, datos, decodeURIComponent(partes[1]), partes[2] || 'datos', adminApi));
  else cuerpo.append(vistaLista(ctx, datos, adminApi));
  return raiz;
}

function login(ctx, mensaje) {
  const pw = h('input', { type: 'password', id: 'adm-pw', autocomplete: 'current-password', required: true });
  const enviar = h('button', { type: 'submit', class: 'boton boton-primario' }, icono('candado'), 'Entrar');
  const form = h('form', { class: 'panel formulario', style: 'max-width:520px' },
    h('div', { class: 'titulo-fila' }, icono('escudo', 'oro'), h('h1', null, 'Admin')),
    mensaje ? h('div', { class: 'aviso aviso-error' }, icono('alerta'), h('p', null, mensaje)) : null,
    h('div', { class: 'campo' }, h('label', { for: 'adm-pw' }, 'Contraseña'), pw, h('span', { class: 'ayuda' }, '¿La olvidaste? En Apps Script ejecuta la función nuevaPasswordAdmin.')),
    h('div', null, enviar));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    enviar.disabled = true; enviar.classList.add('cargando');
    try {
      const r = await ctx.api.post('login', { password: pw.value });
      guardarToken(r.token);
      aviso('Bienvenido', r.temporal ? 'Falta poner tu propia contraseña.' : 'Sesión de admin por 6 horas.', { icono: 'escudo' });
      ctx.recargar();
    } catch (err) {
      avisoError(err.message);
      enviar.disabled = false; enviar.classList.remove('cargando');
      pw.select();
    }
  });
  setTimeout(() => pw.focus(), 50);
  return h('div', { class: 'contenedor seccion' }, form);
}

// Con contraseña temporal es lo único que se puede hacer: por eso se usa también fuera de Ajustes.
function formPassword(adminApi, alTerminar) {
  const actual = h('input', { type: 'password', id: 'pw-actual', autocomplete: 'current-password' });
  const nueva = h('input', { type: 'password', id: 'pw-nueva', autocomplete: 'new-password', minlength: '14' });
  const nueva2 = h('input', { type: 'password', id: 'pw-nueva2', autocomplete: 'new-password', minlength: '14' });
  const cambiar = h('button', { type: 'submit', class: 'boton' + (alTerminar ? ' boton-primario' : '') }, icono('candado'), 'Cambiar contraseña');
  const form = h('form', { class: 'panel formulario' }, h('h3', null, alTerminar ? 'Pon tu propia contraseña' : 'Contraseña de admin'),
    alTerminar ? h('p', { class: 'secundario' }, 'Entraste con una contraseña temporal. Cámbiala para usar el panel.') : null,
    h('div', { class: 'campo' }, h('label', { for: 'pw-actual' }, alTerminar ? 'Contraseña temporal' : 'Contraseña actual'), actual),
    h('div', { class: 'doble' }, h('div', { class: 'campo' }, h('label', { for: 'pw-nueva' }, 'Nueva (mínimo 14)'), nueva), h('div', { class: 'campo' }, h('label', { for: 'pw-nueva2' }, 'Repite la nueva'), nueva2)),
    h('p', { class: 'pequeno secundario' }, 'Lo más fácil de recordar y difícil de adivinar: tres o cuatro palabras sin relación.'),
    h('div', null, cambiar));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (nueva.value !== nueva2.value) { avisoError('Las contraseñas nuevas no coinciden.'); return; }
    cambiar.disabled = true;
    try {
      const r = await adminApi('cambiarPassword', { actual: actual.value, nueva: nueva.value });
      if (r.token) guardarToken(r.token);
      aviso('Contraseña cambiada', 'Se cerraron las demás sesiones.', { icono: 'candado' });
      form.reset();
      if (alTerminar) alTerminar();
    } catch (err) { avisoError(err.message); }
    cambiar.disabled = false;
  });
  return form;
}

const activos = (datos, id) => datos.inscripciones.filter((i) => i.torneoId === id && i.estado === 'activo');

// ---------- Lista de torneos ----------
function vistaLista(ctx, datos, adminApi) {
  const ultimo = datos.torneos.find((t) => t.tipo === 'semanal');
  const duplicar = async () => {
    if (!ultimo) return;
    try {
      const r = await adminApi('duplicarTorneo', { id: ultimo.id });
      aviso('Torneo creado', `${r.torneo.nombre}, en borrador.`, { icono: 'mas' });
      ctx.navegar('#/admin/t/' + encodeURIComponent(r.torneo.id));
    } catch (e) { avisoError(e.message); }
  };
  const filas = datos.torneos.map((t) => h('tr', null,
    h('td', null, h('a', { href: '#/admin/t/' + encodeURIComponent(t.id) }, t.nombre)),
    h('td', null, t.tipo === 'final' ? `Final de ${L.nombreMes(t.mes)}` : 'Semanal'),
    h('td', null, chipEstado(t)),
    h('td', null, String(activos(datos, t.id).length)),
    h('td', null, t.horaOficial ? T.fechaHora(t.horaOficial, 'pe') : t.calendario ? `Desde el ${L.formatoDia(L.slotInicio(t.calendario, 0, 0), L.PERU)}` : '—'),
    h('td', null, h('a', { class: 'boton boton-chico', href: '#/admin/t/' + encodeURIComponent(t.id) }, icono('lapiz'), 'Administrar'))));
  return h('div', { class: 'pila' },
    h('div', { class: 'fila' },
      boton('Nuevo torneo', { clase: 'boton-primario', href: '#/admin/t/nuevo', icono: 'mas' }),
      ultimo ? boton('Duplicar el último', { alPulsar: duplicar, icono: 'copiar' }) : null,
      boton('Crear final del mes', { href: '#/admin/t/nueva-final', icono: 'bandera' })),
    datos.torneos.length
      ? h('div', { class: 'tabla-scroll' }, h('table', null, h('thead', null, h('tr', null, ['Torneo', 'Tipo', 'Estado', 'Inscritos', 'Fecha (Perú)', ''].map((x) => h('th', null, x)))), h('tbody', null, filas)))
      : vacio('trofeo', 'No hay torneos', 'Crea el primero con "Nuevo torneo".'),
    vistaPapelera(ctx, datos, adminApi));
}

// Lo eliminado espera unos días antes de borrarse de verdad.
function vistaPapelera(ctx, datos, adminApi) {
  const p = datos.papelera || { torneos: [], inscripciones: [] };
  const dias = datos.diasPapelera || 30;
  const restaurar = async (tipo, id, nombre) => {
    try { await adminApi('restaurar', { tipo, id }); aviso('Restaurado', nombre, { icono: 'recargar' }); ctx.recargar(); } catch (e) { avisoError(e.message); }
  };
  const fila = (tipo, x, texto) => h('li', { class: 'fila', style: 'justify-content:space-between' },
    h('span', null, texto, h('span', { class: 'pequeno tenue' }, ` · se borra el ${L.formatoDia(Date.parse(x.fecha) / 60000 + dias * 1440, L.PERU)}`)),
    boton('Restaurar', { clase: 'boton-chico', icono: 'recargar', alPulsar: () => restaurar(tipo, x.id, texto) }));
  const lista = p.torneos.map((t) => fila('torneo', t, t.nombre)).concat(p.inscripciones.map((i) => fila('inscripcion', i, `${i.nick}, de ${i.torneo}`)));
  const copia = () => {
    const { torneos, inscripciones, papelera } = datos;
    descargar(`copia-torneos-${L.hoyPeru(Date.now())}.json`, JSON.stringify({ fecha: new Date().toISOString(), torneos, inscripciones, papelera }, null, 2), 'application/json');
  };
  return h('section', { class: 'panel pila' },
    h('h3', null, 'Papelera y copia'),
    lista.length ? h('ul', { class: 'pila', style: 'list-style:none;padding:0;margin:0;gap:var(--s-3)' }, lista) : h('p', { class: 'secundario' }, `Lo que elimines aparece aquí ${dias} días, por si te equivocas.`),
    h('div', { class: 'fila' }, boton('Descargar copia', { icono: 'abajo', alPulsar: copia }), h('span', { class: 'pequeno tenue' }, 'Torneos e inscripciones, con los Discord de los jugadores: no la compartas.')));
}

// ---------- Un torneo ----------
const SECCIONES = [
  { id: 'datos', texto: 'Datos', icono: 'lapiz' },
  { id: 'inscritos', texto: 'Inscritos', icono: 'persona' },
  { id: 'horario', texto: 'Hora oficial', icono: 'calendario' },
  { id: 'llaves', texto: 'Llaves', icono: 'espada' },
];

function torneoNuevo(datos, tipo) {
  const hoy = L.hoyPeru(Date.now());
  const ultimo = datos.torneos[0];
  const semanales = datos.torneos.filter((t) => t.tipo === 'semanal').length;
  const mes = hoy.slice(0, 7);
  return {
    id: null, nombre: tipo === 'final' ? `Final de ${L.nombreMes(mes)}` : `Torneo #${semanales + 1}`, tipo, mes, estado: 'borrador',
    textos: ultimo ? JSON.parse(JSON.stringify(ultimo.textos)) : PLANTILLA,
    reglas: Object.assign({}, L.REGLAS_DEF), cierre: null, portada: tipo === 'final' ? 'estadio-afuera' : null, nota: '',
    calendario: { inicio: L.sumarDias(hoy, 1), dias: 7, desde: 960, hasta: 1440, bloque: 60, duracion: 120 },
  };
}

function vistaTorneo(ctx, datos, id, seccion, adminApi) {
  const nuevo = id === 'nuevo' || id === 'nueva-final';
  const t = nuevo ? torneoNuevo(datos, id === 'nueva-final' ? 'final' : 'semanal') : datos.torneos.find((x) => x.id === id);
  if (!t) return vacio('alerta', 'Ese torneo no existe', null, boton('Volver a la lista', { href: '#/admin' }));
  if (nuevo) seccion = 'datos';
  const base = '#/admin/t/' + encodeURIComponent(id);
  const ins = nuevo ? [] : datos.inscripciones.filter((i) => i.torneoId === t.id);

  const cambiarEstado = async (estado, pregunta) => {
    if (pregunta && !(await confirmar(pregunta.titulo, pregunta.texto, pregunta.si))) return;
    try {
      await adminApi('cambiarEstado', { id: t.id, estado });
      aviso('Estado actualizado', Logica.ESTADOS[estado], { icono: 'check' });
      ctx.recargar();
    } catch (e) { avisoError(e.message); }
  };
  const acciones = h('div', { class: 'fila' });
  if (!nuevo) {
    const n = activos(datos, t.id).length;
    if (t.estado === 'borrador') acciones.append(boton('Abrir inscripciones', { clase: 'boton-primario', icono: 'check', alPulsar: () => cambiarEstado('abierto', { titulo: 'Abrir inscripciones', texto: 'El torneo aparecerá en la página y la gente podrá inscribirse. Si tienes Discord conectado, se anuncia en tu canal. Si no pusiste un código de inscripción, se crea uno y lo verás aquí.', si: 'Abrir' }) }));
    if (t.estado === 'abierto') acciones.append(boton('Cerrar inscripciones', { clase: 'boton-primario', icono: 'candado', alPulsar: () => cambiarEstado('cerrado', { titulo: 'Cerrar inscripciones', texto: `Cierras con ${n} inscritos. Se avisa en Discord con los mejores horarios.`, si: 'Cerrar' }) }));
    if (t.estado === 'abierto' && datos.ajustes && datos.ajustes.webhook) {
      acciones.append(boton('Anunciar en Discord', { icono: 'chat', alPulsar: async () => {
        const ya = t.anunciado ? `Ya se anunció el ${T.fechaHora(T.minutos(t.anunciado), 'pe')} (Perú). Se publicaría otra vez en tu canal.` : null;
        if (!(await confirmar(ya ? 'Anunciar otra vez' : 'Anunciar en Discord', ya || 'Se publica en tu canal el aviso de inscripciones abiertas, con las fechas, el cierre y los premios.', ya ? 'Anunciar otra vez' : 'Anunciar'))) return;
        try { await adminApi('anunciar', { id: t.id, repetir: Boolean(ya) }); aviso('Anuncio enviado', 'Revisa el canal de Discord.', { icono: 'chat' }); ctx.recargar(); } catch (err) { avisoError(err.message); }
      } }));
    }
    if (t.estado === 'cerrado') acciones.append(boton('Reabrir inscripciones', { icono: 'recargar', alPulsar: () => cambiarEstado('abierto') }));
    if ((t.estado === 'abierto' || t.estado === 'cerrado') && n === 0) acciones.append(boton('Volver a borrador', { alPulsar: () => cambiarEstado('borrador') }));
    if (t.estado === 'llaves' && !Object.keys((t.llaves && t.llaves.resultados) || {}).length) acciones.append(boton('Cancelar llaves', { icono: 'cruz', alPulsar: () => cambiarEstado('cerrado', { titulo: 'Cancelar llaves', texto: 'Se borran las llaves y el torneo vuelve a "Inscripciones cerradas".', si: 'Cancelar llaves' }) }));
    if (t.estado !== 'borrador') acciones.append(boton('Ver en la página', { href: '#/t/' + encodeURIComponent(t.id), clase: 'boton-discreto' }));
    if (t.estado === 'borrador' || n === 0) {
      acciones.append(h('button', { type: 'button', class: 'boton boton-discreto boton-peligro', onclick: async () => {
        if (!(await confirmar('Eliminar torneo', `"${t.nombre}" y sus inscripciones pasan a la papelera. Puedes restaurarlo durante 30 días.`, 'Eliminar', true))) return;
        try { await adminApi('eliminarTorneo', { id: t.id }); aviso('Torneo eliminado', t.nombre, { icono: 'papelera' }); ctx.navegar('#/admin'); } catch (e) { avisoError(e.message); }
      } }, icono('papelera'), 'Eliminar'));
    }
  }

  const cabecera = h('div', { class: 'pila', style: 'margin-bottom:var(--s-5)' },
    h('nav', { class: 'migas' }, h('a', { href: '#/admin' }, 'Torneos'), h('span', null, '/'), h('span', null, nuevo ? 'Nuevo' : t.nombre)),
    h('div', { class: 'titulo-fila' }, h('h2', null, nuevo ? 'Nuevo torneo' : t.nombre), nuevo ? null : chipEstado(t)),
    acciones,
    t.estado !== 'abierto' ? null : t.reglas.codigo
      ? h('div', { class: 'aviso aviso-oro' }, icono('candado'), h('p', { style: 'flex:1' }, 'Código de inscripción: ', h('strong', null, t.reglas.codigo), '. Compártelo solo dentro del server.'), boton('Copiar', { clase: 'boton-chico', icono: 'copiar', alPulsar: () => copiar(t.reglas.codigo) }))
      : h('div', { class: 'aviso aviso-error' }, icono('alerta'), h('p', null, 'Este torneo está abierto sin código: cualquiera puede llenarlo con nicks falsos. En Datos, toca "Generar" junto a Código de inscripción y guarda.')));
  const tabs = nuevo ? null : h('nav', { class: 'hotbar', 'aria-label': 'Secciones del torneo', style: 'margin-bottom:var(--s-5)' }, SECCIONES.map((s) =>
    h('a', { href: base + '/' + s.id, 'aria-current': s.id === seccion ? 'page' : null }, icono(s.icono), s.texto,
      s.id === 'inscritos' ? h('span', { class: 'contador' }, String(ins.filter((i) => i.estado === 'activo').length)) : null)));
  let cuerpo;
  if (seccion === 'inscritos') cuerpo = vistaInscritosAdmin(ctx, t, ins, adminApi);
  else if (seccion === 'horario') cuerpo = vistaHorario(ctx, t, ins, adminApi);
  else if (seccion === 'llaves') cuerpo = vistaLlavesAdmin(ctx, t, ins, adminApi);
  else cuerpo = editorTorneo(ctx, datos, t, adminApi);
  return h('div', null, cabecera, tabs, cuerpo);
}

// ---------- Editor ----------
function editorTorneo(ctx, datos, t, adminApi) {
  const c = t.calendario;
  const cierre = peruDesdeIso(t.cierre);
  const campo = (id, etiqueta, input, ayuda) => h('div', { class: 'campo' }, h('label', { for: id }, etiqueta), input, ayuda ? h('span', { class: 'ayuda' }, ayuda) : null);
  const num = (id, valor, min, max) => h('input', { type: 'number', id, value: String(valor), min: String(min), max: String(max), step: '1' });
  const f = {
    nombre: h('input', { type: 'text', id: 'ed-nombre', maxlength: '60', value: t.nombre, required: true }),
    tipo: h('select', { id: 'ed-tipo' }, h('option', { value: 'semanal', selected: t.tipo !== 'final' || null }, 'Semanal'), h('option', { value: 'final', selected: t.tipo === 'final' || null }, 'Final del mes (Champions Road)')),
    mes: h('input', { type: 'month', id: 'ed-mes', value: t.mes || (c.inicio || L.hoyPeru(Date.now())).slice(0, 7) }),
    portada: h('select', { id: 'ed-portada' }, h('option', { value: '' }, 'Automática'), FONDOS.map((x) => h('option', { value: x.slug, selected: t.portada === x.slug || null }, x.nombre))),
    cierreFecha: h('input', { type: 'date', id: 'ed-cierre-f', value: cierre.fecha }),
    cierreHora: h('input', { type: 'time', id: 'ed-cierre-h', value: cierre.hora || '23:59' }),
    inicio: h('input', { type: 'date', id: 'ed-inicio', value: c.inicio, required: true }),
    dias: num('ed-dias', c.dias, 1, 14),
    desde: h('input', { type: 'time', id: 'ed-desde', value: aHora(c.desde), step: '1800' }),
    hasta: h('input', { type: 'time', id: 'ed-hasta', value: aHora(c.hasta), step: '1800' }),
    bloque: h('select', { id: 'ed-bloque' }, [60, 30].map((v) => h('option', { value: String(v), selected: c.bloque === v || null }, `${v} minutos`))),
    duracion: h('select', { id: 'ed-duracion' }, [60, 90, 120, 150, 180, 240, 300].map((v) => h('option', { value: String(v), selected: c.duracion === v || null }, `${v / 60} h`))),
    maxIniciales: num('ed-ini', t.reglas.maxIniciales, 0, 6),
    maxLegendarios: num('ed-leg', t.reglas.maxLegendarios, 0, 6),
    maxGimmicks: num('ed-gim', t.reglas.maxGimmicks, 0, 4),
    cupo: num('ed-cupo', t.reglas.cupo, 2, 64),
    nivel: num('ed-nivel', t.reglas.nivel, 1, 100),
    exclusivos: h('input', { type: 'checkbox', checked: t.reglas.legendariosExclusivos !== false || null }),
    repetidas: h('input', { type: 'checkbox', checked: t.reglas.especiesRepetidas !== false || null }),
    codigo: h('input', { type: 'text', id: 'ed-codigo', maxlength: '20', value: t.reglas.codigo || '' }),
    descripcion: h('textarea', { id: 'ed-desc', rows: '4' }, t.textos.descripcion || ''),
    reglas: h('textarea', { id: 'ed-reglas', rows: '8' }, t.textos.reglas || ''),
    premios: h('textarea', { id: 'ed-premios', rows: '5' }, t.textos.premios || ''),
    nota: h('input', { type: 'text', id: 'ed-nota', maxlength: '300', value: t.nota || '' }),
  };
  const avisoCierre = h('p', { class: 'pequeno oro', role: 'status' });
  const revisarCierre = () => {
    const cal = { inicio: f.inicio.value, desde: deHora(f.desde.value), bloque: 60 };
    const tarde = f.cierreFecha.value && L.cierreTarde(cal, isoDesdePeru(f.cierreFecha.value, f.cierreHora.value || '23:59'));
    avisoCierre.textContent = tarde ? 'Las inscripciones cierran después de la primera hora del calendario. Quien se inscriba tarde no podrá votar las horas que ya pasaron.' : '';
  };
  [f.cierreFecha, f.cierreHora, f.inicio, f.desde].forEach((x) => x.addEventListener('input', revisarCierre));
  revisarCierre();
  const campoMes = campo('ed-mes', 'Cuenta para el Champions Road de', f.mes, 'Un semanal que se juega tarde puede contar para el mes anterior.');
  // El mes sigue al calendario hasta que se elige otro a mano.
  let mesAMano = Boolean(t.mes && c.inicio && t.mes !== c.inicio.slice(0, 7));
  f.mes.addEventListener('input', () => { mesAMano = true; });
  f.inicio.addEventListener('input', () => { if (!mesAMano && f.tipo.value !== 'final' && f.inicio.value) f.mes.value = f.inicio.value.slice(0, 7); });
  const previa = h('img', { alt: '', style: 'aspect-ratio:16/9;object-fit:cover;border:2px solid #000;max-width:240px' });
  const pintarPrevia = () => { previa.src = urlFondo(f.portada.value || 'estadio-arriba', 480); };
  f.portada.addEventListener('change', pintarPrevia);
  pintarPrevia();

  // Cambios sin guardar: se comparan con lo que había al abrir.
  const idBorrador = t.id || 'nuevo-' + t.tipo;
  const valores = () => Object.fromEntries(Object.entries(f).map(([k, x]) => [k, x.type === 'checkbox' ? x.checked : x.value]));
  const alAbrir = JSON.stringify(valores());
  const previos = leerEdicion(idBorrador);
  const anotar = () => { const v = valores(); const igual = JSON.stringify(v) === alAbrir; delete v.codigo; guardarEdicion(idBorrador, igual ? null : v); };
  ctx.sinGuardar = (descartar) => { if (descartar) guardarEdicion(idBorrador, null); return JSON.stringify(valores()) !== alAbrir; };
  const recuperar = previos ? h('div', { class: 'aviso aviso-oro' }, icono('recargar'), h('div', { class: 'pila', style: 'gap:var(--s-3)' }, h('p', null, 'Hay cambios que no guardaste en este torneo.'),
    h('div', { class: 'fila' },
      boton('Recuperar', { clase: 'boton-chico boton-primario', alPulsar: () => {
        for (const [k, v] of Object.entries(previos)) if (f[k] && k !== 'codigo') { if (f[k].type === 'checkbox') f[k].checked = Boolean(v); else f[k].value = String(v); }
        pintarPrevia(); revisarCierre();
        recuperar.remove();
      } }),
      boton('Descartar', { clase: 'boton-chico boton-discreto', alPulsar: () => { guardarEdicion(idBorrador, null); recuperar.remove(); } })))) : null;

  const guardar = h('button', { type: 'submit', class: 'boton boton-primario' }, icono('check'), t.id ? 'Guardar cambios' : 'Crear torneo');
  const form = h('form', { class: 'formulario', oninput: anotar, onchange: anotar },
    recuperar,
    h('section', { class: 'panel formulario' }, h('h3', null, 'Lo básico'),
      h('div', { class: 'doble' }, campo('ed-nombre', 'Nombre', f.nombre), campo('ed-tipo', 'Tipo', f.tipo)),
      campoMes,
      h('div', { class: 'doble' }, campo('ed-portada', 'Imagen del torneo', f.portada), previa),
      h('div', { class: 'doble' }, campo('ed-cierre-f', 'Cierre de inscripciones (fecha, Perú)', f.cierreFecha, 'Déjalo vacío para cerrar a mano.'), campo('ed-cierre-h', 'Hora de cierre (Perú)', f.cierreHora)),
      avisoCierre,
      t.estado === 'finalizado' || t.id ? campo('ed-nota', 'Nota para el historial (opcional)', f.nota, 'Por ejemplo: cómo fue la final.') : null),
    h('section', { class: 'panel formulario' }, h('h3', null, 'Calendario para votar el horario'),
      h('p', { class: 'secundario' }, 'La gente marca en qué horas puede jugar dentro de este rango. Todo en hora de Perú.'),
      h('div', { class: 'doble' }, campo('ed-inicio', 'Primer día', f.inicio), campo('ed-dias', 'Cantidad de días', f.dias)),
      h('div', { class: 'doble' }, campo('ed-desde', 'Desde', f.desde), campo('ed-hasta', 'Hasta', f.hasta, 'Si es pasada la medianoche (por ejemplo 01:00), se toma del día siguiente.')),
      h('div', { class: 'doble' }, campo('ed-bloque', 'Bloques de', f.bloque), campo('ed-duracion', 'Duración estimada del torneo', f.duracion, 'Para calcular los mejores horarios.'))),
    h('section', { class: 'panel formulario' }, h('h3', null, 'Reglas de equipo'),
      h('div', { class: 'triple' }, campo('ed-ini', 'Máximo de iniciales', f.maxIniciales), campo('ed-leg', 'Máximo de legendarios', f.maxLegendarios), campo('ed-gim', 'Máximo de gimmicks', f.maxGimmicks)),
      h('div', { class: 'triple' }, campo('ed-cupo', 'Cupo de jugadores', f.cupo), campo('ed-nivel', 'Nivel', f.nivel), campo('ed-codigo', 'Código de inscripción', h('div', { class: 'fila', style: 'flex-wrap:nowrap' }, f.codigo, boton('Generar', { clase: 'boton-chico', alPulsar: () => { f.codigo.value = nuevoCodigo(); } })), 'Mínimo 10 caracteres. Solo se inscribe quien lo tenga. Si lo dejas vacío, se crea uno al abrir las inscripciones.'))),
    h('label', { class: 'casilla' }, f.exclusivos, h('span', null, 'Legendarios exclusivos (el primero que se inscribe se lo queda)')),
    h('label', { class: 'casilla' }, f.repetidas, h('span', null, 'Se pueden repetir especies entre los 6 Pokémon')),
    h('section', { class: 'panel formulario' }, h('h3', null, 'Textos de la página'),
      h('p', { class: 'secundario' }, 'Usa **negrita** y líneas que empiecen con "- " para listas.'),
      campo('ed-desc', 'Descripción', f.descripcion), campo('ed-reglas', 'Reglas propias de este torneo (opcional)', f.reglas, 'Las reglas generales ya salen solas en todos los torneos. Escribe aquí solo lo que sea distinto, por ejemplo: - **Tema:** la regla'), campo('ed-premios', 'Premios', f.premios)),
    h('div', { class: 'fila' }, guardar, h('a', { class: 'boton boton-discreto', href: '#/admin' }, 'Cancelar')));

  if (t.id && t.tipo === 'final') {
    const caja = h('textarea', { id: 'ed-comodines', rows: '4', placeholder: 'Un nick por línea' }, (t.comodines || []).join('\n'));
    const btn = h('button', { type: 'button', class: 'boton' }, icono('check'), 'Guardar comodines');
    btn.addEventListener('click', async () => {
      btn.disabled = true;
      try {
        const nicks = caja.value.split(/[\n,]+/).map((x) => x.trim()).filter(Boolean);
        await adminApi('comodines', { id: t.id, nicks });
        aviso('Comodines guardados', nicks.join(', ') || 'Sin comodines', { icono: 'check' });
        ctx.recargar();
      } catch (err) { avisoError(err.message); btn.disabled = false; }
    });
    const road = L.championsRoad(datos.torneos, t.mes);
    form.prepend(h('section', { class: 'panel formulario' }, h('h3', null, `Clasificados de ${L.nombreMes(t.mes)}`),
      h('p', { class: 'secundario' }, road.clasificados.length ? road.clasificados.join(', ') : 'Todavía no hay campeones semanales este mes.'),
      h('div', { class: 'campo' }, h('label', { for: 'ed-comodines' }, 'Comodines (jugadores invitados a la final)'), caja, h('span', { class: 'ayuda' }, 'Solo si quieres invitar a alguien más. Si un campeón gana dos semanas, no entra nadie en su lugar: le vale como un bye.')),
      h('div', null, btn)));
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const desde = deHora(f.desde.value);
    let hasta = deHora(f.hasta.value);
    if (hasta <= desde) hasta += 1440;
    const torneo = {
      id: t.id || undefined, nombre: f.nombre.value, tipo: f.tipo.value, mes: f.mes.value, portada: f.portada.value, nota: f.nota.value,
      cierre: f.cierreFecha.value ? isoDesdePeru(f.cierreFecha.value, f.cierreHora.value || '23:59') : null,
      calendario: { inicio: f.inicio.value, dias: Number(f.dias.value), desde, hasta, bloque: Number(f.bloque.value), duracion: Number(f.duracion.value) },
      reglas: {
        maxIniciales: Number(f.maxIniciales.value), maxLegendarios: Number(f.maxLegendarios.value), maxGimmicks: Number(f.maxGimmicks.value),
        cupo: Number(f.cupo.value), nivel: Number(f.nivel.value), legendariosExclusivos: f.exclusivos.checked, especiesRepetidas: f.repetidas.checked, codigo: f.codigo.value,
      },
      textos: { descripcion: f.descripcion.value, reglas: f.reglas.value, premios: f.premios.value },
    };
    const errCal = L.validarCalendario(torneo.calendario);
    if (errCal.length) { avisoError(errCal[0]); return; }
    guardar.disabled = true; guardar.classList.add('cargando');
    try {
      const enviar = (confirmado) => adminApi('guardarTorneo', { torneo, base: t.id ? t.actualizado : undefined, confirmado });
      let r;
      try { r = await enviar(false); } catch (err) {
        if (err.codigo !== 'confirmar-fechas') throw err;
        if (!(await confirmar('Se pierden horarios', err.message, 'Guardar igual', true))) { guardar.disabled = false; guardar.classList.remove('cargando'); return; }
        r = await enviar(true);
      }
      guardarEdicion(idBorrador, null);
      ctx.sinGuardar = null;
      aviso(t.id ? 'Cambios guardados' : 'Torneo creado', r.torneo.nombre, { icono: 'check' });
      ctx.navegar('#/admin/t/' + encodeURIComponent(r.torneo.id));
    } catch (err) {
      avisoError(err.message);
      guardar.disabled = false; guardar.classList.remove('cargando');
    }
  });
  return form;
}

// ---------- Inscritos ----------
function vistaInscritosAdmin(ctx, t, ins, adminApi) {
  if (!ins.length) return vacio('persona', 'Todavía no hay inscritos', t.estado === 'borrador' ? 'Abre las inscripciones para que la gente se anote.' : 'Comparte el link de la página en Discord.');
  const nombre = (id) => { const e = L.especie(ctx.indice, id); return e ? e.nombre : id; };
  const conLlaves = t.estado === 'llaves' || t.estado === 'finalizado';
  let ocupado = false;
  const accion = async (i, que) => {
    if (ocupado) return;
    ocupado = true;
    try { await hacer(i, que); } finally { ocupado = false; }
  };
  const hacer = async (i, que) => {
    if (que === 'descalificar') {
      const motivo = h('input', { type: 'text', id: 'dq-motivo', maxlength: '200' });
      const seguro = await dialogo({ titulo: `Descalificar a ${i.nick}`, contenido: h('div', { class: 'pila' }, h('p', { class: 'secundario' }, 'Pierde lo que le quede por jugar. Si ya estaba en el podio, los demás suben un puesto.'), h('div', { class: 'campo' }, h('label', { for: 'dq-motivo' }, 'Motivo (sale en Discord)'), motivo)),
        acciones: [{ texto: 'Cancelar', clase: 'boton' }, { texto: 'Descalificar', clase: 'boton-peligro', valor: true }] });
      if (seguro !== true) return;
      try { await adminApi('descalificar', { id: t.id, nick: i.nick, motivo: motivo.value.trim() }); ctx.recargar(); } catch (e) { avisoError(e.message); }
      return;
    }
    if (que === 'perdonar') {
      if (!(await confirmar('Perdonar a ' + i.nick, 'Vuelve al torneo y se deshace lo que perdió por la descalificación, si la partida siguiente no se jugó.', 'Perdonar'))) return;
      try { await adminApi('perdonar', { id: t.id, nick: i.nick }); ctx.recargar(); } catch (e) { avisoError(e.message); }
      return;
    }
    if (que === 'eliminar' && !(await confirmar('Eliminar inscripción', `La inscripción de ${i.nick} pasa a la papelera, en la lista de torneos. Puedes restaurarla durante 30 días.`, 'Eliminar', true))) return;
    if (que === 'borrarContacto' && !(await confirmar('Borrar sus datos de contacto', `Se borran el Discord, el comentario y el PIN de ${i.nick}. Su equipo y sus resultados quedan. No se puede deshacer.`, 'Borrar', true))) return;
    if (que === 'resetPin' && !(await confirmar('Reiniciar PIN', `Se crea un PIN nuevo para ${i.nick}. Tendrás que pasárselo por Discord.`, 'Reiniciar'))) return;
    try {
      const r = await adminApi('inscripcion', { id: i.id, accion: que });
      if (r.pin) {
        await dialogo({ titulo: `PIN nuevo de ${i.nick}`, contenido: h('div', { class: 'pila' }, h('p', { class: 'campeon-nick' }, r.pin), h('p', { class: 'secundario' }, 'Pásaselo por mensaje privado. Con él puede cambiar sus horarios.')),
          acciones: [{ texto: 'Copiar', clase: 'boton', alPulsar: () => { copiar(r.pin); return false; } }, { texto: 'Listo', clase: 'boton-primario' }] });
      } else aviso('Listo', `${i.nick}: ${{ retirar: 'retirado', reactivar: 'activo de nuevo', eliminar: 'eliminado', borrarContacto: 'sin datos de contacto' }[que]}`, { icono: 'check' });
      ctx.recargar();
    } catch (e) { avisoError(e.message); }
  };
  const exportar = () => {
    const filas = [['Nick', 'Discord', 'País', 'Equipo', 'Gimmicks', 'Legendarios', 'Horas marcadas', 'Comentario', 'Estado', 'Inscrito']].concat(ins.map((i) => [
      i.nick, i.discord, L.nombrePais(i.pais), i.equipo.map((p) => nombre(p.especie) + (p.objeto ? ' @ ' + p.objeto : '')).join(' / '),
      (i.gimmicks || []).map((g) => `${L.GIMMICKS[g.tipo]}: ${nombre((i.equipo[g.slot] || {}).especie)}${g.tera ? ' (' + L.NOMBRE_TIPO[g.tera] + ')' : ''}`).join(' / '),
      L.legendariosDe(i.equipo, ctx.indice).map((x) => x.nombre).join(' / '),
      L.slotsDesdeRangos(t.calendario, i.disponibilidad).size * t.calendario.bloque / 60, i.comentario, i.estado, i.creado]));
    descargar(`inscritos-${t.nombre.replace(/[^\w-]+/g, '_')}.csv`, L.csv(filas), 'text/csv;charset=utf-8');
  };
  return h('div', { class: 'pila' },
    h('div', { class: 'fila' }, boton('Descargar CSV', { icono: 'abajo', alPulsar: exportar }), h('span', { class: 'pequeno tenue' }, 'Todo también está en la pestaña "Inscripciones" de tu Google Sheet.')),
    conLlaves ? h('p', { class: 'secundario' }, 'Con las llaves armadas ya no se puede retirar ni eliminar a un jugador. Si alguien no se presenta, repórtalo como W.O. en Llaves. Si hizo trampa, descalifícalo.') : null,
    h('p', { class: 'pequeno tenue' }, 'El Discord, el comentario y el PIN se borran solos 30 días después del torneo, cuando entras a este panel.'),
    h('div', { class: 'tabla-scroll' }, h('table', null,
      h('thead', null, h('tr', null, ['#', 'Nick', 'Discord', 'Equipo', 'Gimmicks', 'Horas', 'Comentario', 'Acciones'].map((x) => h('th', null, x)))),
      h('tbody', null, ins.map((i, n) => h('tr', { class: i.estado === 'retirado' ? 'retirado' : null },
        h('td', null, String(n + 1)),
        h('td', null, h('div', { class: 'fila' }, bandera(i.pais), i.nick), i.descalificado ? h('p', { class: 'pequeno rojo' }, `Descalificado: ${i.descalificado.motivo}`) : null, i.conflicto ? h('p', { class: 'pequeno rojo' }, `Tiene que cambiar ${i.conflicto.join(' y ')}`) : null),
        h('td', null, h('div', { class: 'fila' }, i.discord, i.discord ? h('button', { type: 'button', class: 'boton boton-chico boton-discreto', 'aria-label': 'Copiar Discord de ' + i.nick, onclick: () => copiar(i.discord) }, icono('copiar')) : null), i.vinculado ? h('span', { class: 'pequeno verde' }, 'Vinculado en el server') : null),
        h('td', null, i.equipo.map((p) => nombre(p.especie)).join(', ') || '—'),
        h('td', null, (i.gimmicks || []).map((g) => g.tipo === 'tera' ? `Tera ${L.NOMBRE_TIPO[g.tera] || ''}: ${nombre((i.equipo[g.slot] || {}).especie)}` : `${L.GIMMICKS[g.tipo]}: ${nombre((i.equipo[g.slot] || {}).especie)}`).join(', ') || '—'),
        h('td', null, String(L.slotsDesdeRangos(t.calendario, i.disponibilidad || []).size * t.calendario.bloque / 60)),
        h('td', null, i.comentario || ''),
        h('td', null, h('div', { class: 'fila' },
          conLlaves ? null : i.estado === 'activo' ? h('button', { type: 'button', class: 'boton boton-chico', onclick: () => accion(i, 'retirar') }, 'Retirar') : h('button', { type: 'button', class: 'boton boton-chico', onclick: () => accion(i, 'reactivar') }, 'Reactivar'),
          conLlaves ? null : h('button', { type: 'button', class: 'boton boton-chico', onclick: () => accion(i, 'resetPin') }, 'Nuevo PIN'),
          conLlaves && i.estado === 'activo' ? h('button', { type: 'button', class: 'boton boton-chico' + (i.descalificado ? '' : ' boton-peligro'), onclick: () => accion(i, i.descalificado ? 'perdonar' : 'descalificar') }, i.descalificado ? 'Perdonar' : 'Descalificar') : null,
          conLlaves && (i.discord || i.comentario) ? h('button', { type: 'button', class: 'boton boton-chico', onclick: () => accion(i, 'borrarContacto') }, 'Borrar contacto') : null,
          conLlaves && i.estado === 'activo' ? null : h('button', { type: 'button', class: 'boton boton-chico boton-discreto boton-peligro', onclick: () => accion(i, 'eliminar'), 'aria-label': 'Eliminar a ' + i.nick }, icono('papelera'))))))))));
}

// ---------- Hora oficial ----------
function vistaHorario(ctx, t, ins, adminApi) {
  const act = ins.filter((i) => i.estado === 'activo');
  const fijar = async (inicio) => {
    const cal = t.calendario;
    const dia = inicio === null ? 0 : Math.floor((inicio - L.slotInicio(cal, 0, 0)) / 1440);
    const seSale = inicio !== null && inicio + cal.duracion > L.slotInicio(cal, dia, (cal.hasta - cal.desde) / cal.bloque);
    const ojo = seSale ? ` Ojo: el torneo dura unas ${String(cal.duracion / 60).replace('.', ',')} horas y terminaría después del horario que la gente votó.` : '';
    const texto = inicio === null ? 'Se quita la hora oficial y la gente puede volver a cambiar sus horarios.' : `Fijar ${T.enAmbasZonas(inicio)}. Se avisa en Discord y nadie podrá cambiar sus horarios.${ojo}`;
    if (!(await confirmar(inicio === null ? 'Quitar hora oficial' : 'Fijar hora oficial', texto, inicio === null ? 'Quitar' : 'Fijar hora'))) return;
    try {
      await adminApi('fijarHora', { id: t.id, inicio });
      aviso(inicio === null ? 'Hora oficial quitada' : 'Hora oficial fijada', inicio === null ? null : T.fechaHora(inicio, 'pe') + ' (Perú)', { icono: 'estrella' });
      ctx.recargar();
    } catch (e) { avisoError(e.message); }
  };
  const mejores = L.mejoresHorarios(t.calendario, act, 3, t.estado === 'finalizado' ? 0 : Date.now());
  const cal = crearCalendario({ cal: t.calendario, modo: 'grupo', inscritos: act, destacados: mejores.map((m) => m.inicio), oficial: t.horaOficial, alTocar: (s) => fijar(s) });
  return h('div', { class: 'pila' },
    t.horaOficial ? h('div', { class: 'aviso aviso-oro' }, icono('estrella'), h('div', { class: 'pila', style: 'gap:var(--s-2)' }, h('p', null, h('strong', null, 'Hora oficial: '), T.enAmbasZonas(t.horaOficial)), h('div', null, boton('Quitar hora oficial', { clase: 'boton-chico', alPulsar: () => fijar(null) })))) : null,
    mejores.length ? h('section', { class: 'pila' }, h('h3', null, 'Mejores horarios'), h('div', { class: 'mejores' }, mejores.map((m, i) => h('div', { class: 'mejor-item' },
      h('span', { class: 'num' }, String(i + 1)), h('span', { class: 'cuando' }, h('span', null, `${L.formatoDiaLargo(m.inicio, L.PERU)}, ${L.formatoHora(m.inicio, L.PERU)} (Perú)`), h('small', null, `Pueden: ${m.pueden.join(', ')}`)),
      h('span', { class: 'verde' }, `${m.n}/${act.length}`),
      boton('Fijar', { clase: 'boton-chico boton-primario', alPulsar: () => fijar(m.inicio) }))))) : h('p', { class: 'secundario' }, 'Todavía no hay horarios marcados.'),
    h('section', { class: 'pila' }, h('h3', null, 'Calendario de todos'), h('p', { class: 'pequeno secundario' }, 'También puedes tocar cualquier casilla para fijarla como hora oficial.'), cal.el));
}

// ---------- Llaves ----------
function vistaLlavesAdmin(ctx, t, ins, adminApi) {
  const act = ins.filter((i) => i.estado === 'activo');
  if (!t.llaves) {
    if (t.estado !== 'cerrado') {
      return h('div', { class: 'aviso aviso-oro' }, icono('info'), h('p', null, t.estado === 'abierto' ? 'Primero cierra las inscripciones (botón de arriba) para armar las llaves.' : 'Las llaves se arman con las inscripciones cerradas.'));
    }
    let orden = act.map((i) => i.nick);
    let modo = 'favoritos';
    const listaManual = h('ol', { class: 'pila', style: 'gap:var(--s-2)' });
    const pintarManual = () => listaManual.replaceChildren(...orden.map((n, k) => h('li', { class: 'fila' },
      h('span', { style: 'flex:1' }, `${k + 1}. ${n}`),
      h('button', { type: 'button', class: 'boton boton-chico', disabled: k === 0 || null, 'aria-label': 'Subir a ' + n, onclick: () => { [orden[k - 1], orden[k]] = [orden[k], orden[k - 1]]; pintarManual(); } }, icono('arriba')),
      h('button', { type: 'button', class: 'boton boton-chico', disabled: k === orden.length - 1 || null, 'aria-label': 'Bajar a ' + n, onclick: () => { [orden[k + 1], orden[k]] = [orden[k], orden[k + 1]]; pintarManual(); } }, icono('abajo')))));
    pintarManual();
    const cajaManual = h('div', { class: 'panel', hidden: true }, h('p', { class: 'secundario' }, 'El 1 es el primer cabeza de serie. Los primeros reciben los pases directos si son impares.'), listaManual);
    const tercer = h('input', { type: 'checkbox', checked: true });
    const opcion = (valor, texto, ayuda) => h('label', { class: 'opcion' }, h('input', { type: 'radio', name: 'modo', value: valor, checked: valor === modo || null, onchange: () => { modo = valor; cajaManual.hidden = modo !== 'manual'; } }), h('span', null, texto, h('small', { class: 'tenue' }, ` ${ayuda}`)));
    const generar = h('button', { type: 'button', class: 'boton boton-primario' }, icono('dados'), 'Generar llaves');
    generar.addEventListener('click', async () => {
      generar.disabled = true; generar.classList.add('cargando');
      try {
        await adminApi('generarLlaves', { id: t.id, modo, orden, tercerPuesto: tercer.checked });
        aviso('Llaves generadas', 'Revisa y publícalas cuando quieras.', { icono: 'espada' });
        ctx.recargar();
      } catch (e) { avisoError(e.message); generar.disabled = false; generar.classList.remove('cargando'); }
    });
    return h('div', { class: 'pila' },
      h('p', null, `${act.length} jugadores activos. Elige cómo sembrar:`),
      h('div', { class: 'opciones', role: 'radiogroup' },
        opcion('favoritos', 'Separar favoritos', '(los equipos con más legendarios y gimmicks no se cruzan temprano)'),
        opcion('sorteo', 'Sorteo', '(al azar)'),
        opcion('manual', 'Orden manual', '(tú decides)')),
      cajaManual,
      h('label', { class: 'casilla' }, tercer, h('span', null, 'Jugar partido por el tercer puesto')),
      h('div', null, generar));
  }

  const res = L.resolverLlaves(t.llaves);
  const conResultados = Object.keys(t.llaves.resultados || {}).length > 0;
  const reportar = (m) => {
    const previo = m.ganador || ''; // lo que se ve aquí: el servidor avisa si otro admin ya lo cambió
    let ganador = m.ganador || null;
    const marcador = h('input', { type: 'text', id: 'rp-marcador', maxlength: '12', placeholder: 'Ej: 1-0', value: (t.llaves.resultados[m.id] || {}).marcador || '' });
    const wo = h('input', { type: 'checkbox', checked: (t.llaves.resultados[m.id] || {}).wo || null });
    const opciones = h('div', { class: 'opciones', role: 'radiogroup', 'aria-label': 'Ganador' }, [m.a, m.b].map((n) =>
      h('label', { class: 'opcion' }, h('input', { type: 'radio', name: 'ganador', value: n, checked: n === ganador || null, onchange: () => { ganador = n; } }), h('span', null, icono('trofeo'), n))));
    const acciones = [{ texto: 'Cancelar', clase: 'boton-discreto' }];
    if (m.ganador) acciones.push({ texto: 'Deshacer resultado', clase: 'boton-peligro', alPulsar: async () => { await adminApi('deshacer', { id: t.id, partida: m.id, previo }); aviso('Resultado deshecho', `${m.a} contra ${m.b}`, { icono: 'recargar' }); ctx.recargar(); } });
    acciones.push({ texto: 'Guardar resultado', clase: 'boton-primario', alPulsar: async () => {
      if (!ganador) { avisoError('Elige quién ganó.'); return false; }
      const r = await adminApi('reportar', { id: t.id, partida: m.id, ganador, marcador: marcador.value, wo: wo.checked, previo });
      if (r.torneo.estado === 'finalizado') aviso('Tenemos campeón', `${r.torneo.podio.campeon} gana ${r.torneo.nombre}`, { icono: 'trofeo', duracion: 8000 });
      else aviso('Resultado guardado', `Ganó ${ganador}`, { icono: 'check' });
      ctx.recargar();
    } });
    dialogo({ titulo: `${m.a} contra ${m.b}`, contenido: h('div', { class: 'formulario' }, h('div', { class: 'campo' }, h('span', { class: 'etiqueta' }, '¿Quién ganó?'), opciones),
      h('div', { class: 'campo' }, h('label', { for: 'rp-marcador' }, 'Marcador (opcional)'), marcador), h('label', { class: 'casilla' }, wo, h('span', null, 'Ganó por W.O. (el rival no se presentó)'))), acciones });
  };
  const acciones = h('div', { class: 'fila' });
  if (!t.llaves.publicado) acciones.append(boton('Publicar llaves', { clase: 'boton-primario', icono: 'bandera', alPulsar: async () => {
    if (!(await confirmar('Publicar llaves', 'Todos verán los emparejamientos y los equipos completos. Se avisa en Discord.', 'Publicar'))) return;
    try { await adminApi('publicarLlaves', { id: t.id }); aviso('Llaves publicadas', t.nombre, { icono: 'bandera' }); ctx.recargar(); } catch (e) { avisoError(e.message); }
  } }));
  acciones.append(boton(t.equiposVisibles ? 'Ocultar equipos' : 'Mostrar equipos', { icono: 'ojo', alPulsar: async () => {
    const antes = !t.equiposVisibles && !t.llaves.publicado;
    if (antes && !(await confirmar('Mostrar los equipos ya', 'Las llaves todavía no se publican: todos podrían preparar su equipo contra un rival. Quien alcance a verlos los conserva, aunque después los ocultes.', 'Mostrar equipos', true))) return;
    try { await adminApi('mostrarEquipos', { id: t.id, visible: !t.equiposVisibles, confirmado: antes }); ctx.recargar(); } catch (e) { avisoError(e.message); }
  } }));
  if (!conResultados) acciones.append(boton('Volver a generar', { icono: 'dados', alPulsar: async () => {
    if (!(await confirmar('Volver a generar', 'Se cancelan estas llaves para armarlas de nuevo.', 'Volver a generar'))) return;
    try { await adminApi('cambiarEstado', { id: t.id, estado: 'cerrado' }); ctx.recargar(); } catch (e) { avisoError(e.message); }
  } }));
  return h('div', { class: 'pila' },
    h('div', { class: 'aviso' + (t.llaves.publicado ? ' aviso-ok' : ' aviso-oro') }, icono(t.llaves.publicado ? 'check' : 'ojo'),
      h('p', null, t.llaves.publicado ? 'Llaves publicadas. Toca una partida para reportar quién ganó.' : 'Las llaves todavía son privadas: solo tú las ves. Revisa y publícalas.')),
    acciones,
    t.podio ? h('div', { class: 'aviso aviso-oro' }, icono('trofeo'), h('p', null, `Campeón: ${t.podio.campeon}. Subcampeón: ${t.podio.subcampeon}. Tercer puesto: ${t.podio.tercero || 'desierto'}.`)) : null,
    crearLlaves({ llaves: t.llaves, alTocar: reportar }),
    h('p', { class: 'pequeno tenue' }, `Sembrado: ${{ favoritos: 'separando favoritos', sorteo: 'sorteo', manual: 'orden manual' }[t.llaves.modo] || t.llaves.modo}. ${res.rondas.flat().filter((m) => m.ganador && !m.bye).length} partidas con resultado.`));
}

// ---------- Ajustes ----------
function vistaAjustes(ctx, datos, adminApi) {
  const a = datos.ajustes;
  const webhook = h('input', { type: 'url', id: 'aj-webhook', placeholder: a.webhook ? 'Ya hay un webhook guardado (escribe otro para cambiarlo)' : 'https://discord.com/api/webhooks/…', autocomplete: 'off' });
  const pagina = h('input', { type: 'url', id: 'aj-pagina', value: a.paginaUrl || '', placeholder: 'https://cobblebitches.github.io' });
  const eventos = { apertura: 'Inscripciones abiertas (con fechas y premios)', inscripcion: 'Nueva inscripción', cierre: 'Inscripciones cerradas (con mejores horarios)', hora: 'Hora oficial fijada', llaves: 'Llaves publicadas', campeon: 'Campeón coronado',
    bracket: 'Bracket: un mensaje que se actualiza solo', recordatorio: 'Recordatorio una hora y 15 minutos antes', pelea: 'Pelea por empezar (menciona a los dos)', resultado: 'Resultado de cada pelea', descalificado: 'Descalificación', conflicto: 'Legendario que hay que cambiar', premios: 'Premios entregados' };
  const casillas = Object.fromEntries(Object.keys(eventos).map((k) => [k, h('input', { type: 'checkbox', checked: a.eventos[k] !== false || null })]));
  const guardar = h('button', { type: 'submit', class: 'boton boton-primario' }, icono('check'), 'Guardar');
  const formDiscord = h('form', { class: 'panel formulario' },
    h('h3', null, 'Avisos en Discord'),
    h('p', { class: 'secundario' }, a.webhook ? 'Estado: webhook conectado.' : 'Estado: sin webhook. Crea uno en Discord: Ajustes del canal > Integraciones > Webhooks > Nuevo webhook > Copiar URL.'),
    h('div', { class: 'campo' }, h('label', { for: 'aj-webhook' }, 'URL del webhook'), webhook, h('span', { class: 'ayuda' }, 'Se guarda solo en Apps Script; nunca aparece en la página.')),
    h('div', { class: 'campo' }, h('label', { for: 'aj-pagina' }, 'Dirección de esta página'), pagina, h('span', { class: 'ayuda' }, 'Para que los avisos tengan el link al torneo.')),
    h('fieldset', { class: 'pila', style: 'border:0;padding:0;margin:0;gap:var(--s-3)' }, h('legend', { class: 'etiqueta', style: 'margin-bottom:var(--s-3)' }, 'Avisar cuando'), Object.entries(eventos).map(([k, txt]) => h('label', { class: 'casilla' }, casillas[k], h('span', null, txt)))),
    h('div', { class: 'fila' }, guardar,
      a.webhook ? h('button', { type: 'button', class: 'boton', onclick: async (e) => { const b = e.currentTarget; b.disabled = true; try { await adminApi('probarWebhook'); aviso('Mensaje enviado', 'Revisa el canal de Discord.', { icono: 'chat' }); } catch (err) { avisoError(err.message); } b.disabled = false; } }, icono('chat'), 'Enviar prueba') : null,
      a.webhook ? h('button', { type: 'button', class: 'boton boton-discreto boton-peligro', onclick: async () => { if (!(await confirmar('Quitar webhook', 'Se dejan de enviar avisos a Discord.', 'Quitar', true))) return; try { await adminApi('ajustes', { webhook: '' }); ctx.recargar(); } catch (err) { avisoError(err.message); } } }, 'Quitar webhook') : null));
  formDiscord.addEventListener('submit', async (e) => {
    e.preventDefault();
    guardar.disabled = true; guardar.classList.add('cargando');
    try {
      const datosEnvio = { paginaUrl: pagina.value.trim(), eventos: Object.fromEntries(Object.entries(casillas).map(([k, c]) => [k, c.checked])) };
      if (webhook.value.trim()) datosEnvio.webhook = webhook.value.trim();
      await adminApi('ajustes', datosEnvio);
      aviso('Ajustes guardados', null, { icono: 'check' });
      ctx.recargar();
    } catch (err) { avisoError(err.message); guardar.disabled = false; guardar.classList.remove('cargando'); }
  });

  // El server de Minecraft: se conecta una sola vez con la clave que él mismo crea.
  const clave = h('input', { type: 'password', id: 'aj-clave', autocomplete: 'off', spellcheck: 'false', placeholder: a.server ? 'Ya hay una clave guardada (pega otra para cambiarla)' : 'Pega aquí la clave' });
  const conectar = h('button', { type: 'submit', class: 'boton boton-primario' }, icono('check'), 'Guardar clave');
  const formServer = h('form', { class: 'panel formulario' },
    h('h3', null, 'Server de Minecraft'),
    h('p', { class: a.server && a.serverVisto ? 'verde' : 'secundario' }, !a.server ? 'Estado: sin conectar.' : a.serverVisto ? `Estado: conectado. Última visita ${T.hace(a.serverVisto)}.` : 'Estado: clave guardada, todavía no lo visita el server.'),
    h('p', { class: 'secundario' }, 'En el juego abre /admintorneo, toca «Clave del server» y cópiala. También vale su huella, que empieza con «huella:». Así el server arma las llaves, reporta los resultados y mantiene el bracket de Discord.'),
    h('div', { class: 'campo' }, h('label', { for: 'aj-clave' }, 'Clave del server'), clave),
    h('div', { class: 'fila' }, conectar,
      a.server ? h('button', { type: 'button', class: 'boton boton-discreto boton-peligro', onclick: async () => { if (!(await confirmar('Desconectar el server', 'El server deja de actualizar los torneos hasta que pegues otra clave.', 'Desconectar', true))) return; try { await adminApi('ajustes', { claveServidor: '' }); ctx.recargar(); } catch (err) { avisoError(err.message); } } }, 'Desconectar') : null));
  formServer.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!clave.value.trim()) { avisoError('Pega la clave que te da el server.'); return; }
    conectar.disabled = true; conectar.classList.add('cargando');
    try {
      await adminApi('ajustes', { claveServidor: clave.value.trim() });
      aviso('Clave guardada', 'El server se conecta solo en menos de cinco minutos.', { icono: 'check' });
      ctx.recargar();
    } catch (err) { avisoError(err.message); conectar.disabled = false; conectar.classList.remove('cargando'); }
  });

  return h('div', { class: 'rejilla-2' }, h('div', { class: 'pila' }, formServer, formDiscord), h('div', { class: 'pila' }, formPassword(adminApi),
    h('section', { class: 'panel' }, h('h3', null, 'Dónde están los datos'), h('p', { class: 'secundario' }, 'Todo se guarda en tu Google Sheet (pestañas Torneos, Inscripciones y Registro). La página solo muestra y envía datos.'), h('p', { class: 'pequeno tenue' }, `Versión del servidor: ${datos.version}`))));
}

export { md };
