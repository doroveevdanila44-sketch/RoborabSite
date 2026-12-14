
(() => {
  const section = document.getElementById('services');
  if (!section) return;
  const row = section.querySelector('#service-logos ul');
  const copy = row.cloneNode(true);
  copy.setAttribute('aria-hidden', 'true');
  row.after(copy);
  section.classList.add('is-ready');
})();
