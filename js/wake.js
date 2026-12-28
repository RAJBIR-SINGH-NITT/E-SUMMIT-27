// Project a twisting bundle of flight paths onto the paper behind the page.
(() => {
  const canvas = document.createElement('canvas');
  canvas.id = 'wake';
  canvas.setAttribute('aria-hidden','true');
  document.querySelector('main').prepend(canvas);
  const ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const small=matchMedia("(max-width: 760px)");
  let w,h,frame,last=0,phase=0,goal=0;
  const cursor={x:-500,y:-500,tx:-500,ty:-500};
  const waves=[];
  const colors=['#816333','#aa711b','#99682a'];
  const tau=Math.PI*2;
  function schedule(){
    if(!small.matches && !frame) frame=requestAnimationFrame(draw);
  }
  function resize(){
    w=innerWidth; h=innerHeight;
    const ratio=Math.min(devicePixelRatio,1.5);
    canvas.width=Math.round(w*ratio);
    canvas.height=Math.round(h*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    schedule();
  }
  function draw(now){
    frame=0;
    if(now-last<30){schedule();return;}
    last=now;
    const calm=reduced.matches;
    phase+=((calm?0:goal)-phase)*.17;
    cursor.x+=(cursor.tx-cursor.x)*.22;
    cursor.y+=(cursor.ty-cursor.y)*.22;
    while(waves.length && now-waves[0].time>1250) waves.shift();
    ctx.clearRect(0,0,w,h);
    if(scrollY<innerHeight*.9 || window.TRIP?.live) return;
    const radius=Math.min(250,w*.35);
    const lines=10;
    for(let side=0;side<2;side++){
      for(let i=0;i<lines;i++){
        const lane=i/(lines-1)-.5;
        const anchor=side? .96:.04;
        const flight=(.14+i*.347+phase*.31)%1;
        let px,py;
        ctx.beginPath();
        for(let j=0;j<=100;j++){
          const t=j/100;
          const twist=t*5+side*2.7+phase;
          const z=Math.cos(twist)*lane;
          let y=h*(1.35*t-.17);
          let x=w*(anchor+.13*Math.sin(twist+side)+lane*.23*Math.sin(twist*1.34+.4)+.04*z);
          const dx=x-cursor.x,dy=y-cursor.y;
          const proximity=calm?0:Math.max(0,1-Math.hypot(dx,dy)/radius);
          x+=(dx*.95-dy*.7)*proximity**2;
          y+=(dy*.95+dx*.7)*proximity**2;
          for(const wave of waves){
            const d=Math.hypot(x-wave.x,y-wave.y);
            const age=(now-wave.time)/1250;
            const strength=(1-age)*36*Math.exp(-(((d-age*w*.65)/65)**2))/Math.max(d,1);
            x+=(x-wave.x)*strength;
            y+=(y-wave.y)*strength;
          }
          ctx.lineTo(x,y);
          if(j===Math.round(flight*100)){px=x;py=y;}
        }
        ctx.strokeStyle=colors[(side+Math.floor(i/7))%3];
        ctx.globalAlpha=.12+.1*Math.abs(lane);
        ctx.lineWidth=i%6===0?1.35:.75;
        ctx.stroke();
        if(i%4===0){
          ctx.globalAlpha=.55;
          ctx.fillStyle=ctx.strokeStyle;
          ctx.beginPath();ctx.arc(px,py,2.5,0,tau);ctx.fill();
        }
      }
    }
    if(!calm && (waves.length || Math.abs(goal-phase)>.001 || Math.hypot(cursor.x-cursor.tx,cursor.y-cursor.ty)>.5)) schedule();
  }
  addEventListener('scroll',()=>{goal=scrollY*.00085;schedule();},{passive:true});
  addEventListener('pointermove',e=>{
    if(reduced.matches) return;
    cursor.tx=e.clientX;cursor.ty=e.clientY;schedule();
  },{passive:true});
  addEventListener('pointerdown',e=>{
    if(small.matches || reduced.matches || e.target.closest('a,button,summary')) return;
    waves.push({x:e.clientX,y:e.clientY,time:performance.now()});
    if(waves.length>3) waves.shift();
    schedule();
  },{passive:true});
  addEventListener('resize',resize);
  reduced.addEventListener('change',schedule);
  resize();
})();
