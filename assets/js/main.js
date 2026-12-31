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
    lenis = new Lenis({ lerp: 0.12 });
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
    const y = id === '#topo' ? 0 : t.getBoundingClientRect().top + scrollY;
    lenis ? lenis.scrollTo(y, { duration: 1.2 }) : scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' });
    history.replaceState(null, '', id);
  }));

  /* Barra e botão flutuante */
  let last = 0;
  const book = $('#agendar'), fab = $('.fab'), foot = $('.foot');
  const onScroll = () => {
    const y = scrollY, h = innerHeight;
    nav.classList.toggle('on', y > h * 0.5);
    if (Math.abs(y - last) > 6) { nav.classList.toggle('up', y > last && y > h * 0.5); last = y; }
    const b = book.getBoundingClientRect(), f = foot.getBoundingClientRect();
    fab.classList.toggle('on', y > h * 0.9 && !(b.top < h * 0.7 && b.bottom > h * 0.3) && f.top > h * 0.8);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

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
    gsap.timeline()
      .to($$('.lid', face), { transformOrigin: '50% 50%', scaleY: 0.08, duration: 0.12 })
      .fromTo($('.tongue', face), { scaleY: 1, transformOrigin: '50% 0%' }, { scaleY: 1.5, duration: 0.18, yoyo: true, repeat: 5, ease: 'sine.inOut' }, 0)
      .fromTo($('svg', face), { rotation: 0 }, { keyframes: { rotation: [0, -5, 5, -4, 3, 0] }, duration: 1, transformOrigin: '50% 100%' }, 0)
      .to($$('.lid', face), { scaleY: 1, duration: 0.2, ease: 'back.out(3)' });
  });

  /* Títulos palavra por palavra, com o texto inteiro preservado para leitores de tela */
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
    /* Entrada do hero */
    const tl = gsap.timeline({ defaults: { ease: 'back.out(1.6)' } });
    tl.from('.mark .lt', { transformOrigin: '50% 100%', yPercent: 60, scale: 0.4, opacity: 0, duration: 0.7, stagger: 0.055 })
      .from('.hill', { yPercent: 40, duration: 0.9, ease: 'power3.out' }, 0.15)
      .from('.hero-disc', { scale: 0.6, opacity: 0, duration: 1, ease: 'power3.out' }, 0)
      .from('.dog img', { yPercent: 70, scaleY: 0.7, opacity: 0, duration: 0.8, stagger: 0.13 }, 0.4)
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
    $$('.dog').forEach(d => {
      const im = $('img', d); let busy = false;
      const hop = () => { if (busy || tl.isActive()) return; busy = true; gsap.timeline({ onComplete: () => { busy = false; } }).to(im, { scaleY: 0.92, scaleX: 1.04, duration: 0.1 }).to(im, { yPercent: -9, scaleY: 1.03, scaleX: 0.98, duration: 0.2, ease: 'power2.out' }).to(im, { yPercent: 0, scaleY: 1, scaleX: 1, duration: 0.4, ease: 'bounce.out' }); };
      d.addEventListener('pointerenter', hop); d.addEventListener('click', hop);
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
      .from(words, { yPercent: 70, opacity: 0, rotation: 4, duration: 0.4, stagger: 0.05, ease: 'power2.out' }, 0.72)
      .from('.iris-fig', { yPercent: 25, opacity: 0, duration: 0.6, ease: 'power2.out' }, 0.95)
      .to({}, { duration: 0.35 });

    $$('[data-words]').filter(h => h.id !== 'h-iris').forEach(h => {
      gsap.from(split(h), { yPercent: 60, rotation: 5, opacity: 0, duration: 0.7, ease: 'back.out(1.7)', stagger: 0.06, scrollTrigger: { trigger: h, start: 'top 85%', once: true } });
    });

    gsap.from('.foot-face', { yPercent: 45, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top 60%', end: 'bottom bottom', scrub: 0.6 } });
  }

  /* Vídeos só tocam quando estão na tela */
  const vis = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting }) => {
    if (isIntersecting && !v.dataset.off && !calm) v.play().catch(() => {}); else v.pause();
  }), { threshold: 0.2 });

  $$('.iris video').forEach(v => vis.observe(v));

  /* Serviços: o ativo no centro, os outros girando ao redor */
  (() => {
    const stage = $('#servStage'), list = $('.serv-list', stage), items = $$('.serv-item', stage), N = items.length;
    let cur = 0, seen = false, down = null, moved = false;
    const tabs = items.map((it, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.title = $('h3', it).textContent.trim(); b.setAttribute('aria-label', b.title);
      b.append($('h3 .i', it).cloneNode(true)); b.addEventListener('click', () => show(i)); $('#servTabs').append(b); return b;
    });
    const play = () => items.forEach((it, i) => { const v = $('video', it); if (!v) return; if (i === cur && seen && !calm) v.play().catch(() => {}); else v.pause(); });
    const show = i => {
      cur = (i + N) % N;
      items.forEach((it, k) => {
        let o = (k - cur + N) % N; if (o > N / 2) o -= N;
        const old = +it.dataset.o;
        if (it.dataset.o !== undefined && Math.abs(old - o) > 2) { it.classList.add('wrap'); it.dataset.o = o; it.offsetWidth; requestAnimationFrame(() => requestAnimationFrame(() => it.classList.remove('wrap'))); }
        else it.dataset.o = o;
        tabs[k].setAttribute('aria-pressed', o === 0);
      });
      play();
    };
    $('#servPrev').addEventListener('click', () => show(cur - 1)); $('#servNext').addEventListener('click', () => show(cur + 1));
    items.forEach((it, i) => $('.serv-media', it).addEventListener('click', () => { if (!moved && i !== cur) show(i); }));
    $('#servTabs').addEventListener('keydown', e => { const s = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (s) { e.preventDefault(); show(cur + s); tabs[cur].focus(); } });
    list.addEventListener('pointerdown', e => { if (e.button) return; moved = false; down = e.target.closest('.serv-media') ? { x: e.clientX } : null; if (down) list.classList.add('drag'); });
    addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - down.x; if (Math.abs(dx) > 45) { moved = true; down = null; list.classList.remove('drag'); show(cur + (dx < 0 ? 1 : -1)); } }, { passive: true });
    ['pointerup', 'pointercancel', 'blur'].forEach(t => addEventListener(t, () => { down = null; list.classList.remove('drag'); }));
    $$('img', list).forEach(im => { im.draggable = false; });
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; play(); }, { threshold: 0.15 }).observe(stage);
    show(0);
    if (!calm) gsap.from([list, $('#servTabs')], { y: 70, opacity: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out', clearProps: 'opacity,transform', scrollTrigger: { trigger: stage, start: 'top 82%', once: true } });
    /* um empurrãozinho, uma vez só, mostra que os círculos deslizam */
    if (!calm) gsap.to(list, { keyframes: { x: [0, -34, 10, 0] }, duration: 1.1, ease: 'power2.inOut', clearProps: 'transform', scrollTrigger: { trigger: stage, start: 'top 35%', once: true } });
  })();

  /* Varal: as fotos balançam com a velocidade */
  (() => {
    const line = $('#line'); let sw = 0, v = 0, lx = 0, on = false, down = null;
    const step = () => {
      const dx = line.scrollLeft - lx; lx = line.scrollLeft;
      v += (-dx * 0.09 - sw * 0.06); v *= 0.9; sw = Math.max(-11, Math.min(11, sw + v));
      line.style.setProperty('--sw', sw.toFixed(2) + 'deg');
    };
    if (!calm) new IntersectionObserver(([e]) => { if (e.isIntersecting && !on) { on = true; v = 1.6; gsap.ticker.add(step); } else if (!e.isIntersecting && on) { on = false; gsap.ticker.remove(step); } }).observe(line);
    line.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button === 0) { down = { x: e.clientX, s: line.scrollLeft }; line.classList.add('drag'); } });
    addEventListener('pointermove', e => { if (down) line.scrollLeft = down.s - (e.clientX - down.x) * 1.2; });
    ['pointerup', 'blur'].forEach(t => addEventListener(t, () => { down = null; line.classList.remove('drag'); }));
    /* Convite para arrastar e trilho com a patinha */
    const hint = $('#dragCue'), paw = $('#railPaw');
    const rail = () => { const m = line.scrollWidth - line.clientWidth; paw.style.left = (m > 0 ? line.scrollLeft / m * 100 : 0) + '%'; if (line.scrollLeft > 40) hint.classList.add('off'); };
    line.addEventListener('scroll', rail, { passive: true }); rail();
    $$('.varal-ctl button').forEach(b => b.addEventListener('click', () => line.scrollBy({ left: +b.dataset.dir * line.clientWidth * 0.6, behavior: calm ? 'auto' : 'smooth' })));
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
      $('#calDog').src = `assets/img/${img}.webp`;
      dogImg.src = `assets/img/${img}.webp`; dogImg.style.height = h + '%';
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
    open(`https://wa.me/${WHATS}?text=${encodeURIComponent(text(parts()).flat().join(''))}`, '_blank', 'noopener');
  });

  document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
  addEventListener('load', () => ScrollTrigger.refresh());
})();
