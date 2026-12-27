// Corre antes de pintar: sabe qué página se abrió, y pide ya sus módulos, su foto y sus datos del servidor.
(function () {
  var d = document;
  var propio = (d.currentScript && d.currentScript.src.split('?')[1]) || '';
  var p = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  var pagina = p[0] || 'inicio';
  // /en/ y /fr/ cuelgan de la página principal: sus archivos están una carpeta más arriba.
  var html = d.documentElement;
  var R = window.CB_RAIZ = html.dataset.raiz || '';
  if (R && pagina === 'admin') { location.replace(R + location.hash); return; } // el panel está en español
  // En la dirección principal, cada quien va a su idioma. Manda lo que eligió antes; los buscadores se quedan donde están.
  if ('idiomas' in html.dataset && pagina !== 'admin' && !/bot|crawl|spider|slurp|lighthouse|inspect|preview/i.test(navigator.userAgent)) {
    var idioma = null;
    try { idioma = localStorage.getItem('cb-idioma'); } catch (e) { /* almacenamiento bloqueado */ }
    if (!/^(es|en|fr)$/.test(idioma || '')) idioma = idiomaPropio();
    if (idioma !== 'es') { location.replace(idioma + '/' + location.search + location.hash); return; }
  }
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
  // El marco de la barra nace en su ranura: si no, se vería saltar desde Inicio.
  var RANURAS = { inicio: 0, server: 1, novedades: 1, entrar: 2, torneos: 3, historial: 3, road: 3, t: 3, guia: 4, reglas: 4, wikis: 5 };
  if (pagina in RANURAS) d.documentElement.style.setProperty('--puesto', RANURAS[pagina]);
  else d.documentElement.classList.add('sin-marca');
  var v = propio ? '?' + propio : '';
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
  comunes.concat(MODULOS[pagina] || []).forEach(function (m) { enlace({ rel: 'modulepreload', href: R + 'js/' + m + '.js' + v, fetchpriority: pagina === 'inicio' ? 'low' : 'high' }); });

  // Las páginas de un torneo no se pintan sin la lista de especies.
  if (pagina === 't') enlace({ rel: 'preload', as: 'script', href: R + 'js/especies.js' + v, fetchpriority: 'high' });

  // La foto de arriba de cada página. Los navegadores sin AVIF ignoran el pedido y cargan la otra versión.
  var FOTOS = { server: 'tundra', entrar: 'pueblo', novedades: 'cerezos', guia: 'aldea-colinas', wikis: 'bosque-azul', reglas: 'coliseo', privacidad: 'noche', torneos: 'estadio-afuera', historial: 'estadio-afuera', road: 'estadio-afuera' };
  var chica = matchMedia('(max-width: 700px)').matches;
  var foto = pagina === 'inicio' ? 'spawn' : FOTOS[pagina];
  if (pagina === 'inicio' && chica) enlace({ rel: 'preload', as: 'image', type: 'image/avif', href: R + 'img/fondos/spawn-alto.avif', fetchpriority: 'high' });
  else if (foto) enlace({ rel: 'preload', as: 'image', type: 'image/avif', fetchpriority: 'high', imagesizes: chica ? '60vw' : '100vw', imagesrcset: [480, 960, 1920].map(function (a) { return R + 'img/fondos/' + foto + '-' + a + '.avif ' + a + 'w'; }).join(', ') });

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
