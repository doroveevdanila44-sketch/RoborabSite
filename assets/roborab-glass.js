(() => {
  'use strict';

  const svgNamespace = 'http://www.w3.org/2000/svg';
  const transparency = matchMedia('(prefers-reduced-transparency: reduce), (forced-colors: active)');
  // Chromium composites SVG backdrop filters. Other engines use the CSS material.
  const supportsBackdropLens = !/CriOS|EdgiOS/.test(navigator.userAgent)
    && /Chrome\/|Chromium\/|Edg\//.test(navigator.userAgent)
    && CSS.supports('backdrop-filter', 'url(#rr-glass-test)');

  function svg(name, attributes) {
    const node = document.createElementNS(svgNamespace, name);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    return node;
  }

  function displacementMap(width, height, radius) {
    const ratio = Math.min(1, 384 / Math.max(width, height));
    const map = document.createElement('canvas');
    map.width = Math.max(1, Math.round(width * ratio));
    map.height = Math.max(1, Math.round(height * ratio));
    const context = map.getContext('2d');
    if (!context) return null;

    const rgba = context.createImageData(map.width, map.height);
    const halfWidth = width / 2;
    const halfHeight = height / 2;
    const corner = Math.min(radius, halfWidth, halfHeight);
    for (let y = 0; y < map.height; y++) {
      for (let x = 0; x < map.width; x++) {
        const dx = (x + .5) / map.width * width - halfWidth;
        const dy = (y + .5) / map.height * height - halfHeight;
        const cx = Math.abs(dx) - (halfWidth - corner);
        const cy = Math.abs(dy) - (halfHeight - corner);
        const distance = Math.hypot(Math.max(0, cx), Math.max(0, cy))
          + Math.min(0, Math.max(cx, cy)) - corner;
        const bend = Math.max(0, 1 - Math.abs(distance) / 15) ** 2;
        const length = Math.hypot(dx, dy) || 1;
        const offset = 4 * (y * map.width + x);
        rgba.data[offset] = 128 - 120 * bend * dx / length;
        rgba.data[offset + 1] = 128 - 120 * bend * dy / length;
        rgba.data[offset + 3] = 255;
      }
    }
    context.putImageData(rgba, 0, 0);
    return map.toDataURL('image/png');
  }

  function addRefraction(surfaces) {
    if (!supportsBackdropLens || !surfaces.length) return;
    const definitions = svg('defs', {});
    const host = svg('svg', { 'aria-hidden': 'true', width: 0, height: 0 });
    host.style.position = 'absolute';
    host.append(definitions);
    document.body.prepend(host);

    const images = new Map();
    const observer = new ResizeObserver(entries => {
      if (transparency.matches) return;
      for (const { target } of entries) {
        const width = target.offsetWidth;
        const height = target.offsetHeight;
        if (!width || !height) continue;
        const radius = parseFloat(getComputedStyle(target).borderTopLeftRadius);
        const image = images.get(target);
        const source = displacementMap(width, height, Number.isFinite(radius) ? radius : 0);
        if (!source) continue;
        image.setAttribute('href', source);
        target.setAttribute('data-rr-refracting', '');
      }
    });

    for (const [index, surface] of surfaces.entries()) {
      const id = 'rr-glass-map-' + index;
      const filter = svg('filter', { id, x: '-10%', y: '-15%', width: '120%', height: '130%',
        'color-interpolation-filters': 'sRGB', primitiveUnits: 'objectBoundingBox' });
      const image = svg('feImage', { x: 0, y: 0, width: 1, height: 1,
        preserveAspectRatio: 'none', result: 'displacement' });
      const bend = svg('feDisplacementMap', { in: 'SourceGraphic', in2: 'displacement',
        scale: '.055', xChannelSelector: 'R', yChannelSelector: 'G' });
      filter.append(image, bend);
      definitions.append(filter);
      surface.style.setProperty('--rr-lens-filter', 'url(#' + id + ')');
      images.set(surface, image);
      observer.observe(surface);
    }
    transparency.addEventListener('change', () => {
      for (const surface of surfaces) {
        surface.removeAttribute('data-rr-refracting');
        observer.unobserve(surface);
        if (!transparency.matches) observer.observe(surface);
      }
    });
  }

  function addSelection(group) {
    const marker = document.createElement('span');
    marker.setAttribute('aria-hidden', 'true');
    marker.setAttribute('data-rr-glass-selection', '');

    let frame = 0;
    function layout() {
      frame = 0;
      const active = group.querySelector(':scope > button:is([aria-selected="true"], [aria-pressed="true"])');
      if (!active || !active.offsetWidth || !group.offsetWidth) {
        group.removeAttribute('data-rr-selection-ready');
        group.removeAttribute('data-rr-selection-motion');
        return;
      }
      const values = {
        x: active.offsetLeft + 'px',
        y: active.offsetTop + 'px',
        width: active.offsetWidth + 'px',
        height: active.offsetHeight + 'px',
        radius: getComputedStyle(active).borderTopLeftRadius
      };
      for (const [key, value] of Object.entries(values)) marker.style.setProperty('--rr-selection-' + key, value);
      if (group.hasAttribute('data-rr-selection-ready')) group.setAttribute('data-rr-selection-motion', '');
      group.setAttribute('data-rr-selection-ready', '');
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(layout);
    }

    const resize = new ResizeObserver(schedule);
    const mutations = new MutationObserver(schedule);
    function enable() {
      group.prepend(marker);
      resize.observe(group);
      for (const button of group.querySelectorAll(':scope > button')) resize.observe(button);
      mutations.observe(group, {
        subtree: true, attributes: true, attributeFilter: ['aria-selected', 'aria-pressed', 'hidden']
      });
      schedule();
    }
    if (!group.dataset.rrGlassMedia) return enable();

    // На телефоне оставляем исходные кнопки без общего выделения.
    const media = matchMedia(group.dataset.rrGlassMedia);
    function sync() {
      group.toggleAttribute('data-rr-glass-group', media.matches);
      group.toggleAttribute('data-rr-lens', media.matches);
      if (media.matches) return enable();
      cancelAnimationFrame(frame);
      frame = 0;
      mutations.disconnect();
      resize.disconnect();
      marker.remove();
      group.removeAttribute('data-rr-selection-ready');
      group.removeAttribute('data-rr-selection-motion');
    }
    sync();
    media.addEventListener('change', sync);
  }

  requestAnimationFrame(() => {
    for (const group of document.querySelectorAll('[data-rr-glass-group], [data-rr-glass-media]')) addSelection(group);
    addRefraction([...document.querySelectorAll('[data-rr-lens], [data-rr-glass-media]')]);
  });
})();
