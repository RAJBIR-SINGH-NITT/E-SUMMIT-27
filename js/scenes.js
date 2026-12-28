// One offscreen renderer for the decorative scenes. DOM content remains usable without WebGL.
(() => {
  const T = window.THREE;
  if (!T || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let renderer;
  try { renderer = new T.WebGLRenderer({alpha:true,antialias:true}); }
  catch { return; }
  const ink = 0x243550;
  const matte = color => new T.MeshStandardMaterial({color,roughness:.82});
  const mesh = (parent,geometry,material,x=0,y=0,z=0) => {
    const item = new T.Mesh(geometry,material);
    parent.add(item);
    item.position.set(x,y,z);
    return item;
  };
  const ball = (parent,r,color,...xyz) => mesh(parent,new T.SphereGeometry(r,36,24),matte(color),...xyz);
  function ellipse(parent,a,b,color,opacity) {
    const path = new T.EllipseCurve(0,0,a,b);
    const line = new T.Line(new T.BufferGeometry().setFromPoints(path.getPoints(160)),
      new T.LineBasicMaterial({color,transparent:true,opacity}));
    parent.add(line);
    return line;
  }
  const pointer = new T.Vector2(), aim = new T.Vector2();
  addEventListener('pointermove',e=>aim.set(e.clientX/innerWidth-.5,.5-e.clientY/innerHeight));
  const clamp = x => Math.max(0,Math.min(1,x));

  function orbit(scene) {
    const group = new T.Group();
    scene.add(group);
    const lines = [0,1,2].map(()=>ellipse(group,1,1,ink,.23));
    const planets = [ball(group,.44,0xdf8153),ball(group,.28,0x6894b4),ball(group,.16,0x435573)];
    const halo = mesh(planets[0],new T.TorusGeometry(.67,.027,10,72),matte(0xfff7dc));
    halo.rotation.x=1.28;
    const stars = new T.Group();
    group.add(stars);
    for(let i=0;i<12;i++){
      const shape = new T.Shape();
      shape.moveTo(0,1);
      shape.quadraticCurveTo(.08,.08,1,0);
      shape.quadraticCurveTo(.08,-.08,0,-1);
      shape.quadraticCurveTo(-.08,-.08,-1,0);
      shape.quadraticCurveTo(-.08,.08,0,1);
      const spark = mesh(stars,new T.ShapeGeometry(shape),new T.MeshBasicMaterial({color:i%3?0xfffdf1:ink}));
      spark.position.set(Math.sin(i*18)*4.6,Math.cos(i*4)*3.1,0);
      spark.visible = !(spark.position.x<-3.5 && spark.position.y>-1.2);   // keep clear of the theme text
      spark.scale.setScalar(.045+.085*(i%4)/3);
    }
    return (t,w) => {
      const launch = window.LAUNCH.p;
      group.position.set(pointer.x*.46,pointer.y*.5+.92-launch*5,0);
      group.rotation.z = -.14 + pointer.y*.13 + launch*.4;
      group.scale.setScalar(1+launch*.7);
      stars.scale.x = w/10;
      lines.forEach((line,i)=>{
        line.scale.set(w*(.43+.09*i),1.86+i*.68,1);
        line.rotation.z = (i-1)*.19+Math.sin(t*.22)*.035;
      });
      planets.forEach((planet,i)=>{
        const theta = [w<9?3.75:1.62,.64,w<9?4.37:2.92][i]+Math.sin(t*.18+i)*.1+pointer.x*.16+launch*1.6;
        const line = lines[i===2?0:1];
        planet.position.set(Math.cos(theta)*line.scale.x,Math.sin(theta)*line.scale.y,.4).applyEuler(line.rotation);
        planet.rotation.z = .3 + pointer.x*.65 + t*.08;
        planet.scale.setScalar(Math.min(1,w/9));
      });
    };
  }

  function assembly(scene,canvas) {
    const model = new T.Group();
    scene.add(model);
    const parts = Array.from({length:5},()=>new T.Group());
    model.add(...parts);
    const colors = [0xe27d4d,0xfff7de,0x94b7cb,ink,0xe27d4d];
    const materials = colors.map(matte);
    const cylinder = (i,a,b,h,y=0) => mesh(parts[i],new T.CylinderGeometry(a,b,h,56),materials[i],0,y);
    cylinder(0,.035,.74,1.5);
    cylinder(1,.74,.8,1.25);
    ball(parts[1],.34,ink,0,0,.73);
    ball(parts[1],.255,0x9ac7dd,0,0,.86);
    cylinder(2,.8,.86,1.2);
    cylinder(3,.85,.56,.45,.15);
    cylinder(3,.38,.66,.46,-.3);
    for(let i=0;i<4;i++){
      const fin = mesh(parts[4],new T.ConeGeometry(.42,1.3,3),materials[4]);
      fin.position.set(Math.sin(i*1.571)*.88,0,Math.cos(i*1.571)*.88);
      fin.rotation.y=i*1.571;
    }
    const labels = ['Nose cone','Navigation','Fuel tank','Engine','Fins'].map((name,i)=>{
      const tag = document.createElement('span');
      tag.className = 'part';
      tag.setAttribute('aria-hidden','true');
      tag.textContent = '0'+(i+1)+' / '+name;
      canvas.parentNode.append(tag);
      return tag;
    });
    return (t,w,p) => {
      const focus = Number(canvas.dataset.focus);
      const split = Number.isNaN(focus) ? clamp(Math.min((p-.08)*4,(.95-p)*4)) : 1;
      const {offsetTop,offsetLeft,clientHeight,clientWidth}=canvas;
      model.rotation.set(.16,.48+pointer.x*.8+Math.sin(t*.5)*.14,0);
      parts.forEach((part,i)=>{
        part.position.y = T.MathUtils.lerp([1.7,.325,-.9,-1.88,-1.34][i],[3.65,1.68,-.18,-1.94,-3.72][i],split);
        materials[i].color.set(i===focus?0xf5b633:colors[i]);
        const tag = labels[i];
        tag.style.top = offsetTop + clientHeight*(.5-part.position.y*.098)+'px';
        tag.style.left = offsetLeft + clientWidth/2 + clientHeight*.14+'px';
        tag.style.opacity = split*(i===focus||Number.isNaN(focus)?1:.45);
      });
    };
  }

  function earth(scene) {
    const globe = new T.Group();
    scene.add(globe);
    ball(globe,3.24,0x305e80);
    for(let i=0;i<8;i++){
      const meridian=ellipse(globe,3.255,3.255,0xcdebf2,.22);
      meridian.rotation.y=i*Math.PI/8;
    }
    for(let i=-3;i<=3;i++){
      const angle=i*Math.PI/8, r=3.255*Math.cos(angle);
      const parallel=ellipse(globe,r,r,0xcdebf2,.22);
      parallel.rotation.x=Math.PI/2;
      parallel.position.y=3.255*Math.sin(angle);
    }
    // Generalised continental silhouettes, sampled as dots on a sphere.
    const land = [
      [[-168,68],[-96,75],[-55,51],[-83,24],[-77,9],[-106,19],[-128,49]],
      [[-80,10],[-52,5],[-35,-8],[-69,-56],[-80,-10]],
      [[-18,14],[0,37],[32,31],[51,10],[30,-34],[15,-35],[8,-2]],
      [[-10,37],[9,70],[141,72],[171,61],[122,28],[105,4],[91,24],[78,7],[62,27],[38,15],[28,40]],
      [[112,-23],[149,-11],[154,-34],[119,-36]], [[-72,80],[-20,83],[-45,60]]
    ].map(poly=>new T.Shape(poly.map(([x,y])=>new T.Vector2(x,y))));
    const dots = [];
    const polygons = land.map(shape=>shape.getPoints());
    for(let y=-56;y<84;y+=3) for(let x=-180;x<180;x+=3){
      const inside = polygons.some(poly=>{
        let yes=false;
        poly.forEach((a,i)=>{
          const b=poly[(i+1)%poly.length];
          if((a.y>y)!==(b.y>y) && x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x) yes=!yes;
        });
        return yes;
      });
      if(inside) dots.push(new T.Vector3().setFromSphericalCoords(3.3,(90-y)*Math.PI/180,x*Math.PI/180));
    }
    const continents=new T.PointsMaterial({sizeAttenuation:false,color:0xffeba9});
    globe.add(new T.Points(new T.BufferGeometry().setFromPoints(dots),continents));
    const track = ellipse(scene,4.5,4.5,0x334e68,.65);
    track.rotation.order='ZXY';
    track.rotation.set(1.22,0,.42);
    const satellite = ball(track,.18,0xe75a37);
    return (t,w,p)=>{
      continents.size=Math.max(1.1,renderer.domElement.width*.009);
      globe.rotation.set(.13+pointer.y*.3,-1.4+t*.045+p*2+pointer.x*.8,.2);
      const theta = p*6+t*.18;
      satellite.position.set(4.5*Math.cos(theta),4.5*Math.sin(theta),0);
      satellite.rotation.z=theta;
    };
  }

  const active = new Set();
  let raf=0, last=0;
  function frame(ms){
    raf=0;
    if(!active.size) return;
    raf=requestAnimationFrame(frame);
    if(ms-last<32) return;
    last=ms;
    pointer.lerp(aim,.12);
    for(const item of active){
      const {canvas,ctx,cam,scene,animate}=item;
      if(window.TRIP?.live && canvas.dataset.scene==='orbit') continue;
      const rect=canvas.getBoundingClientRect();
      if(!rect.width || !rect.height) continue;
      const w=10*rect.width/rect.height;
      const ratio=Math.min(devicePixelRatio,1.5,1800/rect.width);
      const width=Math.round(rect.width*ratio),height=Math.round(rect.height*ratio);
      if(canvas.width!==width || canvas.height!==height){
        canvas.width=width;canvas.height=height;
        cam.left=-w/2;cam.right=w/2;cam.updateProjectionMatrix();
      }
      if(renderer.domElement.width!==width || renderer.domElement.height!==height) renderer.setSize(width,height,false);
      animate(ms/1000,w,clamp((innerHeight-rect.top)/(innerHeight+rect.height)));
      renderer.render(scene,cam);
      ctx.clearRect(0,0,width,height);
      ctx.drawImage(renderer.domElement,0,0);
    }
  }
  document.fonts.ready.then(()=>{
    document.documentElement.classList.add('scenes');
    document.querySelectorAll('[data-scene]').forEach(canvas=>{
      const scene=new T.Scene(),cam=new T.OrthographicCamera(-5,5,5,-5,.1,120);
      cam.position.z=60;
      const key=new T.DirectionalLight(0xfff6ec,2.1);
      key.position.set(-4,6,4);
      scene.add(key,new T.HemisphereLight(0xfffaf0,0xe0d3bd,1.65));
      const item={canvas,scene,cam,ctx:canvas.getContext('2d'),animate:({orbit,earth,assembly})[canvas.dataset.scene](scene,canvas)};
      new IntersectionObserver(([entry])=>{
        if(entry.isIntersecting) active.add(item);
        else active.delete(item);
        if(!raf && active.size) raf=requestAnimationFrame(frame);
      }).observe(canvas);
    });
    window.ScrollTrigger?.refresh();
  });
})();
