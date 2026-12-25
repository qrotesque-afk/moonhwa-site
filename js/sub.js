/* 세부 페이지용: 메뉴, 상단·하단 바, 배경색 바꾸기, 전후 비교, 인원 계산 */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  document.documentElement.classList.add('js');

  const menu = $('#menu'), mbtn = $('.menu-btn');
  const setMenu = open => { menu.hidden = !open; mbtn.setAttribute('aria-expanded', open); mbtn.textContent = open ? '닫기' : '메뉴'; document.body.style.overflow = open ? 'hidden' : ''; };
  mbtn.addEventListener('click', () => setMenu(menu.hidden));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); mbtn.focus(); } });

  const top = $('#topbar'), bar = $('.callbar'), open = $('.open');
  let last = scrollY;
  const chrome = () => {
    const y = scrollY, past = y > open.offsetHeight * .7;
    if (Math.abs(y - last) > 6) { top.classList.toggle('up', past && y > last && menu.hidden); last = y; }
    bar.classList.toggle('show', past);
  };
  addEventListener('scroll', chrome, { passive: true }); chrome();

  $$('.ba').forEach(el => { const r = $('input', el); r.addEventListener('input', () => el.style.setProperty('--x', r.value + '%')); });

  const st = $('[data-tints]');
  if (st) {
    const [under, over] = $$('.tint', st), edge = $('.edge', st), btns = $$('.swatches button', st);
    let t;
    btns.forEach(b => b.addEventListener('click', () => {
      if (b.getAttribute('aria-pressed') === 'true') return;
      btns.forEach(x => x.setAttribute('aria-pressed', x === b));
      under.style.setProperty('--c', over.style.getPropertyValue('--c'));
      over.style.setProperty('--c', b.dataset.c); edge.style.setProperty('--e', b.dataset.c);
      st.classList.toggle('on-dark', b.textContent.trim() === '남색');
      [over, edge].forEach(x => { x.classList.remove('roll'); void x.offsetWidth; x.classList.add('roll'); });
    }));
  }

  const step = $('[data-stepper]');
  if (step) {
    const out = $('output', step), unit = +step.dataset.unit; let n = 3;
    $$('button', step).forEach(b => b.addEventListener('click', () => {
      n = Math.min(30, Math.max(2, n + +b.dataset.d));
      out.innerHTML = `<b>${n}명</b> ${(n * unit).toLocaleString('ko-KR')}원부터`;
    }));
  }
})();
