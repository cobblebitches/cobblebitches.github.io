// Cliente de la API de Apps Script.
// GET para leer; POST con cuerpo de texto plano (JSON) para escribir: así el navegador no hace preflight CORS.
// Lo leído se guarda en el navegador: al volver a una sección se pinta al instante y se revisa por detrás si cambió.
// En la vista previa, window.CB_LOCAL reemplaza al servidor real.

const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const PREFIJO = 'cb-datos:v1:';
const RECIENTE = 15000; // el servidor también guarda 20 s: pedir antes no trae nada nuevo
const LIMITE_LEER = 30000; // sin respuesta en este tiempo, se corta y se avisa
const LIMITE_ESCRIBIR = 45000; // Apps Script puede esperar 20 s su turno antes de guardar
const TURNOS = 3; // veces que se vuelve a intentar si el servidor está ocupado
const CADUCA = 3 * 864e5; // lo más viejo que se acepta pintar mientras llega lo nuevo

export class ErrorApi extends Error {
  constructor(datos) {
    super(datos.error || 'Error desconocido');
    this.codigo = datos.codigo || null;
  }
}

// Corre un pedido con tiempo límite. Si vence, lo cancela y falla con código 'tiempo'.
async function conLimite(ms, pedido) {
  const control = new AbortController();
  let vencio = false;
  const reloj = setTimeout(() => { vencio = true; control.abort(); }, ms);
  try {
    return await pedido(control.signal);
  } catch (e) {
    if (vencio) throw new ErrorApi({ error: 'El servidor está tardando demasiado en responder. Inténtalo otra vez.', codigo: 'tiempo' });
    throw e;
  } finally {
    clearTimeout(reloj);
  }
}

// Forma mínima que debe tener cada respuesta guardada para poder dibujarla.
const lista = (x) => Array.isArray(x) && x.every((y) => y && typeof y === 'object');
const FORMA = {
  estado: (d) => lista(d.torneos) && d.road && lista(d.road.campeones),
  torneo: (d) => d.torneo && d.torneo.calendario && d.torneo.reglas && lista(d.inscritos),
  historial: (d) => lista(d.torneos),
};
function copiaSana(clave, g) {
  if (!g || typeof g !== 'object' || !g.datos || !g.datos.ok) return false;
  // Una fecha futura viene de un reloj adelantado: esa copia no se corregiría nunca.
  if (typeof g.cuando !== 'number' || g.cuando > Date.now() + 6e4 || Date.now() - g.cuando >= CADUCA) return false;
  const forma = FORMA[new URLSearchParams(clave).get('a')];
  return !forma || Boolean(forma(g.datos));
}

// Igualdad sin contar la hora del servidor, que cambia en cada respuesta.
const huella = (d) => JSON.stringify(d, (k, v) => (k === 'ahora' ? undefined : v));

// alTerminar: se llama cuando una lectura termina, bien o mal.
export function crearApi(config, alTerminar = () => {}) {
  const url = String(config.API_URL || '').trim();
  const memoria = new Map();
  const enCurso = new Map();
  let version = 0; // sube con cada escritura: lo que se pidió antes ya no se guarda

  const claveDe = (datos) => new URLSearchParams(datos).toString();

  function leerGuardado(clave) {
    if (memoria.has(clave)) return memoria.get(clave);
    try {
      const g = JSON.parse(localStorage.getItem(PREFIJO + clave) || 'null');
      if (g && copiaSana(clave, g)) { memoria.set(clave, g); return g; }
    } catch (e) { /* sin almacenamiento o dato dañado */ }
    return null;
  }

  function guardar(clave, datos) {
    const g = { cuando: Date.now(), datos };
    memoria.set(clave, g);
    try { localStorage.setItem(PREFIJO + clave, JSON.stringify(g)); } catch (e) { /* sin espacio */ }
  }

  function borrarGuardado(clave) {
    memoria.delete(clave);
    try { localStorage.removeItem(PREFIJO + clave); } catch (e) { /* nada */ }
  }

  function olvidar() {
    version++;
    memoria.clear();
    enCurso.clear();
    try {
      Object.keys(localStorage).filter((k) => k.startsWith(PREFIJO)).forEach((k) => localStorage.removeItem(k));
    } catch (e) { /* sin almacenamiento */ }
  }

  async function llamar(metodo, datos) {
    if (typeof window.CB_LOCAL === 'function') {
      await espera(metodo === 'GET' ? (window.CB_LOCAL_DEMORA || 120) : 380);
      const r = window.CB_LOCAL(datos.a, datos);
      if (!r.ok) throw new ErrorApi(r);
      return r;
    }
    if (!url) throw new ErrorApi({ error: 'Falta conectar la página con el servidor: pega la URL de Apps Script en config.js (API_URL).', codigo: 'config' });
    return conLimite(metodo === 'GET' ? LIMITE_LEER : LIMITE_ESCRIBIR, (signal) => pedirAlServidor(metodo, datos, signal));
  }

  async function pedirAlServidor(metodo, datos, signal) {
    const consulta = claveDe(datos);
    const adelanto = window.CB_ADELANTO;
    if (metodo === 'GET' && adelanto && adelanto.consulta === consulta && Date.now() - adelanto.cuando < 30000) {
      window.CB_ADELANTO = null;
      const cortado = new Promise((si) => { signal.addEventListener('abort', () => si(null)); });
      const r = await Promise.race([adelanto.promesa.catch(() => null), cortado]);
      if (r && r.ok) return r;
    }
    let resp;
    try {
      if (metodo === 'GET') {
        resp = await fetch(url + '?' + consulta, { method: 'GET', redirect: 'follow', signal });
      } else {
        resp = await fetch(url, { method: 'POST', body: JSON.stringify(datos), redirect: 'follow', signal });
      }
    } catch (e) {
      throw new ErrorApi({ error: 'No hay conexión con el servidor. Revisa tu internet e inténtalo otra vez.', codigo: 'red' });
    }
    let json;
    try {
      json = await resp.json();
    } catch (e) {
      throw new ErrorApi({ error: 'El servidor respondió algo inesperado. Inténtalo otra vez en un momento.', codigo: 'formato' });
    }
    if (!json.ok) throw new ErrorApi(json);
    return json;
  }

  // Pide al servidor. Si ya hay un pedido igual en camino, se comparte.
  function pedir(datos) {
    const clave = claveDe(datos);
    if (enCurso.has(clave)) return enCurso.get(clave);
    const mia = version;
    const p = (async () => {
      let r;
      try {
        r = await llamar('GET', datos);
      } catch (e) {
        if (e.codigo === 'no-existe' && mia === version) borrarGuardado(clave);
        if (e.codigo !== 'red') throw e;
        await espera(1500);
        r = await llamar('GET', datos);
      }
      if (mia === version) guardar(clave, r);
      return r;
    })();
    enCurso.set(clave, p);
    const soltar = () => { if (enCurso.get(clave) === p) enCurso.delete(clave); };
    p.then(soltar, soltar).then(() => alTerminar());
    return p;
  }

  return {
    // Borra las copias: se vuelve a pedir todo.
    olvidar,
    // Milisegundos desde que se guardó lo que se está mostrando (0 si no hay copia).
    antiguedad(accion, params = {}) {
      const g = leerGuardado(claveDe({ a: accion, ...params }));
      return g ? Math.max(0, Date.now() - g.cuando) : 0;
    },
    // Siempre del servidor.
    get(accion, params = {}) {
      return pedir({ a: accion, ...params });
    },
    // Lo guardado al instante si existe. Si estaba viejo se revisa por detrás y, si cambió, se avisa con alCambiar.
    leer(accion, params = {}, alCambiar) {
      const datos = { a: accion, ...params };
      const g = leerGuardado(claveDe(datos));
      if (!g) return pedir(datos);
      if (Date.now() - g.cuando > RECIENTE) {
        const antes = huella(g.datos);
        const mia = version;
        pedir(datos).then((r) => {
          if (alCambiar && mia === version && huella(r) !== antes) alCambiar(r);
        }).catch((e) => { if (alCambiar && e.codigo === 'no-existe') alCambiar(null); });
      }
      return Promise.resolve(g.datos);
    },
    // Trae algo que el jugador probablemente va a abrir.
    adelantar(accion, params = {}) {
      const datos = { a: accion, ...params };
      const g = leerGuardado(claveDe(datos));
      if (g && Date.now() - g.cuando < RECIENTE) return;
      pedir(datos).catch(() => { /* se vuelve a pedir al entrar */ });
    },
    // Las escrituras no se reintentan solas para no duplicar inscripciones.
    async post(accion, datos = {}) {
      let r;
      for (let n = 1; ; n++) {
        try {
          r = await llamar('POST', { a: accion, ...datos });
          break;
        } catch (e) {
          // "ocupado" es la excepción: el servidor avisa que no llegó a hacer nada.
          if (e.codigo !== 'ocupado' || n > TURNOS) throw e;
          await espera(1000 * n + Math.random() * 1500);
        }
      }
      if (!datos.soloVerificar) olvidar();
      return r;
    },
  };
}
