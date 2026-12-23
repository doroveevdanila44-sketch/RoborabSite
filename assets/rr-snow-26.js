// Winter 2026–27. Time advances on the visible page, including above the fold.
// No requests, identifiers, changes to the real wordmark or pointer handlers.
(() => {
  'use strict';
  const mark = document.querySelector('footer.ft .wm');
  const start = +new Date(2026, 11, 23);
  const end = +new Date(2027, 0, 11);
  if (!mark || Date.now() >= end || document.getElementById('rr-snow-26')) return;
  const footer = mark.closest('footer');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const key = 'rr:footer-snow:2026';
  const duration = 120000;
  let active = 0, since = null, timer, teardown;
  try { active = Math.min(duration, Math.max(0, +sessionStorage.getItem(key) || 0)); } catch {}
  const clock = () => Math.min(duration, active + (since === null ? 0 : Math.max(0, performance.now() - since)));
  function pause() {
    active = clock();
    since = null;
    try { sessionStorage.setItem(key,String(active)); } catch {}
  }
  function sync() {
    clearTimeout(timer);
    const now = Date.now();
    if (now >= start && now < end) {
      if (document.hidden) pause();
      else if (since === null) since = performance.now();
      if (!teardown) teardown = mount();
    } else if (teardown) {
      teardown();
      teardown = null;
    }
    if (now >= end) {
      document.removeEventListener('visibilitychange',sync);
      window.removeEventListener('pageshow',sync);
      window.removeEventListener('pagehide',pause);
      try { sessionStorage.removeItem(key); } catch {}
      return;
    }
    timer = setTimeout(sync, Math.min(86400000, (now < start ? start : end) - now));
  }
  function mount() {
    const cv = document.createElement('canvas'), sky = document.createElement('div');
    const ctx = cv.getContext('2d');
    if (!ctx) return () => {};
    const style = document.createElement('style');
    style.textContent = `
      .ft.rr-snow-on .wm { position:relative; margin-top:max(30px,.71em); margin-bottom:.45em }
      #rr-snow-26,.ft .rr-snow-sky {position:absolute;left:0;width:100%;pointer-events:none;user-select:none}
      .ft .rr-snow-sky {background:linear-gradient(transparent,#cfdfef 51%,#e0ebf6 77%,transparent)}
      #rr-snow-26 {z-index:1}
      @media print {#rr-snow-26,.ft .rr-snow-sky {display:none}}
    `;
    cv.id = 'rr-snow-26';
    sky.className = 'rr-snow-sky';
    for (const el of [sky,cv]) el.setAttribute('aria-hidden','true');
    document.head.append(style);
    footer.classList.add('rr-snow-on');
    footer.prepend(sky);
    footer.append(cv);

    let width, height, unit, visible = false, frame = 0, last = -100, lastBank = -100;
    let flakes, ridge, foreground, texture, snow, sprites, offsets, centers;
    let seed = 73112;
    const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const { sin, cos, exp, floor, min, max, PI } = Math;
    const limit = x => min(1,max(0,x));
    const smooth = x => limit(x)**2*(3-2*limit(x));
    const hill = (x,w) => exp(-.5*(x/w)**2);
    function tile(w,h) {
      const pane = document.createElement('canvas');
      pane.width=w; pane.height=h;
      return pane;
    }
    // Out-of-focus near flakes and irregular clusters of small crystals further away.
    function particle(i) {
      const pane=tile(48,48), g=pane.getContext('2d');
      if (i<3) {
        const blur=g.createRadialGradient(22,22,1,24,24,23);
        blur.addColorStop(0,'#fff'); blur.addColorStop(.42,'rgba(255,255,255,.66)');
        blur.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=blur;g.fillRect(0,0,48,48);
      } else {
        const halo=g.createRadialGradient(24,24,1,24,24,22);
        halo.addColorStop(0,'white');halo.addColorStop(.43,'rgba(255,255,255,.91)');
        halo.addColorStop(1,'rgba(241,248,255,0)');g.fillStyle=halo;g.fillRect(0,0,48,48);
        g.shadowBlur=3;g.shadowColor='rgba(113,155,199,.5)';
        for(let j=0;j<13;j++){
          const a=rand()*PI*2, r=rand()*13;
          g.fillStyle=j<5?'#ecf6ff':'white'; g.beginPath();
          g.arc(24+r*cos(a),24+r*sin(a),rand()*4+3,0,2*PI);g.fill();
        }
      }
      return pane;
    }
    function resize() {
      const box = mark.getBoundingClientRect(), area = footer.getBoundingClientRect();
      if (!box.height || !area.width) return;
      const top = box.top-area.top-box.height*.68;
      const h = box.height*2.16;
      for(const el of [sky,cv]) {
        el.style.top=top+'px';
        el.style.height=h+'px';
      }
      const dpr = min(2,devicePixelRatio||1,1920/area.width);
      const w = Math.round(area.width*dpr), nh = Math.round(h*dpr);
      if (width===w && height===nh) return;
      width=cv.width=w; height=cv.height=nh;
      unit=height/300;
      seed=73112;
      ridge = new Float32Array(width+1); foreground=new Float32Array(width+1);
      snow = tile(width,height); sprites=Array.from({length:11},(_,i)=>particle(i));
      const dust=tile(320,200), g=dust.getContext('2d');
      for(let i=0;i<10800;i++){
        g.fillStyle=rand()>.36?'rgba(255,255,255,.55)':'rgba(78,127,175,.10)';
        g.fillRect(rand()*320,rand()*200,rand()*1.45+.22,rand()+.3);
      }
      texture=snow.getContext('2d').createPattern(dust,'repeat');
      // Fine relief at five different scales, with distinct windward and lee slopes.
      offsets = Array.from({length:3},(_,k)=>{
        const values=new Float32Array(width+1);
        for(const scale of [1,3,8,22,57]){
          const size=max(2,scale*unit);
          const knots=Array.from({length:Math.ceil(width/size)+2},()=>rand()-.5);
          for(let i=0;i<=width;i++){
            const t=i/size,j=floor(t);
            values[i]+=(knots[j]+(knots[j+1]-knots[j])*smooth(t-j))*(1.15+scale**.62)*unit*(1-k*.24);
          }
        }
        return values;
      });
      const half = min(.49, 2.58*parseFloat(getComputedStyle(mark).fontSize)/area.width);
      centers = [.5-half*.86,.5+half*.32];
      flakes = Array.from({length:min(460,Math.round(120+area.width*.19))},(_,i)=>{
        const z=rand()**1.7;
        return {x:rand(),y:rand(),z, speed:.12+.22*z+rand()*.093,
          r:2.7+5.3*z+rand()*2.6,phase:rand()*2*PI,
          sprite:sprites[i%17===0?i%3:3+(i%8)],near:i%17===0};
      });
      lastBank=-100;
      run();
    }
    // The opaque drift grows continuously from the base of Р. At two minutes
    // the entire wordmark, including the registered mark, lies below its ridge.
    function bank(p) {
      const g=snow.getContext('2d'), mid=sin(PI*p);
      const low=new Float32Array(width+1);
      for(let x=0;x<=width;x++){
        const u=x/width, left=hill(u-centers[0],.10), right=hill(u-centers[1],.12);
        const drift=(1-p)*44*left+mid*(16*left+14*right-31*u);
        const ripples=8*sin(13*u+.9)+5*cos(28*u+.4)+3*sin(42*u);
        ridge[x]=(260-195*p-drift+ripples)*unit+offsets[0][x];
        foreground[x]=max(ridge[x]+unit*5,(275-145*p-13*left+17*sin(10*u-1.7)+8*cos(22*u))*unit+offsets[1][x]);
        low[x]=(280-62*p+9*sin(13*u+2)-8*cos(7*u))*unit+offsets[2][x];
      }
      g.clearRect(0,0,width,height);
      function sculpt(line,depth,shade) {
        // Filter the ridge profile for broad lighting, retain the powder edge.
        g.save();
        g.beginPath();g.moveTo(-5,height);
        for(let i=0;i<=width;i++)g.lineTo(i,line[i]);
        g.lineTo(width+5,height);g.closePath();
        g.fillStyle=shade;g.fill();g.clip();
        const radius=max(4,Math.round(18*unit));
        let sum=0;
        const smoothLine = new Float32Array(width+1);
        for(let i=-radius;i<=radius;i++)sum+=line[max(0,i)];
        for(let i=0;i<=width;i++){
          smoothLine[i]=sum/(radius*2+1);
          sum+=line[min(width,i+radius+1)]-line[max(0,i-radius)];
        }
        const grad=g.createLinearGradient(0,0,0,depth);
        grad.addColorStop(0,'#fff');grad.addColorStop(.23,'#f5faff');
        grad.addColorStop(.81,shade);grad.addColorStop(1,'#dbe8f7');
        g.fillStyle=grad;
        for(let i=0;i<width;i++){
          const y=smoothLine[i];
          g.setTransform(1,0,0,1,0,y);
          g.fillRect(i,-height,1,2*height);
        }
        g.setTransform(1,0,0,1,0,0);
        g.fillStyle=texture;g.fill();
        g.restore();
        g.strokeStyle='rgba(255,255,255,.86)';g.lineWidth=max(1,unit*1.75);g.stroke();
      }
      sculpt(ridge,unit*(99+100*p),'#bcd1e9');
      sculpt(foreground,unit*(80+85*p),'#c8daed');
      sculpt(low,unit*86,'#d8e6f3');
      const melt=g.createLinearGradient(0,.84*height,0,height);
      melt.addColorStop(0,'rgba(244,244,242,0)');melt.addColorStop(1,'#f4f4f2');
      g.fillStyle=melt;g.fillRect(0,0,width,height);
    }
    function paint(now) {
      const still=reduce.matches;
      const elapsed=clock(),p=still?0:elapsed/duration;
      if(lastBank<0||Math.abs(lastBank-p)>.001 || (p===1 && lastBank!==1)){
        bank(p);lastBank=p;
      }
      ctx.clearRect(0,0,width,height);
      ctx.drawImage(snow,0,0);
      const t=still?0:now/1000;
      for(const f of flakes) {
        const a=f.phase;
        const y=(((f.y+t*f.speed)%1)*1.14-.08)*height;
        if(y<0||y>height)continue;
        const wind=16*sin(t*.69+2*y/height)+9*sin(t*1.02+a)+4*sin(1.78*t+2*a);
        const x=((f.x*width+t*unit*(6+8*f.z)+width+wind*unit)%width);
        const stop=f.near?foreground[floor(x)]:ridge[floor(x)];
        if(y>stop+unit)continue;
        const d=max(2.5,Math.pow(unit,.7)*(f.near?f.r*2.55:f.r))*(.93+.12*cos(3*t+a));
        ctx.globalAlpha=limit(y/(.16*height))*(.57+.42*f.z)*limit((stop-y+unit*2)/max(1,d*.42));
        ctx.drawImage(f.sprite,x-d/2,y-d/2,d,d);
      }
      ctx.globalAlpha=1;
    }
    function step(now){
      frame=0;
      if(!visible||document.hidden||!width)return;
      if(now-last>=32||reduce.matches){paint(now);last=now}
      if(!reduce.matches) frame=requestAnimationFrame(step);
    }
    function run(){
      if(frame)cancelAnimationFrame(frame);
      frame=0;
      if(visible&&!document.hidden){last=-100;frame=requestAnimationFrame(step)}
    }
    const obs = 'IntersectionObserver' in window ? new IntersectionObserver(entries=>{
      visible=entries[0].isIntersecting;
      if(visible)resize();
      run();
    },{rootMargin:'180px 0px'}) : null;
    if(obs)obs.observe(mark);else visible=true;
    const ro='ResizeObserver' in window ? new ResizeObserver(resize):null;
    if(ro){ro.observe(mark);ro.observe(footer)}
    window.addEventListener('resize',resize);
    document.addEventListener('visibilitychange',run);
    reduce.addListener(run);
    resize();
    return () => {
      visible=false;run();
      if(ro)ro.disconnect();
      if(obs)obs.disconnect();
      window.removeEventListener('resize',resize);
      document.removeEventListener('visibilitychange',run);
      reduce.removeListener(run);
      cv.remove();sky.remove();style.remove();
      footer.classList.remove('rr-snow-on');
    };
  }
  window.addEventListener('pageshow',sync);
  window.addEventListener('pagehide',pause);
  document.addEventListener('visibilitychange',sync);
  sync();
})();
