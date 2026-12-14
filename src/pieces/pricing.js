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
  // Preserve published links to the former voice, AI and SEO categories.
  const aliases = {'rr-price-voice':'rr-price-agents','rr-price-ai':'rr-price-agents','rr-price-seo':'rr-price-web'};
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

  let opener;
  for (const button of root.querySelectorAll('button.rr-price-work')) {
    const card = button.closest('.rr-price-card');
    const service = card.querySelector('h3').textContent.trim();
    const chat = new URL(card.querySelector('a.btn').href);
    chat.searchParams.set('msg', 'Когда вы сможете приступить к моему проекту по услуге «' + service + '»?');
    button.hidden = false;
    button.addEventListener('click', () => {
      opener = button;
      dialog.querySelector('#rr-work-service').textContent = service;
      dialog.querySelector('#rr-work-count').textContent = button.textContent;
      dialog.querySelector('#rr-work-note').textContent = button.hasAttribute('data-includes-queue')
        ? 'Здесь учтены и заказы в очереди. Одновременно ведём до двух проектов.'
        : 'Одновременно ведём до двух проектов. Ближайшую дату старта подскажем в чате.';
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
