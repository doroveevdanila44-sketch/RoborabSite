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
  let visible = !('IntersectionObserver' in window);
  clip.muted = true;
  function update() {
    const active = visible && !document.hidden && !motion.matches;
    clip.autoplay = active;
    if (!active) {
      clip.pause();
    } else if (clip.paused) {
      // If the browser restricts autoplay, leave the poster until the next gesture.
      clip.play().catch(() => {});
    }
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }).observe(clip);
  }
  update();
  document.addEventListener('visibilitychange', update);
  document.addEventListener('pointerup', () => {
    if (clip.paused && visible) update();
  }, {passive:true});
  window.addEventListener('pageshow', update);
  motion.addEventListener?.('change', update);
})();
