// Acceso guardado para cambiar los horarios sin PIN: lo entrega el servidor al inscribirse y vive en este navegador.
// Con el enlace personal, el jugador lo lleva a otro celular.
const claveDe = (id) => 'cb-llave-' + id;
const valida = (nick, llave) => /^[A-Za-z0-9_]{3,16}$/.test(nick) && /^[0-9a-f]{32}$/.test(llave);

export function leerLlave(id) {
  try {
    const g = JSON.parse(localStorage.getItem(claveDe(id)) || 'null');
    return g && valida(g.nick, g.llave) ? { nick: g.nick, llave: g.llave } : null;
  } catch (e) { return null; }
}

export function guardarLlave(id, nick, llave) {
  if (!valida(nick, llave)) return false;
  try { localStorage.setItem(claveDe(id), JSON.stringify({ nick, llave })); return true; } catch (e) { return false; }
}

export function olvidarLlave(id) {
  try { localStorage.removeItem(claveDe(id)); } catch (e) { /* nada */ }
}

// Va después del #: el navegador no manda esa parte a ningún servidor.
export const enlacePersonal = (id, nick, llave) => `${location.href.split('#')[0]}#/t/${encodeURIComponent(id)}/mi-enlace/${nick}/${llave}`;
