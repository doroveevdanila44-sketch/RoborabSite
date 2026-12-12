/* Аналитика подключается после явного согласия посетителя. */
(function () {
  var gaId = 'G-52KR1HEXTD';
  var metrikaSrc = document.currentScript.getAttribute('data-metrika-src');
  var consentKey = 'rr-cookie-consent';
  var banner;
  var started = false;

  function loadScript(src) {
    var script = document.createElement('script');
    script.async = true;
    script.src = src;
    document.head.appendChild(script);
  }

  function startAnalytics() {
    if (started) return;
    started = true;
    if (banner) banner.remove();
    if (metrikaSrc) loadScript(metrikaSrc);
    if (gaId) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      window.gtag('config', gaId, {anonymize_ip: true});
      loadScript('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(gaId));
    }
  }

  function hasConsent() {
    try {
      return window.localStorage.getItem(consentKey) === 'granted';
    } catch (error) {
      return false;
    }
  }

  function accept() {
    try {
      window.localStorage.setItem(consentKey, 'granted');
    } catch (error) {
      // Если хранилище недоступно, согласие действует только на этой странице.
    }
    startAnalytics();
  }

  function init() {
    window.addEventListener('storage', function (event) {
      if (event.key === consentKey && event.newValue === 'granted' && hasConsent()) startAnalytics();
    });
    if (hasConsent()) {
      startAnalytics();
      return;
    }
    banner = document.createElement('div');
    banner.className = 'cookie-bar';
    banner.setAttribute('data-rr-lens', '');
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Файлы cookie');
    banner.innerHTML = '<p>Мы используем файлы cookie</p>' +
      '<div class="cookie-actions"><button type="button" class="cookie-yes">Принять</button></div>';
    const button = banner.querySelector('button');
    button.setAttribute('data-rr-press', '');
    button.addEventListener('click', accept);
    document.body.appendChild(banner);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
