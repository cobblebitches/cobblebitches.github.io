// Editor del equipo de 6 Pokémon con autocompletado de especies de Cobblemon y reglas en vivo.
import { h, boton, dialogo } from './ui.js?v=fe852b90';
import { tr } from './idioma.js?v=fe852b90';

const L = window.Logica;
let contador = 0;

// ---------- Pokémon Showdown ----------
const aplanar = (x) => L.normalizar(x).replace(/[^a-z0-9]/g, '');
let porNombre = null;

// "Urshifu-Rapid-Strike" -> urshifu-rapid-strike. Si la forma no existe aquí (Mega, Gmax…), vale la especie.
function especieDeShowdown(nombre, indice) {
  if (!porNombre) porNombre = new Map(indice.lista.map((e) => [aplanar(e.id), e.id]));
  const partes = nombre.split('-');
  for (let n = partes.length; n > 0; n--) {
    const id = porNombre.get(aplanar(partes.slice(0, n).join('-')));
    if (id) return id;
  }
  return null;
}

// Lee la primera línea de cada Pokémon: "Apodo (Especie) (M) @ Objeto". Lo demás no se usa.
export function leerShowdown(texto, indice) {
  const equipo = [];
  const desconocidos = [];
  let inicio = true;
  for (const cruda of String(texto || '').split(/\r?\n/)) {
    const linea = cruda.trim();
    if (!linea || linea.startsWith('===')) { inicio = true; continue; }
    const arroba = linea.lastIndexOf(' @ ');
    const cabeza = inicio || (arroba > 0 && !linea.startsWith('-'));
    inicio = false;
    if (!cabeza || equipo.length === 6) continue;
    const nombre = (arroba > 0 ? linea.slice(0, arroba) : linea).replace(/\s*\((?:M|F|N)\)\s*$/, '').trim();
    const entre = /\(([^()]+)\)$/.exec(nombre);
    const especie = (entre && especieDeShowdown(entre[1], indice)) || especieDeShowdown(nombre, indice);
    if (especie) equipo.push({ especie, objeto: arroba > 0 ? L.textoSeguro(linea.slice(arroba + 3), 40) : '' });
    else desconocidos.push(nombre);
  }
  return { equipo, desconocidos };
}

export function crearSelectorEquipo({ indice, reglas, tomados = {}, miNick = () => '', valor: inicial = [], alCambiar }) {
  reglas = L.mezclar(L.REGLAS_DEF, reglas);
  const estado = Array.from({ length: 6 }, (_, i) => ({ especie: (inicial[i] && inicial[i].especie) || '', objeto: (inicial[i] && inicial[i].objeto) || '', texto: '' }));
  const contadores = h('div', { class: 'contadores', 'aria-live': 'polite' });
  const lista = h('div', { class: 'equipo-editor' });
  const pegar = boton('Pegar equipo', { clase: 'boton-chico', icono: 'copiar', alPulsar: abrirPegar });
  const raiz = h('div', { class: 'pila' }, h('div', { class: 'fila' }, pegar, h('span', { class: 'pequeno secundario' }, 'Si lo tienes en Pokémon Showdown.')), contadores, lista);
  const miembros = [];

  const nombreDe = (id) => { const e = L.especie(indice, id); return e ? e.nombre : ''; };
  const dueño = (esp) => {
    const n = esp && esp.cat === 2 ? tomados[esp.base] : null;
    return n && L.claveNick(n) !== L.claveNick(miNick()) ? n : null;
  };

  for (let i = 0; i < 6; i++) miembros.push(crearMiembro(i));
  actualizarContadores();

  function abrirPegar() {
    const caja = h('textarea', { id: 'pegar-equipo', rows: '8', placeholder: 'Scizor @ Choice Band' });
    const error = h('p', { class: 'error-texto', role: 'alert' });
    return dialogo({
      titulo: 'Pegar equipo',
      contenido: h('div', { class: 'pila' }, h('div', { class: 'campo' }, h('label', { for: 'pegar-equipo' }, 'Pega aquí lo que copiaste con "Export" en Showdown'), caja, h('span', { class: 'ayuda' }, 'Se toman los Pokémon y sus objetos. Reemplaza lo que ya escribiste.')), error),
      acciones: [{ texto: 'Cancelar', clase: 'boton-discreto' }, { texto: 'Usar este equipo', clase: 'boton-primario', alPulsar: () => {
        const r = leerShowdown(caja.value, indice);
        if (!r.equipo.length) { error.textContent = tr('No reconocí ningún Pokémon en ese texto.'); return false; }
        if (r.desconocidos.length && error.dataset.visto !== caja.value) {
          error.dataset.visto = caja.value;
          error.textContent = tr(`No reconocí: ${r.desconocidos.join(', ')}. Toca otra vez para usar los demás.`);
          return false;
        }
        for (let i = 0; i < 6; i++) miembros[i].poner(r.equipo[i] || { especie: '', objeto: '' });
        notificar();
        return true;
      } }],
    });
  }

  function crearMiembro(i) {
    const id = 'pk-' + ++contador;
    const idLista = id + '-lista';
    const input = h('input', {
      type: 'text', id, role: 'combobox', 'aria-autocomplete': 'list', 'aria-expanded': 'false', 'aria-controls': idLista,
      autocomplete: 'off', spellcheck: 'false', placeholder: 'Escribe el Pokémon', value: nombreDe(estado[i].especie),
    });
    const sug = h('ul', { class: 'sugerencias', role: 'listbox', id: idLista, hidden: true });
    const info = h('div', { class: 'fila' });
    const objeto = h('input', { type: 'text', placeholder: 'Objeto (opcional)', maxlength: '40', value: estado[i].objeto, 'aria-label': `Objeto del Pokémon ${i + 1}` });
    let opciones = [];
    let marcado = -1;

    const caja = h('div', { class: 'miembro' },
      h('div', { class: 'miembro-cabeza' }, h('label', { for: id }, `Pokémon ${i + 1}`), h('span', null, reglas.nivel ? `Nv. ${reglas.nivel}` : '')),
      h('div', { style: 'position:relative' }, input, sug), info, objeto);
    lista.append(caja);

    function pintarInfo() {
      const esp = L.especie(indice, estado[i].especie);
      info.replaceChildren();
      if (!esp) return;
      const cat = L.categoria(esp);
      if (cat) info.append(h('span', { class: 'chip chip-oro' }, cat));
      const d = dueño(esp);
      if (d) info.append(h('span', { class: 'chip chip-error' }, `Ya lo tomó ${d}`));
      info.append(h('span', { class: 'pequeno tenue' }, esp.tipos.map((t) => L.NOMBRE_TIPO[t] || t).join(' / ')));
    }

    function cerrar() { sug.hidden = true; input.setAttribute('aria-expanded', 'false'); marcado = -1; }

    function mostrar() {
      opciones = L.buscarEspecies(indice, input.value, 8);
      marcado = -1;
      sug.replaceChildren(...opciones.map((e, k) => {
        const d = dueño(e);
        const li = h('li', { role: 'option', id: `${idLista}-${k}`, class: d ? 'tomado' : null, 'aria-selected': 'false' },
          h('span', null, e.nombre), h('span', { class: 'tenue' }, d ? `tomado por ${d}` : L.categoria(e)));
        li.addEventListener('mousedown', (ev) => { ev.preventDefault(); elegir(e); });
        return li;
      }));
      const hay = opciones.length > 0 && input.value.trim() !== '';
      sug.hidden = !hay;
      input.setAttribute('aria-expanded', String(hay));
    }

    function marcar(k) {
      marcado = k;
      [...sug.children].forEach((li, j) => li.setAttribute('aria-selected', String(j === k)));
      if (k >= 0 && sug.children[k]) { input.setAttribute('aria-activedescendant', sug.children[k].id); sug.children[k].scrollIntoView({ block: 'nearest' }); }
    }

    function elegir(esp) {
      estado[i].especie = esp.id;
      input.value = esp.nombre;
      input.removeAttribute('aria-invalid');
      cerrar();
      pintarInfo();
      notificar();
    }

    input.addEventListener('input', () => { estado[i].especie = ''; info.replaceChildren(); mostrar(); notificar(); });
    // Pegar "Scizor @ Choice Band" o un equipo entero en la casilla.
    input.addEventListener('paste', (e) => {
      const texto = (e.clipboardData && e.clipboardData.getData('text/plain')) || '';
      if (!/\n| @ /.test(texto.trim())) return;
      const r = leerShowdown(texto, indice);
      if (!r.equipo.length) return;
      e.preventDefault();
      const desde = i + r.equipo.length <= 6 ? i : 0;
      r.equipo.forEach((p, k) => miembros[desde + k].poner(p));
      cerrar();
      notificar();
    });
    // En el celular el teclado tapa la mitad de abajo: la casilla sube para que se vean las sugerencias.
    if (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches) {
      input.addEventListener('focus', () => setTimeout(() => { if (document.activeElement === input) caja.scrollIntoView({ block: 'start' }); }, 300));
    }
    input.addEventListener('focus', () => { if (!estado[i].especie && input.value.trim()) mostrar(); });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); if (sug.hidden) mostrar(); marcar(Math.min(opciones.length - 1, marcado + 1)); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); marcar(Math.max(0, marcado - 1)); }
      else if (e.key === 'Enter' && !sug.hidden) { e.preventDefault(); const o = opciones[marcado >= 0 ? marcado : 0]; if (o) elegir(o); }
      else if (e.key === 'Escape') cerrar();
    });
    input.addEventListener('blur', () => setTimeout(() => {
      cerrar();
      if (!estado[i].especie && input.value.trim()) {
        const q = L.normalizar(input.value).trim();
        const exacto = indice.lista.find((e) => L.normalizar(e.nombre) === q || e.id === q);
        if (exacto) elegir(exacto); else input.setAttribute('aria-invalid', 'true');
      }
    }, 120));
    objeto.addEventListener('input', () => { estado[i].objeto = objeto.value; notificar(); });

    pintarInfo();
    function poner(p) {
      estado[i].especie = p.especie;
      estado[i].objeto = p.objeto;
      input.value = nombreDe(p.especie);
      objeto.value = p.objeto;
      input.removeAttribute('aria-invalid');
      pintarInfo();
    }
    return { input, pintarInfo, poner };
  }

  function actualizarContadores() {
    const r = L.validarEquipo(valor(), reglas, indice, {}, '');
    const chip = (texto, n, max) => h('span', { class: 'contador-regla' + (n > max ? ' pasado' : n === max ? ' lleno' : '') }, `${texto}: ${n} de ${max}`);
    contadores.replaceChildren(
      chip('Iniciales', r.iniciales, reglas.maxIniciales),
      chip('Legendarios, míticos, ultraentes o paradoja', r.legendarios, reglas.maxLegendarios),
      h('span', { class: 'contador-regla' }, `Pokémon: ${estado.filter((x) => x.especie).length} de 6`));
  }

  function notificar() {
    actualizarContadores();
    if (alCambiar) alCambiar(valor());
  }

  function valor() { return estado.map((x) => ({ especie: x.especie, objeto: L.textoSeguro(x.objeto, 40) })); }

  return {
    el: raiz,
    valor,
    nombres: () => estado.map((x) => nombreDe(x.especie)),
    errores() {
      const sinResolver = miembros.map((m, i) => (!estado[i].especie && m.input.value.trim() ? `Pokémon ${i + 1}: elige una especie de la lista.` : null)).filter(Boolean);
      return sinResolver.concat(L.validarEquipo(valor(), reglas, indice, tomados, miNick()).errores);
    },
    refrescar() { miembros.forEach((m) => m.pintarInfo()); },
  };
}

// Vista de solo lectura en casillas de inventario.
export function verEquipo(equipo, gimmicks, indice) {
  if (!equipo || !equipo.length) return h('p', { class: 'tenue' }, 'Equipo no registrado.');
  const porSlot = {};
  (gimmicks || []).forEach((g) => { porSlot[g.slot] = (porSlot[g.slot] || []).concat(g); });
  return h('div', { class: 'slots-caja' }, h('ul', { class: 'slots' }, equipo.map((p, i) => {
    const e = L.especie(indice, p.especie);
    const gs = porSlot[i] || [];
    return h('li', { class: 'slot' + (gs.length ? ' slot-especial' : '') },
      h('span', { class: 'slot-nombre' + (e ? '' : ' slot-vacio') }, e ? e.nombre : 'Vacío'),
      p.objeto ? h('span', { class: 'slot-objeto' }, p.objeto) : null,
      gs.map((g) => h('span', { class: 'slot-gimmick' }, g.tipo === 'tera' ? `Tera ${L.NOMBRE_TIPO[g.tera] || ''}` : L.GIMMICKS[g.tipo])));
  })));
}
