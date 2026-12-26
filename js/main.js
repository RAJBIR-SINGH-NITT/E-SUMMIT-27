/* Page behaviour: fills in content.js, runs the countdown, ties motion to scroll. */
(() => {
  const S = window.SITE;
  const $ = (q, r = document) => r.querySelector(q);
  const $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const say = t => esc(t).replace(/E-(Summit|Cell)( ’\d\d)?|\d{4}–\d\d/g, '<span class="nb">$&</span>');   // keep the names on one line
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const indian = n => Math.round(n).toLocaleString('en-IN');

  /* ---------- Fill the page from content.js ---------- */
  $('#stats').innerHTML = S.reach.map(r =>
    `<li><i class="dot"></i><b data-n="${r.value}" data-x="${esc(r.suffix)}">${indian(r.value)}${esc(r.suffix)}</b><span>${say(r.label)}</span>${r.note ? `<small>${say(r.note)}</small>` : ''}</li>`).join('');

  // The four bulbs reuse the logo's outline (#glass) and base from the big bulb at the end
  const base = $('.bulb .base').getAttribute('d'), sil = $('#glass path').getAttribute('d');
  const initials = n => n.split(' ').map(w => w[0]).join('');
  $('#stars').innerHTML = S.speakers.filter(p => p.featured).map((p,i) =>
    `<li><svg viewBox="92 14 190 282" ${p.photo ? `role="img" aria-label="${esc(p.name)}"` : 'aria-hidden="true"'}><path d="${sil}"/>${p.photo
      ? `<g clip-path="url(#glass)"><image href="${esc(p.photo)}" x="96" y="20" width="182" height="218" preserveAspectRatio="xMidYMid slice" style="filter:grayscale(1) blur(12px)"/><image href="${esc(p.photo)}" x="96" y="${[55,48,54,60][i]??50}" width="182" height="188" preserveAspectRatio="xMidYMin slice" mask="url(#portraitFade)"/></g><path class="edge" d="${sil}"/>`
      : `<text x="187" y="156" text-anchor="middle">${esc(initials(p.name))}</text>`}<path d="${base}"/></svg><b>${esc(p.name)}</b><p>${say(p.role)}<small>E-Summit ${esc(p.year)}</small></p></li>`).join('');

  $('#people').innerHTML = S.speakers.filter(p => !p.featured).map(p =>
    `<li><b>${esc(p.name)}</b><p>${say(p.role)}<small>E-Summit ${esc(p.year)}</small></p></li>`).join('');

  $('#backers').innerHTML = S.sponsors.map(s =>
    `<li><div class="tile${s.logo ? '' : ' plain'}"${s.tile ? ` style="background:${esc(s.tile)};border-color:${esc(s.tile)}"` : ''}>${s.logo ? `<img src="${esc(s.logo)}" alt="${esc(s.name)} logo" loading="lazy">` : `<span aria-hidden="true">${esc(s.name)}</span>`}</div><b>${esc(s.name)}</b><p>${say(s.what)}</p></li>`).join('');

  const third = Math.ceil(S.sponsors.length / 3);
  $('#rings').innerHTML = [0, 1, 2].map(i => {
    const names = S.sponsors.slice(i * third, (i + 1) * third).map(s => `<span>${esc(s.name)}</span>`).join('');
    return `<div class="ring"><div>${names.repeat(4)}</div></div>`;
  }).join('');

  $('#strip').innerHTML = S.photos.map(p =>
    `<li><img src="${esc(p.src)}" alt="${esc(p.caption)}" loading="lazy" width="800" height="600"><p>${esc(p.caption)}</p></li>`).join('');
  $('#photonote').hidden = S.photosAreReal;

  $('#social').innerHTML = S.social.map(s =>
    `<li><a href="${esc(s.url)}" target="_blank" rel="noopener"><b>${esc(s.count || 'Watch')}</b><strong>${s.count ? `${esc(s.unit)} on ` : 'us on '}${esc(s.name)}</strong><span>${esc(s.handle)}</span></a></li>`).join('');

  const registerUrl = S.event.registerUrl && /^https:\/\/(?:[a-z0-9-]+\.)?unstop\.com\//i.test(S.event.registerUrl) ? S.event.registerUrl : '';
  $$('[data-register]').forEach(a => {
    a.href = registerUrl || '#registration-options';
    if (registerUrl) { a.target = '_blank'; a.rel = 'noopener'; }
    else a.addEventListener('click', e => {
      const dialog = $('#registration-dialog');
      if (dialog && typeof dialog.showModal === 'function') {
        e.preventDefault();
        dialog.showModal();
      }
    });
  });
  if (registerUrl) $('[data-registration-status]').textContent = 'Registration is open on Unstop.';

  /* ---------- Dates and countdown ---------- */
  const start = S.event.start ? new Date(S.event.start) : null;
  const end = S.event.end ? new Date(S.event.end) : start;
  const ist = (d, o) => new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', ...o }).format(d);
  const when = $('[data-when]'), mini = $('#mini'), units = $$('[data-u]');

  if (start) {
    const d1 = ist(start, { day: 'numeric' }), d2 = ist(end, { day: 'numeric' });
    const m1 = ist(start, { month: 'long' }), m2 = ist(end, { month: 'long' }), y = ist(start, { year: 'numeric' });
    const days = m1 === m2 ? (d1 === d2 ? d1 : `${d1}–${d2}`) : `${d1} ${m1} –`;
    $('.edition').textContent = 'NIT Trichy   /   ' + days + ' ' + (m1 === m2 ? m1 : d2+' '+m2) + ' ' + y;
    $('#bigdate').innerHTML = `<span>${days}</span><span>${m1 === m2 ? m1 : `${d2} ${m2}`}</span><span>${y}</span>`;
    when.textContent = `Lift-off on ${d1} ${m1} ${y}${S.event.tentative ? ' (tentative)' : ''}`;
    $('[data-tent]').hidden = !S.event.tentative;
  } else {
    $('#bigdate').textContent = 'Dates coming soon';
    when.textContent = 'Dates coming soon';
    $('.units').hidden = true;
  }

  const pad = n => String(n).padStart(2, '0');
  const put = (el, txt) => { if (el.dataset.v !== txt) { el.dataset.v = txt; el.innerHTML = [...txt].map(c => `<i>${c}</i>`).join(''); } };
  let shown = '';
  function tick() {
    if (!start) return;
    const now = Date.now(), left = start - now;
    if (left <= 0) {
      const live = now < +end;
      when.textContent = live ? 'E-Summit ’27 is on right now' : 'E-Summit ’27 has wrapped';
      mini.textContent = live ? 'On now' : '';
      $('.units').hidden = true;
      return;
    }
    const s = Math.floor(left / 1000);
    const v = { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
    units.forEach(u => put(u, pad(v[u.dataset.u])));
    const m = v.d ? `${v.d} ${v.d === 1 ? 'day' : 'days'}<i> to go</i>` : `${pad(v.h)}:${pad(v.m)}:${pad(v.s)}`;
    if (m !== shown) mini.innerHTML = shown = m;
    setTimeout(tick, 1000 - (Date.now() % 1000));
  }
  tick();

  /* ---------- Menu, nav colour, picture strip ---------- */
  const nav = $('#nav'), burger = $('#burger');
  const menu = open => { nav.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); burger.textContent = open ? 'Close' : 'Menu'; if (lenis) open ? lenis.stop() : lenis.start(); };
  burger.onclick = () => menu(!nav.classList.contains('open'));
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { menu(false); burger.focus(); } });

  const toned = $$('[data-tone]');
  function tone() {
    const y = 40;
    let t = 'yellow';
    for (const s of toned) { const r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > y) t = s.dataset.tone; }
    const hero = toned[0].getBoundingClientRect();
    const h = innerHeight, past = hero.bottom < h * 1.02;
    if (t === 'yellow' && hero.bottom > y && past) t = 'white';
    nav.dataset.tone = t;
    nav.classList.toggle('stuck', past);
  }

  const strip = $('#strip');
  const step = dir => {
    const w = strip.children[0].offsetWidth + parseFloat(getComputedStyle(strip).columnGap);
    strip.scrollTo({ left: Math.round(strip.scrollLeft / w + dir) * w, behavior: calm ? 'auto' : 'smooth' });
  };
  $('#prev').onclick = () => step(-1);
  $('#next').onclick = () => step(1);
  strip.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); step(e.key === 'ArrowRight' ? 1 : -1); } });

  /* ---------- Flight path through the reach numbers ---------- */
  const flight = $('#flight'), ghost = $('.ghost'), trail = $('.trail'), craft = $('.craft');
  const stops = $$('#stats li');
  let len = 0, progress = 0;
  function plot() {
    const o = flight.getBoundingClientRect(), wide = innerWidth > 760;
    const p = $$('.dot').map(d => {
      const r = d.getBoundingClientRect();
      return [r.left - o.left + r.width / 2, r.top - o.top + r.height / 2];
    });
    if (wide) { p.unshift([-innerWidth * .06, o.height]); p.push([p[p.length - 1][0], -flight.offsetTop-45]); }
    else { p.reverse(); p.unshift([p[0][0], o.height - 4]); }
    let d = `M${p[0]}`;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c, t = 1 / 6;
      const exitX = Math.min(b[0] + (c[0] - a[0]) * t, c[0]);
      const enterY = Math.max(c[1] - (e[1] - b[1]) * t, c[1]);
      d += wide ? `C${exitX},${b[1] + (c[1] - a[1]) * t} ${c[0] - (e[0] - b[0]) * t},${enterY} ${c}` : `L${c}`;
      if(i < stops.length){
        trail.setAttribute('d',d);
        stops[wide ? i : stops.length-1-i].dataset.at = trail.getTotalLength();
      }
    }
    ghost.setAttribute('d', d); trail.setAttribute('d', d);
    len = trail.getTotalLength();
    trail.style.strokeDasharray = `${len} ${len}`;
    fly(progress);
  }
  function fly(k) {
    if (!len) return;
    progress = k;
    const at = len * k, a = trail.getPointAtLength(at), b = trail.getPointAtLength(Math.max(0, at - 12));
    const ahead = trail.getPointAtLength(Math.min(len,at+12));
    stops.forEach(stop=>stop.classList.toggle('passed',at+.1 >= +stop.dataset.at));
    trail.style.strokeDashoffset = len - at;
    const ang = Math.atan2(ahead.y - b.y, ahead.x - b.x) * 180 / Math.PI;
    craft.setAttribute('transform', `translate(${a.x} ${a.y}) rotate(${ang})${innerWidth <= 760 ? " scale(.55)" : ""}`);
  }

  /* ---------- Scroll motion ---------- */
  let lenis = null;
  window.LAUNCH = { p: 0 };                      // read by launch.js
  document.fonts.ready.then(() => { plot(); fly(calm ? 1 : 0); if (window.ScrollTrigger) ScrollTrigger.refresh(); });
  tone();


  $('#launch').onclick = () => lenis
    ? lenis.scrollTo('#about', { duration: 2.8, offset: 0, easing: t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2 })
    : $('#about').scrollIntoView();

  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    if (e.defaultPrevented) return;
    const id = a.getAttribute('href'), target = $(id);
    if (nav.classList.contains('open')) menu(false);
    if (!lenis || !target) return;
    e.preventDefault();
    lenis.scrollTo(id === '#top' ? 0 : target, { duration: 1.4, offset: 0 });
  }));

  if (calm || !window.gsap) {
    addEventListener('scroll', () => { tone(); }, { passive: true });
    addEventListener('resize', () => { plot(); fly(1); });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  lenis = new Lenis({ lerp: .11, prevent: el => el.closest?.('dialog, .nav.open nav') });
  lenis.on('scroll', () => { ScrollTrigger.update(); tone(); });
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  // Opening: the title stretches out to its full width
  const word = $('.word');
  gsap.from(word, { fontStretch: '50%', letterSpacing: '-.05em', duration: 1.1, ease: 'expo.out' });

  // Launch
  gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom bottom', scrub: .5, onUpdate: s => { LAUNCH.p = s.progress; } } })
    .to('.word .l', { xPercent: -5, duration: .5, ease: 'power2.in' }, .12)
    .to('.word .r,.word .yr', { x: () => innerWidth * .05, duration: .5, ease: 'power2.in' }, .12)
    .to('.slot svg', { y: () => -innerHeight * 1.3, duration: .5, ease: 'power2.in' }, .1)
    .to('.deck,.edition,.theme-lockup,.form-art', { autoAlpha: 0, y: -30, duration: .16 }, .2)
    .to('.whiteout', { opacity: 1, duration: .14 }, .66)
    .to({}, { duration: .2 }, .8);

  // Reach
  ScrollTrigger.create({ trigger: '#reach', start: 'top 75%', end: 'bottom 32%', scrub: .45, animation: gsap.to({ k: 0 }, { k: 1, ease: 'sine.inOut', onUpdate() { fly(this.targets()[0].k); } }) });
  $$('#stats b').forEach(b => {
    const n = +b.dataset.n, o = { v: 0 };
    gsap.to(o, { v: n, duration: 1.5, ease: 'expo.out', scrollTrigger: { trigger: b, start: 'top 88%', once: true }, onUpdate: () => { b.textContent = indian(o.v) + b.dataset.x; } });
  });
  ScrollTrigger.addEventListener('refresh', plot);

  // Rings roll with the scroll, the middle one the other way
  $$('.ring div').forEach((r, i) => gsap.fromTo(r, { xPercent: i % 2 ? -34 : -4 }, { xPercent: i % 2 ? -4 : -34, ease: 'none', scrollTrigger: { trigger: '#rings', start: 'top bottom', end: 'bottom top', scrub: .4 } }));

  // The rocket flies into the bulb and it lights: the logo, complete
  gsap.timeline({ scrollTrigger: { trigger: '#bulb', start: 'top 85%', end: 'center 66%', scrub: .6 } })
    .from('.bulb .rkt', { y: 260, ease: 'power2.out', duration: 1 }, 0)
    .from('.bulb .smoke', { y: 130, ease: 'power2.out', duration: .8 }, .15)
    .from('.bulb .lit', { opacity: 0, duration: .35 }, .65);
})();
