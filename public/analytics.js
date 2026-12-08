// Google Tag Manager, loaded from this file so the CSP needs no inline script.
// Lingo Loco's own container first, then the shared yeahlolnice.com container,
// so one GA4 property can report on every yeahlolnice.com site.
// Both containers share one dataLayer, so the start event is pushed once and both see it.
(function () {
  var ids = ['GTM-KPFGJQM5', 'GTM-W5SZSFFV'];
  var dataLayer = (window.dataLayer = window.dataLayer || []);
  dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  ids.forEach(function (id) {
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(id);
    document.head.appendChild(s);
  });
})();
