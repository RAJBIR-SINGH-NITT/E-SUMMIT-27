/* The 2027 lineup until there are names: a hall of turned pillars.
   Scroll far enough and the colours swap, and the gaps between the pillars turn out to be faces.
   Every pillar's outline is two face profiles (the FACES list). One full-screen shader draws it all.
   js/tracks.js places it and tells it how far the page has scrolled. */
window.Arcade = (() => {
  const HALF = .675, REACH = HALF * 2, TOP = -.38, V0 = -.5, V1 = 1.9, ROWS = 512;
  const C = { lime: '#d5fa51', ivory: '#efeee5', gold: '#F2B700', moss: '#83904e', sage: '#c7d39a', olive: '#596526', black: '#171914', white: '#ffffff' };
  // Left and right face of each pillar. n: nose [reach, height of tip], b: brow, l: lips, c: chin [reach, height],
  // f: forehead, hair: [drop, curve], extra: 1 glasses, 2 beard, 3 both
  const FACES = [
    { skin: 'gold',  ink: 'olive', n: [.30, .61], b: .10, l: [.18, .165], c: [.15, .95], f: .06, hair: [0, 1], extra: 0 },
    { skin: 'ivory', ink: 'olive', n: [.265, .57], b: .06, l: [.185, .17], c: [.125, .94], f: .075, hair: [3.4, 9], extra: 0 },
    { skin: 'lime',  ink: 'moss',  n: [.31, .63], b: .115, l: [.165, .15], c: [.15, 1], f: .05, hair: [.85, 7], extra: 2 },
    { skin: 'sage',  ink: 'olive', n: [.27, .58], b: .065, l: [.19, .175], c: [.13, .93], f: .08, hair: [1.15, 6], extra: 1 },
    { skin: 'ivory', ink: 'gold',  n: [.325, .6], b: .12, l: [.16, .15], c: [.17, .97], f: .045, hair: [.6, 5], extra: 0 },
    { skin: 'gold',  ink: 'olive', n: [.255, .56], b: .06, l: [.19, .18], c: [.12, .92], f: .08, hair: [4, 8], extra: 1 },
    { skin: 'sage',  ink: 'ivory', n: [.30, .62], b: .10, l: [.18, .165], c: [.145, .98], f: .06, hair: [.8, 7], extra: 3 },
    { skin: 'ivory', ink: 'moss',  n: [.275, .59], b: .07, l: [.195, .18], c: [.135, .94], f: .07, hair: [1.4, 6], extra: 0 },
    { skin: 'gold',  ink: 'olive', n: [.29, .57], b: .085, l: [.175, .165], c: [.14, .95], f: .07, hair: [3.6, 9], extra: 0 },
    { skin: 'lime',  ink: 'olive', n: [.315, .62], b: .11, l: [.17, .155], c: [.155, .97], f: .05, hair: [0, 1], extra: 0 }
  ];
  const PILLARS = FACES.length / 2;
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

  /* ---------- A face, from the crown down, as how far it reaches into the pillar ---------- */
  function outline(f, open) {
    const o = open * .06, [nx, ny] = f.n, [cx, cy] = f.c, beard = f.extra & 2 ? .035 : 0;
    return [
      [V0, -.285], [TOP, -.285], [TOP + .004, -.225], [TOP + .022, -.155], [TOP + .06, -.092], [TOP + .12, -.042], [TOP + .22, .002],
      [-.04, f.f - .024], [.1, f.f], [.23, f.b], [.275, f.b + .004], [.355, f.b - .055],
      [ny - .13, nx - .115], [ny - .035, nx - .012], [ny, nx], [ny + .022, nx - .02], [ny + .045, f.l[0] - .055], [ny + .062, f.l[0] - .062],
      [ny + .115, f.l[0]], [ny + .14, f.l[0] - .012], [ny + .155 + o * .3, f.l[1] - .055 - o * .9], [ny + .168 + o, f.l[1] - .012], [ny + .195 + o, f.l[1]],
      [ny + .24 + o, f.l[1] - .06], [Math.max(cy - .07, ny + .26) + o, cx - .03 + beard], [cy + o, cx + beard], [cy + .045 + o, cx - .03 + beard],
      [cy + .085 + o, cx - .15], [cy + .13 + o * .6, -.075], [cy + .24, -.135], [cy + .36, -.15], [cy + .45, -.12], [cy + .6, .02], [cy + .75, .1], [V1 + .1, .13]
    ];
  }
  // Smooth curve through the points that never overshoots them
  function radii(points, out, at) {
    const n = points.length, h = [], s = [], m = [];
    for (let i = 0; i < n - 1; i++) { h[i] = points[i + 1][0] - points[i][0]; s[i] = (points[i + 1][1] - points[i][1]) / h[i]; }
    m[0] = s[0]; m[n - 1] = s[n - 2];
    for (let i = 1; i < n - 1; i++) m[i] = s[i - 1] * s[i] <= 0 ? 0 : 3 * (h[i - 1] + h[i]) / ((2 * h[i] + h[i - 1]) / s[i - 1] + (h[i] + 2 * h[i - 1]) / s[i]);
    for (let j = 0, i = 0; j < ROWS; j++) {
      const v = V0 + (V1 - V0) * j / (ROWS - 1);
      while (i < n - 2 && v > points[i + 1][0]) i++;
      const t = (v - points[i][0]) / h[i], a = t * t, b = a * t;
      out[at + j] = .4 - ((2 * b - 3 * a + 1) * points[i][1] + (b - 2 * a + t) * h[i] * m[i] + (3 * a - 2 * b) * points[i + 1][1] + (b - a) * h[i] * m[i + 1]);
    }
  }
  const table = new Float32Array(ROWS * FACES.length);
  FACES.forEach((f, i) => radii(outline(f, 0), table, i * ROWS));

  const vert = `#version 300 es
    in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;
  const frag = `#version 300 es
    precision highp float; precision highp sampler2D;
    uniform sampler2D prof; uniform vec2 size; uniform vec4 place; /* first pillar x, face top y, face height, scroll */
    uniform float flip, time, spin, dpr; uniform vec2 mouse;
    uniform vec3 skin[${FACES.length}], ink[${FACES.length}]; uniform vec4 look[${FACES.length}]; /* eye open, look x, look y, extras */
    uniform vec4 shape[${FACES.length}]; /* eye x, eye y, hair drop, hair curve */
    out vec4 color;
    const float PI = 3.14159265;
    const vec3 LIME = vec3(.835,.98,.318), IVORY = vec3(.937,.933,.898), GOLD = vec3(.949,.718,0.), OLIVE = vec3(.349,.396,.149), BLACK = vec3(.09,.098,.078);
    float R(int face, float v){
      float s = clamp((v - ${V0.toFixed(3)}) / ${(V1 - V0).toFixed(3)}, 0., 1.) * ${(ROWS - 1).toFixed(1)}; int j = int(s);
      return mix(texelFetch(prof, ivec2(j, face), 0).r, texelFetch(prof, ivec2(min(j + 1, ${ROWS - 1}), face), 0).r, fract(s));
    }
    float px;                                     /* one screen pixel, in face heights */
    float fill(float d){ return clamp(.5 - d / px, 0., 1.); }
    float band(float s){ float w = fwidth(s) * .8 + 1e-4; float t = abs(fract(s) - .5) - .25; return smoothstep(-w, w, t); }
    vec3 pattern(int i, float th, float v){
      float a = th / (2. * PI);
      if (i == 0) return mix(LIME, BLACK, band(a * 7. + v * 2.6));
      if (i == 1) { float k = band(a * 8.), q = band(v * 5.); return mix(IVORY, OLIVE, k + q - 2. * k * q); }
      if (i == 2) return mix(GOLD, BLACK, band(v * 5.5 + .16 * sin(th * 4.)));
      if (i == 3) { vec2 g = vec2(a * 14., v * 6.5); g.x += .5 * mod(floor(g.y), 2.); vec2 f = fract(g) - .5; float d = length(f) - .3, w = fwidth(g.y) + 1e-4; return mix(LIME, OLIVE, smoothstep(-w, w, d)); }
      return mix(IVORY, BLACK, band(a * 5. - v * 2. + .22 * sin(v * 9. + th * 2.)));
    }
    void main(){
      vec2 P = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) / dpr;
      float F = place.z, v = (P.y - place.y) / F, X = (P.x + place.w - place.x) / F;
      px = 1. / (F * dpr);
      float fi = clamp(floor(X / ${REACH.toFixed(3)} + .5), 0., ${(PILLARS - 1).toFixed(1)}); int i = int(fi);
      float dx = X - fi * ${REACH.toFixed(3)};
      int me = i * 2 + (dx < 0. ? 0 : 1);
      float rl = R(i * 2, v), rr = R(i * 2 + 1, v), r = dx < 0. ? rl : rr, e = .004;
      float slope = (R(me, v + e) - R(me, v - e)) / (2. * e);
      float d = (abs(dx) - r) / sqrt(1. + slope * slope);

      if (me == ${FACES.length - 1}) d = min(d, (v - ${TOP.toFixed(3)}) * step(${HALF}, dx) + (1. - step(${HALF}, dx)));

      /* the pillar, turned on a lathe */
      float sl = R(i * 2, v + e) - R(i * 2, v - e), sr = R(i * 2 + 1, v + e) - R(i * 2 + 1, v - e);
      float mid = (rr - rl) * .5, rad = (rl + rr) * .5, u = clamp((dx - mid) / rad, -.999, .999), nz = sqrt(1. - u * u);
      vec3 n = normalize(vec3(u, mix(sl, sr, smoothstep(-1., 1., u)) / (2. * e) * .75, nz));
      float th = atan(u, nz) + spin * (mod(fi, 2.) < .5 ? 1. : -1.);
      vec3 tone = pattern(i, th, v);
      vec2 m = (vec2(P.x, P.y) - mouse) / F;
      vec3 l = normalize(vec3(-m.x * .8, m.y * .8, .75)), hv = normalize(l + vec3(0., 0., 1.));
      float lit = max(dot(n, l), 0.), rim = pow(1. - n.z, 3.);
      vec3 body = tone * (.2 + 1.02 * lit) + vec3(1.) * pow(max(dot(n, hv), 0.), 60.) * .75 + LIME * rim * .22;
      body *= mix(.35, 1., smoothstep(${TOP.toFixed(2)} - .05, ${TOP.toFixed(2)} + .4, v)) ;

      /* the gap: two heads, back to back */
      vec3 s = skin[me], k = ink[me]; vec4 lk = look[me], sh = shape[me];
      float back = (abs(dx) - .36) / ${(HALF - .36).toFixed(3)};
      vec3 head = s;
      if (sh.z > 0.) { float line = -.03 + sh.z * pow(clamp(back, 0., 1.), sh.w); head = mix(head, k, fill((v - line) / sqrt(1. + pow(sh.z * sh.w * 3.17, 2.) * step(0., back) * pow(max(back, .01), 2. * sh.w - 2.)))); }
      int ex = int(lk.w + .5);
      if ((ex & 2) != 0) {
        float jaw = max(max(.8 - v - .62 * max(back - .12, 0.), v - 1.13 + .42 * back), back - 1.); 
        head = mix(head, k, fill(jaw));
      }
      vec2 q = vec2(abs(dx) - sh.x, v - sh.y), g = q;
      float a = .088;
      q.y -= (1. - lk.x) * .032 * max(1. - q.x * q.x / (a * a), 0.);          /* asleep: a drooping lid */
      float ho = .047 * lk.x + .001, lid = ho * (1. - q.x * q.x / (a * a));
      float eye = (abs(q.y) - lid) / sqrt(1. + pow(2. * ho * q.x / (a * a), 2.));
      eye = max(eye, abs(q.x) - a);
      head = mix(head, BLACK, fill(eye - .013 * sqrt(max(1. - q.x * q.x / (a * a), 0.))));
      vec3 ball = mix(vec3(1.), BLACK, fill(length(q - vec2(lk.y * (dx < 0. ? -1. : 1.) , lk.z)) - .037));
      ball = mix(ball, vec3(1.), fill(length(q - vec2(lk.y * (dx < 0. ? -1. : 1.), lk.z) + vec2(.012, .014)) - .0095));
      head = mix(head, ball, fill(eye) * step(.1, lk.x));
      float bx = clamp(g.x, -.1, .09), by = -.115 - .02 * lk.x + .9 * bx * bx + bx * .12;
      head = mix(head, BLACK, fill(length(g - vec2(bx, by)) - .0135));
      if ((ex & 1) != 0) {
        float ring = abs(length(g) - .125) - .011, arm = max(abs(g.y + .02) - .011, max(.12 - g.x, abs(dx) - ${HALF})), bridge = max(abs(g.y + .02) - .011, abs(g.x + .2) - .08);
        head = mix(head, BLACK, fill(min(ring, min(arm, bridge))));
      }

      /* below the waterline the two colours have swapped */
      float line = mix(1.75, -.75, flip) + .035 * sin(X * 3.1 + time * 1.3) + .02 * sin(X * 7.3 - time * 1.9);
      float w = fill((line - v) * .95);
      vec3 pillar = mix(body, BLACK, w), gap = mix(BLACK, head, w);
      color = vec4(mix(gap, pillar, fill(d)), 1.);
    }`;

  function create(canvas) {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
    const eyes = FACES.map(f => ({ x: .4 - f.b + .055 + .115, y: .345, open: 0, lookX: 0, lookY: 0, talk: 0 }));
    const box = { w: 0, h: 0, dpr: 1, x0: 0, y0: 0, F: 1 };
    let draw;

    const build = () => {
      const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); return s; };
      const prog = gl.createProgram();
      gl.attachShader(prog, make(gl.VERTEX_SHADER, vert)); gl.attachShader(prog, make(gl.FRAGMENT_SHADER, frag));
      gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog));
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const p = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      const U = n => gl.getUniformLocation(prog, n), u = Object.fromEntries(['size', 'place', 'flip', 'time', 'spin', 'dpr', 'mouse', 'skin', 'ink', 'look', 'shape'].map(n => [n, U(n)]));
      gl.uniform3fv(u.skin, FACES.flatMap(f => rgb(C[f.skin]))); gl.uniform3fv(u.ink, FACES.flatMap(f => rgb(C[f.ink])));
      gl.uniform4fv(u.shape, FACES.flatMap((f, i) => [eyes[i].x, eyes[i].y, ...f.hair]));
      draw = s => {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, ROWS, FACES.length, 0, gl.RED, gl.FLOAT, table);
        gl.uniform2f(u.size, canvas.width, canvas.height); gl.uniform4f(u.place, box.x0, box.y0, box.F, s.x);
        gl.uniform1f(u.flip, s.flip); gl.uniform1f(u.time, s.time); gl.uniform1f(u.spin, s.spin); gl.uniform1f(u.dpr, box.dpr);
        gl.uniform2f(u.mouse, s.mx, s.my);
        gl.uniform4fv(u.look, FACES.flatMap((f, i) => [eyes[i].open, eyes[i].lookX, eyes[i].lookY, f.extra]));
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
    };
    if (gl) {
      try { build(); } catch (e) { console.warn('Arcade:', e.message); draw = () => {}; }
      canvas.addEventListener('webglcontextlost', e => e.preventDefault());
      canvas.addEventListener('webglcontextrestored', () => { build(); render(); });
    } else {                                       // no WebGL: the same pillars and faces, drawn flat
      const c = canvas.getContext('2d'), tones = [C.lime, C.ivory, C.gold, C.moss, C.sage];
      const at = i => box.x0 + (i >> 1) * REACH * box.F - state.x, side = i => i % 2 ? 1 : -1;
      const pillar = i => {                         // i: its left face
        const edge = (n, j) => c.lineTo(at(i) + side(n) * table[n * ROWS + j] * box.F, box.y0 + (V0 + (V1 - V0) * j / (ROWS - 1)) * box.F);
        c.beginPath();
        c.lineTo(at(i) - .685 * box.F, 0);
        for (let j = 0; j < ROWS; j++) edge(i, j);
        c.lineTo(at(i), box.h + 9);
        for (let j = ROWS - 1; j >= 0; j--) edge(i + 1, j);
        c.lineTo(at(i) + .685 * box.F, 0); c.fill();
      };
      draw = s => {
        const F = box.F, line = box.y0 + (1.75 - 2.5 * s.flip) * F;
        c.setTransform(box.dpr, 0, 0, box.dpr, 0, 0);
        c.fillStyle = C.black; c.fillRect(0, 0, box.w, box.h);
        for (let i = 0; i < FACES.length; i += 2) {
          const g = c.createLinearGradient(at(i) - .6 * F, 0, at(i) + .6 * F, 0);
          g.addColorStop(0, C.black); g.addColorStop(.42, tones[i / 2]); g.addColorStop(.55, tones[i / 2]); g.addColorStop(1, C.black);
          c.fillStyle = g; pillar(i);
        }
        if (!s.flip) return;
        c.save(); c.beginPath(); c.rect(0, line, box.w, box.h * 3); c.clip();
        FACES.forEach((f, i) => {
          const far = (i && i < FACES.length - 1 ? HALF : 40) * F, top = box.y0 + TOP * F;
          c.fillStyle = C[f.skin]; c.fillRect(Math.min(at(i), at(i) + side(i) * far), top, far + 1, box.h);
        });
        c.fillStyle = C.black;
        for (let i = 0; i < FACES.length; i += 2) pillar(i);
        eyes.forEach((e, i) => {
          const x = at(i) + side(i) * e.x * F, y = box.y0 + e.y * F, a = .088 * F, h = .094 * F * e.open;
          c.beginPath(); c.moveTo(x - a, y); c.quadraticCurveTo(x, y - h, x + a, y); c.quadraticCurveTo(x, y + h, x - a, y); c.closePath();
          c.lineWidth = .022 * F; c.strokeStyle = C.black; c.stroke(); c.fillStyle = C.white; c.fill();
          c.save(); c.clip(); c.fillStyle = C.black; c.beginPath(); c.arc(x + e.lookX * F, y + e.lookY * F, .037 * F, 0, 7); c.fill(); c.restore();
          c.lineWidth = .027 * F; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - .09 * F, y - .125 * F); c.quadraticCurveTo(x, y - .15 * F, x + .09 * F, y - .125 * F); c.stroke();
        });
        c.restore();
      };
    }

    const state = { x: 0, flip: 0, time: 0, spin: 0, mx: 0, my: 0 };
    const render = () => draw(state);
    const mouse = { x: 0, y: 0, seen: false };

    // One frame: eyes open once the colour has passed them, look at the pointer, blink, and the pairs take turns to talk
    function step(now, dt) {
      state.time = now;
      state.spin = now * .22 + state.x * .0022;
      const tx = mouse.seen ? mouse.x : box.w * (.5 + .3 * Math.sin(now * .5)), ty = mouse.seen ? mouse.y : box.h * .3;
      const k = 1 - Math.exp(-dt * 5);
      state.mx += (tx - state.mx) * k; state.my += (ty - state.my) * k;
      eyes.forEach((e, i) => {
        const side = i % 2 ? 1 : -1, pair = i >> 1;
        const ex = box.x0 + pair * REACH * box.F + side * e.x * box.F - state.x, ey = box.y0 + e.y * box.F;
        const awake = state.flip > .72 + (i * 7 % 10) * .02;
        const blink = Math.sin(now * .9 + i * 2.4) > .992 ? .04 : 1;
        e.open += ((awake ? blink : 0) - e.open) * (1 - Math.exp(-dt * (blink < 1 ? 30 : 11)));
        const vx = mouse.seen ? mouse.x - ex : -side * box.F, vy = mouse.seen ? mouse.y - ey : 0, len = Math.hypot(vx, vy) + box.F * .3;
        e.lookX += (vx / len * .042 - e.lookX) * k; e.lookY += (vy / len * .016 - e.lookY) * k;
        const turn = Math.sin(now * .8 + pair * 1.9) * side > .15;
        const said = awake && turn ? Math.max(0, .45 + .35 * Math.sin(now * 9.7 + i) + .35 * Math.sin(now * 15.1 + i * 2)) : 0;
        const was = e.talk; e.talk += (said - e.talk) * (1 - Math.exp(-dt * 18));
        if (Math.abs(was - e.talk) > .002) radii(outline(FACES[i], e.talk), table, i * ROWS);
      });
      render();
    }

    return {
      state, mouse, step, render,
      still() { state.flip = 1; eyes.forEach((e, i) => { e.open = 1; e.lookX = (i % 2 ? -1 : 1) * .03; }); render(); },
      resize(w, h, o) {
        Object.assign(box, { w, h, dpr: Math.min(devicePixelRatio || 1, 1.75), ...o });
        canvas.width = Math.round(w * box.dpr); canvas.height = Math.round(h * box.dpr);
        canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
      }
    };
  }
  return { create, REACH, HALF, TOP, PILLARS };
})();
