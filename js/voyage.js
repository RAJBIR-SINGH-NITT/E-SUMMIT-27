/* The flight, between the launch and the About section. Scroll drives all of it:
   out of the smoke, through the letters of ALTERITY, down to a field of identical light bulbs,
   into one of them. It lights, the light spreads, and the bulbs that stay on read ’27.
   main.js decides whether it runs (class "trip" on <html>) and sets TRIP.p from 0 to 1. */
(() => {
  const T = window.THREE, root = document.documentElement, canvas = document.getElementById('voyage');
  if (!root.classList.contains('trip')) return;
  const cancel = () => { root.classList.remove('trip'); window.TRIP.off?.(); };
  let gl;
  try { gl = new T.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' }); }
  catch (e) { return cancel(); }

  const WORD = 'ALTERITY', GLYPH = {"A":{"w":1.166,"d":[["M",0.04,0.0],["L",0.388,0.0],["L",0.439,0.214],["L",0.729,0.214],["L",0.779,0.0],["L",1.127,0.0],["L",0.821,1.001],["L",0.345,1.001],["M",0.493,0.435],["L",0.583,0.804],["L",0.586,0.804],["L",0.676,0.435]]},"L":{"w":0.819,"d":[["M",0.056,0.0],["L",0.773,0.0],["L",0.773,0.227],["L",0.395,0.227],["L",0.395,1.0],["L",0.056,1.0]]},"T":{"w":1.021,"d":[["M",0.341,0.0],["L",0.68,0.0],["L",0.68,0.772],["L",0.97,0.772],["L",0.97,1.0],["L",0.051,1.0],["L",0.051,0.772],["L",0.341,0.772]]},"E":{"w":0.899,"d":[["M",0.049,0.0],["L",0.84,0.0],["L",0.84,0.228],["L",0.387,0.228],["L",0.387,0.394],["L",0.802,0.394],["L",0.802,0.611],["L",0.387,0.611],["L",0.387,0.772],["L",0.84,0.772],["L",0.84,1.0],["L",0.049,1.0]]},"R":{"w":1.073,"d":[["M",0.056,0.0],["L",0.396,0.0],["L",0.396,0.373],["L",0.691,0.373],["Q",0.882,0.373,0.947,0.461],["Q",1.011,0.549,1.011,0.679],["Q",1.011,0.81,0.95,0.905],["Q",0.89,1.0,0.705,1.0],["L",0.056,1.0],["M",0.67,0.0],["L",1.036,0.0],["L",0.781,0.472],["L",0.446,0.461],["M",0.396,0.578],["L",0.396,0.772],["L",0.592,0.772],["Q",0.637,0.772,0.654,0.748],["Q",0.672,0.724,0.672,0.674],["Q",0.672,0.624,0.655,0.601],["Q",0.638,0.578,0.592,0.578]]},"I":{"w":0.519,"d":[["M",0.087,0.0],["L",0.424,0.0],["L",0.424,1.0],["L",0.087,1.0]]},"Y":{"w":1.141,"d":[["M",0.404,0.0],["L",0.741,0.0],["L",0.741,0.353],["L",1.142,1.0],["L",0.776,1.0],["L",0.574,0.616],["L",0.573,0.616],["L",0.368,1.0],["L",0.002,1.0],["L",0.404,0.354]]}};
  const phone = () => innerWidth < 761;
  const small = phone();
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
  const step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const C = { black: '#171914', lime: '#d5fa51', ivory: '#efeee5', gold: '#F2B700', olive: '#596526' };
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  gl.toneMapping = T.NoToneMapping;               // done in the last pass
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(58, 1, .1, 420);
  const night = new T.Color('#0b0d08');
  scene.background = night; scene.fog = new T.FogExp2(night, .013);
  const env = Craft.studio(gl);

  /* ---------- Letters ---------- */
  const shapes = ch => {
    const made = []; let s;
    for (const [op, ...a] of GLYPH[ch].d) {
      if (op === 'M') { s = new T.Path(); made.push(s); s.moveTo(...a); }
      else if (op === 'L') s.lineTo(...a);
      else if (op === 'Q') s.quadraticCurveTo(...a);
      else s.bezierCurveTo(...a);
    }
    const area = p => Math.abs(T.ShapeUtils.area(p.getPoints(8)));
    made.sort((a, b) => area(b) - area(a));
    const out = new T.Shape(); out.curves = made[0].curves; out.currentPoint = made[0].currentPoint; out.holes = made.slice(1);
    return out;
  };
  const LETTER = 12, GAP = 27, FIRST = 44, tints = [C.ivory, C.lime, C.ivory, C.gold, C.ivory, C.lime, C.ivory, C.gold];
  const sideways = [[-1, .15], [1, .25], [-.9, -.35], [1, -.2], [-1, .3], [1, .1], [-.85, .4], [1, .2]];
  const letters = [...WORD].map((ch, i) => {
    const geo = new T.ExtrudeGeometry(shapes(ch), { depth: .26, bevelEnabled: true, bevelThickness: .035, bevelSize: .028, bevelSegments: 5, curveSegments: 14 });
    geo.center();
    const face = new T.MeshPhysicalMaterial({ color: tints[i], roughness: .24, clearcoat: 1, clearcoatRoughness: .08, envMap: env, envMapIntensity: .3, emissive: tints[i], emissiveIntensity: .16 });
    const edge = new T.MeshPhysicalMaterial({ color: C.olive, roughness: .3, metalness: .5, clearcoat: 1, envMap: env, envMapIntensity: 1.3 });
    const m = new T.Mesh(geo, [face, edge]);
    m.position.z = -(FIRST + GAP * i); m.userData.dir = sideways[i];
    scene.add(m);
    return m;
  });
  const LAST = FIRST + GAP * (WORD.length - 1) + 9;

  /* ---------- Light trails ---------- */
  const LINES = small ? 260 : 620, DEEP = 190;
  const trails = (() => {
    const g = new T.InstancedBufferGeometry(), b = new T.BoxGeometry(1, 1, 1);
    g.index = b.index; g.setAttribute('position', b.getAttribute('position'));
    const a = new Float32Array(LINES * 4), c = new Float32Array(LINES * 3), pal = [C.lime, C.lime, C.gold, C.ivory, '#8ea337'].map(x => new T.Color(x));
    for (let i = 0; i < LINES; i++) {
      const th = rnd() * 6.283, r = 9 + Math.pow(rnd(), .6) * 38;
      a.set([Math.cos(th) * r, Math.sin(th) * r, rnd() * DEEP, .5 + rnd()], i * 4);
      const k = pal[i % 5]; c.set([k.r, k.g, k.b], i * 3);
    }
    g.setAttribute('a', new T.InstancedBufferAttribute(a, 4)); g.setAttribute('c', new T.InstancedBufferAttribute(c, 3));
    const m = new T.ShaderMaterial({
      transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      uniforms: { run: { value: 0 }, len: { value: 1 }, glow: { value: 1 }, z0: { value: 0 } },
      vertexShader: `attribute vec4 a; attribute vec3 c; uniform float run,len,z0; varying vec3 k; varying float v;
        void main(){ float z=mod(a.z+run*a.w,${DEEP}.)-${DEEP - 12}.; vec3 p=position; float w=.03+.035*a.w; p.xy*=w; p.z*=len*(1.+a.w*2.);
          v=position.z+.5; k=c*(1.-smoothstep(60.,${DEEP - 20}.,-z)); gl_Position=projectionMatrix*viewMatrix*vec4(vec3(a.xy,z+z0)+p,1.); }`,
      fragmentShader: `uniform float glow; varying vec3 k; varying float v; void main(){ gl_FragColor=vec4(k*glow*(.15+1.9*pow(1.-v,2.)),1.); }`
    });
    const mesh = new T.Mesh(g, m); mesh.frustumCulled = false; scene.add(mesh);
    return m.uniforms;
  })();
  const stars = (() => {
    const n = small ? 700 : 1600, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const u = rnd() * 2 - 1, th = rnd() * 6.283, r = Math.sqrt(1 - u * u); a.set([r * Math.cos(th) * 300, Math.abs(u) * 300 - 40, r * Math.sin(th) * 300], i * 3); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3));
    const p = new T.Points(g, new T.PointsMaterial({ color: '#dfe6c0', size: 1.7, sizeAttenuation: false, transparent: true, opacity: .8, fog: false }));
    scene.add(p); return p;
  })();

  /* ---------- Rocket ---------- */
  const ship = Craft.rocket(env, { shine: .35, heat: .55 }), SHIP = 3.6;
  scene.add(ship);
  const torch = new T.PointLight('#ffb84d', 0, 60, 1.4), key = new T.DirectionalLight('#fffef8', 1.9), rim = new T.DirectionalLight(C.lime, .9);
  key.position.set(-5, 8, 9); rim.position.set(7, 2, -4);
  scene.add(torch, key, rim, new T.HemisphereLight('#dfe8bd', '#1d2114', .22));

  /* ---------- The field of bulbs ---------- */
  const F = new T.Vector3(0, -48, -(LAST + 74)), PITCH = 2.5, COLS = small ? 50 : 92, ROWS = small ? 58 : 62;
  const profile = [[.36, 0], [.44, .06], [.36, .13], [.44, .2], [.36, .27], [.44, .34], [.38, .42], [.46, .58], [.72, .92], [.93, 1.32], [.95, 1.72], [.78, 2.12], [.42, 2.38], [0, 2.47]];
  const mask = (() => {                           // which bulbs stay on: ’27 in the page font
    const c = document.createElement('canvas'); c.width = COLS; c.height = ROWS;
    const x = c.getContext('2d', { willReadFrequently: true }), size = small ? 36 : 44;
    x.font = `900 ${size}px "Anybody"`; try { x.fontStretch = 'expanded'; } catch (e) {}
    x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = '#fff';
    const w = x.measureText('’27').width, fit = Math.min(1, COLS * .84 / w);
    x.translate(COLS / 2, ROWS / 2 + size * fit * .36); x.scale(fit, fit); x.fillText('’27', 0, 0);
    const d = x.getImageData(0, 0, COLS, ROWS).data;
    return (i, j) => d[(j * COLS + i) * 4 + 3] > 120;
  });
  const field = { r: { value: 0 }, form: { value: 0 }, t: { value: 0 }, fog: { value: .012 }, strike: { value: 0 } };
  const bulbVert = `attribute vec4 cell; varying vec3 n,e; varying float y,m,d,z; uniform float t,r;
    void main(){ m=cell.z; y=position.y; vec3 p=position; d=length(cell.xy);
      float kick=exp(-pow((d-r)*.16,2.))*step(.01,r); p.y+=.16*sin(cell.x*.21+t*.9)+.16*sin(cell.y*.27-t*.7)+kick*1.5;
      vec4 w=vec4(p+vec3(cell.x,0.,cell.y)+vec3(${F.x.toFixed(1)},${F.y.toFixed(1)},${F.z.toFixed(1)}),1.); vec4 v=viewMatrix*w; n=normalize(mat3(viewMatrix)*normal); e=normalize(-v.xyz); z=-v.z; gl_Position=projectionMatrix*v; }`;
  const bulbFrag = `varying vec3 n,e; varying float y,m,d,z; uniform float r,form,fog,t,strike;
    void main(){ vec3 N=normalize(n); float f=pow(1.-max(dot(N,e),0.),2.6), face=max(dot(N,e),0.);
      vec3 lamp=vec3(.86,.4,.0), lime=vec3(.66,.95,.08), night=vec3(.0035,.0042,.0025);
      float on=smoothstep(-1.,5.,r-d)*step(.01,r), front=exp(-pow((d-r)*.13,2.))*step(.01,r)*(1.-form);
      on*=mix(1.,m,form);
      float base=1.-smoothstep(.4,.5,y); vec3 L=normalize(vec3(-.5,.8,.4)); float dif=max(dot(N,L),0.), sp=pow(max(dot(reflect(-L,N),e),0.),34.);
      vec3 off=vec3(.014,.017,.009)+f*vec3(.13,.17,.05)+sp*vec3(.5)+dif*.012;
      vec3 lit=lamp*(.42+1.0*face*face)+f*vec3(1.,.6,.1)*.4+vec3(.55,.34,.1)*pow(face,8.);
      vec3 c=mix(off,lit*(.9+.1*sin(t*2.+d))*(1.+form*.75),on)+lime*front*(.35+.5*face)*smoothstep(0.,14.,d);
      vec3 metal=vec3(.03,.034,.03)+dif*.08+sp*.6+f*vec3(.05,.07,.02)+lamp*on*.12;
      c=mix(c,metal,base);
      gl_FragColor=vec4(mix(night,c,exp(-pow(z*fog,2.))),1.); }`;
  const bulbs = new T.Group(), heart = new T.Vector3();   // heart: from the lit bulb to the middle of ’27
  function plant() {
    const on = mask(); let best = [0, 0], far = 1e9;
    for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) if (on(i, j)) { const q = Math.hypot(i - COLS / 2, j - ROWS / 2); if (q < far) { far = q; best = [i, j]; } }
    heart.set((COLS / 2 - best[0]) * PITCH, 0, (ROWS / 2 - best[1]) * PITCH);
    const near = [], rest = [];
    for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) {
      const x = (i - best[0]) * PITCH, z = (j - best[1]) * PITCH;
      if (!x && !z) continue;
      (Math.hypot(x, z) < 20 && z < 12 ? near : rest).push(x, z, on(i, j) ? 1 : 0, rnd());
    }
    const mat = new T.ShaderMaterial({ uniforms: field, vertexShader: bulbVert, fragmentShader: bulbFrag });
    const sow = (list, geo) => { const g = new T.InstancedBufferGeometry(); g.index = geo.index; g.setAttribute('position', geo.getAttribute('position')); g.setAttribute('normal', geo.getAttribute('normal')); g.setAttribute('cell', new T.InstancedBufferAttribute(new Float32Array(list), 4)); const m = new T.Mesh(g, mat); m.frustumCulled = false; bulbs.add(m); };
    sow(near, Craft.lathe(profile, 36, 54));
    sow(rest, new T.LatheGeometry([[.42, 0], [.4, .4], [.72, .92], [.95, 1.5], [.78, 2.12], [.42, 2.38], [0, 2.47]].map(p => new T.Vector2(...p)), small ? 8 : 10));
  }
  const soil = new T.Mesh(new T.PlaneGeometry(700, 700), new T.ShaderMaterial({ uniforms: field,
    vertexShader: `varying vec2 q; varying float z; void main(){ vec4 w=modelMatrix*vec4(position,1.); q=w.xz-vec2(${F.x.toFixed(1)},${F.z.toFixed(1)}); vec4 v=viewMatrix*w; z=-v.z; gl_Position=projectionMatrix*v; }`,
    fragmentShader: `varying vec2 q; varying float z; uniform float r,form,fog; void main(){ float d=length(q); float on=smoothstep(-1.,8.,r-d)*step(.01,r)*(1.-form*.93); float edge=1.-smoothstep(60.,115.,d);
      vec3 c=vec3(.006,.007,.004)+vec3(.5,.24,.0)*on*.22*edge; gl_FragColor=vec4(mix(vec3(.0035,.0042,.0025),c,exp(-pow(z*fog,2.))),1.); }` }));
  soil.rotation.x = -Math.PI / 2; soil.position.copy(F).y -= .25; bulbs.add(soil);
  /* The one that lights: clear glass, so the rocket shows inside like in the logo */
  const chosen = new T.Group(), glassGeo = Craft.lathe(profile, 64, 80);
  const inner = new T.ShaderMaterial({ side: T.BackSide, uniforms: field, vertexShader: `varying vec3 n; varying float y; void main(){ y=position.y; n=normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec3 n; varying float y; uniform float strike; void main(){ float base=1.-smoothstep(.4,.5,y); vec3 c=mix(vec3(.012,.015,.008),vec3(.95,.5,.0)*1.15,strike); gl_FragColor=vec4(mix(c,vec3(.02),base),1.); }` });
  const outer = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: field, vertexShader: `varying vec3 n,e; varying float y; void main(){ y=position.y; vec4 v=modelViewMatrix*vec4(position,1.); n=normalize(normalMatrix*normal); e=normalize(-v.xyz); gl_Position=projectionMatrix*v; }`,
    fragmentShader: `varying vec3 n,e; varying float y; uniform float strike; void main(){ vec3 N=normalize(n); float f=pow(1.-max(dot(N,e),0.),2.4), base=1.-smoothstep(.4,.5,y);
      vec3 L=normalize(vec3(-.5,.8,.5)); float sp=pow(max(dot(reflect(-L,N),e),0.),60.), dif=max(dot(N,L),0.);
      vec3 c=mix(vec3(.5,.62,.2),vec3(1.5,.95,.25),strike)*f*1.1+sp*2.; float a=clamp(f*.9+sp,0.,1.);
      vec3 metal=vec3(.05,.055,.05)+dif*.16+sp*1.2+f*vec3(.12,.16,.05); gl_FragColor=vec4(mix(c,metal,base),mix(a,1.,base)); }` });
  const back = new T.Mesh(glassGeo, inner), front = new T.Mesh(glassGeo, outer); front.renderOrder = 5;
  chosen.add(back, front); chosen.position.copy(F); bulbs.add(chosen);
  const puff = new T.InstancedMesh(new T.IcosahedronGeometry(1, 3), new T.MeshStandardMaterial({ color: '#fffdf2', roughness: 1, emissive: '#fff3c4', emissiveIntensity: .35 }), 12);
  puff.frustumCulled = false; bulbs.add(puff);
  bulbs.visible = false; scene.add(bulbs);

  /* ---------- Bloom and the last pass ---------- */
  const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const flat = new T.Scene(), eye = new T.Camera(), quad = new T.Mesh(tri); quad.frustumCulled = false; flat.add(quad);
  const pass = (uniforms, body) => new T.ShaderMaterial({ uniforms, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 uv0; void main(){ uv0=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'varying vec2 uv0; ' + body });
  const down = pass({ map: { value: null }, px: { value: new T.Vector2() }, cut: { value: 0 } }, `uniform sampler2D map; uniform vec2 px; uniform float cut;
    vec3 s(float x,float y){ return min(texture2D(map,uv0+vec2(x,y)*px).rgb,vec3(12.)); }
    void main(){ vec3 c=s(0.,0.)*.2+(s(-1.,-1.)+s(1.,-1.)+s(-1.,1.)+s(1.,1.))*.125+(s(-2.,0.)+s(2.,0.)+s(0.,-2.)+s(0.,2.))*.075;
      float l=max(c.r,max(c.g,c.b)); c*=max(l-cut,0.)/max(l,1e-4); gl_FragColor=vec4(c,1.); }`);
  const grow = pass({ map: { value: null }, px: { value: new T.Vector2() } }, `uniform sampler2D map; uniform vec2 px;
    void main(){ vec3 c=vec3(0.); for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++) c+=texture2D(map,uv0+vec2(float(x),float(y))*px).rgb*(x==0?2.:1.)*(y==0?2.:1.)/16.; gl_FragColor=vec4(c,1.); }`);
  grow.blending = T.CustomBlending; grow.blendSrc = T.OneFactor; grow.blendDst = T.OneFactor; grow.transparent = true;
  const last = pass({ map: { value: null }, glow: { value: null }, mist: { value: 1 }, warp: { value: 0 }, flash: { value: 0 }, t: { value: 0 }, ar: { value: 1 } }, `uniform sampler2D map,glow; uniform float mist,warp,flash,t,ar;
    float h(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5); }
    float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
    float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*n(p); p=p*2.03+7.1; a*=.5; } return s; }
    vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
    void main(){ vec2 q=uv0-.5; float d=dot(q,q); vec2 o=q*d*warp*.05;
      vec3 c=vec3(texture2D(map,uv0+o).r,texture2D(map,uv0).g,texture2D(map,uv0-o).b)+texture2D(glow,uv0).rgb*.42;
      c*=1.-d*.95; c=aces(c*1.05); c=pow(c,vec3(1./2.2)); c+=(h(uv0*917.+fract(t))-.5)*.022;
      vec3 ivory=vec3(.937,.933,.898);
      if(mist>0.){ vec2 p=vec2(q.x*ar,q.y)*(2.2-mist*1.5); float f=fbm(p*2.4+vec2(0.,-t*.05)+3.), hole=length(p)*.62; float a=smoothstep(-.12,.14,mist*1.75-.62+(hole-.32)*1.0+(f-.5)*1.1-.0); a=max(a,smoothstep(.86,1.,mist));
        float shade=fbm(p*3.7+9.)*.17*(1.-smoothstep(.8,1.,mist)); c=mix(c,ivory-shade*vec3(.9,.8,1.1),a); }
      c=1.-(1.-c)*(1.-flash*vec3(1.,.86,.42)); gl_FragColor=vec4(c,1.); }`);
  const half = { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false };
  let main, mips = [];
  const blit = (mat, to) => { quad.material = mat; gl.setRenderTarget(to); gl.render(flat, eye); };

  /* ---------- Camera ---------- */
  let W = 0, H = 0, quality = 1, tall = false;
  const pos = new T.Vector3(), aim = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3();
  const lowA = () => tall ? new T.Vector3(.8, 5, 6.6) : new T.Vector3(1.6, 4.7, 5.6);
  function resize() {
    W = canvas.clientWidth; H = canvas.clientHeight; if (!W || !H) return;
    const r = Math.min(devicePixelRatio || 1, small ? 1.35 : 1.5) * quality;
    gl.setPixelRatio(1); gl.setSize(Math.round(W * r), Math.round(H * r), false);
    tall = W / H < .9; cam.aspect = W / H; cam.fov = tall ? 80 : 58; cam.updateProjectionMatrix();
    main?.dispose(); mips.forEach(m => m.dispose());
    const w = canvas.width, h = canvas.height;
    main = new T.WebGLRenderTarget(w, h, { ...half, depthBuffer: true, samples: small || quality < 1 ? 2 : 4 });
    mips = [2, 4, 8, 16, 32, 64].map(k => new T.WebGLRenderTarget(Math.max(1, w / k | 0), Math.max(1, h / k | 0), half));
    last.uniforms.ar.value = W / H;
  }

  const M = new T.Matrix4(), Q = new T.Quaternion(), V = new T.Vector3(), S = new T.Vector3(), up = new T.Vector3(0, 1, 0), dirV = new T.Vector3();
  let p = 0, seen = 0, mx = 0, my = 0, tx = 0, ty = 0, sway = 0;
  const steps = [...document.querySelectorAll('.trip-word i')], lines = [...document.querySelectorAll('[data-from]')], stage3d = canvas.parentNode;

  /* Scene as a pure function of p (0 to 1), plus a little life from the clock */
  function pose(t) {
    const run = clamp(p / .6), z = -LAST * (run * .94 + .06 * run * run), dive = step(.6, .79, p), rise = step(.865, .985, p);
    const near = step(.835, .85, p), lift1 = 1.75 * step(.73, .835, p) * (1 - step(.87, .95, p));   // the chosen bulb stands up
    // letters: in the middle while you read them, then they swing past
    letters.forEach((m, i) => {
      const dist = z - m.position.z, k = 1 - step(5, 25, dist), come = step(24, 60, dist), [dx, dy] = m.userData.dir;
      m.visible = dist > -8 && dist < 74 && p < .72;
      const size = LETTER * (tall ? .92 : 1) * (1 - .55 * step(46, 74, dist));
      m.scale.setScalar(size);
      m.position.x = dx * k * (tall ? 9.5 : 14) + Math.sin(t * .6 + i) * .25; m.position.y = 1.6 + dy * k * 12 + Math.sin(t * .8 + i * 2) * .2;
      m.rotation.set(dy * k * .7, -dx * k * 1.15 + dx * come * 2.6 + Math.sin(t * .5 + i) * .06, dx * k * .25);
    });
    steps.forEach((s, i) => s.classList.toggle('on', z - letters[i].position.z < 34));

    // the camera: straight on, down to the field, close to one bulb, then up
    const weave = Math.sin(run * 11) * (1 - dive);
    pos.set(weave * 1.6 + mx * 1.5, 2 + my * 1.1, z); aim.set(weave * .9, 1.1, z - 30);
    const low = lowA();
    if (dive > 0) {
      const u = dive, v = 1 - u;                   // a bend, from the end of the letters to the bulb
      a.copy(F).add(low); b.set(0, 6, F.z + 34);
      pos.set(v * v * pos.x + 2 * v * u * b.x + u * u * a.x, v * v * pos.y + 2 * v * u * b.y + u * u * a.y, v * v * z + 2 * v * u * b.z + u * u * a.z);
      aim.lerp(a.copy(F).add(b.set(0, 1.5 + lift1, 0)), step(.0, .72, u));
    }
    if (dive >= 1) { pos.x += mx * .5; pos.y += my * .3; }
    if (rise > 0) {
      const wide = COLS * PITCH * .5, d = Math.max(ROWS * PITCH * .36, wide * (tall ? .92 : 1.04) / cam.aspect) / Math.tan(cam.fov * Math.PI / 360);
      const top = a.copy(F).add(heart); top.x += mx * 6;
      b.set(top.x, F.y + d * .93, top.z + d * .4 + my * 4);
      pos.lerp(b, rise); const lift = Math.sin(rise * Math.PI) * 6; pos.y += lift;
      aim.lerp(top.add(V.set(-mx * 6, 0, tall ? 0 : -5)), step(0, .8, rise));
    }
    cam.position.copy(pos); cam.lookAt(aim);
    cam.rotateZ(-weave * .06 + Math.sin(dive * Math.PI) * .12);

    // rocket: ahead of us, then over the top and down, tail first, into the bulb
    const fly = step(.6, .7, p), land = step(.7, .84, p), hold = SHIP * (tall ? .9 : 1);
    const px = -weave * 1.4 + Math.sin(t * 1.3) * .25 + mx * 2.4, py = -2.7 + Math.sin(t * 1.9) * .18, pz = z - 12.5;
    V.set(px, py, pz);
    dirV.set(-Math.cos(run * 11) * .34 * (1 - dive), .78, -1).normalize();
    if (fly > 0) {
      a.copy(F).add(b.set(0, 11, 1));              // above the bulb
      V.lerp(a, fly); V.y += Math.sin(fly * Math.PI) * 2;
      dirV.lerp(up, step(.4, 1, fly)).normalize();
      V.y = mix(V.y, F.y + .62 + lift1, 1 - Math.pow(1 - land, 2.2));
      V.x = mix(V.x, F.x, land); V.z = mix(V.z, F.z, land);
    }
    const size = mix(hold, 1.52, step(.55, .97, land));
    ship.position.copy(V); ship.scale.setScalar(size);
    Q.setFromUnitVectors(up, dirV); ship.quaternion.copy(Q); ship.rotateY(t * .25 * (1 - land) + weave * .8 + (1 - fly) * .4);
    if (land > .6) ship.quaternion.slerp(Q.identity(), step(.6, .95, land));
    const burnK = (1 - step(.985, 1, land)) * (1.05 + .25 * Math.sin(t * 31) * .3);
    ship.userData.burn(t, burnK);
    ship.visible = rise < .75;
    torch.position.copy(V).addScaledVector(dirV, -4.2); torch.intensity = 13 * burnK * (1 - near) + 10 * near * (1 - rise);

    // field
    bulbs.visible = p > .5; chosen.position.y = F.y + lift1;
    field.t.value = t; field.strike.value = near;
    field.r.value = near ? .02 + 130 * Math.pow(clamp((p - .845) / .085), 1.35) : 0;
    field.form.value = step(.925, .975, p);
    field.fog.value = mix(.0145, .003, step(.86, .96, p));
    scene.fog.density = mix(.0125, .004, dive);
    front.visible = back.visible = rise < .98 || true;
    for (let i = 0; i < 12; i++) { const th = i / 12 * 6.283 + (i % 2) * .3, g = step(.78, .845, p) * (.17 + .05 * (i % 3)); S.setScalar(Math.max(g, 1e-4)); puff.setMatrixAt(i, M.compose(V.set(F.x + Math.cos(th) * (.2 + .14 * (i % 3)), F.y + lift1 + .56 + .08 * (i % 2), F.z + Math.sin(th) * (.2 + .14 * (i % 3))), Q.identity(), S)); }
    puff.instanceMatrix.needsUpdate = true;

    trails.z0.value = cam.position.z; trails.run.value = t * 26 + p * 900;
    trails.len.value = 1.6 + Math.min(14, Math.abs(sway) * 1500); trails.glow.value = (1 - step(.58, .7, p)) * .9;
    stars.position.set(cam.position.x, 0, cam.position.z);
    last.uniforms.mist.value = 1 - clamp(p / .055); last.uniforms.warp.value = Math.min(1.1, Math.abs(sway) * 260);
    last.uniforms.flash.value = Math.max(0, 1 - Math.abs(p - .846) / .008) * .95; last.uniforms.t.value = t;
    stage3d.classList.toggle('word', p > .05 && p < .66);
    lines.forEach(l => l.classList.toggle('on', p >= +l.dataset.from && p < +l.dataset.to));
  }
  function render() {
    gl.setRenderTarget(main); gl.clear(); gl.render(scene, cam);
    let src = main;
    mips.forEach((m, i) => { down.uniforms.map.value = src.texture; down.uniforms.px.value.set(1 / src.width, 1 / src.height); down.uniforms.cut.value = i ? 0 : .8; gl.autoClear = true; blit(down, m); src = m; });
    gl.autoClear = false;
    for (let i = mips.length - 1; i > 0; i--) { grow.uniforms.map.value = mips[i].texture; grow.uniforms.px.value.set(1 / mips[i].width, 1 / mips[i].height); blit(grow, mips[i - 1]); }
    gl.autoClear = true;
    last.uniforms.map.value = main.texture; last.uniforms.glow.value = mips[0].texture; blit(last, null);
  }

  /* ---------- Loop: only while the flight is on screen; drops resolution on slow devices ---------- */
  let raf = 0, before = 0, slow = 0;
  function frame(ms) {
    raf = 0;
    const live = TRIP.live;
    stage3d.classList.toggle('live', live);
    if (!live) { before = 0; p = TRIP.p; return; }
    const dt = before ? Math.min(.1, (ms - before) / 1000) : .016; before = ms;
    const was = p; p += (TRIP.p - p) * (1 - Math.exp(-dt * 9)); if (Math.abs(TRIP.p - p) < 1e-5) p = TRIP.p;
    sway += ((p - was) - sway) * .15;
    mx += (tx - mx) * .05; my += (ty - my) * .05;
    slow = mix(slow, dt, .04); if (++seen > 60 && slow > .03 && quality > .55) { quality *= .82; seen = 0; resize(); }
    pose(ms / 1000); render();
    raf = requestAnimationFrame(frame);
  }
  TRIP.wake = () => { if (!raf && !TRIP.manual) raf = requestAnimationFrame(frame); };
  TRIP.show = (at, t = 3) => { p = at; sway = 0; pose(t); render(); };                  // one still frame, for tests
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { tx = e.clientX / innerWidth * 2 - 1; ty = 1 - e.clientY / innerHeight * 2; } }, { passive: true });
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); cancel(); });

  document.fonts.load('900 40px Anybody', '’27').then(() => {
    plant(); resize();
    new ResizeObserver(() => { if (canvas.clientWidth === W && canvas.clientHeight === H) return; resize(); if (TRIP.live) { pose(performance.now() / 1000); render(); TRIP.wake(); } }).observe(canvas);
    // Draw each part once while the visitor is still reading the hero, so nothing stalls mid-flight
    const warm = [0.02, .3, .8, .97]; const next = () => { if (!warm.length || TRIP.live) return TRIP.wake(); TRIP.show(warm.shift()); setTimeout(next, 120); };
    setTimeout(next, 1800);
  });
})();
