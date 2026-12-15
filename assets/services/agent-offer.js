(() => {
  const section = document.getElementById('agent-offer');
  if (!section) return;

  // A repeated click must also work after the visitor changed the catalog tab.
  const link = section.querySelector('a[href="#rr-price-agents"]');
  const agents = document.getElementById('rr-price-filter-agents');
  const catalog = document.getElementById('solution-catalog');
  link.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey || !agents || !catalog) return;
    event.preventDefault();
    agents.click();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    agents.focus({preventScroll:true});
    catalog.scrollIntoView({block:'start'});
  });

  const clip = section.querySelector('video');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const observe = 'IntersectionObserver' in window;
  let visible = !observe, near = !observe, loading = false, ready = false;
  let blobURL, native = false;
  clip.muted = true;
  const sources = [...clip.querySelectorAll('source')];
  const source = sources.find(s => !s.media || matchMedia(s.media).matches);
  const url = source.dataset.src || source.src;
  const size = Number(source.dataset.bytes);

  // Keep the poster until the entire short loop is available locally.
  // Resume an interrupted response without discarding already received bytes.
  async function download() {
    const parts = [];
    let offset = 0;
    for (let attempt = 0; attempt < 4; attempt++) {
      const controller = new AbortController();
      let timer;
      function arm() {
        clearTimeout(timer);
        timer = setTimeout(() => controller.abort(), 10000);
      }
      try {
        arm();
        const response = await fetch(url, {
          signal: controller.signal, cache: offset ? 'no-store' : 'force-cache',
          headers: offset ? {Range: 'bytes=' + offset + '-'} : {}
        });
        if (response.status === 200) {
          parts.length = offset = 0;
        } else if (response.status !== 206 ||
          response.headers.get('Content-Range') !== 'bytes ' + offset + '-' + (size-1) + '/' + size) {
          throw Error('Invalid video response');
        }
        const reader = response.body.getReader();
        while (offset < size) {
          arm();
          const {value, done} = await reader.read();
          if (done) throw Error('Incomplete video');
          parts.push(value);
          offset += value.byteLength;
        }
        if (offset === size) return new Blob(parts, {type:'video/mp4'});
        parts.length = offset = 0;
      } catch (err) {
        controller.abort();
        clearTimeout(timer);
        if (attempt === 3) throw err;
        await new Promise(resolve => setTimeout(resolve, 500 * 2 ** attempt));
      } finally {
        clearTimeout(timer);
      }
    }
    throw Error('Video size mismatch');
  }

  function useNative() {
    native = ready = true;
    clip.src = url;
    update();
  }
  async function prepare() {
    loading = true;
    try {
      if (!size || !window.ReadableStream) return useNative();
      const file = await download();
      blobURL = URL.createObjectURL(file);
      clip.src = blobURL;
      ready = true;
    } catch {
      return useNative();
    }
    update();
  }
  function update() {
    const enabled = !document.hidden && !motion.matches;
    if (enabled && (near || visible) && !loading) prepare();
    if (!ready || !enabled || !visible) {
      clip.pause();
    } else if (clip.paused) {
      clip.play().catch(() => {});
    }
  }
  clip.addEventListener('error', () => {
    if (blobURL && !native) {
      URL.revokeObjectURL(blobURL);
      useNative();
    }
  });
  if (observe) {
    new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting;
      update();
    }, {rootMargin: navigator.connection?.saveData ? '0px' : '2400px 0px'}).observe(clip);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }).observe(clip);
  }
  update();
  document.addEventListener('visibilitychange', update);
  document.addEventListener('pointerup', update, {passive:true});
  window.addEventListener('pageshow', update);
  window.addEventListener('online', () => {
    if (native && clip.error) clip.load();
    update();
  });
  motion.addEventListener?.('change', update);
})();
