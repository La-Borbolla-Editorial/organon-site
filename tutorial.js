/* ⌘ on macOS, Ctrl on Windows (as in the app) */
const IS_WIN = /Win/i.test((navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '') || /Windows/i.test(navigator.userAgent);
const MOD = IS_WIN ? 'Ctrl' : '⌘';
if (IS_WIN) document.documentElement.classList.add('is-win');
document.querySelectorAll('.mod').forEach(e => (e.textContent = MOD));

(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const W = 640, H = 420;
  const CANCEL = Symbol('cancel');

  /* Nav border + table of contents scroll-spy */
  const nav = $('.nav');
  addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 8), { passive: true });
  const tocLinks = $$('.toc a');
  const spy = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      tocLinks.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
      const on = $('.toc a.on'), bar = $('.toc-inner');
      if (on && bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: on.offsetLeft - bar.clientWidth / 2 + on.offsetWidth / 2, behavior: 'smooth' });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('.tstep').forEach(s => spy.observe(s));

  const POINTER = '<svg class="pointer" width="22" height="22" viewBox="0 0 22 22"><path d="M4 2.5v15l4-3.6 2.6 6 2.6-1.1-2.6-6h5.4z" fill="#23201c" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg>';

  /* A demo: a fixed-size window scaled to fit, played in a loop while visible */
  function demo(name, { reset, play, final }) {
    const el = $(`.tdemo[data-demo="${name}"]`); if (!el) return;
    const scaler = $('.demo-scaler', el), win = $('.win', el);
    win.insertAdjacentHTML('beforeend', POINTER);
    const pointer = $('.pointer', win);
    let scale = 1, run = 0;
    const fit = () => {
      scale = Math.min(1, el.clientWidth / W);
      scaler.style.transform = `scale(${scale})`;
      el.style.height = H * scale + 'px';
      scaler.style.marginLeft = scale < 1 ? '0' : (el.clientWidth - W) / 2 + 'px';
    };
    new ResizeObserver(fit).observe(el); fit();

    const ctx = (id) => {
      const q = (s) => (typeof s === 'string' ? $(s, el) : s);
      const sleep = (ms) => new Promise((res, rej) => setTimeout(() => (id === run ? res() : rej(CANCEL)), ms));
      return {
        el, win, q, qa: (s) => $$(s, el), sleep,
        on: (s, v = true) => q(s).classList.toggle('on', v),
        async type(s, str, speed = 40) { const t = q(s); for (const ch of str) { t.textContent += ch; await sleep(speed + Math.random() * speed * .7); } },
        async move(s, ms = 750, ax = .5, ay = .55) {
          const a = q(s).getBoundingClientRect(), b = win.getBoundingClientRect();
          const x = (a.left - b.left + a.width * ax) / scale, y = (a.top - b.top + a.height * ay) / scale;
          pointer.classList.add('on'); pointer.style.transform = `translate(${x - 4}px, ${y - 3}px)`;
          await sleep(ms);
        },
        async click(s) {
          pointer.classList.remove('click'); void pointer.offsetWidth; pointer.classList.add('click');
          const t = s && q(s); t && t.classList.add('press');
          await sleep(150); t && t.classList.remove('press'); await sleep(120);
        },
        hide() { pointer.classList.remove('on'); },
        home() { pointer.classList.remove('on'); pointer.style.transform = `translate(${W - 80}px, ${H - 40}px)`; },
      };
    };

    const quiet = (fn) => { const all = [win, ...$$('*', win)]; all.forEach(e => (e.style.transition = 'none')); fn(); void win.offsetWidth; all.forEach(e => (e.style.transition = '')); };

    async function loop() {
      const id = ++run;
      try {
        for (;;) {
          const c = ctx(id);
          quiet(() => { c.home(); reset(c); });
          await play(c);
          await c.sleep(1400);
        }
      } catch (e) { if (e !== CANCEL) throw e; }
    }

    if (reduced) { const c = ctx(0); quiet(() => { reset(c); (final || (() => {}))(c); }); return; }
    new IntersectionObserver(([e]) => { if (e.isIntersecting) loop(); else run++; }, { threshold: 0.35 }).observe(el);
  }

  const keys = (c, arr, ms = 650) => { const k = c.q('.keyhint'); k.innerHTML = arr.map(x => `<kbd>${x}</kbd>`).join(''); k.classList.add('on'); return c.sleep(ms).then(() => k.classList.remove('on')); };

  /* 1 · Proyecto */
  demo('proyecto', {
    reset(c) {
      c.el.classList.remove('opened');
      c.on('.t1-picker'); c.on('.t1-sheet', false); c.on('.t1-lib', false); c.on('.t1-menu', false);
      c.q('.t1-target').classList.remove('sel'); c.qa('.t1-menu .t-item').forEach(i => i.classList.remove('hover'));
    },
    async play(c) {
      await c.sleep(700);
      await c.move('.t1-open'); await c.click('.t1-open');
      c.on('.t1-sheet'); await c.sleep(500);
      await c.move('.t1-target', 600); await c.click(); c.q('.t1-target').classList.add('sel');
      await c.sleep(300);
      await c.move('.t1-choose', 600); await c.click('.t1-choose');
      c.on('.t1-sheet', false); c.on('.t1-picker', false); c.on('.t1-lib'); c.el.classList.add('opened');
      await c.sleep(1500);
      await c.move('.t1-proj', 800); await c.click();
      c.on('.t1-menu'); await c.sleep(500);
      const items = c.qa('.t1-menu .t-item');
      await c.move(items[1], 500); items[1].classList.add('hover');
      await c.sleep(700); await c.move(items[2], 400); items[1].classList.remove('hover'); items[2].classList.add('hover');
      await c.sleep(1100);
      c.on('.t1-menu', false); c.hide();
      await c.sleep(1200);
    },
    final(c) { c.el.classList.add('opened'); c.on('.t1-picker', false); c.on('.t1-lib'); },
  });

  /* 2 · Fuente */
  demo('fuente', {
    reset(c) {
      c.on('.t2-modal', false); c.on('.t2-pag', false); c.on('.t2-entry', false);
      c.q('.t2-doit').textContent = ''; c.q('.t2-doif').classList.remove('focus'); c.q('.t2-search').classList.remove('busy');
      c.qa('.t2-v').forEach(v => { v.textContent = ''; v.classList.remove('fill'); });
      const n = c.q('.t2-pdfname'); n.textContent = 'Sin PDF adjunto.'; n.classList.remove('has');
    },
    async play(c) {
      await c.sleep(600);
      await c.move('.t2-add'); await c.click('.t2-add');
      c.on('.t2-modal'); await c.sleep(450);
      await c.move('.t2-doif', 600, .3); await c.click(); c.q('.t2-doif').classList.add('focus');
      await c.type('.t2-doit', '10.5555/rfm.2017.061', 42);
      await c.move('.t2-search', 600); await c.click('.t2-search');
      c.q('.t2-search').classList.add('busy'); c.q('.t2-doif').classList.remove('focus');
      await c.sleep(650); c.q('.t2-search').classList.remove('busy');
      for (const v of c.qa('.t2-v')) { v.textContent = v.dataset.v; v.classList.add('fill'); await c.sleep(160); }
      await c.sleep(500);
      await c.move('.t2-attach', 700); await c.click('.t2-attach');
      const n = c.q('.t2-pdfname'); n.textContent = 'andrade-2017.pdf · 30 hojas'; n.classList.add('has');
      await c.sleep(900);
      c.on('.t2-modal', false); c.on('.t2-pag'); c.hide();
      await c.sleep(2000);
      await c.move('.t2-ok', 800); await c.click('.t2-ok');
      c.on('.t2-pag', false); c.on('.t2-entry'); c.hide();
      await c.sleep(2400);
    },
    final(c) { c.on('.t2-entry'); },
  });

  /* 3 · Leer y marcar */
  const pass = $('.t3-pass');
  if (pass) pass.innerHTML = pass.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' ');
  demo('marca', {
    reset(c) {
      c.qa('.t3-pass .w').forEach(w => w.classList.remove('sel', 'hl'));
      c.on('.t3-fichar', false); c.on('.t3-form', false); c.on('.t3-saved', false);
      c.q('.t3-nt').textContent = ''; c.q('.t3-note').classList.remove('focus');
      c.qa('.t3-tags .tag').forEach(t => t.classList.remove('on'));
    },
    async play(c) {
      const words = c.qa('.t3-pass .w');
      await c.sleep(500);
      await c.move(words[0], 800, 0);
      for (const w of words) { w.classList.add('sel'); await c.sleep(45); }
      await c.sleep(200); c.on('.t3-fichar'); await c.sleep(350);
      await c.move('.t3-fichar', 600); await c.click('.t3-fichar');
      c.on('.t3-fichar', false); c.on('.t3-form'); await c.sleep(450);
      await c.move('.t3-note', 600, .3); await c.click(); c.q('.t3-note').classList.add('focus'); c.hide();
      await c.type('.t3-nt', 'La individuación exige un principio positivo', 34);
      for (const t of c.qa('.t3-tags .tag')) { await c.sleep(250); t.classList.add('on'); }
      await c.move('.t3-save', 700); await c.click('.t3-save');
      c.q('.t3-note').classList.remove('focus');
      words.forEach(w => { w.classList.remove('sel'); w.classList.add('hl'); });
      c.on('.t3-form', false); c.on('.t3-saved'); c.hide();
      await c.sleep(2600);
    },
    final(c) { c.qa('.t3-pass .w').forEach(w => w.classList.add('hl')); c.on('.t3-saved'); },
  });

  /* 4 · Fichero */
  const ROWS = [
    [47, 'La contracción de la naturaleza', 'Noone 2003', 110],
    [48, 'Unidad menor que la numérica', 'Noone 2003', 114],
    [49, 'Naturaleza común y singularidad', 'Andrade 2017', 64],
    [50, 'Contra la individuación por la cantidad', 'Andrade 2017', 66],
    [51, 'La individuación exige un principio positivo', 'Andrade 2017', 68],
  ];
  const norm = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  function rows(c, list, term = '') {
    const t = norm(term);
    c.q('.t4-rows').innerHTML = list.map(([n, nota, f, p]) => {
      let txt = nota;
      if (t) { const i = norm(nota).indexOf(t); if (i >= 0) txt = nota.slice(0, i) + '<mark>' + nota.slice(i, i + t.length) + '</mark>' + nota.slice(i + t.length); }
      return `<div class="t4-r"><span>${n}</span><span>${txt}</span><span>${f}</span><span>${p}</span></div>`;
    }).join('');
  }
  demo('fichero', {
    reset(c) {
      c.q('.t4-q').textContent = ''; c.q('.t4-ph').classList.remove('off'); c.q('.t4-search').classList.remove('focus');
      c.on('.t4-menu', false); c.q('.t4-pg').classList.remove('hover'); c.q('.t4-desc').classList.remove('hover');
      rows(c, ROWS);
    },
    async play(c) {
      await c.sleep(600);
      await c.move('.t4-search', 700, .3); await c.click(); c.q('.t4-search').classList.add('focus'); c.q('.t4-ph').classList.add('off'); c.hide();
      const q = c.q('.t4-q');
      for (const ch of 'individua') {
        q.textContent += ch;
        if (q.textContent.length >= 3) rows(c, ROWS.filter(r => norm(r[1]).includes(norm(q.textContent))), q.textContent);
        await c.sleep(110);
      }
      await c.sleep(1600);
      while (q.textContent) { q.textContent = q.textContent.slice(0, -1); await c.sleep(35); }
      rows(c, ROWS); c.q('.t4-search').classList.remove('focus'); c.q('.t4-ph').classList.remove('off');
      await c.sleep(500);
      await c.move('.t4-pg', 700); c.q('.t4-pg').classList.add('hover'); await c.click();
      c.on('.t4-menu'); await c.sleep(400);
      await c.move('.t4-desc', 500); c.q('.t4-desc').classList.add('hover'); await c.sleep(300); await c.click();
      c.on('.t4-menu', false); c.q('.t4-pg').classList.remove('hover');
      rows(c, [...ROWS].sort((a, b) => b[3] - a[3])); c.hide();
      await c.sleep(2400);
    },
  });

  /* 5 · Escribir */
  demo('escribe', {
    reset(c) {
      c.q('.t5-ed').classList.remove('rich'); c.q('.t5-md').classList.add('on'); c.q('.t5-tx').classList.remove('on');
      c.q('.t5-src').innerHTML = '<i class="caret"></i>';
      c.qa('.t5-pvb .pv').forEach(p => p.classList.remove('on', 'fresh'));
      c.qa('.t5-arrow').forEach(a => a.classList.remove('open')); c.on('.t5-peek', false);
    },
    async play(c) {
      const src = c.q('.t5-src'), caret = $('.caret', src);
      const span = (cls) => { const s = document.createElement('span'); if (cls) s.className = cls; src.insertBefore(s, caret); return s; };
      const show = (r, fresh) => c.qa(`.t5-pvb .pv[data-r="${r}"]`).forEach(p => { p.classList.add('on'); if (fresh) p.classList.add('fresh'); });
      await c.sleep(500);
      await c.type(span(), 'Escoto rechaza las soluciones negativas: ', 26); show(1);
      await c.type(span('ref ins'), '{f. 51}', 90); show(2, true);
      await c.sleep(900); c.qa('.t5-pvb .quote').forEach(q => q.classList.remove('fresh'));
      await c.type(span(), ' De ahí que la *haecceitas* no sea una privación. ', 26); show(3);
      await c.type(span('ref cit'), '[f. 49]', 90); show(4);
      await c.sleep(1400);
      await c.move('.t5-tx', 800); await c.click('.t5-tx');
      c.q('.t5-md').classList.remove('on'); c.q('.t5-tx').classList.add('on'); c.q('.t5-ed').classList.add('rich');
      await c.sleep(800);
      await c.move('.t5-a2', 700); await c.click();
      c.q('.t5-a2').classList.add('open'); c.on('.t5-peek');
      await c.sleep(2800); c.hide();
    },
    final(c) {
      c.q('.t5-src').innerHTML = 'Escoto rechaza las soluciones negativas: <span class="ref ins">{f. 51}</span> De ahí que la *haecceitas* no sea una privación. <span class="ref cit">[f. 49]</span>';
      c.qa('.t5-pvb .pv').forEach(p => p.classList.add('on'));
    },
  });

  /* 6 · Buscar */
  const palRow = (kind, cls, title, snip, meta, sel) =>
    `<div class="pal-row ${cls}${sel ? ' sel' : ''}"><span class="pal-kind">${kind}</span><span class="pal-main"><span class="pal-title">${title}</span>${snip ? `<span class="pal-snip">${snip}</span>` : ''}</span>${meta ? `<span class="pal-meta">${meta}</span>` : ''}</div>`;
  demo('busca', {
    reset(c) {
      c.on('.t6-bg'); c.on('.t6-fich', false); c.on('.t6-back', false); c.on('.t6-hit', false);
      c.q('.t6-tab-e').classList.add('on'); c.q('.t6-tab-f').classList.remove('on');
      c.q('.t6-q').textContent = ''; c.q('.t6-total').textContent = ''; c.q('.t6-hint').innerHTML = '';
      c.q('.t6-list').innerHTML = '<div class="pal-empty">Escribe para buscar en 51 fichas, 4 textos y 12 fuentes.</div>';
    },
    async play(c) {
      await c.sleep(800);
      await keys(c, [MOD, 'O']);
      c.on('.t6-back'); await c.sleep(450);
      await c.type('.t6-q', '49', 160);
      c.q('.t6-list').innerHTML =
        palRow('Ficha', 'ficha', '<span class="pal-num">f. <mark>49</mark></span>Naturaleza común y singularidad', '«La naturaleza, de suyo, no es ni universal ni singular…»', 'Andrade 2017', true) +
        palRow('Texto', 'texto', 'cap-3.md', '…ni universal ni singular. {f. <mark>49</mark>} Pero entonces…', '1 coincidencia');
      c.q('.t6-total').textContent = '2 resultados';
      c.q('.t6-hint').innerHTML = `<kbd>↵</kbd> Abrir en el Fichero · <kbd>${MOD}</kbd><kbd>↵</kbd> en su pasaje del PDF`;
      await c.sleep(1800);
      await keys(c, ['↵'], 500);
      c.on('.t6-back', false); c.on('.t6-bg', false); c.on('.t6-fich');
      c.q('.t6-tab-e').classList.remove('on'); c.q('.t6-tab-f').classList.add('on');
      await c.sleep(300); c.on('.t6-hit');
      await c.sleep(2600);
    },
    final(c) { c.on('.t6-bg', false); c.on('.t6-fich'); c.on('.t6-hit'); },
  });

  /* 7 · Exportar */
  demo('exporta', {
    reset(c) { c.on('.t7-menu', false); c.on('.t7-file', false); c.qa('.t7-opt').forEach(o => o.classList.remove('hover')); },
    async play(c) {
      await c.sleep(700);
      await c.move('.t7-exp'); await c.click('.t7-exp');
      c.on('.t7-menu'); await c.sleep(400);
      const opts = c.qa('.t7-opt');
      for (let i = 0; i < opts.length; i++) {
        await c.move(opts[i], 420, .3); opts.forEach(o => o.classList.remove('hover')); opts[i].classList.add('hover');
        await c.sleep(650);
      }
      await c.move(opts[0], 500, .3); opts.forEach(o => o.classList.remove('hover')); opts[0].classList.add('hover');
      await c.sleep(250); await c.click();
      c.on('.t7-menu', false); c.hide(); await c.sleep(350);
      c.on('.t7-file');
      await c.sleep(2800);
    },
    final(c) { c.on('.t7-menu'); },
  });
})();
