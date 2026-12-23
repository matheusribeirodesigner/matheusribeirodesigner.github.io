(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const LOGO = window.MR_LOGO, MEDIA = window.MR_MEDIA, CASES = window.MR_CASES, CATS = window.MR_CATEGORIES;
  const live = document.documentElement.classList.contains('live') && window.gsap && window.ScrollTrigger;
  if (!live) document.documentElement.className = 'still';
  else gsap.registerPlugin(ScrollTrigger);

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const span = (v, a, b) => clamp((v - a) / (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const inOut = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
  const out = (t) => 1 - (1 - t) ** 3;

  const file = (key, end) => `assets/w/${key}${end}`;
  const src = (key, size) => file(key, `-${size}.webp`);
  const ratio = (key) => MEDIA[key][0] / MEDIA[key][1];
  const isVideo = (key) => !!MEDIA[key][2];
  const piecesOf = (folder) => Object.keys(MEDIA).filter((k) => k.startsWith(folder + '/'));
  const el = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  };

  CASES.forEach((c) => {
    c.pieces = c.groups.flatMap(([, folder]) => piecesOf(folder));
    c.cover = c.cover || c.pieces[0];
  });
  const caseOfPiece = (key) => CASES.find((c) => c.pieces.includes(key));

  /* ================= Peças, campanhas e índice ================= */
  function media(key, alt) {
    const [w, h] = MEDIA[key];
    const nodes = [el('img', { alt, width: w, height: h, loading: 'lazy', decoding: 'async', src: src(key, 's'), srcset: `${src(key, 's')} ${thumbWidth(w, h, 760)}w, ${src(key, 'l')} ${thumbWidth(w, h, isVideo(key) ? 1400 : 1700)}w`, sizes: '(max-width: 760px) 90vw, 45vw' })];
    if (isVideo(key) && live) {
      const v = el('video', { muted: true, loop: true, playsInline: true, preload: 'none' });
      v.dataset.src = file(key, '-p.mp4');
      v.setAttribute('aria-hidden', 'true');
      v.addEventListener('playing', () => v.classList.add('is-on'));
      nodes.push(v);
    }
    return nodes;
  }
  function thumbWidth(w, h, limit) { return Math.round(w * Math.min(1, limit / Math.max(w, h))); }

  function piece(tag, key, alt) {
    const node = el(tag, { className: 'piece' }, ...media(key, alt));
    node.style.setProperty('--r', ratio(key));
    return node;
  }

  const count = (n) => (n === 1 ? '1 peça' : `${n} peças`);

  $('#campaigns').append(...CASES.filter((c) => c.rows).map((c) => {
    const open = el('a', { className: 'btn', href: '#' + c.slug, textContent: 'Ver campanha' });
    open.setAttribute('aria-label', 'Ver campanha ' + c.title);
    const head = el('div', { className: 'campaign__head' },
      el('div', {}, el('h3', { textContent: c.title }), el('p', { textContent: `${c.groups.map((g) => g[0]).join(', ')}. ${count(c.pieces.length)}.` })), open);
    const rows = c.rows.map((keys) => el('div', { className: 'row' }, ...keys.map((key) => {
      const label = c.groups.find(([, f]) => key.startsWith(f + '/'))[0];
      const a = piece('a', key, `${c.title}: ${label}`);
      a.href = '#' + c.slug;
      a.dataset.piece = key;
      return a;
    })));
    return el('article', { className: 'campaign' }, head, ...rows);
  }));

  const grid = $('#grid');
  const tiles = CASES.map((c) => {
    const a = el('a', { className: 'tile', href: '#' + c.slug }, piece('div', c.cover, ''),
      el('strong', { textContent: c.title }), el('small', { textContent: c.cats.map((k) => CATS[k]).slice(0, 2).join(', ') }));
    a.dataset.piece = c.cover;
    a.style.setProperty('--r', ratio(c.cover));
    a.cats = c.cats;
    return a;
  });
  grid.append(...tiles);

  const filters = $('#filters');
  filters.append(...[['', 'Tudo'], ...Object.entries(CATS)].map(([id, name]) => {
    const n = CASES.filter((c) => !id || c.cats.includes(id)).length;
    const b = el('button', { type: 'button' }, name, el('span', { textContent: n }));
    b.dataset.id = id;
    b.setAttribute('aria-pressed', String(!id));
    return b;
  }));
  let filterId = '';
  function setFilter(id, animate = true) {
    if (id === filterId) return;
    filterId = id;
    $$('button', filters).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === id)));
    const apply = () => {
      grid.replaceChildren(...tiles.filter((t) => !id || t.cats.includes(id)));
      if (live) { gsap.set(tiles.map((t) => t.firstChild), { clearProps: 'clipPath' }); ScrollTrigger.refresh(); }
      $('#filterStatus').textContent = `${grid.children.length} projetos`;
    };
    if (animate && live && document.startViewTransition) {
      tiles.forEach((t, i) => { t.style.viewTransitionName = 't' + i; });
      const vt = document.startViewTransition(apply);
      vt.finished.finally(() => tiles.forEach((t) => { t.style.viewTransitionName = ''; }));
    } else apply();
    const on = $('[aria-pressed=true]', filters);
    filters.scrollTo({ left: on.offsetLeft - (filters.clientWidth - on.offsetWidth) / 2, behavior: live ? 'smooth' : 'auto' });
  }
  filters.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return;
    const stuck = $('#filterbar').getBoundingClientRect().top <= header.offsetHeight + 1 && grid.getBoundingClientRect().top < 0;
    setFilter(b.dataset.id, !stuck);
    if (stuck) $('#projetos').scrollIntoView({ behavior: 'instant' }); // a nova lista começa do início
  });
  $('#services').addEventListener('click', (e) => { const a = e.target.closest('a'); if (a) setFilter(a.dataset.filter, false); });

  // Prévias em vídeo tocam só quando estão na tela.
  const videoIO = new IntersectionObserver((entries) => entries.forEach(({ target: v, isIntersecting }) => {
    if (isIntersecting) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause();
  }), { threshold: 0.3 });
  $$('.piece video').forEach((v) => videoIO.observe(v));

  /* ================= Projeto aberto ================= */
  const dialog = $('#case'), body = $('#caseBody');
  let current = null, opener = null;

  function fill(c) {
    current = c;
    $('#caseTitle').textContent = c.title;
    body.replaceChildren(...c.groups.map(([label, folder]) => el('section', { className: 'case__group' },
      el('h3', { textContent: label }),
      el('div', { className: 'case__pieces' }, ...piecesOf(folder).map((key, i) => {
        const [w, h] = MEDIA[key];
        const node = isVideo(key)
          ? el('video', { controls: true, playsInline: true, preload: 'none', poster: src(key, 'l'), src: file(key, '.mp4') })
          : el('img', { src: src(key, 'l'), alt: `${c.title}: ${label}, peça ${i + 1}`, width: w, height: h, loading: 'lazy' });
        if (isVideo(key)) { node.setAttribute('controlslist', 'nodownload'); node.setAttribute('aria-label', `${c.title}: ${label}, vídeo ${i + 1}`); }
        node.dataset.key = key;
        node.style.setProperty('--r', w / h);
        node.style.setProperty('--max', Math.max(w, 420) + 'px');
        return node;
      })))));
    $('#casePos').textContent = `${CASES.indexOf(c) + 1} de ${CASES.length}`;
    $('#caseNext strong').textContent = CASES[(CASES.indexOf(c) + 1) % CASES.length].title;
  }
  const inCase = (key) => $(`[data-key="${key}"]`, body);

  function morph(from, change, to) {
    if (!live || !document.startViewTransition) { change(); return; }
    if (from) from.style.viewTransitionName = 'peca';
    let target;
    const vt = document.startViewTransition(() => {
      if (from) from.style.viewTransitionName = '';
      change();
      target = from && to();
      if (target) target.style.viewTransitionName = 'peca';
    });
    vt.finished.finally(() => { if (target) target.style.viewTransitionName = ''; });
  }
  const onScreen = (n) => { if (!n) return false; const r = n.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.width > 0; };

  function openCase(c, key, link) {
    opener = link || null;
    const from = link && link.dataset.piece ? (link.matches('.tile') ? link.firstChild : link) : null;
    morph(onScreen(from) ? from : null, () => {
      fill(c);
      if (!dialog.open) dialog.showModal();
      document.body.classList.add('lock');
      dialog.scrollTop = 0;
      const target = key && inCase(key);
      if (target && target !== $('[data-key]', body)) dialog.scrollTop = target.getBoundingClientRect().top - 120;
      $('#caseTitle').focus({ preventScroll: true });
    }, () => inCase(key));
  }
  function closeCase() {
    if (!dialog.open) return;
    const back = opener && opener.isConnected ? (opener.matches('.tile') ? opener.firstChild : opener) : null;
    const from = back && opener.dataset.piece && inCase(opener.dataset.piece);
    morph(onScreen(from) && onScreen(back) ? from : null, () => {
      dialog.close();
      body.replaceChildren();
      document.body.classList.remove('lock');
      if (opener) opener.focus({ preventScroll: true });
    }, () => back);
    current = null;
  }

  // O endereço (#projeto) é a fonte da verdade: dá para compartilhar e o "voltar" do navegador fecha.
  let pendingLink = null, pushed = false;
  function route() {
    const c = CASES.find((x) => '#' + x.slug === location.hash);
    if (c && c !== current) {
      const link = pendingLink;
      pendingLink = null;
      openCase(c, link ? link.dataset.piece : null, link || (dialog.open ? opener : null));
    } else if (!c) closeCase();
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (!CASES.some((c) => '#' + c.slug === a.getAttribute('href'))) return;
    e.preventDefault();
    pendingLink = a;
    pushed = true;
    history.pushState(null, '', a.getAttribute('href'));
    route();
  });
  function leave() {
    if (pushed) { pushed = false; history.back(); } else { history.replaceState(null, '', location.pathname + location.search); route(); }
  }
  $('#caseClose').addEventListener('click', leave);
  dialog.addEventListener('cancel', (e) => { e.preventDefault(); leave(); });
  const step = (by) => {
    history.replaceState(null, '', '#' + CASES[(CASES.indexOf(current) + by + CASES.length) % CASES.length].slug);
    route();
  };
  $('#caseNext').addEventListener('click', () => step(1));
  $('#caseSkip').addEventListener('click', () => step(1));
  $('#casePrev').addEventListener('click', () => step(-1));
  dialog.addEventListener('keydown', (e) => {
    if (e.target.closest('video')) return;
    if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1);
  });
  addEventListener('popstate', route);
  if (CASES.some((c) => '#' + c.slug === location.hash)) route();

  /* ================= Menu, formulário ================= */
  const header = $('#header'), nav = $('#nav'), menuBtn = $('#menuBtn');
  function menu(open) {
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('lock', open);
    $$('main, footer').forEach((n) => { n.inert = open; });
  }
  menuBtn.addEventListener('click', () => menu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (e) => { if (e.target.closest('a') && nav.classList.contains('is-open')) menu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('is-open')) { menu(false); menuBtn.focus(); } });
  matchMedia('(min-width: 861px)').addEventListener('change', (e) => { if (e.matches && nav.classList.contains('is-open')) menu(false); });

  const sectionIO = new IntersectionObserver((entries) => entries.forEach((en) => {
    const link = $(`a[href="#${en.target.id}"]`, nav);
    if (en.isIntersecting) link.setAttribute('aria-current', 'true'); else link.removeAttribute('aria-current');
  }), { rootMargin: '-50% 0px -50% 0px' });
  $$('main > .section').forEach((s) => sectionIO.observe(s));

  $('#form').addEventListener('submit', (e) => {
    e.preventDefault();
    const d = new FormData(e.target);
    const text = `Nome: ${d.get('name')}\nE-mail: ${d.get('email')}\nEmpresa/Marca: ${d.get('company')}\nTipo de projeto: ${d.get('type')}\n\n${d.get('message')}`;
    $('#formStatus').textContent = 'A mensagem foi aberta no seu aplicativo de e-mail. Se nada abriu, escreva para matheus.r.c.2000@gmail.com.';
    location.href = `mailto:matheus.r.c.2000@gmail.com?subject=${encodeURIComponent('Novo projeto — ' + d.get('name'))}&body=${encodeURIComponent(text)}`;
  });

  // Mesma proteção leve do site anterior contra salvar/arrastar peças.
  ['contextmenu', 'dragstart'].forEach((type) => document.addEventListener(type, (e) => {
    if (e.target.closest('.piece, .case__pieces, .kv__frame')) e.preventDefault();
  }));

  const paintHeader = () => {
    header.classList.toggle('has-brand', scrollY > innerHeight * 0.9);
    header.classList.toggle('is-solid', scrollY > (live ? $('#top').offsetHeight - header.offsetHeight : 20));
  };
  // Desce: o header sai. Sobe (ou recebe foco): volta.
  let lastY = scrollY;
  const showHeader = (on) => {
    header.classList.toggle('is-away', !on);
    document.body.classList.toggle('header-on', on);
  };
  showHeader(true);
  header.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) showHeader(true); });
  addEventListener('scroll', () => {
    const y = scrollY;
    if (nav.classList.contains('is-open')) return;
    if (y < 60) showHeader(true);
    else if (Math.abs(y - lastY) > 6) showHeader(y < lastY);
    lastY = y;
  }, { passive: true });

  // Saltos longos (como pular a abertura) cortam em fusão em vez de rolar a página inteira.
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (e.defaultPrevented || !live || !a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const target = $(a.getAttribute('href'));
    if (!target || Math.abs(target.getBoundingClientRect().top) < innerHeight * 2.5) return;
    e.preventDefault();
    const jump = () => { target.scrollIntoView({ behavior: 'instant' }); lastY = scrollY; showHeader(true); paintHeader(); };
    if (document.startViewTransition) document.startViewTransition(jump); else jump();
    history.replaceState(null, '', a.getAttribute('href'));
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
  });
  addEventListener('scroll', paintHeader, { passive: true });
  paintHeader();

  /* ================= Processo: o símbolo se completa ================= */
  // Partes do traçado original por etapa: contorno, cachos, rosto inteiro e, no ajuste fino, o brinco.
  // Pele, testa, lentes e dentes são peças separadas no vetor: entram sempre juntas, na mesma cor.
  const STEP_OF = (i) => (i === 19 ? 0 : i === 23 ? 3 : [13, 15, 16, 21, 22].includes(i) ? 2 : 1);
  const mascot = $('#mascot');
  const mascotPaths = LOGO.parts.slice(0, 24).map(([x, y, d]) => {
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('transform', `matrix(1 0 0 -1 ${x} ${y})`);
    p.setAttribute('d', d);
    mascot.append(p);
    return p;
  });
  if (!live) return;

  const steps = $$('#steps li');
  function setStep(n) {
    steps.forEach((s, i) => s.classList.toggle('is-on', i === n));
    mascotPaths.forEach((p, i) => { p.style.opacity = STEP_OF(i) <= n ? 1 : 0; });
  }
  setStep(0);
  steps.forEach((s, i) => ScrollTrigger.create({ trigger: s, start: 'top 60%', end: 'bottom 60%', onToggle: (t) => t.isActive && setStep(i) }));

  /* ================= Entradas ================= */
  const inView = (() => { // cubic-bezier(.18,0,.15,1), a curva de entrada da marca
    const b = (t, p1, p2) => 3 * (1 - t) ** 2 * t * p1 + 3 * (1 - t) * t * t * p2 + t ** 3;
    return (x) => { let lo = 0, hi = 1, t = x; for (let i = 0; i < 20; i++) { t = (lo + hi) / 2; if (b(t, 0.18, 0.15) < x) lo = t; else hi = t; } return x <= 0 ? 0 : x >= 1 ? 1 : b(t, 0, 1); };
  })();

  $$('[data-lines]').forEach((h) => {
    const words = h.textContent.trim().split(/\s+/);
    h.replaceChildren(el('span', { className: 'line' }, el('span', { textContent: words.join(' ') })));
    gsap.from($('.line > span', h), { yPercent: 105, duration: 1, ease: inView, scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
  });
  const reveal = (nodes) => gsap.fromTo(nodes, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.95, ease: 'power3.out', stagger: 0.07, clearProps: 'clipPath' });
  $$('.row').forEach((r) => {
    gsap.set(r.children, { clipPath: 'inset(100% 0% 0% 0%)' });
    ScrollTrigger.create({ trigger: r, start: 'top 85%', once: true, onEnter: () => reveal(r.children) });
  });
  gsap.set(tiles.map((t) => t.firstChild), { clipPath: 'inset(100% 0% 0% 0%)' });
  ScrollTrigger.batch(tiles, { start: 'top 92%', once: true, onEnter: (b) => reveal(b.map((t) => t.firstChild)) });
  $$('[data-reveal]').forEach((n) => {
    gsap.set(n, { clipPath: 'inset(100% 0% 0% 0%)' });
    ScrollTrigger.create({ trigger: n, start: 'top 80%', once: true, onEnter: () => reveal(n) });
  });

  /* ================= Serviços: prévia que acompanha o ponteiro ================= */
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const peek = $('#peek'), list = $('#services');
    const toX = gsap.quickTo(peek, 'x', { duration: 0.6, ease: 'power3' }), toY = gsap.quickTo(peek, 'y', { duration: 0.6, ease: 'power3' });
    const imgs = new Map($$('a', list).map((a) => {
      const key = a.dataset.piece, r = ratio(key), w = Math.sqrt(90000 * r);
      const img = el('img', { alt: '', loading: 'lazy', src: src(key, 's') });
      img.style.width = w + 'px';
      img.style.height = w / r + 'px';
      peek.append(img);
      return [a, img];
    }));
    let inside = false;
    list.addEventListener('pointermove', (e) => {
      const x = Math.min(e.clientX + 230, innerWidth - 220), y = clamp(e.clientY, 190, innerHeight - 190);
      if (!inside) { inside = true; gsap.set(peek, { x, y, visibility: 'visible' }); }
      toX(x); toY(y);
    });
    list.addEventListener('pointerover', (e) => { const a = e.target.closest('a'); imgs.forEach((img, k) => img.classList.toggle('is-on', k === a)); });
    list.addEventListener('pointerleave', () => { inside = false; imgs.forEach((img) => img.classList.remove('is-on')); });
  }

  /* ================= Abertura =================
     Uma câmera só, em linha reta: logo → dentro dos cachos → peças → key visual.
     Com a câmera em zero, o logo é o vetor original, sem nenhuma alteração.   */
  const stage = $('#top'), canvas = $('#canvas'), ctx = canvas.getContext('2d');
  const phrase = $('#phrase'), foot = $('#foot'), kv = $('#kv'), frame = $('#kvFrame'), bar = $('#kvBar');
  const kvLayers = [...frame.children], kvSteps = [...$('#kvSteps').children], kvVideo = kvLayers[2];
  const FOCUS = [76.3, 34.7]; // ponto escuro no meio dos cachos
  const T = { dive: 1.5, tunnel: [1.1, 3.6], phrase: [1.3, 2.2], phraseOut: [2.75, 3.05], frame: [3.7, 4.0], morphs: [[4.1, 4.8], [5.2, 6.0]], end: 6.4 };

  const phraseText = el('p', { className: 'vh', textContent: phrase.textContent }); // leitores de tela recebem a frase inteira
  phrase.before(phraseText);
  phrase.ariaHidden = 'true';
  phrase.replaceChildren(...phrase.textContent.split(' ').flatMap((w) => [el('span', { className: 'w' }, el('span', { textContent: w })), ' ']));
  const words = $$('.w > span', phrase);

  const parts = LOGO.parts.map(([x, y, d], i) => ({ x, y, i, path: new Path2D(d) }));
  // Profundidade: assinatura na frente, depois rosto, contorno e cachos; o cacho central é o último.
  const measure = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  measure.style.cssText = 'position:absolute;visibility:hidden;width:0;height:0';
  document.body.append(measure);
  parts.forEach((p) => {
    const node = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    node.setAttribute('d', LOGO.parts[p.i][2]);
    measure.append(node);
    const b = node.getBBox();
    const cx = p.x + b.x + b.width / 2, cy = p.y - b.y - b.height / 2;
    const far = Math.hypot(cx - FOCUS[0], cy - FOCUS[1]);
    p.z = p.i > 23 ? 0.52 : [13, 15, 21].includes(p.i) ? 0.68 : [16, 22, 23].includes(p.i) ? 0.7 : p.i === 19 ? 0.78 : p.i === 11 ? 1 : 0.98 - clamp(far / 60) * 0.18;
  });
  measure.remove();
  parts.sort((a, b) => a.z - b.z).reverse();

  const STEP = 0.44; // distância entre peças no túnel
  const flying = window.MR_TUNNEL.map((key, i) => {
    const img = new Image();
    img.decoding = 'async';
    img.src = src(key, 's');
    img.onload = () => { dirty = true; };
    const angle = i * 2.399963 + 0.5; // ângulo áureo: nunca duas peças seguidas do mesmo lado
    return { img, r: ratio(key), z: 1.7 + i * STEP, ax: Math.cos(angle), ay: Math.sin(angle) };
  });
  const TRAVEL = 1.7 + flying.length * STEP + 0.6;

  let W = 0, H = 0, dpr = 1, S = 1, ox = 0, oy = 0, rects = [], text = { w: 0, h: 0 }, dirty = true, shown = true;
  const cam = { intro: 0, p: 0 };

  function resize() {
    W = canvas.clientWidth; H = canvas.clientHeight;
    dpr = Math.min(devicePixelRatio || 1, W < 760 ? 2 : 1.5);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    S = Math.min((W * (W < 760 ? 0.98 : 0.72)) / LOGO.w, (H * 0.74) / LOGO.h);
    ox = (W - LOGO.w * S) / 2; oy = (H - LOGO.h * S) / 2;
    // A peça ocupa o espaço livre entre o menu e a legenda, em qualquer tela.
    text = { w: phrase.offsetWidth, h: phrase.offsetHeight };
    const top = header.offsetHeight, free = H - top - bar.offsetHeight - 56;
    frame.style.top = top + free / 2 + 'px';
    const maxW = W * (W < 760 ? 0.9 : 0.86), maxH = Math.min(free, H * 0.66);
    rects = [1012 / 1800, 1080 / 1440, 1920 / 768].map((r) => { const h = Math.min(maxH, maxW / r); return [h * r, h]; });
    kvLayers.forEach((layer, i) => { layer.style.width = rects[i][0] + 'px'; layer.style.height = rects[i][1] + 'px'; });
    dirty = true;
  }

  function drawLogo(p) {
    const c = p > 0 ? 1.0 * (1 - (1 - p) ** 1.7) : -(1 - cam.intro) * 1.5;
    const fx = ox + FOCUS[0] * S, fy = oy + FOCUS[1] * S;
    const t = inOut(clamp(p * 1.25));
    const px = mix(fx, W / 2, t), py = mix(fy, H / 2, t); // o ponto de fuga vai para o centro da tela
    for (const part of parts) {
      const gap = part.z - c;
      if (gap <= 0.02) continue;
      const s = part.z / gap;
      const alpha = (p > 0 ? 1 - span(s, 7, 22) : span(cam.intro, (1 - part.z) * 0.5, (1 - part.z) * 0.5 + 0.35));
      if (alpha <= 0) continue;
      const k = S * s * dpr;
      ctx.globalAlpha = alpha;
      ctx.setTransform(k, 0, 0, -k, (px + (part.x - FOCUS[0]) * S * s) * dpr, (py + (part.y - FOCUS[1]) * S * s) * dpr);
      ctx.fill(part.path);
    }
  }

  function drawTunnel(z, reading) {
    const base = Math.min(W, H) * (W < 760 ? 0.62 : 0.56);
    for (let i = flying.length - 1; i >= 0; i--) {
      const f = flying[i], gap = f.z - z;
      if (gap <= 0.16 || gap > 5 || !f.img.complete || !f.img.naturalWidth) continue;
      const s = 1 / gap, w = base * Math.sqrt(f.r) * s, h = w / f.r;
      const x = W / 2 + f.ax * (W * 0.56 + base * 0.3) * s, y = H / 2 + f.ay * (H * 0.54 + base * 0.3) * s;
      if (x + w / 2 < 0 || x - w / 2 > W || y + h / 2 < 0 || y - h / 2 > H) continue;
      // Enquanto há texto para ler, a peça que passa atrás dele escurece.
      const overX = Math.min(x + w / 2, W / 2 + text.w / 2) - Math.max(x - w / 2, W / 2 - text.w / 2);
      const overY = Math.min(y + h / 2, H / 2 + text.h / 2) - Math.max(y - h / 2, H / 2 - text.h / 2);
      const behind = clamp(Math.min(overX, overY) / 50 + 0.5) * reading;
      ctx.globalAlpha = (1 - span(gap, 1.5, 4)) ** 1.4 * (1 - 0.6 * behind);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.drawImage(f.img, x - w / 2, y - h / 2, w, h);
    }
  }

  function render() {
    const v = cam.p;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#fff';
    const tp = span(v, ...T.tunnel);
    const z = TRAVEL * (1 - (1 - tp) ** 1.5) - (1 - span(v, 0.7, T.tunnel[0])) * 1.2;
    if (v > 0.7 && tp < 1) drawTunnel(z, span(v, T.phrase[0], T.phrase[0] + 0.3) * (1 - span(v, ...T.phraseOut)));
    if (v < T.dive) drawLogo(span(v, 0, T.dive));
    ctx.globalAlpha = 1;

    foot.style.opacity = cam.intro >= 1 ? 1 - span(v, 0.02, 0.2) : span(cam.intro, 0.8, 1);
    foot.style.visibility = v > 0.2 ? 'hidden' : '';

    const [a, b] = T.phrase, leaving = span(v, ...T.phraseOut), n = words.length;
    phrase.style.visibility = v > a && leaving < 1 ? 'visible' : 'hidden';
    words.forEach((w, i) => {
      const s0 = a + ((b - a) * 0.72 * i) / n;
      const inn = out(span(v, s0, s0 + (b - a) * 0.28));
      w.style.transform = `translateY(${(1 - inn) * 110 - leaving ** 2 * 150}%)`;
    });

    const near = 1 / (1 + (TRAVEL * 0.8) * (1 - tp) ** 1.5);
    const kvOn = v > 2.95;
    kv.style.visibility = kvOn ? 'visible' : 'hidden';
    if (kvOn) {
      const m = T.morphs.map((r) => inOut(span(v, ...r)));
      frame.style.transform = `translate(-50%, -50%) scale(${near})`;
      frame.style.opacity = span(v, 2.95, 3.2);
      // Cada formato entra no tamanho e na proporção reais, abrindo do centro como uma cortina.
      // O anterior só se recolhe até a altura do novo: nada é esticado nem sobreposto em transparência.
      kvLayers.forEach((layer, i) => {
        const [, h] = rects[i], enter = i ? m[i - 1] : 1, leave = m[i] || 0;
        const trim = leave && Math.max(0, (h - rects[i + 1][1]) / 2) * leave;
        layer.style.visibility = enter > 0 && leave < 1 ? '' : 'hidden';
        layer.style.clipPath = `inset(${trim}px ${(1 - enter) * 50}%)`;
      });
      bar.style.opacity = span(v, ...T.frame);
      frame.style.width = rects[2][0] + 'px'; frame.style.height = rects[0][1] + 'px';
      const active = m[1] > 0.5 ? 2 : m[0] > 0.5 ? 1 : 0;
      kvSteps.forEach((s, i) => s.classList.toggle('is-on', i === active));
      if (m[1] > 0.05 && shown) { if (kvVideo.paused) kvVideo.play().catch(() => {}); } else if (!kvVideo.paused) kvVideo.pause();
    }
  }

  const intro = gsap.to(cam, { intro: 1, duration: 1.7, ease: inView, paused: true, onUpdate: () => { dirty = true; } });
  gsap.timeline({ scrollTrigger: { trigger: stage, start: 'top top', end: 'bottom bottom', scrub: 0.7 }, defaults: { ease: 'none' } })
    .to(cam, { p: T.end, duration: 1, onUpdate: () => { dirty = true; } });

  ScrollTrigger.create({ trigger: stage, start: 'top top', end: 'bottom top', onToggle: (t) => { shown = t.isActive; if (!shown) kvVideo.pause(); dirty = true; } });
  gsap.ticker.add(() => { if (dirty && shown) { dirty = false; render(); } });
  new ResizeObserver(() => { resize(); }).observe(canvas);
  resize();
  if (scrollY > 40) intro.progress(1); else intro.play();
  addEventListener('load', () => ScrollTrigger.refresh());
  document.fonts.ready.then(() => { resize(); ScrollTrigger.refresh(); });
})();
