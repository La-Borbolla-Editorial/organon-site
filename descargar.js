/* Sección «Descargar», la misma en index.html y tutorial.html (y su botón del inicio, si existe). */
(() => {
  const $ = s => document.querySelector(s);
  const win = /Win/i.test((navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '') || /Windows/i.test(navigator.userAgent);

  /* La tarjeta del sistema del visitante: «Para ti» */
  const mine = $(`.dl[data-os="${win ? 'win' : 'mac'}"]`);
  if (mine) mine.classList.add('mine');
  const hero = $('#heroDownload'), heroLabel = $('#heroDownloadLabel');
  if (hero && mine) hero.href = mine.href;
  if (heroLabel) heroLabel.textContent = win ? 'Descargar para Windows' : 'Descargar para macOS';

  /* «¿Listo para empezar esa tesis?», escribiendo y borrando la obra a máquina */
  const rot = $('#dlRot');
  if (rot && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const words = rot.dataset.words.split('|');
    const wait = ms => new Promise(r => setTimeout(r, ms));
    let k = 0, running = false, visible = false;
    async function loop() {
      running = true;
      while (visible) {
        await wait(1900);
        for (let t = rot.textContent; t.length; ) { t = t.slice(0, -1); rot.textContent = t; await wait(45); }
        await wait(250);
        k = (k + 1) % words.length;
        for (const ch of words[k]) { rot.textContent += ch; await wait(85 + Math.random() * 50); }
      }
      running = false;
    }
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !running) loop(); }).observe(rot);
  }
})();
