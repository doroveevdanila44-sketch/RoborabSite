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

/* Анимация интерфейса */
(function(){
  var root = document.documentElement, body = document.body;
  root.classList.add('js');
  const yaIOS = /YaBrowser|YaApp_iOS/i.test(navigator.userAgent) &&
    (/iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
  if (yaIOS) root.classList.add('rr-ya-ios');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  var bot = !!navigator.webdriver;
  function $(s){ return document.querySelector(s); }
  function clamp(v){ return v < 0 ? 0 : v > 1 ? 1 : v; }

  /* У недвижимости три самостоятельных кейса внутри одной отрасли. */
  function caseTabs(list) {
    var tabs = Array.from(list.querySelectorAll('[role="tab"]'));
    var realty = list.id === 'realty-tabs';
    function select(tab, updateLink) {
      tabs.forEach(function(item) {
        var active = tab === item;
        var panel = document.getElementById(item.dataset.t);
        if (realty) {
          // Закрытые демо остаются измеримыми, но не получают фокус и нажатия.
          panel.toggleAttribute('inert', !active);
          panel.setAttribute('aria-hidden', String(!active));
        } else {
          panel.hidden = !active;
        }
        panel.classList.toggle('on', active);
        item.setAttribute('aria-selected', String(active));
        item.tabIndex = active ? 0 : -1;
      });
      if (updateLink) {
        var panel = document.getElementById(tab.dataset.t);
        var current = panel.querySelector('.product.on') || panel;
        history.replaceState(history.state, '', '#' + current.id);
      }
    }
    tabs.forEach(function(tab, i) {
      tab.id = 'case-tab-' + tab.dataset.t;
      var panel = document.getElementById(tab.dataset.t);
      if (realty) panel.classList.add('realty-layer');
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tab.id);
      tab.addEventListener('click', function() { select(tab, true); });
      tab.addEventListener('keydown', function(event) {
        var keys = { ArrowLeft: (i + tabs.length - 1) % tabs.length, ArrowRight: (i + 1) % tabs.length, Home: 0, End: tabs.length - 1 };
        if (!Object.hasOwn(keys, event.key)) return;
        event.preventDefault();
        var next = tabs[keys[event.key]];
        select(next, true);
        next.focus({preventScroll:true});
      });
    });
    select(tabs[0]);
    return function(id) {
      var tab = tabs.find(function(item) { return item.dataset.t === id; });
      if (tab) select(tab);
      return !!tab;
    };
  }
  if ($('#tabs') && $('#realty-tabs')) {
    var selectIndustry = caseTabs($('#tabs'));
    var selectRealty = caseTabs($('#realty-tabs'));
    var fromHash = function() {
      var id;
      try { id = decodeURIComponent(location.hash.slice(1)); } catch(e) { return; }
      var service = document.getElementById(id.toLowerCase());
      if (service && service.matches('a[data-service-alias]')) {
        location.replace(service.href);
        return;
      }
      if (selectRealty(id)) selectIndustry('realty');
      else if (!selectIndustry(id)) return;
      // The browser may have tried to scroll while the target was hidden.
      document.getElementById(id).scrollIntoView({block:'start', behavior:'instant'});
    };
    window.addEventListener('hashchange', fromHash);
    fromHash();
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
  function revealHero() {
    setTimeout(hartGo, 200);
    var title = $('#h1');
    if (!title) return;
    title.classList.add('text-intro');
    title.querySelectorAll('.ln').forEach(function(line, i){
      var text = line.firstChild;
      text.replaceWith(textPart(text.textContent, 40 + i * 90));
    });
    document.querySelectorAll('.hsub,.hcta>a').forEach(function(el, i){
      el.style.setProperty('--text-delay', (480 + i * 80) + 'ms');
      el.classList.add('hero-copy-in');
    });
  }
  if (!reduce) {
    var launch = document.getElementById('rr-launch');
    if (launch && !launch.hasAttribute('data-revealed')) {
      document.addEventListener('rr:launch-reveal', revealHero, {once:true});
    } else {
      revealHero();
    }
  }

  /* появление блоков снизу */
  if (!reduce && 'IntersectionObserver' in window) {
    var sel = ['.sh','.cols3>div','.ditem','.tabs','.steps li','.way','.faqlist details',
               '.cta .box>div','#lead','#sheet .lab','.dsub','.cols3>div>span','.ditem p','.steps p','.way p',
               '.cta .box p'].join(',');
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
  // Если Яндекс отдаёт верхнюю область странице, показываем под ней контент.
  // Когда область управляется браузером, сохраняем цвет текущего раздела.
  if (yaIOS) {
    const syncTop = () => {
      const edge = getComputedStyle(body, '::after');
      meta.media = edge.content !== 'none' && parseFloat(edge.height) > 0 ? 'not all' : 'all';
    };
    syncTop();
    window.addEventListener('resize', syncTop);
    window.addEventListener('pageshow', syncTop);
    window.matchMedia('(prefers-reduced-transparency: reduce), (forced-colors: active)').addEventListener?.('change', syncTop);
  }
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
      [].forEach.call(document.querySelectorAll('.hcta .btn'), function(el){ addRect(el.getBoundingClientRect()); });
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
})();

/* Приглашение раскрывается из кнопки в разделе интеграций. */
(() => {
  const widget = document.getElementById('rr-chat-widget');
  if (!widget) return;
  const launcher = widget.querySelector('#rr-chat-launcher');
  const panel = widget.querySelector('#rr-chat-panel');
  const form = widget.querySelector('#rr-chat-form');
  const input = widget.querySelector('#rr-chat-input');
  const send = form.querySelector('button');
  const next = widget.querySelector('#rr-chat-next');
  const question = widget.querySelector('#rr-chat-question');
  const full = widget.querySelector('#rr-chat-full');
  const viewport = window.visualViewport;
  let id;

  // На iPhone клавиатура уменьшает только видимую область, не высоту документа.
  function fitPanel() {
    if (panel.hidden || !viewport) return;
    panel.style.setProperty('--keyboard', Math.max(0, innerHeight - viewport.height - viewport.offsetTop) + 'px');
    panel.style.setProperty('--visible-height', viewport.height + 'px');
  }
  const servicesTitle = document.getElementById('services-h');
  let scheduled = false;
  let showOnEntry = true;
  // Не перекрываем ролик и цену автоматическим приглашением. Открытый вручную чат остаётся.
  const offer = document.querySelector('#agent-offer .agent-card');
  let offerInView = false;
  const winterLogo = document.querySelector('footer.ft .wm');
  let logoInView = false;
  // Keep the winter wordmark visible. Never dismiss manual chats or drafts.
  if (winterLogo && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      logoInView = entry.isIntersecting && !!winterLogo.closest('.rr-snow-on');
      if (logoInView && panel.hasAttribute('data-invitation') && !input.value && !form.hidden) {
        hidePanel();
      }
    }).observe(winterLogo);
  }
  if (offer && 'IntersectionObserver' in window) {
    panel.addEventListener('focusin', () => panel.removeAttribute('data-invitation'));
    new IntersectionObserver(([entry]) => {
      offerInView = entry.isIntersecting;
      if (offerInView && panel.hasAttribute('data-invitation') && !input.value && !form.hidden) {
        hidePanel();
      }
    }, {rootMargin:'0px 0px -64px 0px'}).observe(offer);
  }

  function syncLauncher() {
    scheduled = false;
    if (widget.hidden) return;
    // Экранная клавиатура не должна прятать чат во время ввода.
    const bottom = viewport && !panel.contains(document.activeElement)
      ? viewport.offsetTop + viewport.height : innerHeight;
    const hide = !servicesTitle || servicesTitle.getBoundingClientRect().top > bottom - 48;
    if (launcher.hidden === hide) return;
    launcher.hidden = hide;
    if (hide) {
      hidePanel();
      return;
    }
    if (!showOnEntry) return;
    const invite = () => {
      if (!launcher.hidden && panel.hidden && showOnEntry && !offerInView && !logoInView) openPanel(true);
    };
    const entrance = launcher.getAnimations?.().find(a => a.animationName === 'rr-orb-in');
    if (entrance) entrance.finished.then(invite, () => {}); // При быстрой прокрутке анимация отменяется.
    else invite(); // В том числе когда включено уменьшение движения.
  }
  function scheduleLauncher() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(syncLauncher);
  }
  window.addEventListener('scroll', scheduleLauncher, {passive:true});
  window.addEventListener('resize', scheduleLauncher);
  window.addEventListener('pageshow', scheduleLauncher);
  viewport?.addEventListener('resize', scheduleLauncher);
  viewport?.addEventListener('scroll', scheduleLauncher, {passive:true});

  function openPanel(automatic = false) {
    showOnEntry = true;
    panel.hidden = false;
    launcher.setAttribute('aria-expanded', 'true');
    fitPanel();
    if (automatic) panel.setAttribute('data-invitation', '');
    else (form.hidden ? full : input).focus({preventScroll:true});
  }
  viewport?.addEventListener('resize', fitPanel);
  viewport?.addEventListener('scroll', fitPanel, {passive:true});
  launcher.addEventListener('click', () => openPanel());
  function hidePanel() {
    panel.hidden = true;
    panel.removeAttribute('data-invitation');
    launcher.setAttribute('aria-expanded', 'false');
  }
  // Крестик отменяет приглашение до следующей загрузки. Черновик остаётся.
  widget.querySelector('[data-rr-chat-close]').addEventListener('click', event => {
    showOnEntry = false;
    hidePanel();
    if (event.detail === 0 && !launcher.hidden) launcher.focus({preventScroll:true});
  });

  function updateInput() {
    send.disabled = !input.value.trim();
    input.style.height = 'auto';
    input.style.height = input.scrollHeight + 'px';
  }
  input.addEventListener('input', updateInput);
  input.addEventListener('keydown', event => {
    if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;
    event.preventDefault();
    if (!send.disabled) form.requestSubmit();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const value = input.value.trim();
    if (!value || form.hidden) return;
    if (value !== question.textContent) id = crypto.randomUUID();
    question.textContent = value;
    form.hidden = true;
    next.hidden = false;
    full.focus({preventScroll:true});
  });
  widget.querySelector('[data-rr-chat-edit]').addEventListener('click', () => {
    next.hidden = true;
    form.hidden = false;
    input.focus({preventScroll:true});
    updateInput();
  });
  full.addEventListener('click', () => {
    // Текст попадает в чат только при переходе. Один id сохраняется и при возврате назад.
    const url = new URL(document.getElementById('rr-diagnostic').href);
    url.hash = new URLSearchParams({mini:question.textContent, id});
    location.assign(url.href);
  });

  function revealChat() {
    document.body.classList.add('rr-chat-ready');
    widget.hidden = false;
    syncLauncher();
  }
  // При восстановлении позиции после перезагрузки ждём конца заставки.
  if (document.querySelector('#rr-launch:not([data-revealed])')) {
    document.addEventListener('rr:launch-reveal', revealChat, {once:true});
  } else {
    revealChat();
  }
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
  // Keep existing bookmarks working when a category is retired.
  const aliases = {'rr-price-crm':'rr-price-agents','rr-price-voice':'rr-price-agents','rr-price-ai':'rr-price-agents','rr-price-seo':'rr-price-web'};
  function selectLinkedTab() {
    const id = location.hash.slice(1);
    const target = aliases[id] || id;
    const index = tabs.findIndex(tab => tab.getAttribute('aria-controls') === target);
    if (index < 0) return;
    selectTab(index);
    root.scrollIntoView({block:'start'});
  }
  selectTab(0);
  root.classList.add('rr-catalog-ready');
  filters.hidden = false;
  selectLinkedTab();
  window.addEventListener('hashchange',selectLinkedTab);

  const dialog = document.getElementById('rr-work-dialog');
  if (!dialog || typeof dialog.showModal !== 'function') return;

  // Ориентир для нового обращения сегодня. Дату старта подтверждает специалист.
  const calendar = new Intl.DateTimeFormat('ru-RU', {day:'numeric', month:'long'});
  const plural = new Intl.PluralRules('ru');
  function showEstimate(days) {
    const start = new Date();
    start.setDate(start.getDate() + days);
    const weeks = Math.round(days / 7);
    const unit = {one:'неделю', few:'недели', many:'недель'}[plural.select(weeks)];
    dialog.querySelector('#rr-work-date').textContent = calendar.format(start);
    dialog.querySelector('#rr-work-wait').textContent = 'примерно через ' + weeks + ' ' + unit;
  }

  let opener;
  for (const button of root.querySelectorAll('button.rr-price-work')) {
    const card = button.closest('.rr-price-card');
    const service = card.querySelector('h3').firstChild.textContent.trim();
    const chat = new URL(card.querySelector('a.btn').href);
    chat.searchParams.set('msg', 'Когда вы сможете приступить к моему проекту по услуге «' + service + '»?');
    button.hidden = false;
    button.addEventListener('click', () => {
      opener = button;
      dialog.querySelector('#rr-work-service').textContent = service;
      dialog.querySelector('#rr-work-count').textContent = button.textContent;
      showEstimate(Number(button.dataset.waitDays));
      dialog.querySelector('#rr-work-chat').href = chat.href;
      dialog.showModal();
      document.documentElement.classList.add('rr-work-open');
    });
  }
  dialog.querySelector('[data-rr-work-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    document.documentElement.classList.remove('rr-work-open');
    opener?.focus({preventScroll:true});
  });
})();


(() => {
  const section = document.getElementById('services');
  if (!section) return;
  const viewport = section.querySelector('.rr-services-window');
  const row = section.querySelector('#service-logos ul');
  const copy = row.cloneNode(true);
  copy.setAttribute('aria-hidden', 'true');
  row.after(copy);
  section.classList.add('is-ready');

  function start() {
    // Наклон кривой в конце въезда равен 0,1. Согласуем скорость с основной лентой.
    if (row.clientWidth) section.style.setProperty('--entry-share', .1 * viewport.clientWidth / row.clientWidth);
    section.classList.add('is-running');
  }
  if (!('IntersectionObserver' in window)) return start();
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    start();
  });
  observer.observe(viewport);
})();
