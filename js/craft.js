/* The 3D rocket from the E-Cell logo, its flame and the studio lights it reflects.
   Shared by the hero (launch.js) and the flight (voyage.js). */
window.Craft = (() => {
  const T = window.THREE;
  if (!T) return null;
  const spline = (pts, n = 48) => new T.SplineCurve(pts.map(p => new T.Vector2(p[0], p[1]))).getPoints(n).map(v => (v.x = Math.max(0, v.x), v)).sort((a, b) => a.y - b.y);
  const lathe = (pts, seg = 64, n) => new T.LatheGeometry(spline(pts, n), seg);

  /* Soft boxes in the theme colours, turned into a reflection map */
  function studio(gl) {
    const s = new T.Scene(), box = (c, k, w, h, x, y, z) => {
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
    };
    s.background = new T.Color('#23271b');
    box('#fffdf2', 9, 5, 9, -7, 4, 4); box('#fffdf2', 3, 9, 3, 2, 9, 0); box('#d5fa51', 7, 2.4, 10, 8, 0, 2); box('#F2B700', 3, 8, 2, 0, -7, 4); box('#d5fa51', 3, 6, 4, 0, 1, -9);
    const pm = new T.PMREMGenerator(gl), map = pm.fromScene(s, .035).texture;
    pm.dispose();
    return map;
  }

  const fire = () => new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide,
    uniforms: { t: { value: 0 }, k: { value: 1 } },
    vertexShader: `varying vec2 q; varying float rim; uniform float t,k;
      void main(){ q=vec2(atan(position.x,position.z),-position.y); vec3 p=position;
        p.xz*=1.+.16*sin(p.y*9.+t*38.)*(-p.y)+.05*sin(t*57.);
        vec4 m=modelViewMatrix*vec4(p,1.); vec3 n=normalize(normalMatrix*normal); rim=abs(dot(n,normalize(-m.xyz)));
        gl_Position=projectionMatrix*m; }`,
    fragmentShader: `varying vec2 q; varying float rim; uniform float t,k;
      float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); }
      float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      void main(){ float y=q.y; float w=n(vec2(q.x*2.2,y*5.-t*11.))*.6+n(vec2(q.x*5.,y*11.-t*19.))*.4;
        float heat=pow(rim,1.4)*(1.25-y*1.15)-w*.42*y;
        float a=smoothstep(.02,.4,heat)*smoothstep(1.,.55,y+w*.2);
        vec3 c=mix(vec3(1.,.27,.03),vec3(1.,.72,.05),smoothstep(.1,.5,heat)); c=mix(c,vec3(1.,.97,.8),smoothstep(.45,.95,heat));
        gl_FragColor=vec4(c*(1.+k*2.2*smoothstep(.2,.9,heat)),a); }`
  });

  /* One unit tall, standing on y = 0 */
  function rocket(env, o = {}) {
    const g = new T.Group();
    const paint = new T.MeshPhysicalMaterial({ color: '#f6f4ea', roughness: .3, metalness: 0, clearcoat: 1, clearcoatRoughness: .12, envMap: env, envMapIntensity: o.shine ?? .85 });
    const steel = new T.MeshPhysicalMaterial({ color: '#3a4050', roughness: .32, metalness: .75, clearcoat: .6, envMap: env, envMapIntensity: 1.2 });
    const add = (geo, mat, x = 0, y = 0, z = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; };
    add(lathe([[0, 1], [.052, .955], [.092, .86], [.116, .72], [.132, .56], [.168, .42], [.25, .27], [.345, .15], [.372, .085], [.33, .035], [.2, .012], [0, .01]], 72), paint);
    const ring = add(new T.TorusGeometry(.064, .016, 18, 48), steel, 0, .69, .117); ring.rotation.x = -.1;
    const pane = add(new T.SphereGeometry(.058, 32, 18), new T.MeshPhysicalMaterial({ color: '#F2B700', emissive: '#F2B700', emissiveIntensity: .35, roughness: .08, clearcoat: 1, envMap: env }), 0, .69, .118);
    pane.scale.z = .4; pane.rotation.x = -.1;
    for (const x of [-.09, .09]) add(new T.CylinderGeometry(.05, .078, .09, 32), steel, x, -.02, 0);
    const mat = fire(), heat = o.heat ?? 1, flame = new T.Group();
    const jet = new T.Mesh(lathe([[.1, 0], [.17, -.12], [.15, -.4], [.08, -.75], [0, -1]], 40, 40), mat);
    flame.add(jet); flame.position.y = -.05; g.add(flame);
    g.userData = { flame, steel, burn(t, k) { mat.uniforms.t.value = t; mat.uniforms.k.value = k * heat; flame.visible = k > .01; flame.scale.set(.75 + .3 * k, Math.max(.001, k), .75 + .3 * k); } };
    return g;
  }
  return { studio, rocket, lathe, spline };
})();
