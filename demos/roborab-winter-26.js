// One season, device-local midnight. Restore the live logo even in a long-running PWA.
(() => {
  'use strict';
  const start = new Date(2026, 11, 23).getTime();
  const end = new Date(2027, 0, 11).getTime();
  if (Date.now() >= end || document.getElementById('rr-winter-26')) return;
  const style = document.createElement('style');
  style.id = 'rr-winter-26';
  // Geometry uses the shared brand's 5446 x 750 viewBox.
  const snow = `<g aria-hidden="true">
    <defs><linearGradient id="rr-frost26" x2="0" y2="1"><stop offset=".28" stop-color="white"/><stop offset=".64" stop-color="#eefaff"/><stop offset="1" stop-color="#8cc7eb"/></linearGradient></defs>
    <path fill="url(#rr-frost26)" stroke="#b1ddfa" stroke-width="9" d="M87 73Q76 18 142 -16Q152 -95 247 -92Q323 -209 441 -138Q533 -146 574 -75Q679 -83 708 5Q802 78 729 116Q697 139 636 108Q583 96 567 117Q504 191 451 126Q420 86 364 117Q305 154 264 117Q231 91 198 122Q99 198 87 73Z"/>
    <path fill="white" d="M176 -24Q211 -97 283 -71Q354 -153 426 -100Q336 -120 303 -44Q205 -72 176 -24Z"/>
  </g>`;
  const fruit = `<g aria-hidden="true">
    <defs>
      <radialGradient id="rr-peel26" cx=".31" cy=".26" r=".77">
        <stop stop-color="#ffd36a"/><stop offset=".32" stop-color="#ffa619"/><stop offset=".65" stop-color="#f77a02"/><stop offset=".91" stop-color="#d34b00"/><stop offset="1" stop-color="#ac3a00"/>
      </radialGradient>
      <linearGradient id="rr-leaf26" x1="0" y1="0" x2=".68" y2="1"><stop stop-color="#b1db40"/><stop offset=".51" stop-color="#509315"/><stop offset="1" stop-color="#12490a"/></linearGradient>
      <pattern id="rr-dimples26" width="56" height="53" patternUnits="userSpaceOnUse" patternTransform="rotate(-18)">
        <circle cx="9" cy="14" r="7" fill="#9f3700" opacity=".29"/><circle cx="10" cy="19" r="5" fill="white" opacity=".39"/><circle cx="39" cy="36" r="5" fill="#9f3700" opacity=".26"/>
      </pattern>
    </defs>
    <path id="rr-mandarin26" fill="url(#rr-peel26)" d="M2705 57C2846 26 3081 103 3081 366C3081 581 2927 735 2701 731C2486 730 2328 590 2328 371C2328 147 2517 16 2705 57Z"/>
    <path fill="url(#rr-dimples26)" d="M2705 57C2846 26 3081 103 3081 366C3081 581 2927 735 2701 731C2486 730 2328 590 2328 371C2328 147 2517 16 2705 57Z"/>
    <path fill="#546318" d="M2619 81L2692 58Q2731 -35 2778 -50L2793 -30Q2742 23 2737 65L2782 101L2713 85L2679 119L2683 87Z"/>
    <path fill="url(#rr-leaf26)" d="M2754 8Q2838 -242 3174 -157Q2971 73 2754 8Z"/>
    <path fill="#315b08" d="M2755 8Q2953 -137 3121 -141Q2928 -104 2755 8Z"/>
  </g>`;
  const contours = 'M2 715 142 15H453Q594 15 670.5 76.0Q747 137 747 247Q747 335 703.5 402.0Q660 469 580.5 506.0Q501 543 393 543H167L293 440L238 715ZM287 468 204 361H405Q454 361 481.0 336.5Q508 312 508 268Q508 230 484.5 213.5Q461 197 420 197H237L363 87ZM1116 731Q1007 731 927.5 691.0Q848 651 804.5 580.5Q761 510 761 418Q761 325 793.5 248.5Q826 172 885.0 116.0Q944 60 1025.0 29.5Q1106 -1 1202 -1Q1311 -1 1390.5 39.0Q1470 79 1513.5 149.5Q1557 220 1557 312Q1557 405 1524.5 481.5Q1492 558 1433.0 614.0Q1374 670 1293.0 700.5Q1212 731 1116 731ZM1136 540Q1180 540 1213.5 523.0Q1247 506 1271.0 476.0Q1295 446 1307.0 407.5Q1319 369 1319 326Q1319 285 1302.5 254.5Q1286 224 1255.5 207.0Q1225 190 1182 190Q1139 190 1105.0 207.0Q1071 224 1047.0 254.0Q1023 284 1011.0 322.5Q999 361 999 404Q999 444 1015.5 475.0Q1032 506 1062.5 523.0Q1093 540 1136 540ZM1551 715 1691 15H2298L2262 193H1887L1871 274H2038Q2147 274 2206.5 323.5Q2266 373 2266 465Q2266 542 2224.0 598.0Q2182 654 2104.5 684.5Q2027 715 1920 715ZM1816 550H1937Q1977 550 2000.5 532.0Q2024 514 2024 484Q2024 461 2008.0 449.5Q1992 438 1959 438H1838ZM2666 731Q2557 731 2477.5 691.0Q2398 651 2354.5 580.5Q2311 510 2311 418Q2311 325 2343.5 248.5Q2376 172 2435.0 116.0Q2494 60 2575.0 29.5Q2656 -1 2752 -1Q2861 -1 2940.5 39.0Q3020 79 3063.5 149.5Q3107 220 3107 312Q3107 405 3074.5 481.5Q3042 558 2983.0 614.0Q2924 670 2843.0 700.5Q2762 731 2666 731ZM2686 540Q2730 540 2763.5 523.0Q2797 506 2821.0 476.0Q2845 446 2857.0 407.5Q2869 369 2869 326Q2869 285 2852.5 254.5Q2836 224 2805.5 207.0Q2775 190 2732 190Q2689 190 2655.0 207.0Q2621 224 2597.0 254.0Q2573 284 2561.0 322.5Q2549 361 2549 404Q2549 444 2565.5 475.0Q2582 506 2612.5 523.0Q2643 540 2686 540ZM3096 715 3236 15H3547Q3688 15 3764.5 76.0Q3841 137 3841 247Q3841 335 3797.5 402.0Q3754 469 3674.5 506.0Q3595 543 3487 543H3261L3387 440L3332 715ZM3381 468 3298 361H3499Q3548 361 3575.0 336.5Q3602 312 3602 268Q3602 230 3578.5 213.5Q3555 197 3514 197H3331L3457 87ZM3765 715 4211 15H4443L4609 715H4374L4261 124H4353L4014 715ZM3971 593 4065 423H4387L4413 593ZM4654 715 4794 15H5401L5365 193H4990L4974 274H5141Q5250 274 5309.5 323.5Q5369 373 5369 465Q5369 542 5327.0 598.0Q5285 654 5207.5 684.5Q5130 715 5023 715ZM4919 550H5040Q5080 550 5103.5 532.0Q5127 514 5127 484Q5127 461 5111.0 449.5Q5095 438 5062 438H4941Z';
  const parts = contours.match(/M[^M]+ZM[^M]+Z/g);
  const full = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-16 -262 5446 1250" fill="white">' +
    parts.map((d,i) => i === 3 ? fruit : '<path d="'+d+'"/>' + (i === 0 ? snow : '')).join('') + '</svg>';
  // Text demos can be remounted by React. Leave their nodes, names and layout untouched.
  const selector = '.rr-header .rr-wordmark:not([data-rr-winter-svg])';
  style.textContent = selector + '{position:relative!important;color:transparent!important;-webkit-text-fill-color:transparent!important}' +
    selector + '::after{content:"";position:absolute;top:-34%;bottom:-34%;left:0;right:0;pointer-events:none;background:center/contain no-repeat url("data:image/svg+xml,'+ encodeURIComponent(full) +'")}';
  let timer;
  const restore = [];
  function decorate() {
    // Keep the original per-letter reveal animation and dimensions in product headers.
    document.querySelectorAll('.rr-header .rr-wordmark > svg').forEach(svg => {
      const mark = svg.parentNode;
      const letters = Array.from(svg.querySelectorAll('path[data-rr-letter]'));
      const path = svg.querySelector('path');
      if (!path) return;
      if (letters.length === 7) {
        [0,3].forEach(i => {
          const node = letters[i];
          const group = document.createElementNS(svg.namespaceURI,'g');
          group.setAttribute('data-rr-letter','');
          group.innerHTML = i ? fruit : snow;
          node.replaceWith(group);
          node.removeAttribute('data-rr-letter');
          if (i) node.setAttribute('fill-opacity','0');
          group.prepend(node);
          restore.push(() => {
            node.setAttribute('data-rr-letter','');
            node.removeAttribute('fill-opacity');
            group.replaceWith(node);
          });
        });
      } else if (path.getAttribute('d') === contours) {
        path.setAttribute('d', parts.filter((_,i)=>i!==3).join(''));
        const extra = document.createElementNS(svg.namespaceURI,'g');
        extra.innerHTML = snow + fruit;
        svg.append(extra);
        restore.push(() => { extra.remove(); path.setAttribute('d',contours); });
      } else return;
      mark.setAttribute('data-rr-winter-svg','');
      restore.push(() => mark.removeAttribute('data-rr-winter-svg'));
    });
    document.head.append(style);
  }
  function sync() {
    clearTimeout(timer);
    const now = Date.now();
    const on = now >= start && now < end;
    if (on && !style.isConnected) decorate();
    if (!on && style.isConnected) {
      style.remove();
      restore.splice(0).forEach(fn => fn());
    }
    if (now >= end) {
      window.removeEventListener('pageshow',sync);
      document.removeEventListener('visibilitychange',sync);
    } else timer = setTimeout(sync, Math.min(86400000,(on ? end : start) - now));
  }
  window.addEventListener('pageshow',sync);
  document.addEventListener('visibilitychange',sync);
  sync();
})();
