(() => {
  const root = document.documentElement;
  const enabled = () => window === window.top && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let stop;
  function start(restored) {
    if (stop) stop();
    if (!enabled()) return;
    const layer = document.createElement('div');
    const mark = new Image();
    let revealTimer, deadline, revealed = false;
    layer.id = 'rr-launch';
    layer.setAttribute('aria-hidden', 'true');
    mark.alt = '';
    function reveal() {
      if (revealed) return;
      revealed = true;
      layer.dataset.revealed = '';
      document.dispatchEvent(new Event('rr:launch-reveal'));
    }
    function finish() {
      clearTimeout(deadline);
      clearTimeout(revealTimer);
      reveal();
      layer.remove();
      root.classList.remove('rr-entering');
      stop = null;
    }
    stop = finish;
    root.classList.add('rr-entering');
    layer.append(mark);
    root.append(layer);
    mark.onload = () => {
      if (!layer.isConnected) return;
      clearTimeout(deadline);
      layer.dataset.ready = '';
      revealTimer = setTimeout(reveal, 4096);
      deadline = setTimeout(finish, 4826);
    };
    mark.onerror = () => { if (layer.isConnected) finish(); };
    layer.addEventListener('animationend', finish, {once:true});
    deadline = setTimeout(finish, 3800);
    mark.src = '/assets/roborab-launch.svg?v=c4d54f5d' + (restored ? '&visit=' + Date.now() : '');
  }
  start(false);
  window.addEventListener('pagehide', () => {
    if (stop) stop();
    if (enabled()) root.classList.add('rr-entering');
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) {
      root.classList.remove('rr-entering');
      start(true);
    }
  });
})();
