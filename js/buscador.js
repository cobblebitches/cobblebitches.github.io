// Buscador de la página: arma un índice una sola vez y contesta mientras escribes.
// Sin tildes ni mayúsculas, entiende plurales, palabras a medias y errores de tipeo.
const limpiar = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['’´`]/g, '');
const trozos = (s) => limpiar(s).match(/[a-z0-9]+/g) || [];
// Palabras que no dicen qué se busca: "¿cómo hago un carro?" es "carro".
const VACIAS = new Set('a al and como con cual cuales cuando cuanto cuesta de del donde e el en es esta estan hace hacer hago hay la las lo los me mi mis o para por puedo que quiero se si son su the tiene tu un una uno usa usar uso y can do does for how i in is my of on to what where you avec comment dans des du est et faire je le les mon ou où pour quel quelle sur une'.split(' '));

// Distancia de edición con dos letras cambiadas de lugar como un solo error. Corta apenas se pasa del límite.
function distancia(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let antes2 = null;
  let antes = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const fila = [i];
    let menor = i;
    for (let j = 1; j <= b.length; j++) {
      let v = Math.min(antes[j] + 1, fila[j - 1] + 1, antes[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (antes2 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, antes2[j - 2] + 1);
      fila.push(v);
      if (v < menor) menor = v;
    }
    if (menor > max) return max + 1;
    antes2 = antes;
    antes = fila;
  }
  return antes[b.length];
}

const raices = (p) => [p, p.length > 4 && p.endsWith('es') ? p.slice(0, -2) : null, p.length > 3 && p.endsWith('s') ? p.slice(0, -1) : null].filter(Boolean);

// campos(x) devuelve [[texto, peso], ...]. Lo que sale de crearBuscador es buscar(texto) → { lista, parcial }.
export function crearBuscador(cosas, campos) {
  const indice = new Map(); // palabra → Map(cosa → peso más alto)
  cosas.forEach((x, i) => {
    for (const [texto, peso] of campos(x)) {
      const ps = trozos(texto || '');
      if (peso >= 100 && ps.length > 1) ps.push(ps.join('')); // "farmersdelight"
      for (const p of ps) {
        if (!indice.has(p)) indice.set(p, new Map());
        const m = indice.get(p);
        if (peso > (m.get(i) || 0)) m.set(i, peso);
      }
    }
  });
  const vocabulario = [...indice.keys()];
  const recuerdo = new Map(); // al seguir escribiendo, las palabras de antes ya están resueltas

  function parecidas(p) {
    if (recuerdo.has(p)) return recuerdo.get(p);
    const puntos = new Map();
    const sumar = (palabra, cuanto) => { for (const [i, peso] of indice.get(palabra)) { const v = peso * cuanto; if (v > (puntos.get(i) || 0)) puntos.set(i, v); } };
    raices(p).forEach((r, n) => {
      const baja = n ? 0.9 : 1;
      for (const v of vocabulario) {
        if (v === r) sumar(v, baja);
        else if (v.startsWith(r)) sumar(v, baja * (0.6 + 0.3 * (r.length / v.length)));
        else if (r.length > 3 && v.includes(r)) sumar(v, baja * 0.35);
      }
    });
    if (!puntos.size && p.length > 3) {
      const max = p.length > 7 ? 2 : 1;
      for (const v of vocabulario) {
        if (v.length < 4) continue;
        // Contra la palabra entera, o contra su comienzo si todavía la está escribiendo.
        const d = Math.min(distancia(p, v, max), v.length > p.length ? distancia(p, v.slice(0, p.length), max) + 0.5 : 9);
        if (d <= max) sumar(v, 0.5 - 0.12 * d);
      }
    }
    if (recuerdo.size > 400) recuerdo.clear();
    recuerdo.set(p, puntos);
    return puntos;
  }

  return function buscar(texto) {
    const todas = trozos(texto);
    const utiles = todas.filter((p) => !VACIAS.has(p));
    const palabras = utiles.length ? utiles : todas;
    if (!palabras.length) return { lista: [], parcial: false };
    const total = new Map();
    for (const p of new Set(palabras)) {
      for (const [i, v] of parecidas(p)) { const t = total.get(i) || [0, 0]; t[0] += v; t[1]++; total.set(i, t); }
    }
    const pedidas = new Set(palabras).size;
    const junto = limpiar(texto).trim();
    let filas = [...total].map(([i, [v, n]]) => ({ i, n, v: v + (limpiar(cosas[i].n) === junto ? 200 : 0) }));
    const completas = filas.filter((f) => f.n === pedidas);
    const parcial = !completas.length && filas.length > 0;
    if (!parcial) filas = completas;
    else { const mejor = Math.max(...filas.map((f) => f.n)); filas = filas.filter((f) => f.n === mejor); }
    filas.sort((a, b) => b.v - a.v || a.i - b.i);
    return { lista: filas.map((f) => cosas[f.i]), parcial };
  };
}
