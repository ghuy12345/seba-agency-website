/*
 * Cookie consent (§ 25 TDDDG / GDPR).
 * PostHog, Google Tag Manager and Microsoft Clarity are only loaded after the visitor clicks "Accept".
 * The choice is stored in localStorage; any element with
 * [data-consent-settings] reopens the banner so consent can be withdrawn.
 */
(function () {
  // v2: Google Tag Manager added, so earlier choices (PostHog only) are asked again.
  var STORAGE_KEY = 'seba-consent-v2';
  var POSTHOG_KEY = 'phc_kMrTAFRdN4yGF4y9gftGfP48Y4ALhppD3tS6Xz2KP8qi';
  var POSTHOG_OPTIONS = { api_host: 'https://eu.i.posthog.com', defaults: '2026-01-30' };
  var GTM_ID = 'GTM-NN8VDQTL';
  var CLARITY_ID = 'z5agkwbohn';
  var banner = null;
  var gtmStarted = false;
  var clarityStarted = false;

  function getChoice() {
    try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }

  function setChoice(value) {
    try { localStorage.setItem(STORAGE_KEY, value); } catch (e) {}
  }

  function startAnalytics() {
    var ph = window.posthog;
    if (!ph || ph.__loaded || typeof ph.init !== 'function') return;
    ph.init(POSTHOG_KEY, POSTHOG_OPTIONS);
  }

  // Google Tag Manager
  function startTagManager() {
    if (gtmStarted || window.google_tag_manager) return;
    gtmStarted = true;
    (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
    new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
    j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
    'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
    })(window,document,'script','dataLayer',GTM_ID);
  }
  // End Google Tag Manager

  // Microsoft Clarity
  function startClarity() {
    if (clarityStarted || window.clarity) return;
    clarityStarted = true;
    (function(c,l,a,r,i,t,y){
        c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
        t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
        y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
    })(window, document, "clarity", "script", CLARITY_ID);
  }
  // End Microsoft Clarity

  function startTracking() {
    startAnalytics();
    startTagManager();
    startClarity();
  }

  function clearAnalytics() {
    try {
      if (window.posthog && window.posthog.__loaded) window.posthog.opt_out_capturing();
    } catch (e) {}
    var host = location.hostname;
    var parts = host.split('.');
    var domains = ['', host, '.' + host];
    if (parts.length > 1) domains.push('.' + parts.slice(-2).join('.'));
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (name.indexOf('ph_') !== 0 && name.indexOf('_ga') !== 0 && name.indexOf('_gcl_') !== 0 &&
          name !== '_gid' && name !== '_fbp' && name !== '_fbc' &&
          ['_clck', '_clsk', 'CLID', 'ANONCHK', 'MR', 'MUID', 'SM'].indexOf(name) === -1) return;
      domains.forEach(function (d) {
        document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + (d ? '; domain=' + d : '');
      });
    });
    try {
      Object.keys(localStorage).forEach(function (k) {
        if (k.indexOf('ph_') === 0 || k.indexOf('__ph') === 0) localStorage.removeItem(k);
      });
      Object.keys(sessionStorage).forEach(function (k) {
        if (k.indexOf('ph_') === 0 || k.indexOf('__ph') === 0) sessionStorage.removeItem(k);
      });
    } catch (e) {}
  }

  // Look of the banner. Self-contained on purpose: it must work on every page,
  // including old pages that do not load css/site.css. All rules are scoped to #consent-banner.
  function injectStyles() {
    if (document.getElementById('consent-styles')) return;
    var css =
      '#consent-banner{position:fixed;left:16px;right:16px;bottom:16px;bottom:max(16px,env(safe-area-inset-bottom));z-index:9999;' +
      'box-sizing:border-box;margin:0;padding:12px 14px 14px;display:grid;grid-template-rows:auto minmax(0,1fr) auto;' +
      'max-height:calc(100vh - 32px);max-height:min(max(30vh,240px),calc(100vh - 32px));' +
      'max-height:min(max(30svh,240px),calc(100svh - 32px));' +
      'background:#fff;color:#525252;border:1px solid #e5e5e5;border-radius:20px;box-shadow:0 16px 48px rgba(0,0,0,.14);' +
      'font-family:Inter,"Inter Variable",system-ui,-apple-system,"Segoe UI",sans-serif;font-size:12px;line-height:1.38;' +
      'font-weight:400;letter-spacing:normal;text-transform:none;text-align:left;-webkit-font-smoothing:antialiased;-webkit-text-size-adjust:100%}' +
      '#consent-banner *{box-sizing:border-box}' +
      '#consent-banner .consent-title{margin:0 0 3px;color:#0a0a0a;font-size:13.5px;font-weight:600;line-height:1.3;letter-spacing:-.01em}' +
      '#consent-banner p{margin:0 0 10px;padding:0;overflow-y:auto;color:#525252;font-size:12px;line-height:1.38}' +
      '#consent-banner a{color:#0a0a0a;font-weight:500;text-decoration:underline;text-underline-offset:2px}' +
      '#consent-banner .consent-actions{display:flex;gap:8px}' +
      '#consent-banner button{flex:1 1 0;min-width:0;min-height:38px;margin:0;padding:0 16px;border-radius:999px;' +
      'font:inherit;font-size:13.5px;font-weight:500;line-height:1;letter-spacing:normal;text-transform:none;cursor:pointer;' +
      'background:#0a0a0a;color:#fff;border:1px solid #0a0a0a;transition:background-color .2s,color .2s}' +
      '#consent-banner button[data-consent="denied"]{background:#fff;color:#0a0a0a}' +
      '#consent-banner button:hover{background:#2a2a2a;color:#fff}' +
      '#consent-banner button[data-consent="denied"]:hover{background:#f5f5f5;color:#0a0a0a}' +
      '#consent-banner button:focus-visible,#consent-banner a:focus-visible{outline:2px solid #0a0a0a;outline-offset:2px}' +
      '@media (min-width:641px){#consent-banner{right:auto;width:420px;max-width:calc(100vw - 32px);max-height:calc(100vh - 32px);padding:18px 20px 20px;font-size:13px;line-height:1.4}' +
      '#consent-banner .consent-title{font-size:15px}#consent-banner p{font-size:13px;line-height:1.4;margin-bottom:14px}#consent-banner button{min-height:40px;font-size:14px}}' +
      '@media (prefers-reduced-motion:reduce){#consent-banner button{transition:none}}';
    var style = document.createElement('style');
    style.id = 'consent-styles';
    style.textContent = css;
    document.head.appendChild(style);
  }

  function closeBanner() {
    if (banner) { banner.remove(); banner = null; }
  }

  function decide(value) {
    var previous = getChoice();
    setChoice(value);
    closeBanner();
    if (value === 'granted') {
      startTracking();
    } else {
      clearAnalytics();
      // PostHog, Google Tag Manager and Clarity cannot be unloaded once running; reload to stop them.
      if (previous === 'granted') location.reload();
    }
  }

  function showBanner() {
    if (banner) return;
    injectStyles();
    banner = document.createElement('div');
    banner.id = 'consent-banner';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-live', 'polite');
    banner.setAttribute('aria-label', 'Cookie settings');
    banner.innerHTML =
      '<div class="consent-title">Analytics and advertising cookies</div>' +
      '<p>With your consent, we use PostHog analytics (hosted in the EU) to see how visitors use this site, Microsoft Clarity ' +
      '(Microsoft) to understand how the site is used through session recordings and heatmaps, and Google Tag Manager ' +
      '(Google Ireland) to load tags that measure and improve our ads. These store cookies on your device. ' +
      'You can change your choice at any time via "Cookie settings" in the footer. ' +
      '<a href="/legal/privacy-policy.html#analytics">Privacy policy</a></p>' +
      '<div class="consent-actions">' +
      '<button type="button" data-consent="denied">Reject</button>' +
      '<button type="button" data-consent="granted">Accept</button>' +
      '</div>';
    banner.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-consent]');
      if (btn) decide(btn.getAttribute('data-consent'));
    });
    document.body.appendChild(banner);
  }

  window.sebaConsent = { open: showBanner };

  document.addEventListener('click', function (e) {
    var trigger = e.target.closest && e.target.closest('[data-consent-settings]');
    if (trigger) { e.preventDefault(); showBanner(); }
  });

  function init() {
    var choice = getChoice();
    if (choice === 'granted') startTracking();
    else if (choice !== 'denied') showBanner();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
