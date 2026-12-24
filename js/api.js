// Cliente de la API de Apps Script.
// GET para leer; POST con cuerpo de texto plano (JSON) para escribir: así el navegador no hace preflight CORS.
// Lo leído se guarda en el navegador: al volver a una sección se pinta al instante y se revisa por detrás si cambió.
// En la vista previa, window.CB_LOCAL reemplaza al servidor real.

const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const PREFIJO = 'cb-datos:v1:';
const RECIENTE = 15000; // el servidor también guarda 20 s: pedir antes no trae nada nuevo
const CADUCA = 3 * 864e5; // lo más viejo que se acepta pintar mientras llega lo nuevo

export class ErrorApi extends Error {
  constructor(datos) {
    super(datos.error || 'Error desconocido');
    this.codigo = datos.codigo || null;
  }
}

// Igualdad sin contar la hora del servidor, que cambia en cada respuesta.
const huella = (d) => JSON.stringify(d, (k, v) => (k === 'ahora' ? undefined : v));

export function crearApi(config) {
  const url = String(config.API_URL || '').trim();
  const memoria = new Map();
  const enCurso = new Map();
  let version = 0; // sube con cada escritura: lo que se pidió antes ya no se guarda

  const claveDe = (datos) => new URLSearchParams(datos).toString();

  function leerGuardado(clave) {
    if (memoria.has(clave)) return memoria.get(clave);
    try {
      const g = JSON.parse(localStorage.getItem(PREFIJO + clave) || 'null');
      if (g && g.datos && g.datos.ok && Date.now() - g.cuando < CADUCA) { memoria.set(clave, g); return g; }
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
    const consulta = claveDe(datos);
    const adelanto = window.CB_ADELANTO;
    if (metodo === 'GET' && adelanto && adelanto.consulta === consulta && Date.now() - adelanto.cuando < 30000) {
      window.CB_ADELANTO = null;
      const r = await adelanto.promesa.catch(() => null);
      if (r && r.ok) return r;
    }
    let resp;
    try {
      if (metodo === 'GET') {
        resp = await fetch(url + '?' + consulta, { method: 'GET', redirect: 'follow' });
      } else {
        resp = await fetch(url, { method: 'POST', body: JSON.stringify(datos), redirect: 'follow' });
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
    p.then(soltar, soltar);
    return p;
  }

  return {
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
      const r = await llamar('POST', { a: accion, ...datos });
      if (!datos.soloVerificar) olvidar();
      return r;
    },
  };
}
