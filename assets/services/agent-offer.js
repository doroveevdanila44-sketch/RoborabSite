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
  const toggle = section.querySelector('button.agent-play');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let enabled = !motion.matches && !navigator.connection?.saveData;
  let visible = !('IntersectionObserver' in window);
  function sync() {
    toggle.classList.toggle('playing', !clip.paused);
    toggle.setAttribute('aria-label', clip.paused ? 'Воспроизвести ролик' : 'Приостановить ролик');
  }
  function update() {
    if (visible && enabled && !document.hidden) {
      clip.play().catch(sync);
    } else {
      clip.pause();
    }
  }
  clip.muted = true;
  clip.addEventListener('play', sync);
  clip.addEventListener('pause', sync);
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    enabled = clip.paused;
    update();
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= .25;
      update();
    }, {threshold:[0,.25]}).observe(clip);
  } else update();
  document.addEventListener('visibilitychange', update);
  motion.addEventListener?.('change', () => {
    enabled = !motion.matches && !navigator.connection?.saveData;
    update();
  });
})();
