
(() => {
  const section = document.getElementById('services');
  if (!section) return;
  const row = section.querySelector('#service-logos ul');
  const copy = row.cloneNode(true);
  copy.setAttribute('aria-hidden', 'true');
  row.after(copy);
  section.classList.add('is-ready');
  const control = section.querySelector('button');
  control.addEventListener('click', () => {
    const paused = section.classList.toggle('is-paused');
    control.setAttribute('aria-label', paused ? 'Продолжить движение логотипов' : 'Приостановить движение логотипов');
  });
  control.hidden = false;
})();
