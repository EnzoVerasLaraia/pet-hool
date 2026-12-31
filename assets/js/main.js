/* Pet Hool: GSAP + ScrollTrigger, Lenis como único scroll suave */
(() => {
  const WHATS = '5561999645252';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const calm = !document.documentElement.classList.contains('anim');
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  /* Scroll suave */
  let lenis = null;
  if (!calm && fine) {
    lenis = new Lenis({ lerp: 0.09 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  /* Menu */
  const nav = $('#nav'), menu = $('#menu'), mbtn = $('.menu-btn');
  const setMenu = open => {
    menu.classList.toggle('open', open); nav.classList.toggle('menu', open);
    mbtn.setAttribute('aria-expanded', open); mbtn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    ['#conteudo', '.foot', '.fab'].forEach(s => { $(s).inert = open; });
    lenis && (open ? lenis.stop() : lenis.start());
    document.body.style.overflow = open ? 'hidden' : '';
  };
  mbtn.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); mbtn.focus(); } });
  matchMedia('(min-width:901px)').addEventListener('change', () => setMenu(false));
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'), t = $(id); if (!t) return;
    setMenu(false);
    if (id === '#conteudo') return;
    e.preventDefault();
    const y = id === '#topo' ? 0 : (t.closest('.pin-spacer') || t).getBoundingClientRect().top + scrollY;
    lenis ? lenis.scrollTo(y, { duration: 1.2 }) : scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' });
    history.replaceState(null, '', id);
  }));

  /* Barra e botão flutuante */
  let last = 0;
  const book = $('#agendar'), fab = $('.fab'), foot = $('.foot'), paineis = $('.serv-list');
  const onScroll = () => {
    const y = scrollY, h = innerHeight;
    nav.classList.toggle('on', y > h * 0.5);
    if (Math.abs(y - last) > 6) { nav.classList.toggle('up', y > last && y > h * 0.5); last = y; }
    const b = book.getBoundingClientRect(), s = paineis.getBoundingClientRect(), f = foot.getBoundingClientRect();
    fab.classList.toggle('on', y > h * 0.9 && !(b.top < h * 0.7 && b.bottom > h * 0.3) && !(s.top < h * 0.7 && s.bottom > h * 0.5) && f.top > h * 0.8);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* Patinhas que saltam de um ponto: carinho, cliques nos cães e envio do recado */
  const CORES = ['#f26411', '#17833a', '#ffffff', '#0b2913'];
  const patas = (x, y, n = 14) => {
    if (calm) return;
    for (let i = 0; i < n; i++) {
      const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), u = document.createElementNS('http://www.w3.org/2000/svg', 'use');
      u.setAttribute('href', '#paw-print-fill'); s.append(u); s.setAttribute('class', 'pata'); s.setAttribute('aria-hidden', 'true'); s.style.color = CORES[i % 4];
      document.body.append(s);
      const a = -Math.PI / 2 + gsap.utils.random(-1.2, 1.2), f = gsap.utils.random(120, 340), up = Math.sin(a) * f, k = gsap.utils.random(0.6, 1.5);
      gsap.set(s, { x: x - 19, y: y - 19, scale: 0, rotation: gsap.utils.random(-60, 60) });
      gsap.timeline({ onComplete: () => s.remove() })
        .to(s, { scale: k, duration: 0.2, ease: 'back.out(2)' }, 0)
        .to(s, { x: `+=${Math.cos(a) * f * 1.3}`, rotation: `+=${gsap.utils.random(-220, 220)}`, duration: 1.2, ease: 'power1.out' }, 0)
        .to(s, { y: `+=${up}`, duration: 0.45, ease: 'power2.out' }, 0)
        .to(s, { y: `+=${-up + 220}`, duration: 0.75, ease: 'power2.in' }, 0.45)
        .to(s, { scale: 0, duration: 0.25 }, 0.95);
    }
  };

  /* Bolhas de sabão: sobem, fogem do ponteiro e estouram ao toque. Só rodam na tela. */
  const bolhas = (cv, qtd, nitidez) => {
    const area = cv.parentElement, g = cv.getContext('2d'); let W = 0, H = 0, on = false, gotas = [];
    const rnd = gsap.utils.random;
    const nova = (b, init) => Object.assign(b, { r: rnd(0.012, 0.042) * Math.min(Math.max(W, 700), 1500), x: rnd(0, W), y: init ? rnd(0, H) : H + 80, v: rnd(0.5, 1.4), f: rnd(0, 6.3), s: 0 });
    let bs = [];
    const size = () => { const d = Math.min(devicePixelRatio || 1, nitidez); W = area.clientWidth; H = area.clientHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); };
    new ResizeObserver(() => { size(); if (!bs.length) bs = Array.from({ length: W < 700 ? Math.ceil(qtd * 0.6) : qtd }, () => nova({}, true)); }).observe(area);
    const estoura = b => { for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; gotas.push({ x: b.x + Math.cos(a) * b.r, y: b.y + Math.sin(a) * b.r, vx: Math.cos(a) * 4, vy: Math.sin(a) * 4 - 1, r: b.r * 0.16 + 1.5 }); } nova(b); };
    const desenha = (t, dt) => {
      if (cv.dataset.off) return;
      const k = Math.min(dt / 16.7, 3); g.clearRect(0, 0, W, H); g.strokeStyle = g.fillStyle = '#fff'; g.lineCap = 'round';
      for (const b of bs) {
        b.y -= b.v * k; b.s = Math.min(1, b.s + 0.04 * k); if (b.y < -b.r * 2) nova(b);
        const x = b.x + Math.sin(t * 0.9 + b.f) * 16, r = b.r * b.s, w = Math.sin(t * 2.4 + b.f) * 0.04;
        g.lineWidth = Math.max(2.5, r * 0.09);
        g.beginPath(); g.ellipse(x, b.y, r * (1 + w), r * (1 - w), 0, 0, 6.284); g.stroke();
        g.lineWidth = Math.max(3, r * 0.15); g.beginPath(); g.arc(x, b.y, r * 0.66, 3.5, 4.5); g.stroke();
        g.beginPath(); g.arc(x + r * 0.34, b.y + r * 0.36, r * 0.1, 0, 6.284); g.fill();
      }
      gotas = gotas.filter(p => (p.r -= 0.16 * k) > 0);
      for (const p of gotas) { p.x += p.vx * k; p.y += p.vy * k; p.vy += 0.18 * k; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.284); g.fill(); }
    };
    new IntersectionObserver(([e]) => { if (e.isIntersecting === on) return; on = e.isIntersecting; on ? gsap.ticker.add(desenha) : gsap.ticker.remove(desenha); }).observe(area);
    const toca = e => { const q = cv.getBoundingClientRect(), z = W / q.width || 1, x = (e.clientX - q.left) * z, y = (e.clientY - q.top) * z; for (const b of bs) if (b.s > 0.5 && Math.hypot(x - b.x, y - b.y) < b.r + 16) estoura(b); };
    area.addEventListener('pointermove', toca, { passive: true }); area.addEventListener('pointerdown', toca, { passive: true });
  };
  if (!calm) { bolhas($('.hero .bolhas'), 16, 1.5); bolhas($('.panel .bolhas'), 14, 1); }

  /* Olhos que seguem o ponteiro. No toque, seguem o último toque e o scroll. */
  const eyes = $$('.mark .pupil, .foot-face .pupil').map(el => ({
    el, svg: el.ownerSVGElement, cx: +el.dataset.cx, cy: +el.dataset.cy, r: +el.dataset.r
  }));
  const look = (px, py) => {
    for (const e of eyes) {
      const m = e.svg.getScreenCTM(); if (!m) continue;
      const box = e.svg.getBoundingClientRect(); if (box.bottom < -50 || box.top > innerHeight + 50) continue;
      const sx = m.a * e.cx + m.e, sy = m.d * e.cy + m.f;
      const dx = px - sx, dy = py - sy, d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 160) * e.r;
      gsap.to(e.el, { attr: { cx: e.cx + dx / d * k, cy: e.cy + dy / d * k }, duration: 0.35, ease: 'power3.out', overwrite: 'auto' });
    }
  };
  if (!calm) {
    let q = null;
    const track = e => { if (!q) requestAnimationFrame(() => { look(q.x, q.y); q = null; }); q = { x: e.clientX, y: e.clientY }; };
    addEventListener('pointermove', track, { passive: true });
    addEventListener('pointerdown', track, { passive: true });
    if (!fine) {
      const idle = [[0.2, 0.9], [0.8, 0.75], [0.5, 1], [0.1, 0.3]]; let n = 0;
      setInterval(() => { if (!document.hidden) { const p = idle[n++ % 4]; look(innerWidth * p[0], innerHeight * p[1]); } }, 2200);
    }
    const blink = () => {
      if (!document.hidden) gsap.to('.mark .lid, .foot-face .lid', { transformOrigin: '50% 50%', scaleY: 0.08, duration: 0.08, yoyo: true, repeat: 1, ease: 'power1.in' });
      gsap.delayedCall(gsap.utils.random(2.8, 6), blink);
    };
    gsap.delayedCall(2.6, blink);
  }

  /* Carinho no rosto do rodapé */
  const face = $('.foot-face');
  face.addEventListener('click', () => {
    if (calm) return;
    const q = face.getBoundingClientRect(); patas(q.left + q.width / 2, q.top + q.height * 0.7, 22);
    gsap.timeline()
      .to($$('.lid', face), { transformOrigin: '50% 50%', scaleY: 0.08, duration: 0.12 })
      .fromTo($('.tongue', face), { scaleY: 1, transformOrigin: '50% 0%' }, { scaleY: 1.5, duration: 0.18, yoyo: true, repeat: 5, ease: 'sine.inOut' }, 0)
      .fromTo($('svg', face), { rotation: 0 }, { keyframes: { rotation: [0, -5, 5, -4, 3, 0] }, duration: 1, transformOrigin: '50% 100%' }, 0)
      .to($$('.lid', face), { scaleY: 1, duration: 0.2, ease: 'back.out(3)' });
  });

  /* Títulos palavra por palavra, com o texto inteiro preservado para leitores de tela */
  let varalST = null;
  const split = h => {
    const full = h.textContent.replace(/\s+/g, ' ').trim();
    const walk = n => { [...n.childNodes].forEach(c => {
      if (c.nodeType === 3) {
        const f = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(p => { if (!p) return; if (/^\s+$/.test(p)) f.append(' '); else { const s = document.createElement('span'); s.className = 'w'; s.textContent = p; f.append(s); } });
        c.replaceWith(f);
      } else walk(c);
    }); };
    const vis = document.createElement('span'); vis.setAttribute('aria-hidden', 'true');
    vis.append(...h.childNodes); walk(vis);
    const sr = document.createElement('span'); sr.className = 'sr'; sr.textContent = full;
    h.append(sr, vis);
    return $$('.w', vis);
  };

  if (!calm) {
    /* Abertura, uma vez por visita: o cachorro acorda, sorri e a tela se abre pelo focinho */
    const root = document.documentElement, intro = $('.intro');
    let espera = 0;
    if (root.classList.contains('visto')) intro.remove();
    else {
      espera = 0.95; intro.style.animation = 'none';
      const f = $('.foot-face svg').cloneNode(true); intro.append(f);
      const ab = { r: 1 }, fim = () => { intro.remove(); root.classList.add('visto'); try { sessionStorage.setItem('hool', 1); } catch (e) {} };
      gsap.timeline({ onComplete: fim })
        .set($$('.lid', f), { transformOrigin: '50% 50%', scaleY: 0.08 })
        .from(f, { scale: 0.5, yPercent: 40, duration: 0.45, ease: 'back.out(1.8)' }, 0)
        .to($$('.lid', f), { scaleY: 1, duration: 0.22, ease: 'back.out(3)', stagger: 0.09 }, 0.4)
        .fromTo($('.tongue', f), { scaleY: 0, transformOrigin: '50% 0%' }, { scaleY: 1, duration: 0.3, ease: 'back.out(3)' }, 0.5)
        .to(ab, { r: 0, duration: 0.65, ease: 'power3.inOut', onUpdate: () => { intro.style.clipPath = `circle(${ab.r * 75}% at 50% 50%)`; } }, 0.9);
    }

    /* Entrada do hero: as letras caem, depois o contorno do adesivo cresce */
    const tl = gsap.timeline({ delay: espera, defaults: { ease: 'back.out(1.6)' } });
    tl.from('.mark .lt', { transformOrigin: '50% 100%', yPercent: 60, scale: 0.4, opacity: 0, duration: 0.7, stagger: 0.055 })
      .from('.hill', { yPercent: 40, duration: 0.9, ease: 'power3.out' }, 0.15)
      .fromTo('.mark-out', { autoAlpha: 0, '--sw': 0 }, { autoAlpha: 1, '--sw': 11, duration: 0.7, ease: 'back.out(3)' }, 0.95)
      .from('.hero-a, .hero-b', { y: 60, autoAlpha: 0, duration: 0.7, stagger: 0.1, ease: 'power3.out' }, 0.45)
      .from('.dog img', { yPercent: 110, scaleY: 0.7, rotation: i => [-14, 10, 16][i], autoAlpha: 0, duration: 0.8, stagger: 0.13 }, 0.4)
      .from('.mark .tongue', { transformOrigin: '50% 0%', scaleY: 0, duration: 0.5 }, 0.95);

    /* A pupila abre e vira a próxima cena */
    const stage = $('.stage'), iris = $('.iris'), pupil = $('.mark .pupil');
    stage.classList.add('pinned');
    const words = split($('#h-iris'));
    const o = { r: 0 };

    /* Convite para rolar: o anel mostra o progresso da cena */
    const cue = $('#cue'), bar = $('.cue-bar', cue);
    const cueTo = p => { bar.style.strokeDashoffset = 100 - p * 100; cue.classList.toggle('min', p > 0.06); cue.classList.toggle('end', p > 0.9); };
    cue.addEventListener('click', () => { const y = $('.serv').getBoundingClientRect().top + scrollY; lenis ? lenis.scrollTo(y, { duration: 3.2 }) : scrollTo({ top: y, behavior: 'smooth' }); });

    /* Profundidade: cada camada responde ao ponteiro em uma medida */
    if (fine) {
      const layers = $$('[data-depth]').map(el => ({ d: +el.dataset.depth, x: gsap.quickTo(el, 'x', { duration: 0.9, ease: 'power3' }), y: gsap.quickTo(el, 'y', { duration: 0.9, ease: 'power3' }) }));
      $('.hero').addEventListener('pointermove', e => { const px = e.clientX / innerWidth - 0.5, py = e.clientY / innerHeight - 0.5; layers.forEach(l => { l.x(-px * l.d * 2); l.y(-py * l.d * 0.8); }); }, { passive: true });
    }
    new IntersectionObserver(([e]) => $('.hero').classList.toggle('parado', !e.isIntersecting)).observe($('.hero'));
    /* Cães: pulam ao passar o mouse. Dá para arrastar e soltar, eles voltam. */
    $$('.dog').forEach(d => {
      const im = $('img', d); let busy = false, p = null;
      const hop = () => { if (busy || p || tl.isActive()) return; busy = true; gsap.timeline({ onComplete: () => { busy = false; } }).to(im, { scaleY: 0.92, scaleX: 1.04, duration: 0.1 }).to(im, { yPercent: -9, scaleY: 1.03, scaleX: 0.98, duration: 0.2, ease: 'power2.out' }).to(im, { yPercent: 0, scaleY: 1, scaleX: 1, duration: 0.4, ease: 'bounce.out' }); };
      d.addEventListener('pointerenter', hop);
      d.addEventListener('click', e => { if (d.dataset.solto) return; hop(); patas(e.clientX, e.clientY, 8); });
      if (!fine) return;
      d.addEventListener('pointerdown', e => { if (e.button || tl.isActive()) return; p = { x: e.clientX, y: e.clientY, l: e.clientX }; delete d.dataset.solto; d.setPointerCapture(e.pointerId); });
      d.addEventListener('pointermove', e => {
        if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y;
        if (Math.hypot(dx, dy) > 6) d.dataset.solto = 1;
        gsap.to(im, { x: dx, y: dy, rotation: gsap.utils.clamp(-22, 22, (e.clientX - p.l) * 1.6), duration: 0.25, ease: 'power3.out', overwrite: 'auto' }); p.l = e.clientX;
      });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => d.addEventListener(t, () => { if (!p) return; p = null; gsap.to(im, { x: 0, y: 0, rotation: 0, duration: 1.1, ease: 'elastic.out(1,.45)', overwrite: 'auto' }); }));
    });

    $$('[data-par]').forEach(el => gsap.fromTo(el, { y: -el.dataset.par }, { y: +el.dataset.par, ease: 'none', scrollTrigger: { trigger: el.closest('section'), start: 'top bottom', end: 'bottom top', scrub: 0.8 } }));
    $$('.curve').forEach(cv => gsap.from($$('.c0, .c1', cv), { y: i => 70 + i * 20, ease: 'none', scrollTrigger: { trigger: cv, start: 'top bottom', end: 'top 45%', scrub: 0.6 } }));
    let c = { x: 0, y: 0, max: 1 };
    const measure = () => {
      const s = stage.getBoundingClientRect(), svg = pupil.ownerSVGElement, b = svg.getBoundingClientRect(), v = svg.viewBox.baseVal, k = b.width / v.width;
      c.x = b.left - s.left + (291 - v.x) * k; c.y = b.top - s.top + (57 - v.y) * k;
      c.max = Math.hypot(Math.max(c.x, s.width - c.x), Math.max(c.y, s.height - c.y)) + 20;
    };
    const paint = () => { iris.style.visibility = o.r > 0.0005 ? 'visible' : 'hidden'; iris.style.clipPath = `circle(${o.r * c.max}px at ${c.x}px ${c.y}px)`; };
    measure();
    gsap.timeline({ scrollTrigger: { trigger: stage, start: 'top top', end: '+=170%', pin: true, scrub: 0.6, invalidateOnRefresh: true, onUpdate: s => cueTo(s.progress), onRefreshInit: () => { measure(); } } })
      .to(o, { r: 1, duration: 1, ease: 'power2.in', onUpdate: paint }, 0)
      .from(words, { scale: 0, rotation: 14, transformOrigin: '0% 100%', duration: 0.4, stagger: 0.05, ease: 'power2.out' }, 0.72)
      .from('.iris-fig', { yPercent: 140, rotation: 10, duration: 0.6, ease: 'power2.out' }, 0.95)
      .to({}, { duration: 0.35 });

    /* Faixas: correm sozinhas e aceleram com o scroll */
    $$('.fita-in').forEach((f, i) => {
      const p = f.firstElementChild; for (let k = 0; k < 3; k++) f.append(p.cloneNode(true));
      const t = gsap.fromTo(f, { xPercent: i ? -25 : 0 }, { xPercent: i ? 0 : -25, duration: 16, ease: 'none', repeat: -1, paused: true });
      const solta = gsap.quickTo(t, 'timeScale', { duration: 0.5 });
      ScrollTrigger.create({ trigger: '.fitas', start: 'top bottom', end: 'bottom top', onToggle: s => s.isActive ? t.play() : t.pause(), onUpdate: s => solta(1 + Math.min(7, Math.abs(s.getVelocity()) / 260)) });
      ScrollTrigger.addEventListener('scrollEnd', () => solta(1));
    });

    /* Painéis: o de baixo recua quando o próximo sobe. Coberto, ele sai de cena por inteiro (vídeo e bolhas param). */
    const itens = $$('.serv-item'), lista = $('.serv-list');
    /* fotos e vídeos ficam decodificados antes de chegar na seção, para não travar no meio da rolagem */
    new IntersectionObserver(([e], ob) => {
      if (!e.isIntersecting) return; ob.disconnect();
      $$('img', lista).forEach(im => { im.loading = 'eager'; im.decode().catch(() => {}); });
      $$('video', lista).forEach(v => { v.preload = 'auto'; });
    }, { rootMargin: '200% 0px' }).observe(lista);
    itens.forEach((it, i) => {
      const pn = $('.panel', it), topo = k => () => `top+=${k * it.offsetHeight} top`;
      const cobre = s => {
        pn.style.visibility = s ? 'hidden' : '';
        const v = $('video', pn), b = $('.bolhas', pn);
        if (v) { if (s) { v.dataset.off = 1; v.pause(); } else { delete v.dataset.off; v.play().catch(() => {}); } }
        if (b) { if (s) b.dataset.off = 1; else delete b.dataset.off; }
      };
      if (i < itens.length - 1) gsap.to(pn, { scale: 0.9, ease: 'none', scrollTrigger: { trigger: lista, start: topo(i), end: topo(i + 1), scrub: true, invalidateOnRefresh: true, onLeave: () => cobre(true), onEnterBack: () => cobre(false) } });
      gsap.timeline({ defaults: { ease: 'power3.out', duration: 0.8 }, scrollTrigger: { trigger: lista, start: () => `top+=${i * it.offsetHeight} 60%`, once: true } })
        .from($('h3', it), { y: 70 }, 0)
        .from($$('.serv-txt p, .serv-txt .btn', it), { y: 50, stagger: 0.07, clearProps: 'transform' }, 0.06)
        .from($('.serv-fig', it), { y: 90 }, 0)
        .from($('.selo .i', it), { scale: 0, rotation: -90, ease: 'back.out(1.8)' }, 0.25);
    });

    /* Varal preso: rolar a página puxa a corda */
    gsap.matchMedia().add('(min-width:901px) and (min-height:600px) and (hover:hover) and (pointer:fine)', () => {
      const v = $('#varal'), l = $('#line'), max = () => l.scrollWidth - l.clientWidth;
      v.classList.add('preso');
      varalST = ScrollTrigger.create({ trigger: v, start: 'top top', end: () => '+=' + max() * 1.15, pin: true, invalidateOnRefresh: true, onUpdate: s => { l.scrollLeft = s.progress * max(); } });
      return () => { varalST = null; v.classList.remove('preso'); };
    });


    $$('[data-words]').filter(h => h.id !== 'h-iris').forEach(h => {
      gsap.from(split(h), { yPercent: 60, rotation: 5, opacity: 0, duration: 0.7, ease: 'back.out(1.7)', stagger: 0.06, scrollTrigger: { trigger: h, start: 'top 85%', once: true } });
    });

    gsap.from('.foot-face', { yPercent: 45, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top 60%', end: 'bottom bottom', scrub: 0.6 } });
  }

  /* Vídeos só tocam quando estão na tela */
  const vis = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting }) => {
    if (isIntersecting && !v.dataset.off && !calm) v.play().catch(() => {}); else v.pause();
  }), { threshold: 0.2 });

  $$('.iris video, .serv video').forEach(v => vis.observe(v));



  /* Varal: as fotos balançam com a velocidade */
  (() => {
    const line = $('#line'); let sw = 0, v = 0, lx = 0, on = false, down = null;
    const step = () => {
      const dx = line.scrollLeft - lx; lx = line.scrollLeft;
      v += (-dx * 0.09 - sw * 0.06); v *= 0.9; sw = Math.max(-11, Math.min(11, sw + v));
      line.style.setProperty('--sw', sw.toFixed(2) + 'deg');
    };
    if (!calm) new IntersectionObserver(([e]) => { if (e.isIntersecting && !on) { on = true; v = 1.6; gsap.ticker.add(step); } else if (!e.isIntersecting && on) { on = false; gsap.ticker.remove(step); } }).observe(line);
    line.addEventListener('pointerdown', e => { if (!varalST && e.pointerType === 'mouse' && e.button === 0) { down = { x: e.clientX, s: line.scrollLeft }; line.classList.add('drag'); } });
    addEventListener('pointermove', e => { if (down) line.scrollLeft = down.s - (e.clientX - down.x) * 1.2; });
    ['pointerup', 'blur'].forEach(t => addEventListener(t, () => { down = null; line.classList.remove('drag'); }));
    /* Convite para arrastar e trilho com a patinha */
    const hint = $('#dragCue'), paw = $('#railPaw');
    const rail = () => { const m = line.scrollWidth - line.clientWidth; paw.style.left = (m > 0 ? line.scrollLeft / m * 100 : 0) + '%'; if (line.scrollLeft > 40) hint.classList.add('off'); };
    line.addEventListener('scroll', rail, { passive: true }); rail();
    $$('.varal-ctl button').forEach(b => b.addEventListener('click', () => {
      const d = +b.dataset.dir * line.clientWidth * 0.6;
      if (varalST) { const y = gsap.utils.clamp(varalST.start, varalST.end, scrollY + d * 1.15); lenis ? lenis.scrollTo(y, { duration: 0.9 }) : scrollTo(0, y); return; }
      line.scrollBy({ left: d, behavior: calm ? 'auto' : 'smooth' });
    }));
  })();

  /* Recado para o WhatsApp */
  const form = $('#bookForm'), dogImg = $('#msgDog'), tag = $('#msgTag'), out = $('#msgTxt');
  const DOGS = { pequeno: ['yorkshire', 62], 'médio': ['buldogue', 84], grande: ['golden', 100] };
  let porte = '', day = null;
  const WEEK = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
  const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const nice = d => `${WEEK[d.getDay()]}, ${d.getDate()} de ${MES[d.getMonth()]}`;
  const when = d => d ? `${d.getDay() === 6 ? 'no' : 'na'} ${nice(d)}` : 'em uma data a combinar';
  const parts = () => { const d = new FormData(form); return { s: d.get('servico'), n: d.get('nome').trim(), p: d.get('porte'), q: when(day) }; };
  const text = ({ s, n, p, q }) => ['Oi, Pet Hool! Quero agendar ', [s], ' para ', [n || 'meu pet'], ', de porte ', [p], ', ', [q], '.'];
  const write = () => {
    const v = parts();
    out.replaceChildren(...text(v).map(x => { if (typeof x === 'string') return x; const m = document.createElement('mark'); m.textContent = x[0]; return m; }));
    $('b', tag).textContent = v.n; tag.classList.toggle('on', !!v.n);
    if (v.p !== porte) {
      const first = !porte; porte = v.p; const [img, h] = DOGS[porte];
      $('#calDog').src = `assets/img/${img}-adesivo.webp`;
      dogImg.src = `assets/img/${img}-adesivo.webp`; dogImg.style.height = h + '%';
      if (!first && !calm) gsap.fromTo(dogImg, { yPercent: 40, scaleY: 0.6, opacity: 0 }, { yPercent: 0, scaleY: 1, opacity: 1, duration: 0.6, ease: 'back.out(1.9)', overwrite: true });
    }
  };
  form.addEventListener('input', write); write();

  /* Calendário: segunda a sábado, de hoje até 90 dias */
  (() => {
    const cal = $('#cal'), grid = $('#calD'), ok = $('#calOk'), btn = $('#dateBtn'), prev = $('#calPrev'), next = $('#calNext');
    const same = (a, b) => a && b && a.getTime() === b.getTime();
    const plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
    const first = d => new Date(d.getFullYear(), d.getMonth(), 1);
    let today, min, max, view, pick = null, focus = null;
    const clock = () => {
      const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
      today = new Date(+p.year, p.month - 1, +p.day);
      min = +p.hour >= 17 ? plus(today, 1) : today; /* depois de fechar, só a partir de amanhã */
      max = plus(today, 90);
    };
    const free = d => d >= min && d <= max && d.getDay() !== 0;
    const nextFree = (d, s = 1) => { let x = d; for (let i = 0; i < 95 && !free(x); i++) x = plus(x, s); return free(x) ? x : null; };
    const paint = move => {
      const y = view.getFullYear(), m = view.getMonth(), n = new Date(y, m + 1, 0).getDate();
      $('#calM').textContent = `${MES[m]} ${y}`;
      prev.disabled = view <= first(min); next.disabled = view >= first(max);
      if (!focus || focus.getMonth() !== m || focus.getFullYear() !== y) { const f = nextFree(view < min ? min : view); focus = f && f.getMonth() === m ? f : null; }
      grid.replaceChildren(...Array.from({ length: n }, (_, i) => {
        const d = new Date(y, m, i + 1), b = document.createElement('button');
        b.type = 'button'; b.textContent = i + 1; b.disabled = !free(d);
        b.setAttribute('aria-label', nice(d) + (same(d, today) ? ', hoje' : '')); b.setAttribute('aria-pressed', !!same(d, pick));
        b.tabIndex = same(d, focus) ? 0 : -1; b.classList.toggle('hoje', !!same(d, today));
        if (!i) b.style.gridColumnStart = d.getDay() + 1;
        b.addEventListener('click', () => { pick = focus = d; paint(true); });
        return b;
      }));
      ok.disabled = !pick; $('span', ok).textContent = pick ? `Usar ${nice(pick)}` : 'Escolha um dia';
      if (move) { const el = $('[tabindex="0"]', grid); el && el.focus(); }
    };
    const go = n => { view = new Date(view.getFullYear(), view.getMonth() + n, 1); paint(); };
    const save = d => {
      day = d; btn.classList.toggle('on', !!d);
      $('#dateTxt').textContent = d ? nice(d).replace(/^./, c => c.toUpperCase()) : 'A combinar na conversa';
      write(); cal.close();
    };
    prev.addEventListener('click', () => go(-1)); next.addEventListener('click', () => go(1));
    grid.addEventListener('keydown', e => {
      const s = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (!s || !focus) return;
      e.preventDefault(); const d = nextFree(plus(focus, s), Math.sign(s)); if (!d) return;
      focus = d; view = first(d); paint(true);
    });
    btn.addEventListener('click', () => {
      clock(); if (day && !free(day)) day = null;
      pick = day; focus = pick; view = first(pick || nextFree(min)); paint();
      lenis && lenis.stop(); cal.showModal(); const el = $('[tabindex="0"]', grid); el && el.focus({ preventScroll: true });
      if (!calm) gsap.fromTo('#calDog', { yPercent: 60, scaleY: 0.5, opacity: 0 }, { yPercent: 0, scaleY: 1, opacity: 1, duration: 0.6, delay: 0.18, ease: 'back.out(1.9)', overwrite: true });
    });
    cal.addEventListener('close', () => { lenis && lenis.start(); });
    cal.addEventListener('click', e => { if (e.target === cal) cal.close(); });
    $('#calX').addEventListener('click', () => cal.close());
    $('#calSkip').addEventListener('click', () => save(null));
    ok.addEventListener('click', () => pick && save(pick));
  })();
  form.addEventListener('submit', e => {
    e.preventDefault();
    const q = $('.desk-msg .btn').getBoundingClientRect(); patas(q.left + q.width / 2, q.top, 20);
    open(`https://wa.me/${WHATS}?text=${encodeURIComponent(text(parts()).flat().join(''))}`, '_blank', 'noopener');
  });

  /* Aberto ou fechado, no horário de Brasília */
  (() => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
    const h = +p.hour, dom = p.weekday === 'Sun', el = $('#aberto'), sim = !dom && h >= 8 && h < 17;
    el.textContent = sim ? 'Aberto agora, até as 17h' : !dom && h < 8 ? 'Abre hoje às 8h' : dom || p.weekday !== 'Sat' ? 'Abre amanhã às 8h' : 'Abre segunda às 8h';
    el.classList.toggle('sim', sim); el.hidden = false;
  })();

  if (!calm) {
    gsap.from('.nota', { scale: 0, rotation: -120, duration: 0.9, ease: 'back.out(2)', scrollTrigger: { trigger: '.map', start: 'top 60%', once: true } });
    gsap.from('.desk', { y: 140, rotation: 2, ease: 'none', scrollTrigger: { trigger: '.desk', start: 'top bottom', end: 'top 45%', scrub: 0.6 } });
  }
  /* os pins acima mudam a altura da página: medir de cima para baixo */
  ScrollTrigger.sort();
  document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
  addEventListener('load', () => ScrollTrigger.refresh());
})();
