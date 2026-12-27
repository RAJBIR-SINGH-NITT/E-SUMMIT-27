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
  const icons = {
    mic: '<rect x="23" y="6" width="18" height="32" rx="9"/><path d="M13 28c0 26 38 26 38 0M32 47v11M20 58h24"/>',
    door: '<path d="M12 58V8h28v50M4 58h56M33 32v4M40 20h8v-8l14 16-14 16v-8h-8"/>',
    target: '<circle cx="30" cy="34" r="24"/><circle cx="30" cy="34" r="12"/><path d="M30 34L56 8M46 8h10v10"/>',
    bubble: '<circle cx="26" cy="38" r="20"/><circle cx="51" cy="15" r="9"/><circle cx="56" cy="44" r="4"/><path d="M15 34q3-8 10-9"/>',
    chain: '<path d="M27 37a12 12 0 0 1 0-17l8-8a12 12 0 0 1 17 17l-5 5M37 27a12 12 0 0 1 0 17l-8 8a12 12 0 0 1-17-17l5-5"/>',
    pen: '<path d="M32 4l16 30-10 14H26L16 34ZM32 4v26M26 48v10h12V48"/><circle cx="32" cy="34" r="4"/>'
  };
  // The road to 2027. Until this year's events are confirmed it starts from last year's real ones.
  const stops = [], planned = S.events.length > 0, old = S.lastYear;
  if (!planned && old) {
    stops.push({ big: old.big, name: old.name, about: old.about });
    old.events.forEach(e => stops.push({ box: true, icon: e.icon, top: e.kind, tag: old.big, name: e.name, about: e.about }));
  }
  [1, 2].forEach(day => {
    const d = at(day - 1);
    stops.push({ big: ist(d, { day: 'numeric' }) + ' ' + ist(d, { month: 'short' }), name: 'Day ' + (day === 1 ? 'one' : 'two'), about: ist(d, { weekday: 'long' }) });
    S.events.filter(e => e.day === day).forEach(e => stops.push({ box: true, top: e.time, name: e.name, about: e.about }));
  });
  stops.push({ big: 'Join', name: 'Registration', about: url ? 'Open now on Unstop.' : 'Opening soon on Unstop.' });
  let side = 0;
  $('#road').innerHTML = stops.map(s => {
    if (!s.box) { side = 0; return `<li class="stop"><b class="big">${esc(s.big)}</b><i class="pin"></i><div class="under"><h3>${esc(s.name)}</h3><p>${esc(s.about)}</p></div></li>`; }
    return `<li class="evt ${side++ % 2 ? 'low' : 'high'}"><i class="pin"></i><div class="box"><small>${esc(s.top)}${s.tag ? `<span>${esc(s.tag)}</span>` : ''}</small>${s.icon ? `<svg viewBox="0 0 66 66" aria-hidden="true">${icons[s.icon]}</svg>` : ''}<h3>${esc(s.name)}</h3><p>${esc(s.about)}</p></div></li>`;
  }).join('');

  /* ---------- Speaker cards, one design for everybody ---------- */
  const initials = n => n.split(' ').map(w => w[0]).join('').slice(0, 2);
  const card = p => `<li class="person"><div class="face">${p.photo
    ? `<img src="${esc(p.photo)}" alt="${esc(p.name)}" loading="lazy" width="620" height="620">`
    : `<span aria-hidden="true">${esc(initials(p.name))}</span>`}</div><b>${esc(p.name)}</b><p>${esc(p.role)}</p>${p.year ? `<small>E-Summit ${esc(p.year)}</small>` : ''}</li>`;
  $('#past').innerHTML = S.speakers.map(card).join('');

  /* ---------- 2027 lineup: people with a light bulb for a head, spelling the theme, until there are names ---------- */
  const extras = [
    '<g fill="none" stroke="#171914" stroke-width="9"><circle cx="166" cy="112" r="25"/><circle cx="234" cy="112" r="25"/><path d="M191 108q9-7 18 0"/></g>',
    '<g fill="none" stroke="#171914" stroke-width="10" stroke-linecap="round"><path d="M110 112C108 22 292 22 290 112"/><path d="M290 126q-6 44-52 42" stroke-width="7"/></g><rect x="98" y="92" width="26" height="48" rx="12" fill="#171914"/><rect x="276" y="92" width="26" height="48" rx="12" fill="#171914"/><circle cx="234" cy="168" r="10" fill="#171914"/>',
    '<path d="M116 82C124 34 160 14 200 14s76 20 84 68c-50-14-118-14-168 0Z" fill="#171914"/><path d="M268 70q56-2 74 24-34-8-78-8Z" fill="#171914"/>',
    '<path d="M138 98h56v14c0 18-10 26-27 26s-29-8-29-26ZM206 98h56v14c0 18-12 26-29 26s-27-8-27-26Z" fill="#171914"/><path d="M116 98h168" stroke="#171914" stroke-width="10"/>',
    '<path d="M200 6l112 40-112 40L88 46Z" fill="#171914"/><path d="M146 70v28c30 16 78 16 108 0V70l-54 19Z" fill="#171914"/><path d="M302 50v52" stroke="#171914" stroke-width="6"/><circle cx="302" cy="108" r="9" fill="#171914"/>',
    '<path d="M112 96h176" stroke="#171914" stroke-width="14"/><rect x="134" y="80" width="132" height="58" rx="20" fill="#171914"/><path d="M152 98h40" stroke="#fff" stroke-width="7" stroke-linecap="round"/>',
    '<path d="M122 74a78 70 0 0 1 156 0Z" fill="#171914"/><path d="M100 82h200" stroke="#171914" stroke-width="16" stroke-linecap="round"/><path d="M186 8h28v52h-28Z" fill="#fff" stroke="#171914" stroke-width="5"/>',
    '<path d="M120 72C122 20 158 16 200 16s78 4 80 56Z" fill="#171914"/><rect x="108" y="64" width="184" height="28" rx="12" fill="#fff" stroke="#171914" stroke-width="6"/><circle cx="200" cy="14" r="14" fill="#fff" stroke="#171914" stroke-width="6"/>'
  ];
  const guest = (extra, i) => `<li class="person mystery m${i % 5}"><div class="face"><svg viewBox="0 0 400 400" aria-hidden="true">
    <path class="torso" d="M0 400C2 318 52 282 158 258h84c106 24 156 60 158 142Z"/><text x="200" y="390" text-anchor="middle">${'ALTERITY'[i]}</text>
    <g class="head"><path class="bulb-glass" d="M166 208C166 184 112 166 112 110a88 88 0 0 1 176 0C288 166 234 184 234 208Z"/>${extra}<g class="bulb-neck"><rect x="158" y="206" width="84" height="16" rx="8"/><rect x="158" y="226" width="84" height="16" rx="8"/><rect x="158" y="246" width="84" height="16" rx="8"/></g></g></svg></div></li>`;
  const lineup = $('#lectures');
  if (S.showLineup === false) {                    // set in content.js
    lineup.remove();
    $$('a[href="#lectures"]').forEach(a => a.remove());
  } else $('#lineup').innerHTML = S.guests.length ? S.guests.map(card).join('') : extras.map(guest).join('') +
    `<li class="follow"><h3>Who’s behind the bulbs? Follow E-Cell to find out.</h3><a class="btn" href="${INSTAGRAM}" target="_blank" rel="noopener">@ecellnitt on Instagram</a></li>`;

  /* ---------- The flight path that joins the stops ---------- */
  const road = $('#road'), pins = $$('.pin', road), stopEls = $$('.stop, .evt', road);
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
  const lamps = $$('.mystery'), heads = $$('.mystery .head');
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
  gsap.set(heads, { svgOrigin: '200 250' });
  const swing = heads.map(h => gsap.quickTo(h, 'rotation', { duration: 1, ease: 'elastic.out(1,.4)' }));

  runs.forEach(r => {
    const state = { p: 0 };
    let last = 0;
    const move = () => {
      r.x = r.travel * state.p;
      gsap.set(r.track, { x: -r.x });
      if (!r.travel) return;
      if (r.track === road) fly(r.x + r.el.clientWidth * (.8 * state.p));
      if (lamps.length && r.el.id === 'lectures') {
        const w = r.el.clientWidth, push = gsap.utils.clamp(-12, 12, (r.x - last) * -.4);
        lamps.forEach((l, i) => { l.classList.toggle('on', lampX[i] - r.x < w * (.5 + .45 * state.p)); swing[i](push * (1 - i % 2 * .25)); });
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
