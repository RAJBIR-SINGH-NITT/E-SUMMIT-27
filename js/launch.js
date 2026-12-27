/* The launch: a toon-shaded Three.js scene drawn over the title.
   The rocket sits exactly where the "i" of Summit would be, so it is
   placed from the measured position of #slot in the page. */
(() => {
  const canvas = document.getElementById('sky'), slot = document.getElementById('slot'), stage = document.querySelector('.stage');
  if (!window.THREE || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let gl;
  try { gl = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); }
  catch (e) { return; }                                   // the SVG rocket in the title stays

  const VIEW = 10, FOV = 24;                              // the screen is 10 world units tall at z = 0
  const DIST = VIEW / 2 / Math.tan(FOV * Math.PI / 360);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(FOV, 1, .1, 100);
  cam.position.z = DIST;

  /* Two flat tones and a hard edge, so 3D reads like the printed logo */
  const toon = (lit, shade, o = {}) => new THREE.ShaderMaterial({
    uniforms: { lit: { value: new THREE.Color().setStyle(lit, '') }, shade: { value: new THREE.Color().setStyle(shade, '') }, edge: { value: o.edge ?? .1 }, wash: { value: 0 } },
    vertexShader: `varying vec3 n;
      void main(){ vec4 p=vec4(position,1.); vec3 m=normal;
      #ifdef USE_INSTANCING
        p=instanceMatrix*p; m=mat3(instanceMatrix)*m;
      #endif
      n=normalize(normalMatrix*m); gl_Position=projectionMatrix*modelViewMatrix*p; }`,
    fragmentShader: `varying vec3 n; uniform vec3 lit,shade; uniform float edge,wash;
      void main(){ float d=dot(normalize(n),normalize(vec3(-.55,.75,.5)));
      vec3 c=mix(shade,lit,smoothstep(edge-.63,edge+.54,d));
      c+=.09*pow(1.-abs(normalize(n).z),3.);
      gl_FragColor=vec4(mix(c,vec3(.98,.965,.92),wash),1.); }`,
    side: o.side ?? THREE.FrontSide
  });
  const flat = c => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });

  const lathe = (pts, seg = 56) => new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(p => new THREE.Vector2(p[0], p[1]))).getPoints(48).map(v => (v.x = Math.max(0, v.x), v)).sort((a, b) => a.y - b.y), seg);

  /* Rocket, one unit tall, profile taken from the E-Cell logo */
  const rocket = new THREE.Group();
  const white = toon('#fffef6', '#c2b6ac', { edge: .16 }), black = toon('#697990', '#202b40', { edge: .5 });
  const hull = lathe([[0, 1], [.052, .955], [.092, .86], [.116, .72], [.132, .56], [.168, .42], [.25, .27], [.345, .15], [.372, .085], [.33, .035], [.2, .012], [0, .01]]);
  rocket.add(new THREE.Mesh(hull, white));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.062, .017, 16, 40), black);
  ring.position.set(0, .69, .117); ring.rotation.x = -.1;
  const pane = new THREE.Mesh(new THREE.SphereGeometry(.058, 32, 16), toon('#addcec','#295477'));
  pane.scale.z = .38;
  const reflection = new THREE.Mesh(new THREE.SphereGeometry(.012,12,8),flat('#ffffff'));
  reflection.position.set(-.018,.71,.144);
  rocket.add(reflection);
  pane.position.set(0, .69, .122); pane.rotation.x = -.1;
  rocket.add(ring, pane);
  for (const x of [-.09, .09]) {
    const n = new THREE.Mesh(new THREE.CylinderGeometry(.05, .078, .09, 28), black);
    n.position.set(x, -.02, 0); rocket.add(n);
  }
  const flame = new THREE.Group();
  const tongue = (c, w, h, z) => { const m = new THREE.Mesh(lathe([[w * .62, 0], [w, -h * .2], [w * .72, -h * .55], [w * .25, -h * .88], [0, -h]], 24), flat(c)); m.position.z = z; return m; };
  flame.add(tongue('#F0441F', .19, 1, 0), tongue('#FFE27A', .12, .66, .1), tongue('#ffffff', .07, .4, .18));
  flame.position.y = -.06; rocket.add(flame);
  scene.add(rocket);

  /* Launch pad: the three rings of the bulb's screw base */
  const pad = new THREE.Group();
  const pill = r => { const h = .058, a = []; for (let i = 0; i <= 14; i++) { const t = -Math.PI / 2 + Math.PI * i / 14; a.push(new THREE.Vector2(r - h + Math.cos(t) * h, Math.sin(t) * h)); } return new THREE.LatheGeometry([new THREE.Vector2(0, -h), ...a, new THREE.Vector2(0, h)], 56); };
  [.4, .4, .4].forEach((r, i) => { const m = new THREE.Mesh(pill(r), black); m.position.y = -.135 - i * .148; pad.add(m); });
  scene.add(pad);

  /* Smoke: every puff knows where it ends up, so the cloud is a function of scroll */
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const COLS = 17, ROWS = 9, puffs = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    puffs.push({ u: (c + .5 + (rnd() - .5) * .9) / COLS - .5, v: (r + .4 + (rnd() - .5) * .8) / ROWS - .5, z: -.6 + rnd() * 2.6, s: .85 + rnd() * .6, born: .1 + .3 * (r / ROWS) + rnd() * .1, w: rnd() * 6.28 });
  }
  const IDLE = 34, vapour = Array.from({ length: IDLE }, (_, i) => ({ side: i % 2 ? 1 : -1, off: rnd(), rate: .07 + rnd() * .06, far: .5 + rnd() * 1.3, lift: rnd() * .3, s: .1 + rnd() * .13, z: (rnd() - .35) * .9 }));
  const smokeMat = toon('#fffdf6', '#e5c9ad', { edge: -.2 });
  const cloud = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, innerWidth<760 ? 3 : 4), smokeMat, puffs.length + IDLE);
  cloud.frustumCulled = false; scene.add(cloud);

  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = x => 1 - Math.pow(1 - x, 3);
  let W = 1, H = 1, wide = 16, size = 3, bx = 0, by = 0, p = 0, mx = 0, tx = 0;

  function measure() {
    const o = stage.getBoundingClientRect(), t = slot.getBoundingClientRect(), k = VIEW / o.height;
    W = o.width; H = o.height; wide = W * k;
    gl.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
    gl.setSize(W, H, false);
    cam.aspect = W / H; cam.updateProjectionMatrix();
    const fs = parseFloat(getComputedStyle(slot).fontSize) * k;
    size = fs * .97;
    bx = (t.left + t.width/2 - o.left - W/2) * k;
    by = (H/2 - t.bottom + o.top) * k + fs * .02;
  }

  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), K = new THREE.Vector3();
  function draw(ms) {
    const t = ms / 1000;
    p += (LAUNCH.p - p) * .16;
    if (Math.abs(LAUNCH.p - p) < .0004) p = LAUNCH.p;
    mx += (tx - mx) * .06;

    const heat = clamp((p - .015) / .1), up = clamp((p - .1) / .52), rise = up * up * (1 + up) * 7.5;
    const shake = heat * (1 - up) * .022 * size;
    rocket.scale.setScalar(size);
    rocket.position.set(bx + Math.sin(t * 61) * shake, by + rise + Math.sin(t*2)*.035 + Math.sin(t * 47) * shake * .5, .2);
    cam.position.y = up*up*3;
    cam.position.x = bx*up*.44;
    cam.position.z = DIST - 2*heat*(1-up);
    rocket.rotation.set(.05, mx * .5 + up * 2.2, -mx * .05);
    flame.scale.set(.8 + heat * .5, (.02 + heat * (.34 + up * 2.4)) * (1 + Math.sin(t * 43) * .09 + Math.sin(t * 71) * .06), .8 + heat * .5);
    flame.rotation.y = -rocket.rotation.y;
    flame.visible = heat > .01;
    pad.scale.setScalar(size); pad.position.set(bx, by, 0);

    let i = 0;
    for (const q of puffs) {
      const a = clamp((p - q.born) / .36), e = ease(a);
      const gx = q.u * (wide + 3), gy = q.v * (VIEW + 2.6);
      V.set(bx + (gx - bx) * e, by - size * .35 + (gy - by + size * .35) * e * (.55 + .45 * a) + Math.sin(t * .7 + q.w) * .05 * a, q.z);
      K.setScalar(a <= 0 ? 0 : Math.max(wide / COLS, VIEW / ROWS) * 1.28 * q.s * (.18 + .95 * e));
      cloud.setMatrixAt(i++, M.compose(V, Q, K));
    }
    const hush = 1 - clamp((p - .1) / .15);
    for (const v of vapour) {
      const a = (t * v.rate * (1 + heat * 2) + v.off) % 1;
      V.set(bx + v.side * size * (.16 + v.far * ease(a) * .62), by - size * (.5 - v.lift * a * .5), v.z * size * .5);
      K.setScalar(size * v.s * Math.sin(Math.PI * Math.min(1, a * 1.02)) * hush * (1 + heat * .6));
      cloud.setMatrixAt(i++, M.compose(V, Q, K));
    }
    cloud.instanceMatrix.needsUpdate = true;
    smokeMat.uniforms.wash.value = clamp((p - .66) / .34) * .7;
    gl.render(scene, cam);
  }

  let on = true, raf = 0;
  const loop = ms => { raf = 0; if (!on) return; draw(ms); raf = requestAnimationFrame(loop); };
  new IntersectionObserver(e => { on = e[0].isIntersecting; if (on && !raf) raf = requestAnimationFrame(loop); }).observe(stage);
  addEventListener('pointermove', e => { tx = e.clientX / innerWidth * 2 - 1; }, { passive: true });
  new ResizeObserver(measure).observe(stage);
  new ResizeObserver(measure).observe(slot.parentNode);

  document.fonts.ready.then(() => {
    measure(); draw(performance.now());
    document.documentElement.classList.add('gl');
    raf = raf || requestAnimationFrame(loop);
  });
  // The title widens for a second on load; follow it
  let n = 0; const follow = setInterval(() => { measure(); if (++n > 24) clearInterval(follow); }, 60);
})();
