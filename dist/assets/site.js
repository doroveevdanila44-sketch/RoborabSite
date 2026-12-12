(function(){var b=document.querySelector('.app'),d=document.getElementById('stores');if(!b||!d)return;
b.addEventListener('click',function(){if(d.showModal)d.showModal();else d.setAttribute('open','');try{d.focus({preventScroll:true})}catch(e){}});
d.addEventListener('click',function(e){
  if(e.target.closest('.dl-x')||e.target===d){d.close();return}
  var a=e.target.closest('a[data-empty]');if(a)e.preventDefault()});
})();

(function(){var d=document.getElementById('lb');if(!d)return;var st=document.getElementById('lbst'),cn=document.getElementById('lbcn'),list=[],i=0;
function show(){
  var shot=list[i];
  st.style.backgroundImage=getComputedStyle(shot).backgroundImage;
  if(shot.dataset.clock)st.dataset.clock=shot.dataset.clock;else delete st.dataset.clock;
  st.textContent='';
  shot.querySelectorAll('.shot-brand,.shot-url').forEach(function(overlay){ st.appendChild(overlay.cloneNode(true)); });
  cn.textContent=(i+1)+' / '+list.length;
}
function go(n){i=(i+n+list.length)%list.length;show()}
document.querySelectorAll('.shots').forEach(function(g){g.querySelectorAll('.shot').forEach(function(b,n){b.addEventListener('click',function(){list=[].slice.call(g.querySelectorAll('.shot'));i=n;show();if(d.showModal)d.showModal();else d.setAttribute('open','')})})});
d.querySelector('.x').addEventListener('click',function(){d.close()});
d.querySelector('.pv').addEventListener('click',function(){go(-1)});
d.querySelector('.nx').addEventListener('click',function(){go(1)});
d.addEventListener('click',function(e){if(e.target===d)d.close()});
d.addEventListener('keydown',function(e){if(e.key==='ArrowLeft')go(-1);if(e.key==='ArrowRight')go(1)});
var x0=null;st.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});
st.addEventListener('touchend',function(e){if(x0===null)return;var dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>40)go(dx<0?1:-1);x0=null});
st.addEventListener('click',function(e){var r=st.getBoundingClientRect();go(e.clientX>r.left+r.width/2?1:-1)});
})();


/* РОБОРАБ: единое появление экрана. Каждая часть выезжает из-под соседа.
   Разметка: data-rr-from="top|left|right|bottom|fade"
             data-rr-order="N"  (равные номера идут одновременно, шаг между номерами 480 мс)
             data-rr-parent="селектор" (необязательно: сосед, из которого выезжает, он слегка вздрагивает)
   Запуск:   RoborabReveal.run(rootElement, {speed:1})  // speed < 1 быстрее, > 1 медленнее */
(function (g) {
  'use strict';
  var EASE = 'cubic-bezier(.45,.05,.25,1)';   // мягкий вход и мягкий выход, без резкого старта
  var DUR = 1400, STEP = 480, GAP = 12, STRETCH = 1.1;

  function reduced() {
    return g.matchMedia && g.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  // Выезд одного элемента: сдвиг, открытие по краю соседа, лёгкая вытяжка как у жидкости, мягкое появление
  function emerge(el, dir, o) {
    o = o || {};
    var r = el.getBoundingClientRect();
    var gap = o.gap == null ? GAP : o.gap, dur = (o.dur || DUR) * (o.speed || 1), delay = (o.delay || 0) * (o.speed || 1);
    var s, from, to, clipFrom, origin, stretch;
    if (dir === 'fade') {
      from = { opacity: 0, transform: 'translateY(10px)' }; to = { opacity: 1, transform: 'none' };
      return el.animate([from, to], { duration: dur, delay: delay, easing: EASE, fill: 'both' });
    }
    var vert = dir === 'top' || dir === 'bottom';
    var w = el.offsetWidth || r.width, h = el.offsetHeight || r.height;
    s = (vert ? h : w) + gap;
    var sign = (dir === 'top' || dir === 'left') ? -1 : 1;
    var ax = vert ? 'Y' : 'X';
    origin = { top: '50% 0', bottom: '50% 100%', left: '0 50%', right: '100% 50%' }[dir];
    clipFrom = { top: 'inset(' + s + 'px 0 0 0)', bottom: 'inset(0 0 ' + s + 'px 0)', left: 'inset(0 0 0 ' + s + 'px)', right: 'inset(0 ' + s + 'px 0 0)' }[dir];
    stretch = 'scale' + ax + '(' + STRETCH + ')';
    el.style.transformOrigin = origin;
    return el.animate([
      { transform: 'translate' + ax + '(' + (sign * s) + 'px) ' + stretch, clipPath: clipFrom, opacity: 0 },
      { opacity: 1, offset: .3 },
      { transform: 'none', clipPath: 'inset(0 0 0 0)', opacity: 1 }
    ], { duration: dur, delay: delay, easing: EASE, fill: 'both' });
  }

  // Сосед чуть вздрагивает, когда из него что-то выезжает
  function nudge(el, delay, speed) {
    return el.animate([{ transform: 'scale(1)' }, { transform: 'scale(.985)', offset: .35 }, { transform: 'scale(1)' }],
      { duration: 800 * speed, delay: delay + 120 * speed, easing: 'ease-in-out', composite: 'add' });
  }

  function run(root, opts) {
    opts = opts || {};
    var speed = opts.speed || 1, list = [].slice.call((root || document).querySelectorAll('[data-rr-from]')), anims = [];
    list.forEach(function (el) { el.__rrDir = el.getAttribute('data-rr-from'); });
    if (reduced()) return { cancel: function () {}, finished: Promise.resolve() };
    var base = opts.delay || 0;
    list.forEach(function (el, i) {
      var order = el.hasAttribute('data-rr-order') ? +el.getAttribute('data-rr-order') : i;
      var delay = base + order * STEP;
      anims.push(emerge(el, el.__rrDir, { delay: delay, speed: speed, gap: +el.getAttribute('data-rr-gap') || GAP }));
      var sel = el.getAttribute('data-rr-parent');
      if (sel) { var p = (root || document).querySelector(sel); if (p) anims.push(nudge(p, delay * speed, speed)); }
    });
    var fin = Promise.all(anims.map(function (a) { return a.finished.catch(function () {}); }));
    return { cancel: function () { anims.forEach(function (a) { a.cancel(); }); }, finished: fin };
  }

  g.RoborabReveal = { run: run, emerge: emerge, STEP: STEP, DUR: DUR };
})(window);

/* ---------- движение (по мотивам join-way.com) ---------- */
(function(){
  var root = document.documentElement, body = document.body;
  root.classList.add('js');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  var bot = !!navigator.webdriver;
  function $(s){ return document.querySelector(s); }
  function clamp(v){ return v < 0 ? 0 : v > 1 ? 1 : v; }

  /* вкладки каталога */
  var tabs = [].slice.call(document.querySelectorAll('#tabs [role=tab]')), prods = [].slice.call(document.querySelectorAll('#cgrid .product'));
  function pick(i){
    var id = tabs[i].dataset.t;
    prods.forEach(function(p){ p.classList.toggle('on', p.id === id); });
    var frame = document.getElementById(id).querySelector('.demo-display iframe');
    if (frame) frame.loading = 'eager';
    tabs.forEach(function(t, k){ t.setAttribute('aria-selected', k === i ? 'true' : 'false'); t.tabIndex = k === i ? 0 : -1; });
  }
  if (tabs.length && tabs.length === prods.length) {
    tabs.forEach(function(t, i){
      t.addEventListener('click', function(){ pick(i); });
      t.addEventListener('keydown', function(e){
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
        e.preventDefault(); var n = (i + d + tabs.length) % tabs.length; pick(n); tabs[n].focus();
      });
    });
    pick(0);
    var fromHash = function(){
      var id = location.hash.slice(1);
      try { id = decodeURIComponent(id); } catch(e) { return; }
      var service = document.getElementById(id.toLowerCase());
      if (service && service.matches('a[data-service-alias]')) {
        location.replace(service.href);
        return;
      }
      var k = tabs.findIndex(function(t){ return t.dataset.t === id; });
      if (k >= 0) pick(k);
    };
    window.addEventListener('hashchange', fromHash); fromHash();
  }

  if (bot) { var hb = document.querySelector('.hart'); if (hb) hb.classList.add('go'); return; }

  function textPart(text, delay){
    var motion = document.createElement('span');
    motion.className = 'text-motion';
    motion.style.setProperty('--text-delay', delay + 'ms');
    motion.textContent = text;
    // Когда слово доехало, возвращаем обычный текст: Safari не держит лишних слоёв
    var done = function(e){
      if (e.target !== motion || !motion.parentNode || (e.propertyName && e.propertyName !== 'transform')) return;
      motion.parentNode.replaceChild(document.createTextNode(motion.textContent), motion);
    };
    motion.addEventListener('animationend', done);
    motion.addEventListener('transitionend', done);
    return motion;
  }

  /* столбцы на первом экране растут после заставки */
  var hart = $('.hart');
  function hartGo(){ if (hart) hart.classList.add('go'); }
  /* заставка: один раз за сессию */
  if (!reduce) {
    var seen = false; try { seen = sessionStorage.getItem('rr_splash'); } catch(e) {}
    if (!seen) {
      var sp = document.createElement('div'); sp.className = 'splash'; sp.innerHTML = '<i></i>'; body.appendChild(sp);
      try { sessionStorage.setItem('rr_splash', '1'); } catch(e) {}
      setTimeout(function(){ sp.classList.add('out'); setTimeout(function(){ sp.remove(); }, 800); hartGo(); }, 1000);
    }
    if (seen) setTimeout(hartGo, 200);
    var title = $('#h1');
    var introStart = seen ? 40 : 1080;
    title.classList.add('text-intro');
    title.querySelectorAll('.ln').forEach(function(line, i){
      var text = line.firstChild;
      text.replaceWith(textPart(text.textContent, introStart + i * 90));
    });
    document.querySelectorAll('.hsub,.hcta>a').forEach(function(el, i){
      el.style.setProperty('--text-delay', (introStart + 440 + i * 80) + 'ms');
      el.classList.add('hero-copy-in');
    });
  }

  /* появление блоков снизу */
  if (!reduce && 'IntersectionObserver' in window) {
    var sel = ['.sh','.panel-art','.cols3>div','.ditem','.tabs','.steps li','.way','.faqlist details',
               '.cta .box>div','#lead','#sheet .lab','.dsub','.cols3>div>span','.ditem p','.steps p','.way p',
               '.pilot-copy li','.cta .box p'].join(',');
    var seenP = new Map(), targets = [].slice.call(document.querySelectorAll(sel));
    var headings = [].slice.call(document.querySelectorAll('#sheet h2.t,#sheet h3,#sheet .cols3 b'))
      .filter(function(heading){ return !heading.closest('#cgrid'); });
    headings.forEach(function(heading){
      var walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT), nodes = [], index = 0;
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach(function(node){
        var parts = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach(function(word){
          if (!word) return;
          parts.appendChild(/^\s+$/.test(word) ? document.createTextNode(word) : textPart(word, 80 + Math.min(index++, 10) * 55));
        });
        node.replaceWith(parts);
      });
      heading.classList.add('text-words');
    });
    targets.forEach(function(el){
      var p = el.parentNode, n = seenP.get(p) || 0; seenP.set(p, n + 1);
      el.style.setProperty('--d', Math.min(n, 5) * 0.08 + 's'); el.classList.add('rv');
    });
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){
        if (!e.isIntersecting) return;
        var el = e.target; el.classList.add('in'); io.unobserve(el);
        if (el.classList.contains('rv')) setTimeout(function(){ el.classList.add('done'); }, 1500);
      });
    }, {threshold: 0.1, rootMargin: '0px 0px -6% 0px'});
    targets.concat(headings).forEach(function(el){ io.observe(el); });
  }

  /* зерно первого экрана: то же, что в окне РОБОРАБ */
  try {
    var gn = document.createElement('canvas'); gn.width = gn.height = 160; var gx = gn.getContext('2d'), gi = gx.createImageData(160, 160);
    for (var gq = 0; gq < gi.data.length; gq += 4) { var gv = Math.random() * 255 | 0; gi.data[gq] = gi.data[gq + 1] = gi.data[gq + 2] = gv; gi.data[gq + 3] = 22; }
    gx.putImageData(gi, 0, 0); root.style.setProperty('--grain', 'url(' + gn.toDataURL() + ')');
  } catch (e) {}

  /* первый экран: окно-пилюля раскрывается на весь экран, дальше проступает надпись, потом наезжает лист */
  var COLORS = {hero: '#f4f4f2', open: '#0656a6', bg: '#f4f4f2', deep: '#141414'};
  root.classList.add('has-backdrop');
  var meta = document.querySelector('meta[name="theme-color"]');
  if (!meta) { meta = document.createElement('meta'); meta.name = 'theme-color'; document.head.appendChild(meta); }
  var sheetEl = document.getElementById('sheet'), darks = [].slice.call(document.querySelectorAll('.dk'));
  // Геометрию листа и тёмных блоков считаем один раз (в координатах документа), а не на каждом кадре:
  // чтения getBoundingClientRect после записи стилей заставляли браузер пересчитывать раскладку при каждом шаге прокрутки.
  var sheetTop = 0, darkR = [];
  function cacheGeo(){
    var sc = window.scrollY || 0;
    if (sheetEl) sheetTop = sheetEl.getBoundingClientRect().top + sc;
    darkR = darks.map(function(d){ var r = d.getBoundingClientRect(); return [r.top + sc, r.bottom + sc]; });
  }
  function colorAtTop(y, open){
    if (sheetEl && sheetTop > y) return open ? 'open' : 'hero';
    for (var i = 0; i < darkR.length; i++) if (darkR[i][0] <= y && darkR[i][1] >= y) return 'deep';
    return 'bg';
  }
  var lastColor, stageHidden = false;
  function paintEdges(y, open){
    var color = COLORS[colorAtTop(y + 1, open)];
    if (color !== lastColor) {
      lastColor = color; meta.content = color;
      root.style.backgroundColor = color; body.style.backgroundColor = color;
    }
    if (stage && sheetEl) {
      var covered = sheetTop <= y;
      if (covered !== stageHidden) { stageHidden = covered; stage.style.visibility = covered ? 'hidden' : ''; }
    }
  }
  var stage = $('#stage'), htext = $('#htext'), himg = $('#himg'), hword = $('#hword'), pill = $('#pill');
  var scrollCue = stage.querySelector('.hero-scroll-cue');
  var visualViewport = window.visualViewport, cueHeight = 0, cueRaf = 0;
  function syncHeroViewport(){
    cueRaf = 0;
    if (visualViewport.scale !== 1 || visualViewport.height <= 0) return;
    var height = visualViewport.height + visualViewport.offsetTop;
    if (height === cueHeight) return;
    cueHeight = height;
    scrollCue.style.setProperty('--hero-visible-height', height + 'px');
  }
  function queueHeroViewport(){
    if (!cueRaf) cueRaf = requestAnimationFrame(syncHeroViewport);
  }
  if (visualViewport) {
    syncHeroViewport();
    visualViewport.addEventListener('resize', queueHeroViewport);
    visualViewport.addEventListener('scroll', queueHeroViewport, {passive:true});
    window.addEventListener('pageshow', queueHeroViewport);
  }
  var R = null, heroHeight = 0;
  var nativeScroll = !reduce && window.CSS && CSS.supports('animation-timeline', 'scroll()');
  function pillClip(scale){
    return 'inset(' + [R.t, R.r, R.b, R.l].map(function(edge){ return (edge * scale).toFixed(2) + 'px'; }).join(' ') +
      ' round ' + (R.h / 2 * scale).toFixed(2) + 'px)';
  }
  function measure(){
    heroHeight = stage.parentElement.clientHeight / 3;
    var pr = pill.getBoundingClientRect(), sr = stage.getBoundingClientRect();
    // Вычитаем текущий сдвиг текста: координаты окна нужны в исходной позиции.
    var ht = htext.getBoundingClientRect().top - sr.top - htext.offsetTop;
    R = {l: pr.left - sr.left, t: pr.top - sr.top - ht, r: sr.right - pr.right, b: sr.bottom - pr.bottom + ht, h: pr.height};
    // зерно только на иллюстрации: под текстом, плашкой и кнопками мягкие чистые зоны (маска строится по реальным размерам)
    var ha = document.querySelector('.hart');
    if (ha) {
      var hr = ha.getBoundingClientRect(), W = Math.round(hr.width), H = Math.round(hr.height), rects = [];
      function addRect(r){ if (r && r.width > 1 && r.height > 1) rects.push([r.left - hr.left, r.top - hr.top - ht, r.width, r.height]); }
      function textRect(el){ var g = document.createRange(); g.selectNodeContents(el); return g.getBoundingClientRect(); }
      [].forEach.call(document.querySelectorAll('#h1 .ln'), function(el){ addRect(textRect(el)); });
      addRect(textRect(document.querySelector('.hsub')));
      [].forEach.call(document.querySelectorAll('.hcta .btn, .hcta .lnk'), function(el){ addRect(el.getBoundingClientRect()); });
      var px = 44, py = 30, holes = rects.map(function(r){
        return '<rect x="' + (r[0] - px).toFixed(0) + '" y="' + (r[1] - py).toFixed(0) + '" width="' + (r[2] + px * 2).toFixed(0) + '" height="' + (r[3] + py * 2).toFixed(0) + '" rx="34" fill="#000" filter="url(#b)"/>';
      }).join('');
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none"><defs><filter id="b" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="26"/></filter><mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="' + W + '" height="' + H + '"><rect width="' + W + '" height="' + H + '" fill="#fff"/>' + holes + '</mask></defs><rect width="' + W + '" height="' + H + '" fill="#000" mask="url(#m)"/></svg>';
      ha.style.setProperty('--tm', 'url("data:image/svg+xml,' + encodeURIComponent(svg).replace(/'/g, '%27').replace(/"/g, '%22') + '")');
    }
    if (nativeScroll) {
      himg.style.setProperty('--hero-pill-clip', pillClip(1));
      stage.setAttribute('data-scroll-hero', '');
    }
    cacheGeo();
    frame();
  }
  var raf = 0;
  var lastCp = '', lastHo = '', lastWo = '', lastWy = '';
  var copyHidden = false;
  function frame(){
    var y = window.scrollY || 0, vh = heroHeight;
    if (reduce || !R || !vh) { paintEdges(y, false); return; }
    var t = clamp(y / (vh * 0.6)), e = 1 - Math.pow(1 - t, 3);
    var to = clamp(y / (vh * 0.3));
    if ((to === 1) !== copyHidden) {
      copyHidden = to === 1;
      htext.toggleAttribute('inert', copyHidden);
      scrollCue.toggleAttribute('inert', copyHidden);
    }
    paintEdges(y, e > 0.985);
    if (nativeScroll || stageHidden) return;
    var cp = pillClip(1 - e);
    if (cp !== lastCp) { lastCp = cp; himg.style.clipPath = cp; himg.style.setProperty('--sc', (1.18 - 0.18 * e).toFixed(3)); }
    var ho = (1 - to).toFixed(3), hy = 'translateY(' + (-to * 50).toFixed(1) + 'px)';
    if (ho !== lastHo) {
      lastHo = ho; htext.style.opacity = ho; htext.style.transform = hy;
      scrollCue.style.setProperty('--hero-copy-opacity', ho);
    }
    var wi = clamp((y - vh * 0.3) / (vh * 0.45)), wout = 1 - clamp((y - vh * 1.5) / (vh * 0.5));
    var wo = (wi * wout).toFixed(3), wy = ((1 - wi) * 40 - clamp((y - vh) / vh) * 60).toFixed(1) + 'px';
    if (wo !== lastWo) { lastWo = wo; hword.style.setProperty('--wo', wo); }
    if (wy !== lastWy) { lastWy = wy; hword.style.setProperty('--wy', wy); }
  }
  window.addEventListener('scroll', function(){
    if (!raf) raf = requestAnimationFrame(function(){ raf = 0; frame(); });
  }, {passive:true});
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  measure();
  if ('ResizeObserver' in window) {
    new ResizeObserver(measure).observe(stage);
    var roT = 0;
    new ResizeObserver(function(){
      clearTimeout(roT);
      roT = setTimeout(function(){ cacheGeo(); frame(); }, 120);
    }).observe(body);
  } else {
    window.addEventListener('resize', measure);
    window.addEventListener('load', measure);
  }


  /* ===== Живые эффекты ===== */
  function onScreen(el, cb, opts){ if (!el || !('IntersectionObserver' in window)) return; new IntersectionObserver(function(es){ cb(es[0].isIntersecting); }, opts || {}).observe(el); }

  /* 2. Жидкий градиент в окне «РОБОРАБ»: маленький холст, браузер сам растягивает, 30 кадров в секунду */
  (function(){
    var c = $('#liquid'); if (!c) return;
    var ctx = c.getContext('2d', {alpha: false}), live = false, last = 0, scrolling = false, scT = 0;
    // пока идёт прокрутка, градиент не перерисовываем: главный поток нужен для анимации героя
    window.addEventListener('scroll', function(){ scrolling = true; clearTimeout(scT); scT = setTimeout(function(){ scrolling = false; }, 140); }, {passive: true});
    var blobs = [
      {c:[10,132,255], a:.95, r:.62, x:.25, y:.35, ax:.34, ay:.3, sx:.42, sy:.37, p:0},
      {c:[4,16,40], a:.9, r:.55, x:.78, y:.68, ax:.3, ay:.28, sx:.33, sy:.46, p:1.7},
      {c:[166,208,255], a:.95, r:.5, x:.62, y:.22, ax:.36, ay:.32, sx:.51, sy:.39, p:3.1},
      {c:[5,50,130], a:.9, r:.55, x:.18, y:.82, ax:.3, ay:.34, sx:.29, sy:.44, p:4.4},
      {c:[60,160,255], a:.95, r:.46, x:.5, y:.5, ax:.4, ay:.36, sx:.57, sy:.31, p:2.2},
      {c:[20,20,20], a:.7, r:.45, x:.85, y:.15, ax:.3, ay:.3, sx:.36, sy:.52, p:5.3}
    ];
    try {
      var n = document.createElement('canvas'); n.width = n.height = 160; var nx = n.getContext('2d'), img = nx.createImageData(160, 160);
      for (var q = 0; q < img.data.length; q += 4) { var v = Math.random() * 255 | 0; img.data[q] = img.data[q + 1] = img.data[q + 2] = v; img.data[q + 3] = 22; }
      nx.putImageData(img, 0, 0); c.parentNode.style.setProperty('--grain', 'url(' + n.toDataURL() + ')');
    } catch (e) {}
    function size(){ c.width = 128; c.height = Math.max(48, Math.round(128 * c.clientHeight / Math.max(1, c.clientWidth))); }
    size(); window.addEventListener('resize', size);
    onScreen($('#himg'), function(v){ live = v; if (v) kick(); });
    function draw(t){
      var w = c.width, h = c.height, m = Math.max(w, h);
      ctx.fillStyle = '#0656a6'; ctx.fillRect(0, 0, w, h);
      for (var i = 0; i < blobs.length; i++) {
        var b = blobs[i];
        var x = (b.x + Math.sin(t * b.sx + b.p) * b.ax + Math.sin(t * b.sy * .6 + b.p * 2) * .08) * w;
        var y = (b.y + Math.cos(t * b.sy + b.p) * b.ay) * h;
        var r = b.r * m * (1 + Math.sin(t * .5 + b.p) * .2);
        var g = ctx.createRadialGradient(x, y, 0, x, y, r), col = b.c.join(',');
        g.addColorStop(0, 'rgba(' + col + ',' + b.a + ')'); g.addColorStop(1, 'rgba(' + col + ',0)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      }
    }
    var raf = 0;
    function loop(now){
      raf = 0; if (!live) return;
      if (scrolling) { raf = requestAnimationFrame(loop); return; }
      if (now - last > 33) { last = now; draw(now / 1000 * 1.7); }
      raf = requestAnimationFrame(loop);
    }
    function kick(){ if (!raf) raf = requestAnimationFrame(loop); }
    draw(0);
    if (reduce) live = false;
  })();

  /* Слово «РОБОРАБ» на холсте: только там, где первый экран держится анимацией по прокрутке (телефоны) */
  (function(){
    var hw = $('#hword'); if (!hw || !window.CSS || !CSS.supports) return;
    if (!matchMedia('(pointer:coarse)').matches || !CSS.supports('animation-timeline', 'scroll()')) return;
    var text = hw.textContent, c = document.createElement('canvas'), lastSize;
    c.setAttribute('aria-hidden', 'true');
    function build(force){
      var cs = getComputedStyle(hw), fs = parseFloat(cs.fontSize) || 80, W = hw.clientWidth; if (!W) return;
      var H = Math.ceil(fs * 1.4), dpr = Math.min(2, window.devicePixelRatio || 1);
      var size = [W, H, fs, dpr].join(':');
      if (force !== true && size === lastSize) return;
      lastSize = size;
      c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
      c.style.height = H + 'px'; c.style.top = ((fs - H) / 2) + 'px';
      var x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
      x.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + fs + 'px ' + cs.fontFamily;
      try { x.letterSpacing = cs.letterSpacing; } catch (e) {}
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff';
      x.fillText(text, W / 2, H / 2 + fs * .04);
    }
    hw.appendChild(c); hw.classList.add('is-canvas'); build();
    window.addEventListener('resize', build);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ build(true); });
    else window.addEventListener('load', function(){ build(true); });
  })();

  /* Иллюстрации отраслей двигаются, только когда видны */
  document.querySelectorAll('.ind-svg').forEach(function(svg){
    if (!svg.pauseAnimations) return;
    svg.pauseAnimations();
    if (!reduce) onScreen(svg, function(v){ if (v) svg.unpauseAnimations(); else svg.pauseAnimations(); });
  });

  /* 5. Чат печатает поверх телефона */
  (function(){
    var box = $('#dchat'); if (!box) return;
    var SCRIPT = [
      ['bot', 'Здравствуйте! Расскажите о своём деле: я на связи в любое время, а специалист изучит итог и предложит решение.'],
      ['me', 'Сдаю 4 квартиры посуточно, путаюсь в бронях'],
      ['bot', 'Понял. На скольких площадках объявления?'],
      ['me', 'Авито и Суточно'],
      ['bot', 'Подойдёт Букинг-CRM: даты закроются на обеих площадках сами.']
    ];
    function wait(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
    function add(who, text){ var d = document.createElement('div'); d.className = 'dmsg' + (who === 'me' ? ' me' : ''); d.textContent = text; box.appendChild(d); fit(); return d; }
    function fit(){ while (box.children.length > 1 && box.scrollHeight > box.clientHeight + 1) box.firstChild.remove(); }
    if (reduce) { SCRIPT.forEach(function(m){ add(m[0], m[1]); }); return; }
    var started = false, live = false;
    async function play(){
      for (;;) {
        box.innerHTML = '';
        await wait(800);
        for (var i = 0; i < SCRIPT.length; i++) {
          while (!live) await wait(400);
          var who = SCRIPT[i][0], text = SCRIPT[i][1];
          if (who === 'bot') {
            var t = document.createElement('div'); t.className = 'dmsg typing'; t.innerHTML = '<i></i><i></i><i></i>'; box.appendChild(t);
            await wait(1000); t.remove();
            var d = add(who, '');
            for (var k = 1; k <= text.length; k++) { d.textContent = text.slice(0, k); fit(); await wait(16); }
          } else { await wait(600); add(who, text); }
          await wait(900);
        }
        await wait(4000);
      }
    }
    onScreen(box, function(v){ live = v; if (v && !started) { started = true; play(); } }, {threshold: .3});
  })();

  /* 5б. Блок «Что дальше»: чат становится приложением */
  (function(){
    var pc = $('#pc'), box = $('#pchat'), chat = $('#pchatl'), app = $('#papp'), fx = $('#pfx'), dock = $('#pdock');
    if (!pc || !box || !chat || !app) return;
    var scr = pc.parentNode, sky = chat.querySelector('.pc-sky'), hdr = app.querySelector('.pc-hdr'), wm = app.querySelector('.pc-wm'), gear = app.querySelector('.pc-gear');
    var btns = [].slice.call(dock.children);
    function scale(){ pc.style.setProperty('--k', (scr.clientWidth / 300) || 1); }
    scale(); if ('ResizeObserver' in window) new ResizeObserver(scale).observe(scr); else addEventListener('resize', scale);
    var SCRIPT = [
      ['bot', 'Собрали для вас Фитнес-CRM и подтянули вашу базу клиентов.'],
      ['card'],
      ['bot', 'Готовы к запуску бесплатного пилота?'],
      ['me', 'Да, можете запускать'],
      ['bot', 'Запускаем.']
    ];
    var IO = 'cubic-bezier(.65,0,.35,1)', OUT = 'cubic-bezier(.22,1,.36,1)', APPLE = 'cubic-bezier(.32,.72,0,1)';
    var anims = [], timers = [], rev = null;
    function wait(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
    function later(f, ms){ timers.push(setTimeout(f, ms)); }
    function A(el, kf, o){ var a = el.animate(kf, Object.assign({fill:'both', easing:IO}, o)); anims.push(a); return a; }
    function fit(){
      while (box.children.length > 1 && box.scrollHeight > box.clientHeight + 1) {
        var oldest = box.querySelector('.pm:not(.card)');
        if (!oldest || oldest === box.lastElementChild) break;
        oldest.remove();
      }
    }
    function add(who, text){
      var d = document.createElement('div');
      if (who === 'card') { d.className = 'pm card'; d.innerHTML = '<span class="k">Решение</span><b>Фитнес-CRM</b><small>Ваша база клиентов уже внутри</small>'; }
      else { d.className = 'pm' + (who === 'me' ? ' u' : ''); d.textContent = text; }
      box.appendChild(d); fit(); return d;
    }
    function rect(el){ var k = parseFloat(pc.style.getPropertyValue('--k')) || 1, r = el.getBoundingClientRect(), p = pc.getBoundingClientRect();
      return {x:(r.left - p.left) / k, y:(r.top - p.top) / k, w:r.width / k, h:r.height / k}; }
    function reset(){
      if (rev) { rev.cancel(); rev = null; }
      timers.forEach(clearTimeout); timers = [];
      anims.forEach(function(a){ a.cancel(); }); anims = []; fx.innerHTML = '';
      pc.querySelectorAll('.pc-morph,.pc > .pm').forEach(function(e){ e.remove(); });
      scr.classList.remove('light'); box.style.overflow = ''; box.style.zIndex = ''; app.classList.add('pre'); chat.style.visibility = ''; box.innerHTML = '';
    }
    if (reduce || !window.RoborabReveal || !pc.animate) { SCRIPT.forEach(function(m){ add(m[0], m[1]); }); app.classList.remove('pre'); chat.style.visibility = 'hidden'; return; }

    // 1. Чат затекает в карточку «Решение»: всё плавно уходит под неё и растворяется внутри
    function fold(){
      var card = box.querySelector('.pm.card'), c = rect(card), cx = c.x + c.w / 2, cy = c.y + c.h / 2;
      box.style.overflow = 'visible'; box.style.zIndex = 3;
      var away = [].slice.call(chat.querySelectorAll('.pm:not(.card),.pc-tabs,.pc-comp')).map(function(el){
        var b = rect(el), dx = cx - b.x - b.w / 2, dy = cy - b.y - b.h / 2; return {el:el, b:b, dx:dx, dy:dy, d:Math.hypot(dx, dy)}; });
      away.sort(function(p, q){ return p.d - q.d; });
      away.forEach(function(o, i){
        var sx = Math.min(1, (c.w * .7) / o.b.w), sy = Math.min(1, (c.h * .6) / o.b.h), sc = Math.min(sx, sy);
        var mid = 'translate(' + (o.dx * .7).toFixed(1) + 'px,' + (o.dy * .7).toFixed(1) + 'px) scale(' + ((1 + sc) / 2).toFixed(3) + ')';
        var fin = 'translate(' + o.dx.toFixed(1) + 'px,' + o.dy.toFixed(1) + 'px) scale(' + (sc * .8).toFixed(3) + ')';
        A(o.el, [{offset:0, opacity:1, transform:'none', filter:'blur(0px)'},
                 {offset:.72, opacity:1, transform:mid, filter:'blur(0px)'},
                 {offset:.9, opacity:1, transform:fin, filter:'blur(1px)'},
                 {offset:1, opacity:0, transform:fin, filter:'blur(2px)'}],
          {duration:1700, delay:250 + i * 190, easing:'cubic-bezier(.45,.05,.25,1)'}); });
      var last = 250 + (away.length - 1) * 190 + 1700;
      A(card, [{transform:'scale(1)'}, {transform:'scale(1.025)', offset:.5}, {transform:'scale(1)'}], {duration:1400, delay:last - 1100, easing:'ease-in-out', fill:'none'});
      A(sky, [{opacity:1}, {opacity:0}], {duration:last - 500, delay:500, easing:IO});
      later(function(){ scr.classList.add('light'); }, last * .65);
      return wait(last + 150).then(function(){ return rect(card); });
    }
    // 2. Карточка поднимается и становится шапкой: только трансформация, без пересчёта раскладки
    function grow(c){
      var card = box.querySelector('.pm.card');
      var sx = c.w / 300, sy = c.h / 118, R = 22;
      var m = document.createElement('div'); m.className = 'pc-morph';
      m.style.cssText = 'left:0;top:0;width:300px;height:118px;transform-origin:0 0;will-change:transform,border-radius;';
      var txt = card.cloneNode(true);
      txt.style.cssText = 'position:absolute;z-index:26;left:' + c.x + 'px;top:' + c.y + 'px;width:' + c.w + 'px;height:' + c.h + 'px;margin:0;background:none;border-color:transparent;box-shadow:none;backdrop-filter:none;-webkit-backdrop-filter:none;animation:none';
      pc.appendChild(m); pc.appendChild(txt);
      chat.style.visibility = 'hidden';
      var from = 'translate(' + c.x + 'px,' + c.y + 'px) scale(' + sx.toFixed(4) + ',' + sy.toFixed(4) + ')';
      var r0 = (R / sx).toFixed(2) + 'px / ' + (R / sy).toFixed(2) + 'px';
      A(txt, [{opacity:1, filter:'blur(0px)'}, {opacity:0, filter:'blur(5px)'}], {duration:700, easing:'ease-out'});
      A(m, [
        {transform:from, borderRadius:r0, backgroundColor:'#eef0f4', boxShadow:'0 6px 22px -10px rgba(10,30,70,.28)'},
        {backgroundColor:'#e6e9ee', offset:.35},
        {backgroundColor:'#26282c', offset:.8},
        {transform:'translate(0px,0px) scale(1,1)', borderRadius:'30px', backgroundColor:'#141414', boxShadow:'0 6px 22px -10px rgba(10,30,70,0)'}
      ], {duration:1800, delay:100, easing:'cubic-bezier(.65,0,.35,1)'});
      later(function(){ scr.classList.remove('light'); }, 1150);
      return wait(1950).then(function(){ app.classList.remove('pre'); app.querySelectorAll('[data-rr-from]').forEach(function(e){ e.style.opacity = 0; }); btns.forEach(function(b){ b.style.opacity = 0; }); app.querySelectorAll('[data-slide],.pc-cb').forEach(function(e){ e.style.opacity = 0; }); m.remove(); txt.remove(); });
    }
    // 3. Знак проявляется из размытия, экран собирается: плитки из-за края экрана, тачбар веером
    function build(){
      [].slice.call(wm.children).forEach(function(ch, i){
        A(ch, [{opacity:0, filter:'blur(8px)', transform:'translateY(3px)'}, {opacity:1, filter:'blur(0)', transform:'none'}], {duration:1100, delay:i * 110, easing:'cubic-bezier(.25,.1,.25,1)'}); });
      A(gear, [{opacity:0, filter:'blur(6px)'}, {opacity:1, filter:'blur(0)'}], {duration:1100, delay:450, easing:'ease-out'});
      app.querySelectorAll('[data-rr-from]').forEach(function(e){ e.style.opacity = ''; });
      var K = 1.3, S = RoborabReveal.STEP * K, base = 300 * K - S, EASE = 'cubic-bezier(.45,.05,.25,1)';
      rev = RoborabReveal.run(app, {delay:base / K, speed:K});
      app.querySelectorAll('[data-slide]').forEach(function(t){
        var r = rect(t), dx = t.dataset.slide === 'left' ? -(r.x + r.w + 8) : (300 - r.x + 8);
        A(t, [{opacity:1, transform:'translateX(' + dx + 'px)'}, {opacity:1, transform:'none'}], {duration:1500 * K, delay:base + (+t.dataset.order) * S, easing:EASE}); });
      A(app.querySelector('.pc-cb'), [{opacity:0, transform:'translateX(38px)'}, {opacity:1, offset:.12}, {opacity:1, transform:'none'}], {duration:1300 * K, delay:base + 7 * S, easing:EASE});
      var t0 = base + 3 * S, step = 57;
      A(btns[0], [{opacity:0, transform:'translateY(30px)'}, {opacity:1, offset:.35}, {opacity:1, transform:'none'}], {duration:1200 * K, delay:t0, easing:EASE});
      btns.slice(1).forEach(function(b, i){
        var k = i + 1, hold = t0 + (900 + i * 260) * K, dur = 1300 * K;
        A(b, [
          {offset:0, opacity:0, transform:'translateX(' + (-k * step) + 'px)'},
          {offset:hold / (hold + dur) - .001, opacity:0, transform:'translateX(' + (-k * step) + 'px)'},
          {offset:hold / (hold + dur), opacity:1, transform:'translateX(' + (-k * step) + 'px)', easing:EASE},
          {offset:1, opacity:1, transform:'none'}
        ], {duration:hold + dur, easing:'linear'});
      });
      return Promise.all([rev.finished, wait(base + 7 * S + 1300 * K)]);
    }
    // 4. Чат остаётся рядом: мягкая волна вокруг его кнопки
    function ring(){
      var b = rect(app.querySelector('.pc-cb'));
      [0, 420].forEach(function(d){ var p = document.createElement('i'); p.className = 'pc-ring'; p.style.left = b.x + 'px'; p.style.top = b.y + 'px'; fx.appendChild(p);
        A(p, [{opacity:.9, transform:'scale(1)'}, {opacity:0, transform:'scale(2.2)'}], {duration:1700, delay:d, easing:'cubic-bezier(.2,.6,.3,1)'}); });
      return wait(2000);
    }
    var started = false, live = false;
    async function play(){
      for (var first = true;; first = false) {
        if (!first) { chat.style.visibility = ''; chat.style.opacity = 0; }
        reset();
        if (!first) { var f = chat.animate([{opacity:0}, {opacity:1}], {duration:800, easing:'ease-out'}); await f.finished; }
        chat.style.opacity = '';
        await wait(700);
        for (var i = 0; i < SCRIPT.length; i++) {
          while (!live) await wait(400);
          var who = SCRIPT[i][0], text = SCRIPT[i][1];
          if (who === 'bot') {
            var t = document.createElement('div'); t.className = 'pm typing'; t.innerHTML = '<i></i><i></i><i></i>'; box.appendChild(t); fit();
            await wait(950); t.remove();
            var d = add(who, '');
            for (var k = 1; k <= text.length; k++) { d.textContent = text.slice(0, k); fit(); await wait(16); }
          } else if (who === 'card') { await wait(450); add('card'); }
          else { await wait(1000); add(who, text); }
          await wait(who === 'card' ? 1500 : 900);
        }
        await wait(700);
        while (!live) await wait(400);
        var c = await fold(); await grow(c); await build(); await ring();
        await wait(6000);
      }
    }
    onScreen(pc, function(v){ live = v; if (v && !started) { started = true; play(); } }, {threshold: .3});
  })();

})();

(() => {
  const root = document.getElementById('solution-catalog');
  if (!root) return;
  const filters = root.querySelector('.rr-price-filters');
  const tabs = Array.from(filters.querySelectorAll('[role="tab"]'));
  function selectTab(index) {
    tabs.forEach((tab,i) => {
      const active = i === index;
      const panel = document.getElementById(tab.getAttribute('aria-controls'));
      tab.setAttribute('aria-selected',String(active));
      tab.tabIndex = active ? 0 : -1;
      panel.hidden = !active;
    });
  }
  tabs.forEach((tab,index) => {
    tab.addEventListener('click',() => selectTab(index));
    tab.addEventListener('keydown',event => {
      const targets = {ArrowLeft:(index+tabs.length-1)%tabs.length,ArrowRight:(index+1)%tabs.length,Home:0,End:tabs.length-1};
      if (!Object.hasOwn(targets,event.key)) return;
      event.preventDefault();
      const next = targets[event.key];
      selectTab(next);
      tabs[next].focus();
    });
  });
  selectTab(0);
  root.classList.add('rr-catalog-ready');
  filters.hidden = false;
})();

(() => {
  'use strict';

  const svgNamespace = 'http://www.w3.org/2000/svg';
  const transparency = matchMedia('(prefers-reduced-transparency: reduce), (forced-colors: active)');
  // Chromium composites SVG backdrop filters. Other engines use the CSS material.
  const supportsBackdropLens = !/CriOS|EdgiOS/.test(navigator.userAgent)
    && /Chrome\/|Chromium\/|Edg\//.test(navigator.userAgent)
    && CSS.supports('backdrop-filter', 'url(#rr-glass-test)');

  function svg(name, attributes) {
    const node = document.createElementNS(svgNamespace, name);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    return node;
  }

  function displacementMap(width, height, radius) {
    const ratio = Math.min(1, 384 / Math.max(width, height));
    const map = document.createElement('canvas');
    map.width = Math.max(1, Math.round(width * ratio));
    map.height = Math.max(1, Math.round(height * ratio));
    const context = map.getContext('2d');
    if (!context) return null;

    const rgba = context.createImageData(map.width, map.height);
    const halfWidth = width / 2;
    const halfHeight = height / 2;
    const corner = Math.min(radius, halfWidth, halfHeight);
    for (let y = 0; y < map.height; y++) {
      for (let x = 0; x < map.width; x++) {
        const dx = (x + .5) / map.width * width - halfWidth;
        const dy = (y + .5) / map.height * height - halfHeight;
        const cx = Math.abs(dx) - (halfWidth - corner);
        const cy = Math.abs(dy) - (halfHeight - corner);
        const distance = Math.hypot(Math.max(0, cx), Math.max(0, cy))
          + Math.min(0, Math.max(cx, cy)) - corner;
        const bend = Math.max(0, 1 - Math.abs(distance) / 15) ** 2;
        const length = Math.hypot(dx, dy) || 1;
        const offset = 4 * (y * map.width + x);
        rgba.data[offset] = 128 - 120 * bend * dx / length;
        rgba.data[offset + 1] = 128 - 120 * bend * dy / length;
        rgba.data[offset + 3] = 255;
      }
    }
    context.putImageData(rgba, 0, 0);
    return map.toDataURL('image/png');
  }

  function addRefraction(surfaces) {
    if (!supportsBackdropLens || !surfaces.length) return;
    const definitions = svg('defs', {});
    const host = svg('svg', { 'aria-hidden': 'true', width: 0, height: 0 });
    host.style.position = 'absolute';
    host.append(definitions);
    document.body.prepend(host);

    const images = new Map();
    const observer = new ResizeObserver(entries => {
      if (transparency.matches) return;
      for (const { target } of entries) {
        const width = target.offsetWidth;
        const height = target.offsetHeight;
        if (!width || !height) continue;
        const radius = parseFloat(getComputedStyle(target).borderTopLeftRadius);
        const image = images.get(target);
        const source = displacementMap(width, height, Number.isFinite(radius) ? radius : 0);
        if (!source) continue;
        image.setAttribute('href', source);
        target.setAttribute('data-rr-refracting', '');
      }
    });

    for (const [index, surface] of surfaces.entries()) {
      const id = 'rr-glass-map-' + index;
      const filter = svg('filter', { id, x: '-10%', y: '-15%', width: '120%', height: '130%',
        'color-interpolation-filters': 'sRGB', primitiveUnits: 'objectBoundingBox' });
      const image = svg('feImage', { x: 0, y: 0, width: 1, height: 1,
        preserveAspectRatio: 'none', result: 'displacement' });
      const bend = svg('feDisplacementMap', { in: 'SourceGraphic', in2: 'displacement',
        scale: '.055', xChannelSelector: 'R', yChannelSelector: 'G' });
      filter.append(image, bend);
      definitions.append(filter);
      surface.style.setProperty('--rr-lens-filter', 'url(#' + id + ')');
      images.set(surface, image);
      observer.observe(surface);
    }
    transparency.addEventListener('change', () => {
      for (const surface of surfaces) {
        surface.removeAttribute('data-rr-refracting');
        observer.unobserve(surface);
        if (!transparency.matches) observer.observe(surface);
      }
    });
  }

  function addSelection(group) {
    const marker = document.createElement('span');
    marker.setAttribute('aria-hidden', 'true');
    marker.setAttribute('data-rr-glass-selection', '');
    group.prepend(marker);

    let frame = 0;
    function layout() {
      frame = 0;
      const active = group.querySelector(':scope > button:is([aria-selected="true"], [aria-pressed="true"])');
      if (!active || !active.offsetWidth || !group.offsetWidth) {
        group.removeAttribute('data-rr-selection-ready');
        group.removeAttribute('data-rr-selection-motion');
        return;
      }
      const values = {
        x: active.offsetLeft + 'px',
        y: active.offsetTop + 'px',
        width: active.offsetWidth + 'px',
        height: active.offsetHeight + 'px',
        radius: getComputedStyle(active).borderTopLeftRadius
      };
      for (const [key, value] of Object.entries(values)) marker.style.setProperty('--rr-selection-' + key, value);
      if (group.hasAttribute('data-rr-selection-ready')) group.setAttribute('data-rr-selection-motion', '');
      group.setAttribute('data-rr-selection-ready', '');
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(layout);
    }

    const resize = new ResizeObserver(schedule);
    resize.observe(group);
    for (const button of group.querySelectorAll(':scope > button')) resize.observe(button);
    new MutationObserver(schedule).observe(group, {
      subtree: true,
      attributes: true,
      attributeFilter: ['aria-selected', 'aria-pressed', 'hidden']
    });
    schedule();
  }

  requestAnimationFrame(() => {
    addRefraction([...document.querySelectorAll('[data-rr-lens]')]);
    for (const group of document.querySelectorAll('[data-rr-glass-group]')) addSelection(group);
  });
})();
