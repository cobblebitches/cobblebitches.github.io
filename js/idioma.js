// El idioma de la página. Todo está escrito en español; para los demás, arranque.js carga además un diccionario (js/en.js, js/pe.js…)
// y cada texto se cambia al dibujarlo. Los que llevan jerga usan los números, las fechas y las horas de su idioma. Los nombres del juego y los comandos no se traducen: así se ven dentro del server.
const W = typeof window === 'undefined' ? {} : window;
const D = W.CB_TEXTOS || null;
export const idioma = D ? D.idioma : 'es';
// El tejano y el británico son inglés con jerga; los demás en broma, español.
export const base = { en: 'en', tx: 'en', uk: 'en', fr: 'fr' }[idioma] || 'es';
const INTL = { en: 'en-US', tx: 'en-US', uk: 'en-GB', fr: 'fr-FR' }[idioma];
const BROMA = !/^(es|en|fr)$/.test(idioma);
export const enEspanol = base === 'es';

// "3.400" y "1,5" como se escriben en cada idioma.
const CIFRA = /^([+×]?)(\d{1,3}(?:\.\d{3})+|\d+(?=,))(?:,(\d{1,2}))?$/;
const cifra = (s) => { if (!INTL) return s; const m = CIFRA.exec(s); return m ? m[1] + m[2].replace(/\./g, base === 'en' ? ',' : '\u00a0') + (m[3] ? (base === 'en' ? '.' : ',') + m[3] : '') : s; };

// Los textos con {0} se vuelven patrones. Se prueban del más largo al más corto, y solo si su parte fija está en el texto.
const fijo = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const patrones = !D ? [] : Object.entries(D.t).filter(([k]) => /\{\d#?\}/.test(k)).map(([k, v]) => {
  const orden = [];
  const partes = k.split(/(\{\d#?\})/);
  const re = partes.map((p) => { const m = /^\{(\d)(#?)\}$/.exec(p); if (!m) return fijo(p); orden.push(m[1]); return m[2] ? '([+×]?\\d[\\d.,]*)' : '(.+?)'; }).join('');
  const letras = partes.filter((p) => !/^\{\d#?\}$/.test(p));
  return { re: new RegExp(`^${re}$`, 's'), v, orden, clave: letras.reduce((a, b) => (b.length > a.length ? b : a), ''), largo: letras.join('').length };
}).sort((a, b) => b.largo - a.largo);

const tiene = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const recuerdo = new Map();
function buscar(s) {
  if (tiene(D.t, s)) return D.t[s];
  const n = cifra(s);
  if (n !== s) return n;
  for (const p of patrones) {
    if (!s.includes(p.clave)) continue;
    const m = p.re.exec(s);
    if (m) return p.v.replace(/\{(\d)\}/g, (_, i) => tr(m[p.orden.indexOf(i) + 1]));
  }
  if (s.length > 2 && s.endsWith('.')) { const sin = s.slice(0, -1); const r = buscar(sin); if (r !== sin) return r + '.'; }
  return s;
}

// Un texto en el idioma de la página. Si no está en el diccionario (un nick, un Pokémon), queda igual.
export function tr(texto) {
  if (!D || typeof texto !== 'string' || !/\S/.test(texto)) return texto;
  if (recuerdo.has(texto)) return recuerdo.get(texto);
  const [, antes, s, despues] = /^(\s*)([\s\S]*?)(\s*)$/.exec(texto);
  const r = antes + buscar(s) + despues;
  if (recuerdo.size > 6000) recuerdo.clear();
  recuerdo.set(texto, r);
  if (BROMA && r !== texto) recuerdo.set(r, r); // la jerga usa las mismas palabras: lo ya cambiado no se vuelve a cambiar
  return r;
}

// Una frase con sus datos: trx('{0} de Perú', '6:00 a. m.'). Los datos llegan ya en el idioma de la página.
export function trx(plantilla, ...datos) {
  const v = D ? (D.x[plantilla] || D.t[plantilla] || plantilla) : plantilla;
  return v.replace(/\{(\d)#?\}/g, (_, i) => tr(String(datos[i])));
}

// ---------- Horas y fechas ----------
if (INTL && W.Logica) {
  const f = (o) => new Intl.DateTimeFormat(INTL, Object.assign({ timeZone: 'UTC' }, o));
  const largo = f({ weekday: 'long', day: 'numeric', month: 'long' });
  const corto = f({ weekday: 'short', day: 'numeric', month: 'short' });
  const mesAno = f({ month: 'long', year: 'numeric' });
  const en = (min, desfase) => new Date((min + desfase) * 60000);
  const dos = (n) => String(n).padStart(2, '0');
  const sinComas = (s) => s.replace(/,/g, '');
  Object.assign(W.Logica, {
    formatoHora(min, desfase) {
      const d = en(min, desfase);
      const h = d.getUTCHours();
      return base === 'en' ? `${h % 12 || 12}:${dos(d.getUTCMinutes())}\u00a0${h < 12 ? 'AM' : 'PM'}` : `${h}:${dos(d.getUTCMinutes())}`;
    },
    formatoDia: (min, desfase) => sinComas(corto.format(en(min, desfase))),
    formatoDiaLargo: (min, desfase) => largo.format(en(min, desfase)),
    nombreMes: (mes) => (/^\d{4}-\d{2}$/.test(String(mes || '')) ? mesAno.format(new Date(mes + '-01T00:00:00Z')) : ''),
  });
}
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
// "2026-12-24" → "24 de diciembre", "December 24" o "24 décembre".
export function fechaTexto(iso) {
  const [, m, d] = iso.split('-').map(Number);
  return INTL ? new Intl.DateTimeFormat(INTL, { timeZone: 'UTC', day: 'numeric', month: 'long' }).format(new Date(iso + 'T00:00:00Z')) : `${d} de ${MESES[m - 1]}`;
}
// "1,5": los decimales sueltos que arma la página.
export const decimal = (n) => (base === 'en' ? String(n) : String(n).replace('.', ','));

// ---------- Cambiar de idioma ----------
// Siempre la misma dirección: se recuerda el idioma y la página se vuelve a abrir donde estaba.
export function irAIdioma(cual) {
  try { localStorage.setItem('cb-idioma', cual); } catch (e) { /* sin almacenamiento */ }
  location.reload();
}
// El panel del admin se usa en español. Al entrar o salir de él desde otro idioma hay que volver a abrir la página.
export const otroIdioma = (pagina) => { const i = W.CB_IDIOMA; return !!i && (pagina === 'admin' ? 'es' : i.suyo) !== i.actual; };
