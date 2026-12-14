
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
