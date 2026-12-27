/* The three sideways sections: the event timeline, the 2027 lineup and past speakers.
   Each one sticks to the screen while the page scroll moves its row sideways.
   With reduced motion, or on a very short screen, the row is a normal swipeable list. */
(() => {
  const S = window.SITE;
  const $ = (q, r = document) => r.querySelector(q);
  const $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || !window.gsap || !window.ScrollTrigger;
  const NS = 'http://www.w3.org/2000/svg';
  const INSTAGRAM = 'https://www.instagram.com/ecellnitt/';

  $$('[data-tba]').forEach(el => { el.hidden = S[el.dataset.tba].length > 0; });

  /* ---------- Timeline stops ---------- */
  const at = n => new Date(+new Date(S.event.start) + n * 864e5);
  const ist = (d, o) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', ...o }).format(d);
  const url = /^https:\/\/(?:[a-z0-9-]+\.)?unstop\.com\//i.test(S.event.registerUrl) ? S.event.registerUrl : '';
  const stops = [url
    ? { big: 'Now', name: 'Registration', about: 'Open on Unstop.' }
    : { big: 'Soon', name: 'Registration', about: 'Opens on Unstop. Date to be announced.' }];
  if (!S.events.length) stops.push({ big: 'Soon', name: 'Events and schedule', about: 'To be announced.' });
  [1, 2].forEach(day => {
    const list = S.events.filter(e => e.day === day), d = at(day - 1);
    stops.push({ big: ist(d, { day: 'numeric' }) + ' ' + ist(d, { month: 'short' }), name: 'Day ' + (day === 1 ? 'one' : 'two'),
      about: ist(d, { weekday: 'long' }) + (list.length ? '' : '. Events to be announced.') });
    list.forEach(e => stops.push({ big: e.time, name: e.name, about: e.about, small: true }));
  });
  $('#road').innerHTML = stops.map(s =>
    `<li class="stop${s.small ? ' small' : ''}"><b class="big">${esc(s.big)}</b><i class="pin"></i><h3>${esc(s.name)}</h3><p>${esc(s.about)}</p></li>`).join('');

  /* ---------- Speaker cards, one design for everybody ---------- */
  const initials = n => n.split(' ').map(w => w[0]).join('').slice(0, 2);
  const card = p => `<li class="person"><div class="face">${p.photo
    ? `<img src="${esc(p.photo)}" alt="${esc(p.name)}" loading="lazy" width="620" height="620">`
    : `<span aria-hidden="true">${esc(initials(p.name))}</span>`}</div><b>${esc(p.name)}</b><p>${esc(p.role)}</p>${p.year ? `<small>E-Summit ${esc(p.year)}</small>` : ''}</li>`;
  $('#past').innerHTML = S.speakers.map(card).join('');

  /* ---------- 2027 lineup: stage lights that are still off ---------- */
  const lamp = `<svg viewBox="0 0 180 250" aria-hidden="true"><path class="lamp-glass" d="M62 50C62 82 6 98 6 162A84 84 0 0 0 174 162C174 98 118 82 118 50Z"/><path class="lamp-wire" d="M78 54L70 150L82 132L90 150L98 132L110 150L102 54"/><g class="lamp-base"><rect x="68" width="44" height="13" rx="6"/><rect x="58" y="16" width="64" height="13" rx="6"/><rect x="58" y="32" width="64" height="13" rx="6"/><rect x="58" y="48" width="64" height="10" rx="5"/></g></svg>`;
  $('#lineup').innerHTML = S.guests.length ? S.guests.map(card).join('') :
    [30, 12, 38, 20, 32].map(cord => `<li class="lamp" style="--cord:${cord}"><div class="hang">${lamp}</div><p>To be announced</p></li>`).join('') +
    `<li class="follow"><h3>Follow E-Cell for the announcement</h3><a class="btn" href="${INSTAGRAM}" target="_blank" rel="noopener">@ecellnitt on Instagram</a></li>`;

  /* ---------- The flight path that joins the stops ---------- */
  const road = $('#road'), pins = $$('.pin', road), stopEls = $$('.stop', road);
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'road-path'); svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = '<path class="road-ghost"/><path class="road-trail"/>';
  const ship = $('#flight .craft').cloneNode(true);
  ship.setAttribute('class', 'road-ship');
  svg.append(ship);
  const holder = document.createElement('li');
  holder.className = 'road-holder'; holder.setAttribute('aria-hidden', 'true'); holder.append(svg);
  road.append(holder);
  const ghost = $('.road-ghost', svg), trail = $('.road-trail', svg);
  let samples = [], length = 0, pinX = [];

  function drawRoad() {
    const o = road.getBoundingClientRect(), w = road.offsetWidth;
    const pts = pins.map(p => { const r = p.getBoundingClientRect(); return [r.left - o.left + r.width / 2, r.top - o.top + r.height / 2]; });
    pinX = pts.map(p => p[0]);
    const all = [[-innerWidth * .3, pts[0][1] + 26], ...pts, [w + innerWidth * .3, pts[pts.length - 1][1] - 40]];
    let d = `M${all[0]}`;
    for (let i = 1; i < all.length; i++) {
      const a = all[i - 1], b = all[i], mid = (a[0] + b[0]) / 2;
      d += `C${mid},${a[1]} ${mid},${b[1]} ${b}`;
    }
    ghost.setAttribute('d', d); trail.setAttribute('d', d);
    length = trail.getTotalLength();
    trail.style.strokeDasharray = `${length} ${length}`;
    samples = Array.from({ length: 241 }, (_, i) => { const l = length * i / 240, p = trail.getPointAtLength(l); return [p.x, p.y, l]; });
  }
  function fly(x) {
    if (!samples.length) return;
    let i = samples.findIndex(s => s[0] >= x);
    i = Math.max(1, i < 0 ? samples.length - 1 : i);
    const a = samples[i - 1], b = samples[i], t = Math.min(1, (x - a[0]) / (b[0] - a[0] || 1));
    const y = a[1] + (b[1] - a[1]) * t;
    const c = samples[Math.max(0, i - 4)], e = samples[Math.min(samples.length - 1, i + 3)];
    ship.setAttribute('transform', `translate(${x} ${y}) rotate(${Math.atan2(e[1] - c[1], e[0] - c[0]) * 180 / Math.PI}) scale(${innerWidth < 760 ? 1 : 1.7})`);
    trail.style.strokeDashoffset = length - (a[2] + (b[2] - a[2]) * t);
    stopEls.forEach((s, n) => s.classList.toggle('on', x >= pinX[n] - 4));
  }

  /* ---------- Pinning ---------- */
  const runs = $$('.run').map(el => ({ el, view: $('.run-view', el), track: $('.run-track', el), travel: 0, x: 0 }));
  const lamps = $$('.lamp'), hangs = $$('.hang');
  let lampX = [];

  function measure() {
    const pin = !calm && innerHeight >= 520;
    document.documentElement.classList.toggle('sideways', pin);
    runs.forEach(r => {
      r.travel = pin ? Math.max(0, r.track.offsetWidth - r.el.clientWidth) : 0;
      r.el.style.height = pin ? `calc(100svh + ${r.travel}px)` : '';
      if (pin) r.view.removeAttribute('tabindex'); else { r.view.tabIndex = 0; r.view.scrollLeft = 0; }
    });
    lampX = lamps.map(l => l.offsetLeft + l.offsetWidth / 2);
    drawRoad();
    if (!pin) { fly(road.offsetWidth); lamps.forEach(l => l.classList.add('on')); }
  }
  measure();
  if (calm) {
    document.fonts.ready.then(measure);
    addEventListener('resize', measure);
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.addEventListener('refreshInit', measure);
  const swing = hangs.map(h => gsap.quickTo(h, 'rotation', { duration: .9, ease: 'elastic.out(1,.45)' }));

  runs.forEach(r => {
    const state = { p: 0 };
    let last = 0;
    const move = () => {
      r.x = r.travel * state.p;
      gsap.set(r.track, { x: -r.x });
      if (!r.travel) return;
      if (r.track === road) fly(r.x + r.el.clientWidth * (.74 * state.p));
      if (lamps.length && r.el.id === 'lectures') {
        const w = r.el.clientWidth, push = gsap.utils.clamp(-13, 13, (r.x - last) * .55);
        lamps.forEach((l, i) => { l.classList.toggle('on', lampX[i] - r.x < w * (.42 + .34 * state.p)); swing[i](push * (1 - i % 2 * .25)); });
        clearTimeout(r.rest); r.rest = setTimeout(() => swing.forEach(s => s(0)), 70);
      }
      last = r.x;
    };
    gsap.to(state, { p: 1, ease: 'none', onUpdate: move,
      scrollTrigger: { trigger: r.el, start: 'top top', end: 'bottom bottom', scrub: .35, onRefresh: move } });
    // The row is already drifting in before the section locks, so there is no hard stop
    gsap.fromTo(r.view, { x: () => document.documentElement.classList.contains('sideways') ? innerWidth * .22 : 0 }, { x: 0, ease: 'power1.out',
      scrollTrigger: { trigger: r.el, start: 'top 85%', end: 'top top', scrub: .35, invalidateOnRefresh: true } });
  });
})();
