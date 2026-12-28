// Corre antes de pintar: sabe qué página se abrió, y pide ya sus módulos, su foto y sus datos del servidor.
(function () {
  var d = document;
  var propio = (d.currentScript && d.currentScript.src.split('?')[1]) || '';
  var p = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  var pagina = p[0] || 'inicio';
  var v = propio ? '?' + propio : '';
  var html = d.documentElement;

  // ---------- Idioma ----------
  // Hay una sola dirección para todos. Manda lo que cada quien eligió; si no, el idioma del sistema. Los buscadores leen el español.
  // Los que llevan jerga (peruano, tejano, británico…) son en broma: solo salen si se eligen a mano.
  var LANG = { es: 'es', en: 'en', fr: 'fr', pe: 'es-PE', cl: 'es-CL', ar: 'es-AR', esp: 'es-ES', tx: 'en-US', uk: 'en-GB' };
  var suyo = 'es';
  if (!/bot|crawl|spider|slurp|lighthouse|inspect|preview/i.test(navigator.userAgent)) {
    try { suyo = localStorage.getItem('cb-idioma') || ''; } catch (e) { suyo = ''; }
    if (!Object.prototype.hasOwnProperty.call(LANG, suyo)) suyo = 'idiomas' in html.dataset ? idiomaPropio() : 'es';
  }
  var idioma = pagina === 'admin' ? 'es' : suyo; // el panel está en español
  window.CB_IDIOMA = { suyo: suyo, actual: idioma };
  if (idioma !== 'es') {
    html.lang = LANG[idioma];
    (/^(tx|uk)$/.test(idioma) ? ['en', idioma] : [idioma]).forEach(function (x) { d.write('<script src="js/' + x + '.js' + v + '"><\/script>'); }); // antes que todo lo demás: así nada se ve primero en español
    // La barra, la portada y el pie vienen escritos en español: se cambian a medida que llegan, antes de pintarse.
    var cambia = function (nodo) {
      var D = window.CB_TEXTOS;
      if (!D || !nodo) return;
      if (nodo.nodeType === 3) {
        var s = nodo.data.trim();
        var r = s && Object.prototype.hasOwnProperty.call(D.t, s) ? D.t[s] : null;
        if (r === null || r === s || nodo.cbListo === nodo.data) return;
        nodo.data = nodo.cbListo = nodo.data.replace(s, function () { return r; });
        if (D.corto[r] && nodo.parentNode.closest('.ranuras')) { // en el celular la palabra entera no entra en la ranura
          var caja = nodo.parentNode;
          caja.textContent = '';
          [['largo', r], ['corto', D.corto[r]]].forEach(function (x) { var e = d.createElement('span'); e.className = x[0]; e.textContent = x[1]; caja.appendChild(e); });
        }
      } else if (nodo.nodeType === 1 && !/^(SCRIPT|STYLE)$/.test(nodo.tagName)) {
        var a = nodo.getAttribute('aria-label');
        if (a && D.t[a] && !nodo.cbListo) { nodo.setAttribute('aria-label', D.t[a]); nodo.cbListo = true; }
        if (nodo.label && D.t[nodo.label]) nodo.label = D.t[nodo.label]; // el título del grupo en la lista de idiomas
        for (var n = nodo.firstChild; n; n = n.nextSibling) cambia(n);
      }
    };
    var ojo = new MutationObserver(function (xs) { xs.forEach(function (x) { x.addedNodes.forEach(cambia); }); });
    ojo.observe(html, { childList: true, subtree: true });
  }
  // Ya está toda la portada, y los módulos todavía no corren.
  d.addEventListener('readystatechange', function lista() {
    d.removeEventListener('readystatechange', lista);
    if (idioma !== 'es') {
      ojo.disconnect();
      cambia(d.body);
      cambia(d.querySelector('title').firstChild);
      d.querySelector('.idioma-actual').textContent = idioma.toUpperCase();
    }
    d.querySelector('.idioma select').value = idioma;
    d.querySelectorAll('.pie [data-idioma]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.idioma === idioma)); });
  });
  // El idioma del sistema. Si está en inglés pero la hora es de un país donde se habla español o francés, manda el país: mucha gente deja la compu en inglés.
  function idiomaPropio() {
    var IGUAL = { es: 'es', ca: 'es', gl: 'es', eu: 'es', qu: 'es', ay: 'es', gn: 'es', en: 'en', fr: 'fr' };
    var lista = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'es'];
    var i, l = null;
    for (i = 0; i < lista.length && !l; i++) l = IGUAL[String(lista[i]).toLowerCase().split('-')[0]] || null;
    if (l && l !== 'en') return l;
    var z = '';
    try { z = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { /* navegador viejo */ }
    if (/^(America\/(Lima|Bogota|Guayaquil|Caracas|La_Paz|Asuncion|Montevideo|Santiago|Punta_Arenas|Coyhaique|Argentina\/.+|Buenos_Aires|Cordoba|Mendoza|Rosario|Mexico_City|Monterrey|Merida|Cancun|Tijuana|Hermosillo|Chihuahua|Mazatlan|Matamoros|Ojinaga|Ciudad_Juarez|Bahia_Banderas|Guatemala|El_Salvador|Tegucigalpa|Managua|Costa_Rica|Panama|Havana|Santo_Domingo|Puerto_Rico)|Pacific\/(Easter|Galapagos)|Europe\/Madrid|Atlantic\/Canary|Africa\/Ceuta)$/.test(z)) return 'es';
    if (/^(Europe\/(Paris|Monaco)|America\/(Guadeloupe|Martinique|Cayenne|Miquelon)|Indian\/(Reunion|Mayotte)|Pacific\/(Noumea|Tahiti))$/.test(z)) return 'fr';
    return 'en';
  }
  d.documentElement.dataset.ruta = pagina;
  // Las páginas sin ranura propia no llevan marco en la barra.
  if (!/^(inicio|server|entrar|torneos|historial|road|t|guia|reglas|wikis|novedades)$/.test(pagina)) d.documentElement.classList.add('sin-marca');
  function enlace(datos) {
    var l = d.createElement('link');
    for (var k in datos) l.setAttribute(k, datos[k]);
    d.head.appendChild(l);
  }

  // Módulos de cada página: sin esto se descubrirían de a uno.
  var comunes = ['app', 'ui', 'api', 'borrador', 'tiempo', 'fondos', 'llave', 'piezas', 'idioma'];
  var torneos = ['torneos', 'calendario', 'llaves', 'equipo', 'reglas'];
  var MODULOS = {
    inicio: ['inicio', 'datos'], server: ['servidor', 'datos'], entrar: ['servidor', 'datos'], novedades: ['novedades', 'historia'],
    guia: ['guia', 'datos', 'reglas'], reglas: ['guia', 'datos', 'reglas'], privacidad: ['guia', 'datos', 'reglas'],
    wikis: ['wikis', 'wikis-datos', 'buscador', 'datos'],
    torneos: torneos, historial: torneos, road: torneos, t: p[2] === 'inscribirme' ? ['inscripcion', 'equipo', 'calendario', 'reglas'] : torneos, admin: ['admin', 'calendario', 'llaves', 'equipo'],
  };
  // En el inicio la portada ya viene escrita: primero se ve, después llegan los módulos.
  comunes.concat(MODULOS[pagina] || []).forEach(function (m) { enlace({ rel: 'modulepreload', href: 'js/' + m + '.js' + v, fetchpriority: pagina === 'inicio' ? 'low' : 'high' }); });

  // Las páginas de un torneo no se pintan sin la lista de especies.
  if (pagina === 't') enlace({ rel: 'preload', as: 'script', href: 'js/especies.js' + v, fetchpriority: 'high' });

  // La foto de arriba de cada página. Los navegadores sin AVIF ignoran el pedido y cargan la otra versión.
  var FOTOS = { server: 'tundra', entrar: 'pueblo', novedades: 'cerezos', guia: 'aldea-colinas', wikis: 'bosque-azul', reglas: 'coliseo', privacidad: 'noche', torneos: 'estadio-afuera', historial: 'estadio-afuera', road: 'estadio-afuera' };
  var chica = matchMedia('(max-width: 700px)').matches;
  var foto = pagina === 'inicio' ? 'spawn' : FOTOS[pagina];
  if (pagina === 'inicio' && chica) enlace({ rel: 'preload', as: 'image', type: 'image/avif', href: 'img/fondos/spawn-alto.avif', fetchpriority: 'high' });
  else if (foto) enlace({ rel: 'preload', as: 'image', type: 'image/avif', fetchpriority: 'high', imagesizes: chica ? '60vw' : '100vw', imagesrcset: [480, 960, 1920].map(function (a) { return 'img/fondos/' + foto + '-' + a + '.avif ' + a + 'w'; }).join(', ') });

  // Los datos del torneo se piden apenas abre, antes de que termine de cargar el resto.
  var url = String((window.CB_CONFIG || {}).API_URL || '').trim();
  if (!url || window.CB_LOCAL || !window.fetch || !/^(inicio|torneos|historial|road|t)$/.test(pagina)) return;
  var id = null;
  try { id = pagina === 't' && p[1] ? decodeURIComponent(p[1]) : null; } catch (e) { id = null; }
  var consulta = new URLSearchParams(id ? { a: 'torneo', id: id } : { a: 'estado' }).toString();
  var promesa = fetch(url + '?' + consulta, { method: 'GET', redirect: 'follow' }).then(function (r) { return r.json(); });
  promesa.catch(function () { /* api.js lo vuelve a pedir y muestra el error */ });
  window.CB_ADELANTO = { consulta: consulta, promesa: promesa, cuando: Date.now() };
})();
