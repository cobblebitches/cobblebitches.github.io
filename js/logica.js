// Copia generada de shared/logica.js por tools/sync.js. Edita el original.
/*
 * Lógica compartida de la página de torneos Cobblebitches.
 * El mismo archivo corre en el navegador (web/js/logica.js) y en Apps Script (Logica.gs).
 * Todo es puro: nada toca el DOM, la hoja de cálculo ni la red.
 */
var Logica = (function () {
  'use strict';

  var REGLAS_DEF = { maxIniciales: 1, maxLegendarios: 2, legendariosExclusivos: true, maxGimmicks: 2, especiesRepetidas: true, cupo: 32, nivel: 50, codigo: '' };
  var CAL_DEF = { inicio: null, dias: 7, desde: 960, hasta: 1440, bloque: 60, duracion: 120 };
  var GIMMICKS = { mega: 'Megaevolución', z: 'Movimiento Z', tera: 'Teracristalización', dinamax: 'Dinamax / Gigamax' };
  var TIPOS_TERA = ['normal', 'fuego', 'agua', 'planta', 'electrico', 'hielo', 'lucha', 'veneno', 'tierra', 'volador', 'psiquico', 'bicho', 'roca', 'fantasma', 'dragon', 'siniestro', 'acero', 'hada', 'astral'];
  var NOMBRE_TIPO = { normal: 'Normal', fuego: 'Fuego', agua: 'Agua', planta: 'Planta', electrico: 'Eléctrico', hielo: 'Hielo', lucha: 'Lucha', veneno: 'Veneno', tierra: 'Tierra', volador: 'Volador', psiquico: 'Psíquico', bicho: 'Bicho', roca: 'Roca', fantasma: 'Fantasma', dragon: 'Dragón', siniestro: 'Siniestro', acero: 'Acero', hada: 'Hada', astral: 'Astral' };
  var PAISES = { PE: 'Perú', AR: 'Argentina', CL: 'Chile', OT: 'Otro' };
  var SUBCAT = { leg: 'Legendario', mit: 'Mítico', ue: 'Ultraente', par: 'Paradoja' };
  var ESTADOS = { borrador: 'Borrador', abierto: 'Inscripciones abiertas', cerrado: 'Inscripciones cerradas', llaves: 'En llaves', finalizado: 'Finalizado' };
  var PERU = -300; // UTC−05:00, sin horario de verano
  var DIAS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  var DIAS_LARGOS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  var MESES_LARGOS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

  function mezclar(base, extra) {
    var r = {};
    var k;
    for (k in base) r[k] = base[k];
    if (extra) for (k in extra) if (extra[k] !== undefined) r[k] = extra[k];
    return r;
  }

  // ---------- Texto ----------
  function textoSeguro(s, max, multilinea) {
    var t = s === null || s === undefined || typeof s === 'object' || typeof s === 'function' ? '' : String(s);
    t = t.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u00ad\u061c\u115f\u1160\u180e\u200b-\u200f\u202a-\u202e\u2060-\u206f\u2800\u3164\ufeff\uffa0]/g, ''); // de control e invisibles
    t = t.replace(/\r\n?/g, '\n');
    if (!multilinea) t = t.replace(/[\n\t]+/g, ' ');
    t = t.trim();
    return max ? t.slice(0, max).replace(/[\ud800-\udbff]$/, '') : t; // sin partir un emoji por la mitad
  }
  function claveNick(nick) { return String(nick || '').trim().toLowerCase(); }
  function normalizar(s) {
    return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  }

  // ---------- Texto que no debe volverse fórmula (hoja de cálculo y CSV) ----------
  var INVISIBLES = '[\\s\\u00ad\\u061c\\u180e\\u200b-\\u200f\\u2028-\\u202e\\u2060-\\u206f\\u2800\\u3164\\ufeff]*';
  var OPERADOR = '[=+\\-@\\uff1d\\uff0b\\uff0d\\uff20]';
  var FORMULA_AL_INICIO = new RegExp('^' + INVISIBLES + OPERADOR);
  var FORMULA_TRAS_SEPARADOR = new RegExp('([;,|"\\t\\r\\n])(' + INVISIBLES + ')(?=' + OPERADOR + ')', 'g');
  function sinFormula(v) { return typeof v === 'string' && FORMULA_AL_INICIO.test(v) ? "'" + v : v; }
  // Según el idioma, Excel separa con ; y una celda nueva puede empezar a mitad del texto: también se protege ahí.
  function csv(filas) {
    return '\ufeff' + filas.map(function (f) {
      return f.map(function (v) {
        var s = sinFormula(String(v === null || v === undefined ? '' : v)).replace(FORMULA_TRAS_SEPARADOR, "$1$2'");
        return '"' + s.replace(/"/g, '""') + '"';
      }).join(',');
    }).join('\r\n');
  }

  // ---------- Especies ----------
  // Dos entradas de la Pokédex que por regla cuentan como el mismo Pokémon.
  var MISMO_POKEMON = { typenull: 'silvally' };

  function indiceEspecies(datos) {
    var porId = {};
    var lista = [];
    (datos && datos.lista || []).forEach(function (e, orden) {
      var esp = { id: e[0], nombre: e[1], base: MISMO_POKEMON[e[2]] || e[2], dex: e[3], cat: e[4], sub: e[5], tipos: (e[6] || '').split('/').filter(Boolean), orden: orden };
      esp.busqueda = normalizar(esp.nombre + ' ' + esp.id);
      porId[esp.id] = esp;
      lista.push(esp);
    });
    return { porId: porId, lista: lista };
  }
  function tomadosPorBase(tomados, indice) {
    var r = {};
    Object.keys(tomados || {}).forEach(function (k) { var e = especie(indice, k); r[e ? e.base : k] = tomados[k]; });
    return r;
  }
  // Solo claves propias: «constructor» o «toString» existen en todo objeto y no son especies ni países.
  function tiene(obj, k) { return typeof k === 'string' && Object.prototype.hasOwnProperty.call(obj, k); }
  function especie(indice, id) { return indice && tiene(indice.porId, id) ? indice.porId[id] : null; }
  function nombrePais(p) { return tiene(PAISES, p) ? PAISES[p] : ''; }
  function categoria(esp) {
    if (!esp) return '';
    if (esp.cat === 2) return SUBCAT[esp.sub] || 'Legendario';
    if (esp.cat === 1) return 'Inicial';
    return '';
  }
  function buscarEspecies(indice, texto, max) {
    var q = normalizar(texto).trim();
    if (!q) return [];
    var tokens = q.split(/\s+/);
    var res = [];
    indice.lista.forEach(function (e) {
      for (var i = 0; i < tokens.length; i++) if (e.busqueda.indexOf(tokens[i]) < 0) return;
      var nom = normalizar(e.nombre);
      var puntaje = nom.indexOf(q) === 0 ? 0 : (nom.indexOf(tokens[0]) === 0 ? 1 : (nom.indexOf(' ' + tokens[0]) >= 0 ? 2 : 3));
      res.push({ e: e, p: puntaje });
    });
    res.sort(function (a, b) { return a.p - b.p || a.e.orden - b.e.orden; });
    return res.slice(0, max || 8).map(function (x) { return x.e; });
  }

  // ---------- Jugador y equipo ----------
  // Letras y números de cualquier idioma. Si el motor no conociera \p{…}, se usa una versión simple en vez de fallar.
  function regla(completa, simple) { try { return new RegExp(completa, 'iu'); } catch (e) { return new RegExp(simple, 'i'); } }
  var LETRA_O_NUMERO = regla('[\\p{L}\\p{N}]', '[a-z0-9\\u00c0-\\uffff]');
  var OBJETO = regla("^[\\p{L}\\p{N} '’().,\\-+%&:/]*$", "^[a-z0-9\\u00c0-\\u024f '’().,\\-+%&:/]*$");
  var DIRECCION = regla('://|www\\.|[\\p{L}\\p{N}]\\.\\p{L}{2,}', '://|www\\.|[a-z0-9]\\.[a-z]{2,}');
  // PIN que cualquiera probaría primero: 000000, 123456, 654321, 121212, 123123, 112233.
  function pinDebil(pin) {
    var p = String(pin);
    return /^(\d{1,3})\1+$/.test(p) || /^(?:(\d)\1)+$/.test(p) ||
      '01234567890'.indexOf(p) >= 0 || '09876543210'.indexOf(p) >= 0;
  }
  function validarJugador(j) {
    var e = [];
    j = j || {};
    if (!/^[A-Za-z0-9_]{3,16}$/.test(String(j.nick || ''))) e.push('El nick de Minecraft debe tener de 3 a 16 caracteres (letras, números o _).');
    var d = textoSeguro(j.discord, 60);
    if (d.length < 2 || d.length > 40 || !LETRA_O_NUMERO.test(d)) e.push('Escribe tu usuario de Discord (de 2 a 40 caracteres).');
    if (!nombrePais(j.pais)) e.push('Elige tu país.');
    if (!/^\d{6}$/.test(String(j.pin || ''))) e.push('El PIN debe tener 6 números. Si la página te pide 4, recárgala.');
    else if (pinDebil(j.pin)) e.push('Ese PIN es muy fácil de adivinar. Evita repeticiones y secuencias como 123456.');
    return e;
  }

  // Los objetos se escriben a mano (en español o inglés): solo letras, números y signos comunes, y nada que parezca una dirección.
  function objetoValido(o) {
    var t = textoSeguro(o);
    return OBJETO.test(t) && !DIRECCION.test(t);
  }

  function validarEquipo(equipo, reglas, indice, tomados, miNick) {
    reglas = mezclar(REGLAS_DEF, reglas);
    tomados = tomados || {};
    var errores = [];
    var iniciales = 0;
    var legendarios = 0;
    var lleno = Array.isArray(equipo) ? equipo.filter(function (p) { return p && p.especie; }) : [];
    if (!Array.isArray(equipo) || equipo.length !== 6 || lleno.length !== 6) {
      errores.push('Tu equipo debe tener 6 Pokémon (tienes ' + lleno.length + ').');
    }
    var bases = {};
    var especiales = {};
    (Array.isArray(equipo) ? equipo : []).forEach(function (p, i) {
      if (!p || !p.especie) return;
      var esp = especie(indice, p.especie);
      if (!esp) { errores.push('Pokémon ' + (i + 1) + ': esa especie no existe en Cobblemon 1.8.4.'); return; }
      if (textoSeguro(p.objeto).length > 40) errores.push('Pokémon ' + (i + 1) + ': el objeto es demasiado largo.');
      else if (!objetoValido(p.objeto)) errores.push('Pokémon ' + (i + 1) + ': escribe solo el nombre del objeto, sin enlaces ni símbolos.');
      if (esp.cat === 1) iniciales++;
      if (esp.cat === 2) {
        legendarios++;
        if (especiales[esp.base]) errores.push('No puedes llevar dos veces el mismo legendario, mítico, ultraente o paradoja: ' + especiales[esp.base] + (especiales[esp.base] === esp.nombre ? '.' : ' y ' + esp.nombre + ' cuentan como el mismo.'));
        else especiales[esp.base] = esp.nombre;
        var dueño = tomados[esp.base];
        if (reglas.legendariosExclusivos && dueño && claveNick(dueño) !== claveNick(miNick)) {
          errores.push(esp.nombre + ' ya lo tomó ' + dueño + ' en este torneo (los legendarios son exclusivos).');
        }
      }
      if (!reglas.especiesRepetidas) {
        if (bases[esp.base]) errores.push('No se puede repetir especie: ' + esp.nombre + '.');
        bases[esp.base] = true;
      }
    });
    if (iniciales > reglas.maxIniciales) errores.push('Máximo ' + reglas.maxIniciales + ' inicial por equipo (tienes ' + iniciales + '). Cuenta toda la línea evolutiva y sus formas regionales.');
    if (legendarios > reglas.maxLegendarios) errores.push('Máximo ' + reglas.maxLegendarios + ' legendarios, míticos, ultraentes o paradoja (tienes ' + legendarios + ').');
    return { errores: errores, iniciales: iniciales, legendarios: legendarios };
  }

  function validarGimmicks(gimmicks, equipo, reglas) {
    reglas = mezclar(REGLAS_DEF, reglas);
    var e = [];
    if (!Array.isArray(gimmicks)) return ['Gimmicks inválidos.'];
    if (gimmicks.length > reglas.maxGimmicks) e.push('Máximo ' + reglas.maxGimmicks + ' gimmicks por equipo.');
    var vistos = {};
    gimmicks.forEach(function (g) {
      if (!g || !tiene(GIMMICKS, g.tipo)) { e.push('Gimmick desconocido.'); return; }
      if (vistos[g.tipo]) e.push('Cada gimmick se elige una sola vez.');
      vistos[g.tipo] = true;
      var slot = g.slot;
      if (typeof slot !== 'number' || slot % 1 !== 0 || slot < 0 || slot > 5 || !equipo || !equipo[slot] || !equipo[slot].especie) {
        e.push('Elige qué Pokémon usa ' + GIMMICKS[g.tipo] + '.');
      }
      if (g.tipo === 'tera' && TIPOS_TERA.indexOf(g.tera) < 0) e.push('Elige el tipo Tera.');
    });
    return e;
  }

  function legendariosDe(equipo, indice) {
    var vistos = {};
    var r = [];
    (equipo || []).forEach(function (p) {
      var esp = p && especie(indice, p.especie);
      if (esp && esp.cat === 2 && !vistos[esp.base]) {
        vistos[esp.base] = true;
        r.push({ base: esp.base, nombre: esp.nombre });
      }
    });
    return r;
  }

  function puntajeEquipo(equipo, gimmicks, indice) {
    return 2 * legendariosDe(equipo, indice).length + (gimmicks || []).length;
  }

  // ---------- Calendario (minutos desde 1970 en UTC) ----------
  function epochDia(fecha) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(fecha || ''));
    if (!m) return NaN;
    var y = +m[1];
    var mes = +m[2];
    var d = +m[3];
    var t = Date.UTC(y, mes - 1, d);
    var f = new Date(t);
    if (f.getUTCFullYear() !== y || f.getUTCMonth() !== mes - 1 || f.getUTCDate() !== d) return NaN;
    return t / 60000;
  }
  function dimensiones(cal) { return { dias: cal.dias, filas: (cal.hasta - cal.desde) / cal.bloque }; }
  function slotInicio(cal, dia, fila) { return epochDia(cal.inicio) + dia * 1440 + cal.desde + fila * cal.bloque - PERU; }
  function esEntero(n) { return typeof n === 'number' && isFinite(n) && n % 1 === 0; }

  function validarCalendario(cal) {
    var e = [];
    if (!cal) return ['Falta el calendario.'];
    if (isNaN(epochDia(cal.inicio))) e.push('La fecha de inicio del calendario no es válida.');
    if (!esEntero(cal.dias) || cal.dias < 1 || cal.dias > 14) e.push('El calendario debe tener entre 1 y 14 días.');
    if (cal.bloque !== 30 && cal.bloque !== 60) e.push('Los bloques deben ser de 30 o 60 minutos.');
    var okHoras = esEntero(cal.desde) && esEntero(cal.hasta) && cal.desde >= 0 && cal.desde < 1440 && cal.hasta > cal.desde && cal.hasta - cal.desde <= 1080;
    if (okHoras && (cal.bloque === 30 || cal.bloque === 60)) okHoras = cal.desde % cal.bloque === 0 && cal.hasta % cal.bloque === 0;
    if (!okHoras) e.push('El rango de horas no es válido (máximo 18 horas, en bloques exactos).');
    if (!esEntero(cal.duracion) || cal.duracion < 30 || cal.duracion > 600) e.push('La duración estimada debe estar entre 30 minutos y 10 horas.');
    return e;
  }

  function normalizarRangos(r) {
    if (!Array.isArray(r)) return [];
    var lista = r.filter(function (x) {
      return Array.isArray(x) && x.length === 2 && esEntero(x[0]) && esEntero(x[1]) && x[0] < x[1];
    }).map(function (x) { return [x[0], x[1]]; });
    lista.sort(function (a, b) { return a[0] - b[0]; });
    var res = [];
    lista.forEach(function (x) {
      var ult = res[res.length - 1];
      if (ult && x[0] <= ult[1]) ult[1] = Math.max(ult[1], x[1]);
      else res.push(x);
    });
    return res;
  }

  function cubierto(rangos, a, b) {
    for (var i = 0; i < rangos.length; i++) {
      if (rangos[i][0] <= a && rangos[i][1] >= b) return true;
      if (rangos[i][0] > a) return false;
    }
    return false;
  }

  function slotsDesdeRangos(cal, rangos) {
    var r = normalizarRangos(rangos);
    var dim = dimensiones(cal);
    var set = new Set();
    for (var d = 0; d < dim.dias; d++) {
      for (var f = 0; f < dim.filas; f++) {
        var s = slotInicio(cal, d, f);
        if (cubierto(r, s, s + cal.bloque)) set.add(s);
      }
    }
    return set;
  }

  function rangosDesdeSlots(set, bloque) {
    var arr = Array.from(set).filter(esEntero).sort(function (a, b) { return a - b; });
    var res = [];
    arr.forEach(function (s) {
      var ult = res[res.length - 1];
      if (ult && ult[1] === s) ult[1] = s + bloque;
      else if (!ult || s >= ult[1]) res.push([s, s + bloque]);
    });
    return res;
  }

  function recortarRangos(rangos, cal) { return rangosDesdeSlots(slotsDesdeRangos(cal, rangos), cal.bloque); }

  function mapaCalor(cal, inscritos) {
    var dim = dimensiones(cal);
    var sets = (inscritos || []).map(function (i) { return { nick: i.nick, set: slotsDesdeRangos(cal, i.disponibilidad || []) }; });
    var celdas = [];
    for (var d = 0; d < dim.dias; d++) {
      var col = [];
      for (var f = 0; f < dim.filas; f++) {
        var s = slotInicio(cal, d, f);
        var nombres = sets.filter(function (x) { return x.set.has(s); }).map(function (x) { return x.nick; });
        col.push({ inicio: s, n: nombres.length, nombres: nombres });
      }
      celdas.push(col);
    }
    return { total: sets.length, celdas: celdas };
  }

  // Un bloque ya pasó cuando terminó.
  function bloquePaso(cal, inicio, ahoraMs) { return (inicio + cal.bloque) * 60000 <= ahoraMs; }
  function sinPasados(rangos, cal, ahoraMs) {
    var quedan = new Set();
    slotsDesdeRangos(cal, rangos).forEach(function (s) { if (!bloquePaso(cal, s, ahoraMs)) quedan.add(s); });
    return rangosDesdeSlots(quedan, cal.bloque);
  }
  // Si las inscripciones cierran después de la primera hora votable, alguien podría votar horas que ya pasaron.
  function cierreTarde(cal, cierre) {
    var c = cierre ? new Date(cierre).getTime() : NaN;
    return !isNaN(c) && c > slotInicio(cal, 0, 0) * 60000;
  }

  // Qué se pierde al cambiar el calendario: jugadores afectados, minutos marcados y quiénes se quedan sin ninguna hora.
  function perdidaDeVotos(antes, despues, inscritos) {
    var r = { jugadores: 0, minutos: 0, sinHoras: 0 };
    (inscritos || []).forEach(function (i) {
      var tenia = slotsDesdeRangos(antes, i.disponibilidad || []).size * antes.bloque;
      var queda = slotsDesdeRangos(despues, recortarRangos(i.disponibilidad || [], antes)).size * despues.bloque;
      if (queda >= tenia) return;
      r.jugadores++;
      r.minutos += tenia - queda;
      if (!queda) r.sinHoras++;
    });
    return r;
  }

  // Con ahoraMs no sugiere horas que ya pasaron.
  function mejoresHorarios(cal, inscritos, cuantos, ahoraMs) {
    cuantos = cuantos || 3;
    var dim = dimensiones(cal);
    var ventana = Math.min(Math.max(1, Math.ceil(cal.duracion / cal.bloque)), dim.filas);
    var mapa = mapaCalor(cal, inscritos);
    var candidatos = [];
    for (var d = 0; d < dim.dias; d++) {
      for (var f = 0; f + ventana <= dim.filas; f++) {
        if (ahoraMs && bloquePaso(cal, slotInicio(cal, d, f), ahoraMs)) continue;
        var pueden = null;
        var suma = 0;
        for (var k = 0; k < ventana; k++) {
          var c = mapa.celdas[d][f + k];
          suma += c.n;
          pueden = pueden === null ? c.nombres.slice() : pueden.filter(function (n) { return c.nombres.indexOf(n) >= 0; });
        }
        if (pueden && pueden.length) candidatos.push({ dia: d, fila: f, inicio: slotInicio(cal, d, f), n: pueden.length, suma: suma, pueden: pueden });
      }
    }
    candidatos.sort(function (a, b) { return b.n - a.n || b.suma - a.suma || a.inicio - b.inicio; });
    var elegidos = [];
    for (var i = 0; i < candidatos.length && elegidos.length < cuantos; i++) {
      var c2 = candidatos[i];
      var choca = elegidos.some(function (e) { return e.dia === c2.dia && Math.abs(e.fila - c2.fila) < ventana; });
      if (!choca) elegidos.push(c2);
    }
    return elegidos.map(function (e) { return { dia: e.dia, fila: e.fila, inicio: e.inicio, n: e.n, pueden: e.pueden }; });
  }

  // ---------- Formato de fechas (con desfase fijo en minutos) ----------
  function fechaCon(epochMin, offset) { return new Date((epochMin + offset) * 60000); }
  function dos(n) { return (n < 10 ? '0' : '') + n; }
  function formatoHora(epochMin, offset) {
    var t = (((epochMin + offset) % 1440) + 1440) % 1440;
    var h = Math.floor(t / 60);
    var h12 = h % 12 || 12;
    return h12 + ':' + dos(t % 60) + '\u00a0' + (h < 12 ? 'a.\u00a0m.' : 'p.\u00a0m.');
  }
  function formatoDia(epochMin, offset) {
    var d = fechaCon(epochMin, offset);
    return DIAS[d.getUTCDay()] + ' ' + d.getUTCDate() + ' ' + MESES[d.getUTCMonth()];
  }
  function formatoDiaLargo(epochMin, offset) {
    var d = fechaCon(epochMin, offset);
    return DIAS_LARGOS[d.getUTCDay()] + ' ' + d.getUTCDate() + ' de ' + MESES_LARGOS[d.getUTCMonth()];
  }
  // La hora de Argentina y la de Chile juntas si coinciden. En invierno Chile tiene 1 hora menos.
  // Los desfases (en minutos, para esa fecha) los calcula quien llama: el navegador o Apps Script.
  function horaVecinos(epochMin, argentina, chile, poner) {
    return argentina === chile ? poner(argentina, 'Argentina y Chile') : [poner(argentina, 'Argentina'), poner(chile, 'Chile')];
  }
  function diaRelativo(epochMin, offset) {
    return Math.floor((epochMin + offset) / 1440) - Math.floor((epochMin + PERU) / 1440);
  }
  function nombreMes(mes) {
    var m = /^(\d{4})-(\d{2})$/.exec(String(mes || ''));
    return m ? MESES_LARGOS[+m[2] - 1] + ' ' + m[1] : '';
  }
  function hoyPeru(ahoraMs) {
    var d = new Date(ahoraMs + PERU * 60000);
    return d.getUTCFullYear() + '-' + dos(d.getUTCMonth() + 1) + '-' + dos(d.getUTCDate());
  }
  function sumarDias(fecha, n) {
    var t = epochDia(fecha);
    if (isNaN(t)) return fecha;
    var d = new Date((t + n * 1440) * 60000);
    return d.getUTCFullYear() + '-' + dos(d.getUTCMonth() + 1) + '-' + dos(d.getUTCDate());
  }

  // ---------- Torneos ----------
  function mesDeTorneo(t) {
    return String((t && t.calendario && t.calendario.inicio) || (t && t.creado) || '').slice(0, 7);
  }
  function inscripcionesAbiertas(t, ahoraMs) {
    if (!t || t.estado !== 'abierto') return false;
    if (t.cierre && new Date(t.cierre).getTime() <= ahoraMs) return false;
    return true;
  }

  // ---------- Llaves (eliminación directa) ----------
  function ordenSiembra(tam) {
    var arr = [1];
    while (arr.length < tam) {
      var n = arr.length * 2 + 1;
      var sig = [];
      arr.forEach(function (s) { sig.push(s, n - s); });
      arr = sig;
    }
    return arr;
  }

  function barajar(lista, rng) {
    var a = lista.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  }

  function sembrar(lista, modo, rng) {
    rng = rng || Math.random;
    if (modo === 'manual') return lista.map(function (x) { return x.nick; });
    var b = barajar(lista, rng);
    if (modo === 'favoritos') {
      b = b.map(function (x, i) { return { x: x, i: i }; });
      b.sort(function (p, q) { return (q.x.puntaje || 0) - (p.x.puntaje || 0) || p.i - q.i; });
      b = b.map(function (p) { return p.x; });
    }
    return b.map(function (x) { return x.nick; });
  }

  function generarLlaves(nicks, opciones) {
    opciones = opciones || {};
    if (!Array.isArray(nicks) || nicks.length < 2) throw new Error('Se necesitan al menos 2 jugadores para armar las llaves.');
    var tam = 1;
    while (tam < nicks.length) tam *= 2;
    var orden = ordenSiembra(tam);
    var semillas = [];
    for (var i = 0; i < tam; i += 2) {
      semillas.push([nicks[orden[i] - 1] || null, nicks[orden[i + 1] - 1] || null]);
    }
    var rondas = Math.round(Math.log(tam) / Math.log(2));
    return {
      tam: tam,
      rondas: rondas,
      semillas: semillas,
      resultados: {},
      tercerPuesto: opciones.tercerPuesto !== false && rondas >= 2,
      modo: opciones.modo || 'sorteo',
      publicado: false,
    };
  }

  // Calcula todas las partidas a partir de las semillas y los resultados guardados.
  // Cada lado vale un nick, null (pendiente) o VACIO (nunca habrá jugador: bye).
  var VACIO = '\u0000';
  function partida(id, a, b, res) {
    var m = { id: id, a: a === VACIO ? null : a, b: b === VACIO ? null : b, ganador: null, perdedor: null, marcador: '', wo: false, bye: false, lista: false, _a: a, _b: b };
    if (a === VACIO && b === VACIO) { m.bye = true; m._g = VACIO; m._p = VACIO; return m; }
    if (a === VACIO || b === VACIO) {
      var otro = a === VACIO ? b : a;
      m.bye = true;
      if (otro) { m.ganador = otro; m._g = otro; m._p = VACIO; }
      return m;
    }
    if (a && b) {
      m.lista = true;
      var r = res && res[id];
      if (r && (r.ganador === a || r.ganador === b)) {
        m.ganador = r.ganador;
        m.perdedor = r.ganador === a ? b : a;
        m.marcador = r.marcador || '';
        m.wo = !!r.wo;
        m.dq = !!r.dq;
        m._g = m.ganador;
        m._p = m.perdedor;
      }
    }
    return m;
  }

  function resolverLlaves(ll) {
    var res = ll.resultados || {};
    var rondas = [];
    var r1 = ll.semillas.map(function (par, k) {
      return partida('r1m' + (k + 1), par[0] === null ? VACIO : par[0], par[1] === null ? VACIO : par[1], res);
    });
    rondas.push(r1);
    for (var r = 2; r <= ll.rondas; r++) {
      var prev = rondas[r - 2];
      var actual = [];
      for (var k = 0; k < prev.length / 2; k++) {
        actual.push(partida('r' + r + 'm' + (k + 1), lado(prev[2 * k]), lado(prev[2 * k + 1]), res));
      }
      rondas.push(actual);
    }
    var tercer = null;
    if (ll.tercerPuesto && ll.rondas >= 2) {
      var semis = rondas[ll.rondas - 2];
      tercer = partida('t3', perdedor(semis[0]), perdedor(semis[1]), res);
    }
    function lado(m) { return m._g === undefined ? null : m._g; }
    function perdedor(m) { return m._p === undefined ? null : m._p; }
    var limpiar = function (m) { delete m._a; delete m._b; delete m._g; delete m._p; return m; };
    return { rondas: rondas.map(function (fila) { return fila.map(limpiar); }), tercer: tercer ? limpiar(tercer) : null };
  }

  function buscarPartida(resuelto, id) {
    for (var r = 0; r < resuelto.rondas.length; r++) {
      for (var k = 0; k < resuelto.rondas[r].length; k++) if (resuelto.rondas[r][k].id === id) return { m: resuelto.rondas[r][k], r: r + 1, k: k + 1 };
    }
    if (resuelto.tercer && resuelto.tercer.id === id) return { m: resuelto.tercer, r: 0, k: 0 };
    return null;
  }

  function siguientes(ll, r, k) {
    var ids = [];
    if (r >= 1 && r < ll.rondas) ids.push('r' + (r + 1) + 'm' + Math.ceil(k / 2));
    if (ll.tercerPuesto && r === ll.rondas - 1) ids.push('t3');
    return ids;
  }

  function copiar(ll) { return JSON.parse(JSON.stringify(ll)); }

  function reportar(ll, id, ganador, marcador, wo) {
    var resuelto = resolverLlaves(ll);
    var p = buscarPartida(resuelto, id);
    if (!p) throw new Error('Esa partida no existe.');
    if (p.m.bye) throw new Error('Esa partida es un pase directo (bye).');
    if (!p.m.lista) throw new Error('Esa partida todavía no tiene a sus dos jugadores.');
    if (ganador !== p.m.a && ganador !== p.m.b) throw new Error(ganador + ' no juega esa partida.');
    var bloqueada = siguientes(ll, p.r, p.k).some(function (sid) { return ll.resultados[sid]; });
    if (bloqueada && ll.resultados[id] && ll.resultados[id].ganador !== ganador) throw new Error('Primero deshaz la partida siguiente.');
    var nuevo = copiar(ll);
    nuevo.resultados[id] = { ganador: ganador, marcador: textoSeguro(marcador, 12), wo: !!wo };
    return nuevo;
  }

  function deshacer(ll, id) {
    if (!ll.resultados[id]) throw new Error('Esa partida no tiene resultado.');
    var p = buscarPartida(resolverLlaves(ll), id);
    if (!p) throw new Error('Esa partida no existe.');
    var bloqueada = siguientes(ll, p.r, p.k).some(function (sid) { return ll.resultados[sid]; });
    if (bloqueada) throw new Error('Primero deshaz la partida siguiente.');
    var nuevo = copiar(ll);
    delete nuevo.resultados[id];
    return nuevo;
  }

  function podio(ll) {
    if (!ll) return null;
    var res = resolverLlaves(ll);
    var final = res.rondas[res.rondas.length - 1][0];
    if (!final.ganador) return null;
    var sub = final.ganador === final.a ? final.b : final.a;
    var tercero = null;
    if (res.tercer) {
      if (!res.tercer.ganador) return null;
      tercero = res.tercer.ganador;
    }
    return { campeon: final.ganador, subcampeon: sub, tercero: tercero };
  }

  // Quien fue descalificado pierde lo que le quede por jugar. Devuelve las llaves con esas partidas ya resueltas.
  function aplicarDescalificados(ll, fuera) {
    var esta = function (n) { return n && fuera.indexOf(claveNick(n)) >= 0; };
    for (var vuelta = 0; vuelta < 64; vuelta++) {
      var r = resolverLlaves(ll);
      var m = r.rondas.reduce(function (a, b) { return a.concat(b); }, []).concat(r.tercer ? [r.tercer] : []).filter(function (x) {
        return x.lista && !x.ganador && (esta(x.a) || esta(x.b));
      })[0];
      if (!m) return ll;
      ll = reportar(ll, m.id, esta(m.a) ? m.b : m.a, '', false);
      ll.resultados[m.id].dq = true;
    }
    return ll;
  }

  // El podio sin los descalificados: los demás suben un puesto.
  function podioSin(ll, fuera) {
    var p = podio(ll);
    if (!p || !fuera.length) return p;
    var res = resolverLlaves(ll);
    var cuarto = res.tercer && res.tercer.ganador ? (res.tercer.ganador === res.tercer.a ? res.tercer.b : res.tercer.a) : null;
    var l = [p.campeon, p.subcampeon, p.tercero, cuarto].filter(function (n) { return n && fuera.indexOf(claveNick(n)) < 0; });
    return l.length ? { campeon: l[0], subcampeon: l[1] || null, tercero: l[2] || null } : null;
  }

  function nombreRonda(i, total) {
    var desdeFinal = total - 1 - i;
    return ['Final', 'Semifinal', 'Cuartos de final', 'Octavos de final'][desdeFinal] || ('Ronda ' + (i + 1));
  }

  // ---------- Champions Road ----------
  function championsRoad(torneos, mes) {
    var semanales = (torneos || []).filter(function (t) {
      return t.tipo === 'semanal' && t.estado === 'finalizado' && t.mes === mes && t.podio && t.podio.campeon;
    });
    semanales.sort(function (a, b) { return String(a.fecha || a.id).localeCompare(String(b.fecha || b.id)); });
    var campeones = semanales.map(function (t) { return { nick: t.podio.campeon, torneoId: t.id, nombre: t.nombre }; });
    var final = (torneos || []).filter(function (t) { return t.tipo === 'final' && t.mes === mes; })[0] || null;
    var vistos = Object.create(null); // hay nicks válidos como «constructor»
    var clasificados = [];
    campeones.map(function (c) { return c.nick; }).concat(final && final.comodines || []).forEach(function (n) {
      var k = claveNick(n);
      if (k && !vistos[k]) { vistos[k] = true; clasificados.push(n); }
    });
    return {
      mes: mes,
      campeones: campeones,
      clasificados: clasificados,
      final: final ? { id: final.id, nombre: final.nombre, estado: final.estado, campeon: final.podio && final.podio.campeon || null } : null,
    };
  }

  return {
    REGLAS_DEF: REGLAS_DEF, CAL_DEF: CAL_DEF, GIMMICKS: GIMMICKS, TIPOS_TERA: TIPOS_TERA, NOMBRE_TIPO: NOMBRE_TIPO,
    PAISES: PAISES, nombrePais: nombrePais, SUBCAT: SUBCAT, ESTADOS: ESTADOS, PERU: PERU,
    sinFormula: sinFormula, csv: csv, pinDebil: pinDebil, bloquePaso: bloquePaso, sinPasados: sinPasados, cierreTarde: cierreTarde,
    objetoValido: objetoValido, horaVecinos: horaVecinos, perdidaDeVotos: perdidaDeVotos,
    mezclar: mezclar, textoSeguro: textoSeguro, claveNick: claveNick, normalizar: normalizar,
    indiceEspecies: indiceEspecies, tomadosPorBase: tomadosPorBase, especie: especie, categoria: categoria, buscarEspecies: buscarEspecies,
    validarJugador: validarJugador, validarEquipo: validarEquipo, validarGimmicks: validarGimmicks,
    legendariosDe: legendariosDe, puntajeEquipo: puntajeEquipo,
    epochDia: epochDia, dimensiones: dimensiones, slotInicio: slotInicio, validarCalendario: validarCalendario,
    normalizarRangos: normalizarRangos, slotsDesdeRangos: slotsDesdeRangos, rangosDesdeSlots: rangosDesdeSlots,
    recortarRangos: recortarRangos, mapaCalor: mapaCalor, mejoresHorarios: mejoresHorarios,
    formatoHora: formatoHora, formatoDia: formatoDia, formatoDiaLargo: formatoDiaLargo, diaRelativo: diaRelativo,
    nombreMes: nombreMes, hoyPeru: hoyPeru, sumarDias: sumarDias,
    mesDeTorneo: mesDeTorneo, inscripcionesAbiertas: inscripcionesAbiertas,
    ordenSiembra: ordenSiembra, sembrar: sembrar, generarLlaves: generarLlaves, resolverLlaves: resolverLlaves,
    reportar: reportar, deshacer: deshacer, podio: podio, podioSin: podioSin, aplicarDescalificados: aplicarDescalificados, nombreRonda: nombreRonda,
    championsRoad: championsRoad,
  };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Logica;
