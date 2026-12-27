// Borrador de la inscripción: vive solo en este navegador, sin PIN ni código, y dura 7 días.
const PREFIJO = 'cb-insc-';
const DURA = 7 * 864e5;
const TEXTOS = ['nick', 'discord', 'pais', 'codigo', 'comentario', 'intento'];

const nuevo = () => ({ paso: 0, nick: '', discord: '', pais: '', codigo: '', equipo: [], gimmicks: [], slots: [], comentario: '', acepta: {}, intento: '' });
const esObjeto = (x) => Boolean(x) && typeof x === 'object' && !Array.isArray(x);

function leerCrudo(clave) {
  try { const g = JSON.parse(localStorage.getItem(clave) || 'null'); return esObjeto(g) ? g : null; } catch (e) { return null; }
}
const vencido = (g) => g.cuando !== undefined && !(g.cuando <= Date.now() + 6e4 && g.cuando > Date.now() - DURA);

// Lo guardado puede estar dañado o ser de otra versión: se toma solo lo que tiene la forma esperada.
export function leerBorrador(id) {
  const b = nuevo();
  const g = leerCrudo(PREFIJO + id);
  if (!g || vencido(g)) return b;
  for (const k of TEXTOS) if (typeof g[k] === 'string') b[k] = g[k];
  b.codigo = '';
  if (Array.isArray(g.slots)) b.slots = g.slots.filter(Number.isInteger);
  if (Array.isArray(g.equipo)) b.equipo = g.equipo.slice(0, 6).map((p) => ({ especie: esObjeto(p) && typeof p.especie === 'string' ? p.especie : '', objeto: esObjeto(p) && typeof p.objeto === 'string' ? p.objeto : '' }));
  if (Array.isArray(g.gimmicks)) b.gimmicks = g.gimmicks.filter((x) => esObjeto(x) && typeof x.tipo === 'string');
  if (esObjeto(g.acepta)) b.acepta = g.acepta;
  b.recuperado = Boolean(b.nick || b.discord || b.equipo.some((p) => p.especie));
  return b;
}

export function guardarBorrador(id, b) {
  const g = Object.assign({}, b, { cuando: Date.now() });
  delete g.codigo;
  delete g.recuperado;
  try { localStorage.setItem(PREFIJO + id, JSON.stringify(g)); } catch (e) { /* sin almacenamiento */ }
}

export function borrarBorrador(id) {
  try { localStorage.removeItem(PREFIJO + id); } catch (e) { /* nada */ }
}

const claves = (re) => { try { return Object.keys(localStorage).filter((k) => re.test(k)); } catch (e) { return []; } };

// Al abrir la página: quita los vencidos o dañados, y el código que guardaba la versión anterior.
export function limpiarBorradores() {
  for (const k of claves(/^cb-insc-/)) {
    const g = leerCrudo(k);
    if (!g || vencido(g)) borrarBorrador(k.slice(PREFIJO.length));
    else if (g.cuando === undefined || g.codigo !== undefined) guardarBorrador(k.slice(PREFIJO.length), g);
  }
}

// Todo lo que la página guarda en este navegador sobre la persona: borradores, accesos y copias.
export function borrarTodoLoGuardado() {
  for (const k of claves(/^cb-(insc-|llave-|datos:|zona|idioma)/)) { try { localStorage.removeItem(k); } catch (e) { /* nada */ } }
}
