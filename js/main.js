/* 문화칼라 사진관 — 움직임
   roll(): 촬영용 배경지가 위에서 펼쳐지는 동작. 첫 화면, 서류사진, 컬러증명 색 고르기, 가족 컨셉, 오시는 길에만 씁니다. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const span = (t, a, b) => clamp((t - a) / (b - a));

  /* 메뉴 */
  const menu = $('#menu'), mbtn = $('.menu-btn');
  const setMenu = open => { menu.hidden = !open; mbtn.setAttribute('aria-expanded', open); mbtn.textContent = open ? '닫기' : '메뉴'; document.body.style.overflow = open ? 'hidden' : ''; };
  mbtn.addEventListener('click', () => setMenu(menu.hidden));
  menu.addEventListener('click', e => e.target.closest('a') && setMenu(false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); mbtn.focus(); } });

  /* 상단 바와 하단 전화 바 */
  const top = $('#topbar'), bar = $('.callbar'), hero = $('.hero');
  let last = scrollY;
  const chrome = () => {
    const y = scrollY, past = y > hero.offsetHeight - innerHeight * .6;
    if (Math.abs(y - last) > 6) { top.classList.toggle('up', past && y > last && menu.hidden); last = y; }
    bar.classList.toggle('show', past);
  };
  addEventListener('scroll', chrome, { passive: true }); chrome();

  /* 프로필: 고른 사진이 넓어집니다 */
  const slices = $$('.slice');
  const pick = s => slices.forEach(x => x.classList.toggle('on', x === s));
  slices.forEach(s => { s.addEventListener('pointerenter', e => e.pointerType === 'mouse' && pick(s)); s.addEventListener('click', () => pick(s)); s.addEventListener('focus', () => pick(s)); });

  /* 전후 비교 (헤어·메이크업, 사진복원) */
  const bas = $$('.ba').map(el => { const r = $('input', el), set = v => { el.style.setProperty('--x', v + '%'); r.value = v; }; r.addEventListener('input', () => { el.dataset.used = 1; set(r.value); }); return { el, set }; });

  /* 배경지 한 장의 상태를 p(0~1)로 */
  const paint = (el, edge, h, p, tone) => {
    el.style.visibility = p > 0 ? 'visible' : 'hidden';
    el.style.clipPath = p >= 1 ? 'none' : `inset(0 0 ${(1 - p) * 100}% 0)`;
    if (!edge) return;
    edge.style.opacity = p > 0 && p < 1 ? 1 : 0;
    edge.style.transform = `translate3d(0,${p * h}px,0)`;
    if (tone) edge.style.setProperty('--e', tone);
  };

  /* 가족사진 컨셉 고르기 */
  const fam = $('[data-concept]'), fs = $$(':scope>.scene', fam), fe = $(':scope>.edge', fam), fb = $$('.names button'), desc = $('.desc'), hold = $('.pause');
  let cur = 0, z = 1, run = null, auto = null;
  const show = (i, anim) => {
    if (i === cur) return;
    const prev = cur, el = fs[i], o = { v: 0 }; cur = i;
    fb.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); desc.textContent = fb[i].dataset.d;
    run && run.progress(1);
    el.style.zIndex = ++z; fe.style.zIndex = z + 1;
    if (!anim) { fs.forEach((s, k) => { s.style.visibility = k === i ? 'visible' : 'hidden'; s.style.clipPath = 'none'; }); return; }
    paint(el, fe, fam.clientHeight, 0.001, el.dataset.e);
    run = gsap.to(o, { v: 1, duration: 1.05, ease: 'power3.inOut', onUpdate: () => paint(el, fe, fam.clientHeight, o.v, el.dataset.e), onComplete: () => { run = null; fs[prev].style.visibility = 'hidden'; } });
  };

  if (!window.gsap || still) {
    window.__mh = 1; root.classList.remove('js');
    fb.forEach((b, i) => b.addEventListener('click', () => show(i, false)));
    $$('.docs .scene').forEach((s, i) => s.style.visibility = i ? 'hidden' : 'visible');
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && $$('.docs [data-docs]>.scene').forEach((s, i) => s.style.visibility = i <= +e.target.dataset.i ? 'visible' : 'hidden')), { rootMargin: '-45% 0px -45% 0px' });
    $$('.docs article').forEach(a => io.observe(a));
    $$('.swatches button').forEach(b => b.addEventListener('click', () => { $$('.tint').forEach(t => t.style.setProperty('--c', b.dataset.c)); $$('.swatches button').forEach(x => x.setAttribute('aria-pressed', x === b)); }));
    return;
  }
  window.__mh = 1;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  /* 1. 첫 화면: 노란 배경지가 내려오고, 스크롤하면 다음 배경지가 덮습니다 */
  {
    const st = $('[data-hero]'), sc = $$('.scene', st), edge = $('.edge', st), pics = sc.map(s => $('.sitter', s));
    const tones = ['#fac900', '#5a130d', '#dedede'], v = { a: 0, t: 0 };
    let h = st.clientHeight;
    const draw = () => {
      const p = [v.a, span(v.t, .06, .46), span(v.t, .54, .94)];
      let live = 0; p.forEach((x, i) => { if (x > 0 && x < 1) live = i; });
      sc.forEach((s, i) => paint(s, null, h, p[i]));
      paint(sc[live], edge, h, p[live], tones[live]);
      pics.forEach((m, i) => m.style.translate = `0 ${(1 - p[i]) * -5}%`);
    };
    draw();
    gsap.to(v, { a: 1, duration: 1.25, ease: 'expo.inOut', delay: .1, onUpdate: draw });
    gsap.to(v, { t: 1, ease: 'none', onUpdate: draw, scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom bottom', scrub: .35, onRefresh: () => { h = st.clientHeight; draw(); } } });
  }

  /* 2. 서류사진: 글을 따라 무대의 배경지가 바뀝니다 */
  {
    const st = $('[data-docs]'), sc = $$(':scope>.scene', st), edge = $(':scope>.edge', st);
    const tones = ['#f4f4f5', '#d3d2d7', '#a3b69e', '#360807'], p = sc.map((_, i) => ({ v: i ? 0 : 1 }));
    const go = (i, to) => gsap.to(p[i], { v: to, duration: to ? .95 : .6, ease: to ? 'power3.inOut' : 'power3.out', overwrite: true, onUpdate: () => paint(sc[i], edge, st.clientHeight, p[i].v, tones[i]) });
    $$('.docs article').forEach((a, i) => i && ScrollTrigger.create({ trigger: a, start: () => innerWidth > 860 ? 'top 55%' : 'top 82%', onEnter: () => go(i, 1), onLeaveBack: () => go(i, 0) }));

    /* 컬러증명 색 고르기 */
    const sc2 = $('.d-color', st), tints = $$('.tint', sc2), e2 = $('.edge', sc2), btns = $$('.swatches button');
    btns.forEach(b => b.addEventListener('click', () => {
      if (b.getAttribute('aria-pressed') === 'true') return;
      btns.forEach(x => x.setAttribute('aria-pressed', x === b));
      const [under, over] = tints, q = { v: 0 };
      gsap.killTweensOf(over); over._t && over._t.progress(1);
      over.style.setProperty('--c', b.dataset.c); tones[2] = b.dataset.c;
      over._t = gsap.to(q, { v: 1, duration: .85, ease: 'power3.inOut', onUpdate: () => paint(over, e2, st.clientHeight, q.v, b.dataset.c), onComplete: () => { under.style.setProperty('--c', b.dataset.c); over._t = null; } });
    }));
  }

  const mm = gsap.matchMedia();

  /* 3. 우정·커플: 세트장을 옆으로 걸어가기 (넓은 화면만, 휴대폰은 손으로 밀기) */
  mm.add('(min-width: 861px)', () => {
    const sec = $('.sets'), track = $('.track'), dist = () => track.scrollWidth - innerWidth;
    const size = () => sec.style.height = dist() + innerHeight + 'px';
    size(); ScrollTrigger.addEventListener('refreshInit', size);
    gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom bottom', scrub: .5, invalidateOnRefresh: true } });
    return () => { ScrollTrigger.removeEventListener('refreshInit', size); sec.style.height = ''; };
  });

  /* 4. 가족: 한 사람에서 온 가족으로 */
  gsap.fromTo('.everyone img', { scale: 2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.everyone', start: 'top 85%', end: 'center 52%', scrub: .5 } });

  /* 5. 전후 비교: 처음 보일 때 한 번 닦아냅니다 */
  bas.forEach(({ el, set }) => ScrollTrigger.create({ trigger: el, start: 'top 60%', once: true, onEnter: () => { const o = { x: 100 }, u = function () { el.dataset.used ? this.kill() : set(o.x); }; set(100); gsap.to(o, { keyframes: [{ x: 5, duration: 1.8 }, { x: 50, duration: 1.1, delay: .5 }], delay: .3, ease: 'power2.inOut', onUpdate: u }); } }));

  /* 6. 조명 켜기 */
  gsap.to('.dark', { opacity: 0, ease: 'power1.in', scrollTrigger: { trigger: '.lights', start: 'top 60%', end: 'top 5%', scrub: .5 } });

  /* 7. 오시는 길: 다시 노란 배경지 */
  {
    const st = $('[data-visit]'), s = $('.scene', st), edge = $(':scope>.edge', st), v = { p: 0 };
    const d = () => paint(s, edge, st.clientHeight, v.p, '#fac900'); d();
    gsap.to(v, { p: 1, ease: 'none', onUpdate: d, scrollTrigger: { trigger: st, start: 'top 82%', end: 'top 12%', scrub: .35 } });
  }

  /* 8. 가족 컨셉: 보이는 동안 한 바퀴만 스스로 넘어갑니다. 고르거나 멈추기를 누르면 멈춥니다 */
  {
    let seen = 1, on = false, off = false;
    const stop = () => { auto && auto.kill(); auto = null; };
    const next = () => { stop(); if (on && !off && seen < fs.length) auto = gsap.delayedCall(2.6, () => { seen++; show((cur + 1) % fs.length, true); next(); }); else if (seen >= fs.length) hold.hidden = true; };
    fb.forEach((b, i) => b.addEventListener('click', () => { off = true; hold.hidden = true; stop(); show(i, true); }));
    hold.addEventListener('click', () => { off = !off; hold.textContent = off ? '이어서 보기' : '멈추기'; off ? stop() : next(); });
    ScrollTrigger.create({ trigger: fam, start: 'top 45%', end: 'bottom 25%', onToggle: t => { on = t.isActive; on ? next() : stop(); } });
  }

  /* 9. 수여식 사진을 옆으로 훑기 */
  gsap.fromTo('.pano img', { x: 0 }, { x: () => Math.min(0, innerWidth - $('.pano img').offsetWidth), ease: 'none', scrollTrigger: { trigger: '.pano', start: 'top bottom', end: 'bottom top', scrub: .5, invalidateOnRefresh: true } });

  /* 10. 액자 걸기: 한쪽으로 기울었다가 수평을 잡습니다 */
  gsap.from('.frame', { rotation: -5, y: -26, duration: 1.7, ease: 'elastic.out(1,.42)', scrollTrigger: { trigger: '.frame', start: 'top 72%', once: true } });

  /* 11. 옛 사진: 현상액 속에서 떠오르듯 */
  $$('.about img').forEach(im => gsap.fromTo(im, { filter: 'brightness(1.9) contrast(.25) sepia(.7)' }, { filter: 'brightness(1) contrast(1) sepia(0)', ease: 'none', scrollTrigger: { trigger: im, start: 'top 92%', end: 'top 38%', scrub: .4 } }));

  addEventListener('load', () => ScrollTrigger.refresh());
  document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
