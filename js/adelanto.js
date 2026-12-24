// Pide los datos del inicio apenas abre la página, antes de que termine de cargar el resto.
(function () {
  var c = window.CB_CONFIG || {};
  var url = String(c.API_URL || '').trim();
  if (!url || window.CB_LOCAL || !window.fetch || /^#\/admin/.test(location.hash)) return;
  var m = /^#\/t\/([^/]+)/.exec(location.hash);
  var id = null;
  try { id = m && decodeURIComponent(m[1]); } catch (e) { id = null; }
  var datos = id ? { a: 'torneo', id: id } : { a: 'estado' };
  var consulta = new URLSearchParams(datos).toString();
  var promesa = fetch(url + '?' + consulta, { method: 'GET', redirect: 'follow' }).then(function (r) { return r.json(); });
  promesa.catch(function () { /* api.js lo vuelve a pedir y muestra el error */ });
  window.CB_ADELANTO = { consulta: consulta, promesa: promesa, cuando: Date.now() };
})();
