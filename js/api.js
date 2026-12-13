// Cliente de la API de Apps Script.
// GET para leer; POST con cuerpo de texto plano (JSON) para escribir: así el navegador no hace preflight CORS.
// En la vista previa, window.CB_LOCAL reemplaza al servidor real.

const espera = (ms) => new Promise((r) => setTimeout(r, ms));

export class ErrorApi extends Error {
  constructor(datos) {
    super(datos.error || 'Error desconocido');
    this.codigo = datos.codigo || null;
  }
}

export function crearApi(config) {
  const url = String(config.API_URL || '').trim();

  async function llamar(metodo, datos) {
    if (typeof window.CB_LOCAL === 'function') {
      await espera(metodo === 'GET' ? 120 : 380);
      const r = window.CB_LOCAL(datos.a, datos);
      if (!r.ok) throw new ErrorApi(r);
      return r;
    }
    if (!url) throw new ErrorApi({ error: 'Falta conectar la página con el servidor: pega la URL de Apps Script en config.js (API_URL).', codigo: 'config' });
    let resp;
    try {
      if (metodo === 'GET') {
        resp = await fetch(url + '?' + new URLSearchParams(datos).toString(), { method: 'GET', redirect: 'follow' });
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

  return {
    async get(accion, params = {}) {
      try {
        return await llamar('GET', { a: accion, ...params });
      } catch (e) {
        if (e.codigo !== 'red') throw e;
        await espera(1500);
        return llamar('GET', { a: accion, ...params });
      }
    },
    // Las escrituras no se reintentan solas para no duplicar inscripciones.
    post(accion, datos = {}) {
      return llamar('POST', { a: accion, ...datos });
    },
  };
}
