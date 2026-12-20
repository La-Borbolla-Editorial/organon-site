// Modo claro u oscuro. Sigue al sistema hasta que se elige con el botón de la barra;
// la elección se guarda en este navegador. Va en <head>, sin defer, para que la página
// no se vea un instante en claro antes de pasar a oscuro.
(function () {
  var KEY = 'organon-tema';
  var root = document.documentElement;
  var media = window.matchMedia('(prefers-color-scheme: dark)');
  function saved() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function apply(theme) { root.dataset.theme = theme; }
  apply(saved() || (media.matches ? 'dark' : 'light'));
  media.addEventListener('change', function (e) { if (!saved()) apply(e.matches ? 'dark' : 'light'); });

  document.addEventListener('DOMContentLoaded', function () {
    var btn = document.querySelector('.theme-toggle');
    if (!btn) return;
    function label() {
      var dark = root.dataset.theme === 'dark';
      btn.setAttribute('aria-pressed', String(dark));
      btn.title = dark ? 'Modo claro' : 'Modo oscuro';
    }
    label();
    btn.addEventListener('click', function () {
      var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      apply(next);
      try { localStorage.setItem(KEY, next); } catch (e) {}
      label();
    });
    media.addEventListener('change', label);
  });
})();
