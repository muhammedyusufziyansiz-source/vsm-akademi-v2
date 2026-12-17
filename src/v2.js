{
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const easeOut = t => 1 - Math.pow(1 - t, 4);
  const fmt = (n, dec) => n.toFixed(dec).replace('.', ',');

  /* Header: blur after scroll, hides on scroll down, returns on scroll up */
  const hdr = $('.hdr'), btn = $('.menu-btn');
  let lastY = scrollY;
  const setMenu = open => {
    hdr.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? 'Kapat' : 'Menü';
    document.body.style.overflow = open ? 'hidden' : '';
  };
  btn.addEventListener('click', () => setMenu(!hdr.classList.contains('open')));
  $$('.nav a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && hdr.classList.contains('open')) { setMenu(false); btn.focus(); } });
  matchMedia('(min-width: 961px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

  /* Hero entrance + timing-gate graphic */
  const hero = $('.hero');
  requestAnimationFrame(() => requestAnimationFrame(() => { hero.classList.add('ready', 'in'); $$('[data-up]', hero).forEach(e => e.classList.add('in')); }));
  const tVal = $('.t-val'), track = $('.track'), final = parseFloat(tVal.dataset.final);
  let raf = 0;
  const runTimer = (delay = 0) => {
    cancelAnimationFrame(raf);
    track.classList.remove('done');
    if (reduce) { tVal.textContent = fmt(final, 2); track.style.setProperty('--t', 1); return; }
    const dur = 2600, t0 = performance.now() + delay;
    const step = now => {
      const k = clamp((now - t0) / dur), e = easeOut(k);
      tVal.textContent = fmt(final * e, 2);
      track.style.setProperty('--t', e.toFixed(4));
      if (k < 1) raf = requestAnimationFrame(step); else track.classList.add('done');
    };
    raf = requestAnimationFrame(step);
  };
  runTimer(900);
  $('.replay').addEventListener('click', () => runTimer(0));

  /* Count-ups: real numbers only (data-count holds the published value) */
  const countUp = el => {
    const to = parseFloat(el.dataset.count), dec = String(el.dataset.count).includes('.') ? 2 : 0;
    if (reduce) { el.textContent = fmt(to, dec); return; }
    const dur = 1600, t0 = performance.now();
    const step = now => { const k = clamp((now - t0) / dur); el.textContent = fmt(to * easeOut(k), dec); if (k < 1) requestAnimationFrame(step); };
    el.textContent = fmt(0, dec);
    requestAnimationFrame(step);
  };

  /* Reveals */
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (!en.isIntersecting) return;
    // fully clipped elements don't intersect, so [data-clip] is watched through its parent
    const el = en.target.__clip || en.target;
    el.classList.add('in');
    $$('[data-count]', el).forEach(countUp);
    if (el.matches('[data-count]')) countUp(el);
    io.unobserve(el);
  }), { rootMargin: '0px 0px -8% 0px', threshold: 0.15 });
  $$('[data-up],.bar,.head,.proc-side,.contact h2,.c-head,.stat,.big15').forEach(el => io.observe(el));
  $$('[data-clip]').forEach(el => { el.parentElement.__clip = el; io.observe(el.parentElement); });
  // counters inside elements that are not observed themselves
  $$('[data-count]').forEach(el => { if (!el.closest('[data-up],.bar,.stat,.big15')) io.observe(el); });

  /* ÖZYES course: drawn once, runner position follows scroll */
  const course = $('.course'), svg = $('.c-svg'), now = $('.c-now'), stages = JSON.parse($('#stages').textContent);
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs, parent = svg) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); parent.appendChild(n); return n; };
  const Y = 230;
  const plat = [170, 230, 290, 350, 410], cones = [...Array(9)].map((_, i) => 540 + i * 40), balls = [975, 1010, 1045];
  // path: start → hop over 5 platforms → weave 9 cones → pass 3 balls → finish
  let d = `M40 ${Y} L140 ${Y}`;
  plat.forEach(x => { d += ` Q${x} ${Y - 78} ${x + 30} ${Y}`; });
  d += ` L505 ${Y}`;
  const pts = [[505, Y], ...cones.map((x, i) => [x, Y + (i % 2 ? 34 : -34)]), [895, Y]];
  for (let i = 0; i < pts.length - 1; i++) {
    const [p0, p1, p2, p3] = [pts[i - 1] || pts[i], pts[i], pts[i + 1], pts[i + 2] || pts[i + 1]];
    d += ` C${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]} ${p2[1]}`;
  }
  d += ` L1160 ${Y}`;
  const bg = el('path', { d, class: 'path-bg' });
  const fg = el('path', { d, class: 'path-fg' });
  const L = fg.getTotalLength();
  fg.style.strokeDasharray = L; fg.style.strokeDashoffset = L;
  const objs = [];
  const gate = (x, k) => { el('line', { x1: x, y1: Y - 110, x2: x, y2: Y + 22, class: 'gate' }); el('circle', { cx: x, cy: Y - 116, r: 6, class: 'lamp' }); objs.push({ x, k, n: null }); };
  gate(40, 0);
  plat.forEach(x => objs.push({ x, k: 1, n: el('rect', { x: x - 18, y: Y - 22, width: 36, height: 22, class: 'obj' }) }));
  cones.forEach(x => objs.push({ x, k: 2, n: el('path', { d: `M${x - 9} ${Y + 10}L${x} ${Y - 14}L${x + 9} ${Y + 10}Z`, class: 'obj' }) }));
  balls.forEach(x => objs.push({ x, k: 3, n: el('circle', { cx: x, cy: Y + 0, r: 12, class: 'obj' }) }));
  gate(1160, 4);
  const lbls = [[40, 'Başlangıç', 'start'], [290, '5 platform', 'middle'], [700, '9 huni slalom', 'middle'], [1060, '3 sağlık topu', 'end'], [1182, 'Bitiş', 'end']]
    .map(([x, t, a], i) => { const n = el('text', { x, y: 52, 'text-anchor': a, class: 'lbl' }); n.textContent = `${String(i + 1).padStart(2, '0')}  ${t}`; return { x, n }; });
  const halo = el('circle', { r: 18, class: 'halo' }), runner = el('circle', { r: 8, class: 'runner' });
  const stageAt = x => (x < 140 ? 0 : x < 470 ? 1 : x < 920 ? 2 : x < 1100 ? 3 : 4);
  // path length where each station starts (sampled once)
  const bounds = [0];
  { const cuts = [140, 470, 920, 1100]; let ci = 0; for (let l = 0; l <= L && ci < cuts.length; l += 2) if (fg.getPointAtLength(l).x >= cuts[ci]) { bounds.push(l); ci++; } bounds.push(L); }
  let cur = -1;
  const showStage = i => {
    if (i === cur) return;
    cur = i;
    const sw = $('.swap', now), s = stages[i];
    now.classList.add('chg');
    setTimeout(() => {
      sw.querySelector('.k').textContent = `${String(i + 1).padStart(2, '0')} / ${String(stages.length).padStart(2, '0')}`;
      sw.querySelector('h3').textContent = s.title;
      sw.querySelector('p:last-child').textContent = s.text;
      now.classList.remove('chg');
    }, reduce ? 0 : 220);
  };
  const cam = $('.c-cam'), stageBox = $('.c-stage'), prog = $('.c-prog i');
  // layout values that only change on resize are measured once, not every frame
  let narrow = false, kScale = 1, camW = 0;
  const measure = () => {
    const W = stageBox.clientWidth, H = stageBox.clientHeight;
    narrow = W < 760; camW = W;
    if (narrow) {
      kScale = Math.max(0.52, Math.min(H / 330, 0.7));
      svg.style.width = 1200 * kScale + 'px'; svg.style.height = 330 * kScale + 'px'; svg.style.maxHeight = 'none';
      lbls.forEach(l => l.n.style.fontSize = '22px');
    } else {
      svg.style.width = svg.style.height = svg.style.maxHeight = ''; cam.style.transform = '';
      lbls.forEach(l => l.n.style.fontSize = '');
    }
  };
  let lastLen = -1;
  const drawCourse = r => {
    const p = reduce ? 1 : clamp((-r.top) / (r.height - innerHeight));
    // every station gets an equal share of the scroll, however long its stretch of path is
    const seg = Math.min(4, Math.floor(p * 5)), f = p * 5 - seg;
    const len = bounds[seg] + (bounds[seg + 1] - bounds[seg]) * (p >= 1 ? 1 : f);
    if (Math.abs(len - lastLen) < 0.5) return;
    lastLen = len;
    const pt = fg.getPointAtLength(len);
    fg.style.strokeDashoffset = L - len;
    runner.setAttribute('cx', pt.x); runner.setAttribute('cy', pt.y);
    halo.setAttribute('cx', pt.x); halo.setAttribute('cy', pt.y);
    const st = stageAt(pt.x);
    objs.forEach(o => o.n && o.n.classList.toggle('hit', pt.x >= o.x));
    lbls.forEach((l, i) => l.n.classList.toggle('hit', st >= i));
    prog.style.setProperty('--p', p.toFixed(4));
    showStage(reduce ? 4 : st);
    if (narrow) cam.style.transform = `translateX(${clamp(camW / 2 - pt.x * kScale, camW - 1200 * kScale, 0).toFixed(1)}px)`;
  };

  /* Scroll-linked pieces: read all positions first, then write, once per frame */
  const words = $$('[data-words] .w'), stmt = $('[data-words]');
  const par = $$('[data-par]');
  const heroImg = $('.hero-bg img');
  let ticking = false, lastOn = -1;
  const frame = () => {
    ticking = false;
    const y = scrollY, vh = innerHeight;
    const sr = stmt.getBoundingClientRect();
    const cr = course.getBoundingClientRect();
    const pr = par.map(f => f.getBoundingClientRect());
    // writes
    hdr.classList.toggle('scrolled', y > 20);
    if (!hdr.classList.contains('open')) {
      if (y > 500 && y > lastY + 4) hdr.classList.add('hide');
      else if (y < lastY - 4 || y <= 500) hdr.classList.remove('hide');
    }
    lastY = y;
    if (sr.bottom > -vh && sr.top < vh * 2) {
      const sp = reduce ? 1 : clamp((vh * 0.85 - sr.top) / (sr.height + vh * 0.4));
      const on = Math.round(sp * words.length);
      if (on !== lastOn) {
        const lo = Math.min(on, lastOn < 0 ? 0 : lastOn), hi = Math.max(on, lastOn < 0 ? words.length : lastOn);
        for (let i = lo; i < hi; i++) words[i].classList.toggle('on', i < on);
        lastOn = on;
      }
    }
    if (!reduce) {
      par.forEach((f, i) => { const r = pr[i]; if (r.bottom > -100 && r.top < vh + 100) f.style.transform = `translateY(${(((r.top + r.height / 2 - vh / 2) / vh) * 40 * f.dataset.par).toFixed(1)}px)`; });
      if (y < vh && hero.classList.contains('ready')) heroImg.style.transform = `scale(1.04) translateY(${(y * 0.18).toFixed(1)}px)`;
    }
    if (cr.bottom > -50 && cr.top < vh + 50) drawCourse(cr);
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { measure(); lastLen = -1; onScroll(); }, { passive: true });

  /* Looping bands only run while on screen */
  const loopObs = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('off', !e.isIntersecting)));
  $$('.marquee, .g-row, .scroll-cue').forEach(el => loopObs.observe(el));

  if (reduce) course.style.height = 'auto';
  measure();
  drawCourse(course.getBoundingClientRect());
  frame();
}

