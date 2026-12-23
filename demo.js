/* ⌘ on macOS, Ctrl on Windows (as in the app) */
const IS_WIN = /Win/i.test((navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '') || /Windows/i.test(navigator.userAgent);
const MOD = IS_WIN ? 'Ctrl' : '⌘';
if (IS_WIN) document.documentElement.classList.add('is-win');
document.querySelectorAll('.mod').forEach(e => (e.textContent = MOD));

(() => {
  const W = 1040, H = 600;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const demo = $('#demo'), scaler = $('#demoScaler'), win = $('#win');
  const pointer = $('#pointer'), fichar = $('#ficharBtn'), passage = $('#passage');
  const sideList = $('#sideList'), form = $('#form'), noteText = $('#noteText');
  const tags = $$('#tags .tag'), saveBtn = $('#saveBtn'), newRow = $('#newRow');
  const edBody = $('#edBody'), pvs = $$('#pvBody .pv'), pageChip = $('.rb-page');
  const stepItems = $$('#steps li');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* File previews in «Tus datos»: hover, focus or tap */
  const fileBtns = $$('.file[data-f]'), codes = $$('.code[data-f]'), finderName = $('#finderName');
  function showFile(i) {
    fileBtns.forEach(b => b.classList.toggle('on', b.dataset.f === i));
    codes.forEach(c => c.classList.toggle('on', c.dataset.f === i));
    finderName.textContent = $('.fn', fileBtns[+i]).lastChild.textContent;
  }
  fileBtns.forEach(b => {
    b.addEventListener('mouseenter', () => showFile(b.dataset.f));
    b.addEventListener('focus', () => showFile(b.dataset.f));
    b.addEventListener('click', () => showFile(b.dataset.f));
  });

  /* Funciones: the same ficha lights up in all three tools */
  const tools = $('#tools'), cards = $$('.tool-card');
  if (tools) {
    let hovering = false, auto = 0, timer = null;
    const activate = (i) => { cards.forEach((c, k) => c.classList.toggle('active', k === i)); tools.classList.toggle('lit', i >= 0); };
    cards.forEach((c, i) => {
      c.addEventListener('mouseenter', () => { hovering = true; activate(i); });
      c.addEventListener('mouseleave', () => { hovering = false; activate(-1); });
    });
    const tick = () => { if (hovering) return; activate(auto); auto = (auto + 1) % 3; setTimeout(() => { if (!hovering) activate(-1); }, 1600); };
    if (!reduced) new IntersectionObserver(([e]) => {
      clearInterval(timer);
      if (e.isIntersecting) { tick(); timer = setInterval(tick, 2400); }
    }, { threshold: 0.4 }).observe(tools);
  }

  /* «Y además»: tabs built from each <article class="feat-panel"> */
  const panels = $$('.feat-panel'), tabBar = $('.feat-tabs');
  if (tabBar && panels.length) {
    const tabs = panels.map((p, i) => {
      const b = document.createElement('button');
      b.className = 'feat-tab'; b.type = 'button'; b.role = 'tab'; b.id = 'tab-' + p.id;
      b.setAttribute('aria-controls', p.id); p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-labelledby', b.id);
      b.textContent = p.dataset.tab;
      if (p.dataset.soon) b.insertAdjacentHTML('beforeend', ` <span class="soon">${p.dataset.soon}</span>`);
      b.addEventListener('click', () => select(i));
      b.addEventListener('keydown', e => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (d) { const n = (i + d + panels.length) % panels.length; select(n); tabs[n].focus(); }
      });
      tabBar.append(b);
      return b;
    });
    function select(i) {
      panels.forEach((p, k) => { p.classList.toggle('on', k === i); p.toggleAttribute('inert', k !== i); });
      tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; });
    }
    const fromHash = () => { const i = panels.findIndex(p => '#' + p.id === location.hash); if (i >= 0) { select(i); $('#mas').scrollIntoView(); } return i; };
    if (fromHash() < 0) select(0);
    addEventListener('hashchange', fromHash);
  }

  /* Nav border on scroll */
  const nav = $('.nav');
  addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 8), { passive: true });

  /* Scale the fixed-size window to the available width */
  let scale = 1;
  function fit() {
    scale = Math.min(1, demo.clientWidth / W);
    scaler.style.transform = `scale(${scale})`;
    demo.style.height = H * scale + 'px';
    if (scale < 1) scaler.style.marginLeft = '0';
    else scaler.style.marginLeft = (demo.clientWidth - W) / 2 + 'px';
  }
  new ResizeObserver(fit).observe(demo);
  fit();

  /* Split the passage into words for the selection sweep */
  passage.innerHTML = passage.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' ');
  const words = $$('.w', passage);

  /* ───── Run control ───── */
  let run = 0;
  const CANCEL = Symbol('cancel');
  const sleep = (ms, id) => new Promise((res, rej) =>
    setTimeout(() => (id === run ? res() : rej(CANCEL)), reduced ? 0 : ms));

  function where(el, ax = 0.5, ay = 0.5) {
    const a = el.getBoundingClientRect(), b = win.getBoundingClientRect();
    return [(a.left - b.left + a.width * ax) / scale, (a.top - b.top + a.height * ay) / scale];
  }
  async function moveTo(el, id, ax, ay, ms = 900) {
    const [x, y] = where(el, ax, ay);
    pointer.classList.add('on');
    pointer.style.transform = `translate(${x - 4}px, ${y - 3}px)`;
    await sleep(ms, id);
  }
  async function click(el, id) {
    pointer.classList.remove('click'); void pointer.offsetWidth; pointer.classList.add('click');
    el && el.classList.add('press');
    await sleep(160, id);
    el && el.classList.remove('press');
    await sleep(140, id);
  }
  async function type(target, str, id, speed = 34) {
    for (const ch of str) {
      target.append(ch);
      await sleep(speed + Math.random() * speed * 0.8, id);
    }
  }
  function tab(name) {
    $$('.win-tabs span', win).forEach(s => s.classList.toggle('on', s.dataset.tab === name));
    $$('.scene', win).forEach(s => s.classList.toggle('on', s.dataset.scene === (name === 'lector' ? 'lector' : name)));
  }

  /* ───── Instant states (start of each step) ───── */
  function instant(fn) {
    win.classList.add('instant');
    const all = $$('*', win).concat(win);
    all.forEach(e => (e.style.transition = 'none'));
    fn();
    void win.offsetWidth;
    all.forEach(e => (e.style.transition = ''));
    win.classList.remove('instant');
  }
  function placeFichar() {
    const last = words[words.length - 1];
    const page = $('.pdf-page');
    const a = last.getBoundingClientRect(), p = page.getBoundingClientRect();
    fichar.style.left = Math.min((a.right - p.left) / scale - 60, 400) + 'px';
    fichar.style.top = (a.bottom - p.top) / scale + 10 + 'px';
  }
  function setState(step) {
    instant(() => {
      tab(step === 2 ? 'escritura' : 'lector');
      words.forEach(w => { w.classList.toggle('sel', step === 1); w.classList.remove('hl'); });
      placeFichar();
      fichar.classList.toggle('on', step === 1);
      sideList.classList.remove('away');
      form.classList.remove('on');
      noteText.textContent = '';
      tags.forEach(t => t.classList.remove('on'));
      newRow.classList.remove('on', 'flash');
      edBody.innerHTML = '<i class="caret"></i>';
      pvs.forEach(p => p.classList.remove('on', 'fresh'));
      pageChip.classList.remove('pulse');
      if (step === 0) { pointer.classList.remove('on'); pointer.style.transform = 'translate(300px, 470px)'; }
      if (step === 1) { const [x, y] = where(fichar); pointer.classList.add('on'); pointer.style.transform = `translate(${x - 4}px, ${y - 3}px)`; }
      if (step === 2) { pointer.classList.remove('on'); }
    });
  }

  /* ───── The three steps ───── */
  const steps = [
    { dur: 5200, async play(id) {
      await sleep(500, id);
      pageChip.classList.add('pulse');
      await moveTo(words[0], id, 0, 0.5, 1000);
      await sleep(150, id);
      for (const w of words) { w.classList.add('sel'); await sleep(55, id); }
      await sleep(250, id);
      fichar.classList.add('on');
      await sleep(400, id);
      await moveTo(fichar, id, 0.5, 0.6, 800);
      await sleep(500, id);
    } },
    { dur: 8600, async play(id) {
      await click(fichar, id);
      fichar.classList.remove('on');
      sideList.classList.add('away');
      form.classList.add('on');
      await sleep(600, id);
      await moveTo($('#noteField'), id, 0.3, 0.5, 600);
      await click(null, id);
      pointer.classList.remove('on');
      await type(noteText, 'La individuación exige un principio positivo', id, 38);
      await sleep(300, id);
      for (const t of tags) { t.classList.add('on'); await sleep(260, id); }
      await moveTo(saveBtn, id, 0.5, 0.5, 700);
      await click(saveBtn, id);
      words.forEach(w => { w.classList.remove('sel'); w.classList.add('hl'); });
      form.classList.remove('on');
      await sleep(900, id);
      pointer.classList.remove('on');
      tab('fichero');
      await sleep(500, id);
      newRow.classList.add('on', 'flash');
      await sleep(1300, id);
      newRow.classList.remove('flash');
      await sleep(600, id);
    } },
    { dur: 9800, async play(id) {
      const caret = $('.caret', edBody);
      const span = (cls) => { const s = document.createElement('span'); if (cls) s.className = cls; edBody.insertBefore(s, caret); return s; };
      const show = (r, fresh) => pvs.filter(p => p.dataset.r === String(r)).forEach(p => { p.classList.add('on'); if (fresh) p.classList.add('fresh'); });
      await sleep(500, id);
      const h = span('md-h'); const m = document.createElement('span'); m.className = 'md-mark'; h.append(m);
      await type(m, '## ', id, 40);
      await type(h, '2. El principio positivo', id, 30);
      show(0);
      await type(span(), '\n\n', id, 60);
      await type(span(), 'Escoto rechaza las soluciones que individúan por algo negativo. ', id, 24);
      show(1);
      await sleep(250, id);
      const r1 = span('ref ins');
      await type(r1, '{f. 51}', id, 90);
      show(2, true);
      await sleep(1100, id);
      $$('.quote', $('#pvBody')).forEach(q => q.classList.remove('fresh'));
      await type(span(), ' De ahí que la *haecceitas* no pueda entenderse como una privación.', id, 24);
      show(3);
      const r2 = span('ref cit');
      await type(r2, '[cf. f. 49]', id, 80);
      show(4);
      await sleep(2600, id);
    } },
  ];

  /* ───── Step indicator ───── */
  function mark(i, dur) {
    stepItems.forEach((li, k) => {
      li.classList.toggle('active', k === i);
      li.classList.toggle('done', k < i);
      const bar = $('.bar i', li);
      bar.style.transition = 'none'; bar.style.width = k < i ? '100%' : '0';
    });
    const bar = $('.bar i', stepItems[i]);
    void bar.offsetWidth;
    if (!reduced) { bar.style.transition = `width ${dur}ms linear`; bar.style.width = '100%'; }
  }

  let visible = false, wake = null;
  const untilVisible = () => (visible ? Promise.resolve() : new Promise(r => (wake = r)));

  async function loop(start) {
    const id = ++run;
    let i = start;
    setState(i);
    try {
      for (;;) {
        mark(i, steps[i].dur);
        await steps[i].play(id);
        if (reduced) { stepItems[i].classList.add('done'); return; }
        i = (i + 1) % steps.length;
        if (i === 0) await sleep(800, id);
        await untilVisible();
        if (id !== run) return;
        if (i === 0 || i === 2) setState(i);
      }
    } catch (e) { if (e !== CANCEL) throw e; }
  }

  $$('#steps button').forEach(b => b.addEventListener('click', () => loop(+b.dataset.step)));

  let started = false;
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && wake) { wake(); wake = null; }
    if (visible && !started) { started = true; loop(0); }
  }, { threshold: 0.35 }).observe(demo);

  // Recompute button position once fonts settle
  document.fonts && document.fonts.ready.then(() => { fit(); placeFichar(); });
})();

/* ───── Buscador (⌘O) demo: una por cada [data-b="busDemo"] (la pestaña y, en archivo.html, la retirada) ───── */
document.querySelectorAll('[data-b="busDemo"]').forEach(demo => {
  const W = +(demo.dataset.w || 960), H = +(demo.dataset.h || 560);
  const $ = s => demo.querySelector(s), $$ = s => [...demo.querySelectorAll(s)];
  const [scaler, back, q, ph, list, total, hint, keys, hl] =
    ['busScaler', 'palBackdrop', 'palQ', 'palPh', 'palList', 'palTotal', 'palHint', 'keyhint', 'busHl'].map(n => $(`[data-b="${n}"]`));
  scaler.style.width = W + 'px'; scaler.style.height = H + 'px';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function fit() {
    const s = Math.min(1, demo.clientWidth / W);
    scaler.style.transform = `scale(${s})`;
    demo.style.height = H * s + 'px';
    scaler.style.marginLeft = s < 1 ? '0' : (demo.clientWidth - W) / 2 + 'px';
  }
  new ResizeObserver(fit).observe(demo); fit();

  const m = (t) => `<mark>${t}</mark>`;
  const row = (kind, cls, title, snip, meta, sel) =>
    `<div class="pal-row ${cls}${sel ? ' sel' : ''}"><span class="pal-kind">${kind}</span><span class="pal-main"><span class="pal-title">${title}</span>${snip ? `<span class="pal-snip">${snip}</span>` : ''}</span>${meta ? `<span class="pal-meta">${meta}</span>` : ''}</div>`;

  const R = {
    one: [
      row('Ficha', 'ficha', `<span class="pal-num">f. 51</span>La ${m('individuación')} exige un principio positivo`, '«Lo que hace que este individuo sea este, y no otro, no puede ser una mera negación…»', 'De Tal 2017', true),
      row('Ficha', 'ficha', `<span class="pal-num">f. 49</span>Naturaleza común y singularidad`, `«…el principio de ${m('individuación')} no puede venir de la naturaleza…»`, 'De Tal 2017'),
      row('Ficha', 'ficha', `<span class="pal-num">f. 50</span>Contra la ${m('individuación')} por la cantidad`, '«Si la cantidad individuara, dos accidentes…»', 'De Tal 2017'),
      row('Texto', 'texto', 'cap-2.md', `…De ahí que la haecceitas no sea una privación: la ${m('individuación')} exige…`, '3 coincidencias'),
      row('Texto', 'texto', 'cap-3.md', `…qué la contrae aquí: el problema de la ${m('individuación')}…`, '1 coincidencia'),
    ],
    two: [
      row('Ficha', 'ficha', `<span class="pal-num">f. 51</span>La ${m('individuación')} exige un principio ${m('positivo')}`, '«…no puede ser una mera negación: tiene que ser algo <mark>positivo</mark>, intrínseco a la cosa misma.»', 'De Tal 2017', true),
      row('Texto', 'texto', `cap-2.md`, `## 2. El principio ${m('positivo')} … la ${m('individuación')} exige…`, '2 coincidencias'),
    ],
    nue: [
      row('Acción', 'accion', `${m('Nue')}va ficha`, '', `<kbd>${MOD}</kbd><kbd>N</kbd>`, true),
      row('Acción', 'accion', `${m('Nue')}vo texto`, '', ''),
      row('Acción', 'accion', `${m('Nue')}va fuente`, '', ''),
    ],
  };
  const HINT_F = `<kbd>↵</kbd> Abrir en el Fichero · <kbd>${MOD}</kbd><kbd>↵</kbd> Abrir en su pasaje del PDF`;

  let run = 0;
  const CANCEL = Symbol();
  const sleep = (ms, id) => new Promise((res, rej) => setTimeout(() => (id === run ? res() : rej(CANCEL)), ms));
  async function type(str, id) { for (const ch of str) { q.textContent += ch; ph.classList.add('off'); await sleep(70 + Math.random() * 60, id); } }
  async function press(arr, id, ms = 900) {
    keys.innerHTML = arr.map(k => `<kbd>${k}</kbd>`).join(''); keys.classList.add('on');
    await sleep(ms, id); keys.classList.remove('on');
  }
  function show(rows, n) { list.innerHTML = rows.join(''); total.textContent = n === 1 ? '1 resultado' : `${n} resultados`; }
  function scene(name) {
    $$('[data-bscene]').forEach(s => s.classList.toggle('on', s.dataset.bscene === name));
    $$('[data-btab]').forEach(s => s.classList.toggle('on', s.dataset.btab === name));
  }
  function reset() {
    scene('escritura'); back.classList.remove('on'); q.textContent = ''; ph.classList.remove('off');
    list.innerHTML = '<div class="pal-empty">Escribe para buscar en 51 fichas, 4 textos y 12 fuentes. Sin acentos ni mayúsculas; las palabras, en cualquier orden.</div>';
    total.textContent = ''; hint.innerHTML = ''; hl.classList.remove('on', 'flash');
  }
  function finalState() { scene('escritura'); back.classList.add('on'); q.textContent = 'individuacion positivo'; ph.classList.add('off'); show(R.two, 2); hint.innerHTML = HINT_F; }

  async function loop() {
    const id = ++run;
    try {
      for (;;) {
        reset();
        await sleep(900, id);
        await press([MOD, 'O'], id, 700);
        back.classList.add('on');
        await sleep(600, id);
        await type('individuacion', id);
        show(R.one, 7); hint.innerHTML = HINT_F;
        await sleep(1300, id);
        await type(' positivo', id);
        show(R.two, 2);
        await sleep(1600, id);
        await press([MOD, '↵'], id, 700);
        back.classList.remove('on');
        scene('lector');
        await sleep(350, id);
        hl.classList.add('flash');
        await sleep(900, id);
        hl.classList.remove('flash'); hl.classList.add('on');
        await sleep(2600, id);

        reset();
        await sleep(700, id);
        await press([MOD, 'O'], id, 700);
        back.classList.add('on');
        await sleep(500, id);
        await type('nue', id);
        show(R.nue, 3); hint.innerHTML = '<kbd>↵</kbd> Hacerlo';
        await sleep(2400, id);
        await press(['esc'], id, 600);
        back.classList.remove('on');
        await sleep(1000, id);
      }
    } catch (e) { if (e !== CANCEL) throw e; }
  }

  if (reduced) { finalState(); return; }
  let started = false;
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !started) { started = true; loop(); }
    else if (!e.isIntersecting && started) { started = false; run++; }
  }, { threshold: 0.3 }).observe(demo);
});

/* ───── Cita canónica demo ───── */
(() => {
  const W = 960, H = 560;
  const demo = document.querySelector('#canDemo'); if (!demo) return;
  const $ = s => demo.querySelector(s), $$ = s => [...demo.querySelectorAll(s)];
  const scaler = $('#canScaler'), win = $('#canWin'), ptr = $('#canPointer');
  const chip = $('#canChip'), panel = $('#canPanel'), list = $('#canList'), card = $('#canCard'), count = $('#canCount');
  const detect = $('#canDetect'), cands = $('#canCands'), accept = $('#canAccept'), done = $('#canDone'), summary = $('#canSummary');
  const fichar = $('#canFichar'), pins = $$('.can-pin'), ref = $('#canRef');
  const writing = on => {
    $('#canWrite').classList.toggle('on', on); $('#canRead').classList.toggle('on', !on);
    $('#canTabE').classList.toggle('on', on); $('#canTabB').classList.toggle('on', !on);
  };
  const cited = on => $$('.can-out').forEach(e => e.classList.toggle('on', on));
  $$('.can-sel').forEach(p => (p.innerHTML = p.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' ')));
  const words = $$('.w');

  let scale = 1;
  function fit() {
    scale = Math.min(1, demo.clientWidth / W);
    scaler.style.transform = `scale(${scale})`;
    demo.style.height = H * scale + 'px';
    scaler.style.marginLeft = scale < 1 ? '0' : (demo.clientWidth - W) / 2 + 'px';
  }
  new ResizeObserver(fit).observe(demo); fit();

  let run = 0;
  const CANCEL = Symbol();
  const sleep = (ms, id) => new Promise((res, rej) => setTimeout(() => (id === run ? res() : rej(CANCEL)), ms));
  async function move(el, id, ms = 850, ax = .5, ay = .5) {
    const a = el.getBoundingClientRect(), b = win.getBoundingClientRect();
    ptr.classList.add('on');
    ptr.style.transform = `translate(${(a.left - b.left + a.width * ax) / scale - 4}px, ${(a.top - b.top + a.height * ay) / scale - 3}px)`;
    await sleep(ms, id);
  }
  async function click(el, id) {
    ptr.classList.remove('click'); void ptr.offsetWidth; ptr.classList.add('click');
    el.classList.add('press'); await sleep(170, id); el.classList.remove('press'); await sleep(120, id);
  }
  const pinState = c => pins.forEach(p => { p.classList.remove('cand', 'detected'); if (c) p.classList.add(c); });

  function reset() {
    writing(false); cited(false); ref.textContent = '';
    chip.textContent = 'Cita canónica: sin mapa'; chip.classList.remove('ok');
    panel.classList.add('on'); list.classList.remove('on'); card.classList.remove('on'); count.textContent = '0';
    detect.textContent = 'Detectar'; cands.classList.remove('on'); accept.classList.remove('gone');
    summary.textContent = 'Sin anclas. Detectar busca las marcas impresas de la edición.';
    pinState(''); words.forEach(w => w.classList.remove('sel', 'hl')); fichar.classList.remove('on');
    ptr.classList.remove('on'); ptr.style.transform = 'translate(420px, 470px)';
  }
  function accepted() {
    pinState('detected'); accept.classList.add('gone');
    summary.textContent = '138 anclas (0 a mano, 138 detectadas).';
    chip.textContent = 'Se cita: I, 327a'; chip.classList.add('ok');
  }
  function finalState() {
    reset(); accepted(); pinState(''); panel.classList.remove('on'); list.classList.add('on'); card.classList.add('on'); count.textContent = '1';
    words.forEach(w => w.classList.add('hl'));
  }

  async function loop() {
    const id = ++run;
    try {
      for (;;) {
        reset();
        await sleep(1000, id);
        await move(detect, id); await click(detect, id);
        for (const n of [9, 21, 34, 40]) { detect.textContent = `Leyendo ${n}/40…`; await sleep(260, id); }
        detect.textContent = 'Detectar';
        for (const p of pins) { p.classList.add('cand'); await sleep(200, id); }
        cands.classList.add('on');
        await sleep(1300, id);
        await move(accept, id, 700); await click(accept, id);
        accepted();
        await sleep(1200, id);
        await move(done, id, 700); await click(done, id);
        panel.classList.remove('on'); list.classList.add('on'); pinState('');
        await sleep(500, id);
        await move(words[0], id, 900, 0);
        for (const w of words) { w.classList.add('sel'); move(w, id, 0, 1).catch(() => {}); await sleep(60, id); }
        await sleep(500, id);
        fichar.classList.add('on');
        await sleep(600, id);
        await move(fichar, id, 700); await sleep(500, id); await click(fichar, id);
        fichar.classList.remove('on');
        words.forEach(w => { w.classList.remove('sel'); w.classList.add('hl'); });
        card.classList.add('on'); count.textContent = '1';
        await sleep(300, id);
        ptr.classList.remove('on');
        await sleep(1800, id);
        writing(true);
        await sleep(900, id);
        for (const ch of '{f. 52}') { ref.textContent += ch; await sleep(110, id); }
        await sleep(200, id);
        cited(true);
        await sleep(4200, id);
      }
    } catch (e) { if (e !== CANCEL) throw e; }
  }

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { finalState(); return; }
  reset();
  let started = false;
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !started) { started = true; loop(); }
    else if (!e.isIntersecting && started) { started = false; run++; }
  }, { threshold: 0.3 }).observe(demo);
})();
