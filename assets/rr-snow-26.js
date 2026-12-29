// Winter 2026–27. Viewport snowfall and the footer drift have independent clocks.
// The wordmark stays real text. All decorative elements ignore pointer input.
(() => {
  'use strict';
  const mark = document.querySelector('footer.ft .wm');
  const start = +new Date(2026, 11, 23);
  const end = +new Date(2027, 0, 11);
  if (!mark || Date.now() >= end || document.getElementById('rr-snow-26')) return;
  const footer = mark.closest('footer');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const duration = 180000;
  let timer, teardown;
  function sync() {
    clearTimeout(timer);
    const now = Date.now();
    if (now >= start && now < end) {
      if (!teardown) teardown = mount();
    } else if (teardown) {
      teardown();
      teardown = null;
    }
    if (now >= end) {
      document.removeEventListener('visibilitychange',sync);
      window.removeEventListener('pageshow',sync);
      return;
    }
    timer = setTimeout(sync, Math.min(86400000, (now < start ? start : end) - now));
  }
  // Tile a few small, pre-rendered snow fields. Only transforms move during
  // scrolling; no full-screen canvas repaint or per-flake DOM nodes.
  function snowfall() {
    const view = document.createElement('div');
    view.id = 'rr-snowfall-26';
    view.setAttribute('aria-hidden','true');
    let seed = 42617;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    function field(w,h,count,radius,period,wind) {
      const tile = document.createElement('canvas');
      tile.width = w*2;
      tile.height = h*2;
      const g = tile.getContext('2d');
      g.scale(2,2);
      for (let i=0; i<count; i++) {
        const x=8+random()*(w-16), y=8+random()*(h-16);
        const r=radius*(.52+random()*.64);
        g.globalAlpha=.56+.4*random();
        // A soft blue-grey shadow gives the white flakes depth on pale areas.
        const shade=g.createRadialGradient(x,y+r*.42,0,x,y+r*.42,r*2.1);
        shade.addColorStop(0,'rgba(95,148,201,.50)');
        shade.addColorStop(1,'rgba(141,182,221,0)');
        g.fillStyle=shade;
        g.fillRect(x-r*2.1,y-r*2.1,r*4.2,r*4.8);
        const light=g.createRadialGradient(x,y,0,x,y,r*1.28);
        light.addColorStop(0,'#fff');
        light.addColorStop(.55,'rgba(255,255,255,.92)');
        light.addColorStop(1,'rgba(255,255,255,0)');
        g.fillStyle=light;
        g.fillRect(x-r*1.3,y-r*1.3,r*2.6,r*2.6);
        if(i%4===0) {
          g.fillStyle='rgba(255,255,255,.84)';
          g.beginPath();
          g.arc(x+.77*r,y-.29*r,.48*r,0,2*Math.PI);
          g.fill();
        }
      }
      const layer=document.createElement('div');
      layer.style.cssText=`--fall:${h}px;--wind:${wind}px;background-image:url("${tile.toDataURL()}");background-size:${w}px ${h}px;animation-duration:${period}s`;
      view.append(layer);
    }
    field(341,371,53,1.18,12,10);
    field(421,443,37,1.85,9.4,-17);
    field(487,513,16,2.8,7.2,24);

    // A separate, low ridge follows the bottom of the viewport, including
    // the safe-area inset on edge-to-edge phones. Its height never grows.
    const edge=document.createElement('canvas');
    edge.width=1440; edge.height=96;
    const g=edge.getContext('2d');
    for(let k=0;k<2;k++){
      const base=k?57:31;
      const frost=g.createLinearGradient(0,base-10,0,base+43);
      frost.addColorStop(0,'#fff');
      frost.addColorStop(.45,'#f3f9ff');
      frost.addColorStop(1,k?'#e1edfa':'#c6daf1');
      g.beginPath(); g.moveTo(0,96);
      let grain=0;
      for(let x=0;x<=1440;x++){
        grain=grain*.84+(random()-.5)*3;
        const y=base+7*Math.sin(.012*x+3*k)+4*Math.sin(.032*x+k)+2*Math.cos(.083*x)+grain;
        g.lineTo(x,y);
      }
      g.lineTo(1440,96); g.closePath();
      g.shadowColor='rgba(104,150,200,.34)';g.shadowBlur=13;
      g.fillStyle=frost;g.fill();
    }
    view.append(edge);
    document.body.append(view);
    return view;
  }
  function mount() {
    const cv = document.createElement('canvas'), sky = document.createElement('div');
    const ctx = cv.getContext('2d');
    if (!ctx) return () => {};
    const banks = document.createElement('div');
    const canAnimate = typeof banks.animate === 'function';
    const style = document.createElement('style');
    style.textContent = `
      #rr-snowfall-26 {position:fixed;inset:0;overflow:hidden;pointer-events:none;user-select:none;z-index:20;contain:strict}
      html.rr-entering #rr-snowfall-26 {z-index:2147483001}
      #rr-snowfall-26>div {position:absolute;inset:calc(-1 * var(--fall)) -28px 0;animation:rr-fall-26 linear infinite}
      @keyframes rr-fall-26 {
        0% {transform:translate3d(0,0,0)}
        25% {transform:translate3d(var(--wind),calc(var(--fall) * .25),0)}
        50% {transform:translate3d(0,calc(var(--fall) * .5),0)}
        75% {transform:translate3d(calc(-1 * var(--wind)),calc(var(--fall) * .75),0)}
        100% {transform:translate3d(0,var(--fall),0)}
      }
      #rr-snowfall-26>canvas {position:absolute;bottom:env(safe-area-inset-bottom,0px);left:0;width:100%;height:clamp(21px,3vw,36px)}
      #rr-snowfall-26::after {content:"";position:absolute;inset:auto 0 0;height:calc(env(safe-area-inset-bottom,0px) + 1px);background:#e1edfa}
      @media (prefers-reduced-motion:reduce){#rr-snowfall-26>div {animation:none;display:none}}
      .ft.rr-snow-on .wm { position:relative; margin-top:max(30px,.71em); margin-bottom:.45em }
      #rr-snow-26,.ft .rr-snow-sky,.ft .rr-snow-banks {position:absolute;left:0;width:100%;pointer-events:none;user-select:none}
      .ft .rr-snow-sky {background:linear-gradient(transparent,#cfdfef 51%,#e0ebf6 77%,transparent)}
      .ft .rr-snow-banks {overflow:hidden;z-index:1}
      .ft .rr-snow-banks canvas {position:absolute;bottom:0;left:0;width:100%}
      .ft .rr-snow-banks::after {content:"";position:absolute;top:84%;bottom:0;left:0;right:0;background:linear-gradient(transparent,#f4f4f2)}
      #rr-snow-26 {z-index:1}
      @media print {#rr-snowfall-26,#rr-snow-26,.ft .rr-snow-sky,.ft .rr-snow-banks {display:none}}
    `;
    cv.id = 'rr-snow-26';
    sky.className = 'rr-snow-sky';
    banks.className = 'rr-snow-banks';
    const scene = [sky,banks,cv];
    for (const el of scene) el.setAttribute('aria-hidden','true');
    document.head.append(style);
    const view=snowfall();
    footer.classList.add('rr-snow-on');
    footer.prepend(sky);
    footer.append(banks,cv);

    let width, height, unit, visible = false, frame = 0, last = null, motion = 0;
    let flakes, layers = [];
    let active=0, since=null, inView=false;
    const panel=document.getElementById('rr-chat-panel');
    const clock=()=>Math.min(duration,active+(since===null?0:Math.max(0,performance.now()-since)));
    function updateClock() {
      active=visible ? clock() : 0;
      // A partially revealed wordmark or one behind the chat is not being read.
      const watching=inView && !document.hidden && !reduce.matches &&
        (!panel || panel.hidden) && !document.documentElement.classList.contains('rr-entering');
      since=watching ? performance.now() : null;
    }
    let seed = 73112;
    const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const { sin, cos, exp, floor, min, max, PI } = Math;
    const limit = x => min(1,max(0,x));
    const smooth = x => x*x*(3-2*x);
    const hill = (x,w) => exp(-.5*(x/w)**2);
    function tile(w,h) {
      const pane = document.createElement('canvas');
      pane.width=w; pane.height=h;
      return pane;
    }
    // Rasterize the three contours only on layout changes. Crop away empty
    // sky and shade before masking, avoiding thousands of clipped gradient fills.
    function sculpt(line, rise, depth, shade, texture) {
      let top = height;
      for (let i=0;i<width;i++) top=min(top,line[i]);
      top=max(0,floor(top-3*unit-2));
      const pane=tile(width,height-top), g=pane.getContext('2d');
      pane.style.height=(100*pane.height/height)+'%';
      const grad=g.createLinearGradient(0,0,0,depth*unit);
      grad.addColorStop(0,'#fff');grad.addColorStop(.23,'#f5faff');
      grad.addColorStop(.81,shade);grad.addColorStop(1,'#dbe8f7');
      g.fillStyle=grad;
      const radius=max(4,Math.round(18*unit));
      let sum=0;
      for(let i=-radius;i<=radius;i++)sum+=line[max(0,i)];
      for(let i=0;i<width;i++){
        g.setTransform(1,0,0,1,0,sum/(radius*2+1)-top);
        g.fillRect(i,-height,1,2*height);
        sum+=line[min(width,i+radius+1)]-line[max(0,i-radius)];
      }
      g.setTransform(1,0,0,1,0,-top);
      g.fillStyle=texture;g.fillRect(0,top,width,height-top);
      g.beginPath();g.moveTo(-5,height);
      for(let i=0;i<=width;i++)g.lineTo(i,line[i]);
      g.lineTo(width+5,height);g.closePath();
      g.globalCompositeOperation='destination-in';g.fillStyle='#fff';g.fill();
      g.globalCompositeOperation='source-over';
      g.strokeStyle='rgba(255,255,255,.86)';g.lineWidth=max(1,unit*1.75);g.stroke();
      banks.append(pane);
      return {pane, line, rise:rise*unit, animation:null};
    }
    function resize() {
      if (!visible || document.hidden) return;
      const box = mark.getBoundingClientRect(), area = footer.getBoundingClientRect();
      if (!box.height || !area.width) return;
      const top = box.top-area.top-box.height*.68;
      const h = box.height*2.16;
      const half = min(.49, 2.58*parseFloat(getComputedStyle(mark).fontSize)/area.width);
      for(const el of scene) {
        el.style.top=top+'px';
        el.style.height=h+'px';
      }
      const dpr = min(2,devicePixelRatio||1,1920/area.width);
      const w = Math.round(area.width*dpr), nh = Math.round(h*dpr);
      if (width===w && height===nh) return;
      width=cv.width=w; height=cv.height=nh;
      unit=height/300;
      seed=73112;

      const dust=tile(320,200), g=dust.getContext('2d');
      const specks=g.createImageData(dust.width,dust.height), pixels=specks.data;
      for(let i=0;i<10800;i++){
        const at=4*floor(rand()*dust.width*dust.height), light=rand()>.36;
        pixels[at]=light?255:78;
        pixels[at+1]=light?255:127;
        pixels[at+2]=light?255:175;
        pixels[at+3]=light?80:14;
      }
      g.putImageData(specks,0,0);
      const texture=ctx.createPattern(dust,'repeat');
      // Fine relief at five different scales, with distinct windward and lee slopes.
      const [ridge,foreground,low] = Array.from({length:3},(_,k)=>{
        const values=new Float32Array(width+1);
        for(const scale of [1,3,8,22,57]){
          const size=max(2,scale*unit), amplitude=(1.15+scale**.62)*unit*(1-k*.24);
          const knots=Array.from({length:Math.ceil(width/size)+2},()=>rand()-.5);
          for(let i=0;i<=width;i++){
            const t=i/size,j=floor(t);
            values[i]+=(knots[j]+(knots[j+1]-knots[j])*smooth(t-j))*amplitude;
          }
        }
        return values;
      });
      for(let x=0;x<=width;x++){
        const u=x/width, left=hill(u-(.5-half*.86),.10);
        const ripples=5*sin(13*u+.9)+3*cos(28*u+.4)+2*sin(42*u);
        ridge[x]+=(76-9*left+ripples)*unit;
        foreground[x]+=(130-13*left+17*sin(10*u-1.7)+8*cos(22*u))*unit;
        low[x]+=(218+9*sin(13*u+2)-8*cos(7*u))*unit;
      }
      for(const layer of layers) {
        if(layer.animation)layer.animation.cancel();
        layer.pane.remove();
      }
      layers=[
        sculpt(ridge,146,126,'#bcd1e9',texture),
        sculpt(foreground,121,106,'#c8daed',texture),
        sculpt(low,48,86,'#d8e6f3',texture)
      ];
      const size=unit**.7;
      flakes = Array.from({length:min(295,Math.round(70+area.width*.12))},(_,i)=>{
        const z=rand()**1.7, near=i%17===0;
        const x=rand()*width,y=rand(),speed=.12+.22*z+rand()*.093;
        const d=max(2.5,size*(2.7+5.3*z+rand()*2.6)*(near?2.55:1));
        return {x,y,speed,d,near,phase:rand()*2*PI,drift:unit*(6+8*z),alpha:.57+.42*z};
      });
      return true;
    }
    // Start gently. The transform easing in run() follows the same quadratic
    // curve so the collision edge, including after a resume, stays in sync.
    function remaining(elapsed) {
      const p=elapsed/duration;
      return 1-p*(1+p)*.5;
    }
    function paint(t, elapsed) {
      const rest=remaining(elapsed);
      const back=layers[0], front=layers[1];
      const dy=rest*back.rise, fy=rest*front.rise;
      ctx.clearRect(0,0,width,height);
      ctx.fillStyle='#fff';
      for(const f of flakes) {
        const a=f.phase;
        const v=((f.y+t*f.speed)%1)*1.14-.08;
        if(v<0||v>1)continue;
        const wind=16*sin(t*.69+2*v)+9*sin(t*1.02+a)+4*sin(1.78*t+2*a);
        const x=(f.x+t*f.drift+width+wind*unit)%width;
        const y=v*height;
        const stop=f.near?front.line[floor(x)]+fy:back.line[floor(x)]+dy;
        if(y>stop+unit)continue;
        const d=f.d*(.93+.12*cos(3*t+a));
        const alpha=limit(v/.16)*f.alpha*limit((stop-y+unit*2)/max(1,d*.42));
        if(f.near){
          const halo=ctx.createRadialGradient(x,y,0,x,y,d*.48);
          halo.addColorStop(0,'#fff');
          halo.addColorStop(.4,'rgba(255,255,255,.66)');
          halo.addColorStop(1,'rgba(255,255,255,0)');
          ctx.globalAlpha=alpha;ctx.fillStyle=halo;
          ctx.fillRect(x-d*.5,y-d*.5,d,d);
          ctx.fillStyle='#fff';
        } else {
          ctx.globalAlpha=alpha*.25;
          ctx.beginPath();ctx.arc(x,y,d*.39,0,2*PI);ctx.fill();
          ctx.globalAlpha=alpha;
          ctx.beginPath();ctx.arc(x,y,d*.23,0,2*PI);
          if(d>5){
            const angle=a+1.4*t;
            const cx=x+d*.18*cos(angle), cy=y+d*.18*sin(angle);
            ctx.moveTo(cx+d*.14,cy);
            ctx.arc(cx,cy,d*.14,0,2*PI);
          }
          ctx.fill();
        }
      }
      ctx.globalAlpha=1;
    }
    function translate(layer, rest) {
      return 'translate3d(0,'+(layer.rise*rest/layer.pane.height*100)+'%,0)';
    }
    function step(now){
      frame=0;
      if(!visible||document.hidden||!width||reduce.matches)return;
      // Follow the display refresh and avoid jumping after a main-thread stall.
      if(last!==null)motion+=min(40,max(0,now-last))*.001;
      last=now;
      const elapsed=clock();
      if(!canAnimate && since!==null){
        for(const layer of layers)layer.pane.style.transform=translate(layer,remaining(elapsed));
      }
      paint(motion,elapsed);
      frame=requestAnimationFrame(step);
    }
    function run(){
      updateClock();
      if(frame)cancelAnimationFrame(frame);
      frame=0;last=null;
      const live=visible&&!document.hidden&&width>0;
      const still=reduce.matches,elapsed=still?0:clock();
      for(const layer of layers){
        if(layer.animation)layer.animation.cancel();
        layer.animation=null;
        // Freeze the current height when hidden, including Safari tab snapshots.
        layer.pane.style.transform=translate(layer,remaining(elapsed));
        if(live && since!==null && elapsed<duration && canAnimate){
          layer.animation=layer.pane.animate(
            [{transform:translate(layer,1)},{transform:translate(layer,0)}],
            {duration,delay:-elapsed,fill:'both',easing:'cubic-bezier(.333333,.166667,.666667,.5)'}
          );
        }
      }
      if(!live)return;
      if(still)paint(0,0);
      else frame=requestAnimationFrame(step);
    }
    function refresh(){
      resize();
      run();
    }
    function layout(){
      if(!obs)measure();
      else if(resize())run();
    }
    // Start each visit lightly dusted. Only grow while most of the wordmark is visible.
    function visibility(ratio) {
      visible=ratio>0;
      inView=ratio>=.6;
      refresh();
    }
    const obs = 'IntersectionObserver' in window ? new IntersectionObserver(entries=>{
      visibility(entries[entries.length-1].intersectionRatio);
    },{threshold:[0,.01,.6]}) : null;
    function measure(){
      const box=mark.getBoundingClientRect();
      visibility(box.height ? Math.max(0,Math.min(innerHeight,box.bottom)-Math.max(0,box.top))/box.height : 0);
    }
    if(obs)obs.observe(mark);
    else window.addEventListener('scroll',measure,{passive:true});
    const cover=new MutationObserver(run);
    if(panel)cover.observe(panel,{attributes:true,attributeFilter:['hidden']});
    cover.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
    const ro='ResizeObserver' in window ? new ResizeObserver(layout):null;
    if(ro){ro.observe(mark);ro.observe(footer)}
    window.addEventListener('resize',layout);
    window.addEventListener('pageshow',measure);
    function leave(){visible=false;inView=false;run()}
    window.addEventListener('pagehide',leave);
    document.addEventListener('visibilitychange',refresh);
    reduce.addListener(run);
    measure();
    return () => {
      leave();
      cover.disconnect();
      view.remove();
      if(ro)ro.disconnect();
      if(obs)obs.disconnect();
      window.removeEventListener('resize',layout);
      window.removeEventListener('pageshow',measure);
      window.removeEventListener('pagehide',leave);
      window.removeEventListener('scroll',measure);
      document.removeEventListener('visibilitychange',refresh);
      reduce.removeListener(run);
      for(const el of scene)el.remove();
      style.remove();
      footer.classList.remove('rr-snow-on');
    };
  }
  window.addEventListener('pageshow',sync);
  document.addEventListener('visibilitychange',sync);
  sync();
})();
