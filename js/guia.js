// La guía (comandos, gimnasios, precios, casino, claims y kits), las reglas y la privacidad. Los textos están en datos.js.
import { h, icono, boton, enLinea, aviso } from './ui.js?v=c94c3c4f';
import { cabecera, seccion, datos, comando, miles, enPc, verReglas, item } from './piezas.js?v=c94c3c4f';
import { tr, enEspanol } from './idioma.js?v=c94c3c4f';
import { borrarTodoLoGuardado } from './borrador.js?v=c94c3c4f';
import { reglasDe, NOTA_REGLAS } from './reglas.js?v=c94c3c4f';
import { COMANDOS, LUGARES, JEFES, ELITES, EQUIPO, EXPLORAR, GIMNASIOS, LIGA, TIPOS, GYM_NOTAS, VENTAS, SUBASTAS, MISIONES, PRECIOS_MT, PRECIOS_GIMMICKS, A_MANO, CASINO, CLAIMS, KITS, REGLAS_SERVER } from './datos.js?v=c94c3c4f';

const L = window.Logica;
// 3400 → 3.400 y 0.5 → 0,5
const conComa = (n) => { const [a, b] = String(n).split('.'); return miles(a) + (b ? ',' + b : ''); };
const bloque = (titulo, ...hijos) => h('section', { class: 'bloque' }, h('h2', null, titulo), hijos);
const plata = (n) => h('span', { class: 'plata' }, conComa(n), h('small', null, ' CD'));
const tabla = (filas) => h('ul', { class: 'precios' }, filas.map(([a, b, c]) => h('li', null, h('span', null, a), c ? h('span', { class: 'precio-extra' }, '+ ' + tr(c)) : null, plata(b))));

// ---------- Comandos, con buscador ----------
function verComandos() {
  const total = COMANDOS.reduce((n, [, xs]) => n + xs.length, 0);
  const cuenta = h('p', { class: 'pequeno secundario', role: 'status' });
  const caja = h('input', { type: 'search', id: 'buscar-comando', placeholder: 'casa, plata, pokemon', autocomplete: 'off', spellcheck: 'false', enterkeyhint: 'search' });
  const grupos = COMANDOS.map(([titulo, xs]) => {
    const filas = xs.map(([c, n, claves = '']) => { const el = comando(c, n); el.dataset.texto = L.normalizar(`${c} ${n} ${claves}${enEspanol ? '' : ` ${tr(n)} ${tr(titulo)}`}`); return el; });
    return { filas, el: h('section', { class: 'grupo-comandos' }, h('h2', null, titulo), h('div', { class: 'comandos' }, filas)) };
  });
  const nada = h('p', { class: 'secundario', hidden: true }, 'Ningún comando dice eso. Prueba con otra palabra.');
  const filtrar = () => {
    const palabras = L.normalizar(caja.value).split(/\s+/).filter(Boolean);
    let n = 0;
    for (const g of grupos) {
      let vivos = 0;
      for (const f of g.filas) { const si = palabras.every((p) => f.dataset.texto.includes(p)); f.hidden = !si; if (si) vivos++; }
      g.el.hidden = !vivos;
      n += vivos;
    }
    nada.hidden = n > 0;
    cuenta.textContent = tr(palabras.length ? `${n} de ${total} comandos` : `${total} comandos. Toca uno para copiarlo.`);
  };
  caja.addEventListener('input', filtrar);
  filtrar();
  return h('div', { class: 'info-torneo' },
    h('div', { class: 'buscador' }, h('label', { for: 'buscar-comando' }, 'Buscar un comando'), caja, cuenta),
    h('div', { class: 'grupos-comandos' }, grupos.map((g) => g.el), nada));
}

// ---------- Gimnasios: la barra es el nivel del Pokémon más fuerte ----------
const barraNivel = (n) => h('div', { class: 'nivel' }, h('span', { class: 'nivel-num' }, h('span', { class: 'oculto-visual' }, 'Nivel '), String(n)), h('span', { class: 'nivel-barra', 'aria-hidden': 'true' }, h('i', { style: `width:${n}%` })));
function verGimnasios() {
  return h('div', { class: 'info-torneo' },
    h('div', null,
      h('p', { class: 'secundario', style: 'margin-bottom:var(--s-5)' }, 'Puedes ir en el orden que quieras. La barra es el nivel de su Pokémon más fuerte.'),
      h('ol', { class: 'gyms' }, GIMNASIOS.map((g) => h('li', { style: `--tipo:${TIPOS[g.tipo]}` },
        h('div', { class: 'gym-nombre' }, h('h2', null, g.lider), h('span', { class: 'gym-tipo' }, g.tipo)),
        h('div', { class: 'gym-datos' }, h('span', null, g.gym), h('span', { class: 'secundario' }, g.zona), g.premio ? h('span', { class: 'verde' }, g.premio) : null),
        barraNivel(g.nivel))),
      h('li', { class: 'gym-liga', style: '--tipo:var(--c-primary)' },
        h('div', { class: 'gym-nombre' }, h('h2', null, 'Kanto League')),
        h('div', { class: 'gym-datos' }, h('span', null, LIGA.nombres.join(', ')), h('span', { class: 'secundario' }, `Y el campeón ${LIGA.campeon}`)),
        barraNivel(LIGA.nivel)))),
    datos(GYM_NOTAS, 'datos datos-anchos'));
}

// ---------- Precios de venta: 17.000 cosas, que se bajan al abrir esta parte ----------
let lista = null;
const traerLista = () => (lista ||= import('./lista-precios.js?v=c94c3c4f').then((m) => {
  const cosas = [];
  for (const [mod, precios] of m.default) for (const [p, nombres] of Object.entries(precios)) for (const n of nombres.split('|')) cosas.push({ n, mod, p: Number(p), t: L.normalizar(`${n} ${mod}`), tn: L.normalizar(n) });
  cosas.sort((a, b) => b.p - a.p || a.n.localeCompare(b.n));
  return { cosas, total: m.TOTAL, mods: m.default.map(([x]) => x) };
}).catch((e) => { lista = null; throw e; }));
const TANDA = 40;

function buscarPrecio() {
  const caja = h('input', { type: 'search', id: 'buscar-precio', placeholder: 'diamond, rare candy, wool', autocomplete: 'off', spellcheck: 'false', enterkeyhint: 'search' });
  const mod = h('select', { id: 'precio-mod' }, h('option', { value: '' }, 'Todos los mods'));
  const cuenta = h('p', { class: 'pequeno secundario', role: 'status' }, 'Cargando la lista…');
  const filas = h('ul', { class: 'precios precios-lista' });
  const mas = boton('Ver más', { alPulsar: () => { pintar(vistos + TANDA); } });
  let datosLista = null, hallados = [], vistos = 0;
  const fila = (x) => h('li', null, h('span', null, x.n), x.mod ? h('span', { class: 'precio-extra' }, x.mod) : null, plata(x.p));
  const pintar = (n) => {
    if (n > vistos) filas.append(...hallados.slice(vistos, n).map(fila));
    vistos = Math.min(n, hallados.length);
    mas.hidden = vistos >= hallados.length;
  };
  const filtrar = () => {
    if (!datosLista) return;
    const texto = L.normalizar(caja.value).trim();
    const ps = texto.split(/\s+/).filter(Boolean);
    hallados = !ps.length && !mod.value ? VENTAS.map(([n, p]) => ({ n, p }))
      : datosLista.cosas.filter((x) => (!mod.value || x.mod === mod.value) && ps.every((p) => x.t.includes(p)));
    // Primero lo que se llama igual, después lo que empieza así, y al final el resto.
    if (ps.length) { const nota = (x) => (x.tn === texto ? 0 : x.tn.startsWith(texto) ? 1 : 2); hallados = hallados.map((x) => [nota(x), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]); }
    filas.replaceChildren(); vistos = 0; pintar(TANDA);
    cuenta.textContent = tr(!ps.length && !mod.value ? `${miles(datosLista.total)} cosas con precio. Busca una por su nombre en inglés. Estas son las que más se venden:`
      : hallados.length ? `${miles(hallados.length)} ${hallados.length === 1 ? 'cosa' : 'cosas'}` : 'Nada con ese nombre. Escríbelo en inglés, o elige un mod.');
  };
  const cargar = () => traerLista().then((d) => {
    datosLista = d;
    mod.append(...d.mods.map((m) => h('option', { value: m }, m)));
    filtrar();
  }, () => {
    cuenta.replaceChildren(tr('No se pudo cargar la lista. '), boton('Reintentar', { alPulsar: () => { cuenta.textContent = tr('Cargando la lista…'); cargar(); } }));
  });
  filas.append(...VENTAS.map(([n, p]) => fila({ n, p })));
  mas.hidden = true;
  caja.addEventListener('input', filtrar);
  mod.addEventListener('change', filtrar);
  cargar();
  return h('div', { class: 'info-torneo' },
    h('div', { class: 'rejilla-2 buscar-precio' },
      h('div', { class: 'buscador' }, h('label', { for: 'buscar-precio' }, 'Cuánto te dan por'), caja),
      h('div', { class: 'buscador' }, h('label', { for: 'precio-mod' }, 'De qué mod'), mod)),
    h('div', null, cuenta, filas, h('div', { class: 'ver-mas' }, mas)));
}

const verPrecios = () => h('div', { class: 'info-torneo' },
  bloque('Vende casi todo', h('p', { class: 'secundario' }, 'Con ', h('code', null, '/vender'), ' pones tus cosas en un cofre, ves el total y lo cobras. Lo gastado vale menos, lo encantado se paga como normal y las cajas con cosas adentro no se venden.'), buscarPrecio()),
  bloque('Auction House', h('p', { class: 'secundario' }, 'Con ', h('code', null, '/ah'), ' le vendes a otros jugadores. Para publicar rápido lo de tu mano: ', h('code', null, '/ah vender 25k'), '.'), datos(SUBASTAS, 'datos datos-anchos')),
  bloque('Gimmicks', h('p', { class: 'secundario' }, 'En ', h('code', null, '/gimmicks'), ' pagas CobbleDollars y además un ítem.'),
    h('div', { class: 'rejilla-2 gimmicks' }, PRECIOS_GIMMICKS.map(([t, xs]) => h('div', null, h('h3', { class: 'oro' }, t), tabla(xs))))),
  bloque('Hacerlos a mano sale más barato', datos(A_MANO, 'datos datos-anchos')),
  h('div', { class: 'rejilla-2' }, bloque('Misiones diarias', h('p', { class: 'secundario' }, 'Tres nuevas cada medianoche, en ', h('code', null, '/misiones'), '. Se pagan solas.'), tabla(MISIONES)), bloque('Tienda de MT', h('p', { class: 'secundario' }, 'Los 818 movimientos, por tipo. Ábrela con ', h('code', null, '/mt'), '.'), tabla(PRECIOS_MT))));

const verCasino = () => h('div', { class: 'info-torneo' },
  h('div', null, h('p', { class: 'secundario', style: 'margin-bottom:var(--s-5)' }, 'Todo se juega en ', h('code', null, '/casino'), ', de 50 a 10.000 CobbleDollars por clic y hasta 1.000.000. La casa siempre tiene ventaja.'),
    h('ul', { class: 'juegos' }, CASINO.map(([n, cond, paga, nota]) => h('li', null, h('div', null, h('h2', null, n), h('p', { class: 'pequeno secundario' }, nota)), h('div', { class: 'paga' }, h('b', null, paga), h('small', null, cond)))))),
  bloque('Apuestas de torneo', h('p', null, 'En los torneos apuestas por quién gana con ', h('code', null, '/apuestas'), '. Si aciertas, cobras el doble de lo que pusiste. Si fallas, lo pierdes.')));

const verClaims = () => h('div', { class: 'info-torneo' },
  h('div', { class: 'comandos comandos-fila' }, comando('/claim', 'Protege el chunk donde estás.'), comando('/unclaim', 'Lo suelta.'), comando('/amigo <jugador>', 'Le das permiso.')),
  datos(CLAIMS, 'datos datos-anchos'));

const verKits = () => h('div', { class: 'info-torneo' },
  h('div', { class: 'comandos comandos-fila' }, comando('/kits', 'Abre el menú de kits.')),
  h('ul', { class: 'juegos' }, KITS.map(([n, cada, trae]) => h('li', null, h('div', null, h('h2', null, n), h('p', { class: 'pequeno secundario' }, trae)), h('div', { class: 'paga' }, h('small', null, cada))))));

// ---------- Aventura ----------
const verAventura = () => h('div', { class: 'info-torneo' },
  bloque('Antes de salir', datos(EXPLORAR, 'datos datos-anchos')),
  LUGARES.map(([zona, xs]) => bloque(zona, datos(xs, 'datos datos-anchos'))),
  bloque('Jefes', datos(JEFES, 'datos datos-anchos')),
  bloque('Mobs con poderes', h('p', { class: 'secundario' }, 'Cualquier mob hostil puede salir así. Lo reconoces por su nombre y su barra de vida.'), datos(ELITES, 'datos datos-anchos')),
  bloque('Equipo', datos(EQUIPO, 'datos datos-anchos')));

const PARTES = [
  ['comandos', 'Comandos', 'consola', verComandos], ['aventura', 'Aventura', 'torre', verAventura], ['gimnasios', 'Gimnasios', 'medalla', verGimnasios], ['precios', 'Precios', 'moneda', verPrecios],
  ['casino', 'Casino', 'dado', verCasino], ['claims', 'Claims', 'escudo', verClaims], ['kits', 'Kits', 'cofre', verKits],
];

export async function paginaGuia(ctx, pedida) {
  const nav = h('nav', { class: 'hotbar hotbar-items', 'aria-label': 'Partes de la guía' }, PARTES.map(([id, texto, it]) => h('a', { href: '#/guia/' + id, 'data-parte': id }, item(it), texto)));
  const contenido = h('div', { class: 'seccion' });
  const el = h('div', null, cabecera('aldea-colinas', 'Guía', 'Todo lo que se consulta seguido: comandos, mazmorras, jefes, precios y premios.'), h('div', { class: 'contenedor' }, nav, contenido));
  const poner = (id) => {
    const parte = PARTES.find((x) => x[0] === id) || PARTES[0];
    nav.querySelectorAll('a').forEach((a) => { if (a.dataset.parte === parte[0]) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    contenido.replaceChildren(parte[3]());
    el.dataset.titulo = parte[1];
  };
  poner(pedida);
  el.cambiar = (p) => { poner(p[1]); return true; };
  return el;
}

// ---------- Reglas ----------
// Los números de los torneos salen del torneo en marcha o, si no hay, del último.
const reglasVigentes = (d) => {
  const t = d && (d.torneos.find((x) => x.estado !== 'finalizado') || d.torneos[0]);
  return Object.assign({}, L.REGLAS_DEF, t ? t.reglas : null);
};
export async function paginaReglas(ctx, ancla) {
  // El texto no depende del servidor: se muestra ya y solo cambia si cambian los números.
  const zona = h('div');
  let puestas = null;
  const poner = (d) => { const r = reglasVigentes(d); const firma = JSON.stringify(r); if (firma !== puestas) { puestas = firma; zona.replaceChildren(verReglas(reglasDe(r), enPc() ? 2 : 0, NOTA_REGLAS)); } };
  poner(null);
  ctx.leer('estado').then(poner, () => { /* quedan los números de siempre */ });
  const el = h('div', { 'data-ancla': ancla || null },
    cabecera('coliseo', 'Reglas', 'Las del server valen siempre. Romperlas puede terminar en ban.'),
    h('div', { class: 'contenedor seccion' }, h('ol', { class: 'reglas-server' }, REGLAS_SERVER.map(([t, x], i) => h('li', null, h('span', { class: 'numero', 'aria-hidden': 'true' }, String(i + 1)), h('div', null, h('h2', null, t), h('p', { class: 'secundario' }, x)))))),
    seccion('torneos', 'Reglas de los torneos', 'Valen para todos. Si un torneo tiene alguna propia, sale en su página.', ['Ver los torneos', '#/torneos'], zona));
  el.cambiar = (p) => { el.dataset.ancla = p[1] || ''; return true; };
  return el;
}

// ---------- Privacidad ----------
export async function paginaPrivacidad(ctx) {
  const puntos = (...xs) => h('ul', null, xs.map((x) => h('li', null, enLinea(x))));
  return h('div', null,
    cabecera('noche', 'Privacidad', 'Qué datos usa la página de torneos, quién los ve y cuánto duran.'),
    h('div', { class: 'contenedor seccion info-torneo' },
      bloque('Qué es público', puntos('Tu nick, tu país y los horarios que marcas, desde que te inscribes.', 'Tu equipo y tus gimmicks, cuando se publican las llaves. Antes solo los ven tú, con tu PIN, y el admin.', 'Tus legendarios salen como tomados desde que te inscribes, sin decir que son tuyos, para que los demás sepan cuáles quedan.', 'Tus resultados. El aviso de tu inscripción (nick y país) también sale en el Discord del server.')),
      bloque('Qué ve solo el admin', puntos('Tu usuario de Discord y tu comentario. Se usan para avisarte de tu partida y organizar el torneo.', 'Si vinculas tu cuenta con /torneo vincular, también el número de tu cuenta de Discord. Sirve para mencionarte cuando te toca pelear. Se quita con /torneo desvincular.', 'El PIN que eliges no lo ve nadie, ni el admin: se guarda transformado y no se puede leer. Si lo olvidas, el admin te crea otro.')),
      bloque('Dónde y cuánto tiempo', puntos('Todo se guarda en una hoja de cálculo de Google que maneja el admin.', 'Tu Discord, tu comentario y tu PIN se borran unos **30 días** después del torneo.', 'El vínculo con tu Discord se guarda en el server hasta que lo quites.', 'Tu nick, tu equipo y tus resultados se quedan en el historial.', 'Lo que ya se publicó en Discord no se borra desde aquí.')),
      bloque('Tus opciones', h('p', null, 'Para ver, corregir o borrar tus datos, escríbele al admin en ', h('a', { href: ctx.config.DISCORD, target: '_blank', rel: 'noopener noreferrer' }, 'el Discord del server'), '.'),
        h('p', null, 'En este navegador se guarda tu borrador de inscripción (7 días), tu acceso para ver tu equipo y cambiar tus horarios, tu idioma y una copia de la página para que abra rápido. No hay publicidad ni programas que te sigan.'),
        h('div', null, boton('Borrar lo guardado en este navegador', { icono: 'papelera', alPulsar: () => { borrarTodoLoGuardado(); aviso('Listo', 'Se borró lo guardado en este navegador.', { icono: 'papelera' }); } })))));
}
