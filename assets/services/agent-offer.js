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
  const source = [...clip.querySelectorAll('source')].find(s => !s.media || matchMedia(s.media).matches);
  const margin = navigator.connection?.saveData ? 500 : 2400;
  let suspended = false;
  let playTimer, loadTimer, playAttempts = 0, loadAttempts = 0, resumeAt = 0;

  // Set these before attaching the MP4, including on a restored mobile page.
  clip.defaultMuted = clip.muted = true;
  clip.playsInline = true;

  function stop() {
    clearTimeout(playTimer);
    playAttempts = 0;
    clip.autoplay = false;
    if (!clip.paused) clip.pause();
  }

  // A mobile browser may interrupt play() while restoring the viewport.
  function retryPlay() {
    if (!clip.autoplay || !clip.paused || clip.error || playAttempts >= 3) return;
    clearTimeout(playTimer);
    playTimer = setTimeout(sync, 250 * 2 ** playAttempts++);
  }

  function sync() {
    if (suspended || document.hidden) return stop();
    const rect = clip.getBoundingClientRect();
    const visible = rect.height > 0 && rect.bottom > 0 && rect.top < innerHeight;
    if (!visible) stop();
    else if (!clip.autoplay) {
      clip.autoplay = true;
      // Retry on entry even if the initial preload exhausted its retries.
      if (clip.error) return reload();
    }

    // Native range requests let playback start before the whole loop arrives.
    if (!clip.src && rect.bottom > -margin && rect.top < innerHeight + margin) {
      clip.src = source.dataset.src;
    }
    if (!visible || !clip.paused || clip.error) return;

    clearTimeout(playTimer);
    clip.muted = true;
    clip.play()?.catch(retryPlay);
  }

  function reload() {
    clearTimeout(loadTimer);
    resumeAt = clip.currentTime || resumeAt;
    clip.load();
    sync();
  }
  clip.addEventListener('error', () => {
    if (loadAttempts < 3 && navigator.onLine !== false) {
      loadTimer = setTimeout(reload, 500 * 2 ** loadAttempts++);
    }
  });
  clip.addEventListener('loadedmetadata', () => {
    if (resumeAt && resumeAt < clip.duration) clip.currentTime = resumeAt;
    resumeAt = 0;
  });
  clip.addEventListener('playing', () => {
    clearTimeout(playTimer);
    loadAttempts = 0;
  });
  clip.addEventListener('canplay', sync);
  clip.addEventListener('pause', retryPlay);
  window.addEventListener('online', () => {
    loadAttempts = 0;
    if (clip.error) reload();
    else sync();
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(sync, {rootMargin: margin + 'px 0px'}).observe(clip);
    // An edge touching the viewport can register before a single pixel is visible.
    new IntersectionObserver(sync, {threshold:[0, 0.001]}).observe(clip);
  } else {
    window.addEventListener('scroll', sync, {passive:true});
    window.addEventListener('resize', sync);
  }
  window.addEventListener('pagehide', () => {
    suspended = true;
    stop();
  });
  window.addEventListener('pageshow', () => {
    suspended = false;
    sync();
  });
  document.addEventListener('visibilitychange', sync);
  // A browser that explicitly blocks autoplay can still accept a user gesture.
  document.addEventListener('pointerup', () => {
    if (clip.paused && clip.autoplay) sync();
  }, {passive:true});
  sync();
})();
