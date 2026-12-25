/**
 * bridge-attribution.js — Brian P. Brinig (ASIN B0BM4H2SD3)
 * Routes 100% of book CTAs on brianbrinigexpert.com through the tracked /go/brian-book bridge
 * and automatically upgrades to Amazon Attribution (+10% Brand Referral Bonus) as soon as
 * Brian activates his KDP/Seller Central Attribution tag below.
 */
(function () {
  'use strict';

  var ATTRIBUTION_CONFIG = {
    bridgeBase: 'https://dreamnova-concepts.vercel.app/go/brian-book',
    canonicalAsin: 'B0BM4H2SD3',
    // 1-line activation once Brian generates his Amazon Attribution tag in Amazon Advertising:
    // Paste the full Amazon Attribution tag URL (e.g., "https://www.amazon.com/dp/B0BM4H2SD3?maas=maas_adg_...&ref_=aa_maas&tag=maas")
    amazonAttributionUrl: null
  };

  function sanitizeToken(raw, maxLen) {
    if (!raw) return '';
    return String(raw).replace(/[^A-Za-z0-9_-]/g, '').slice(0, maxLen || 16);
  }

  function getCampaignSuffix() {
    try {
      var params = new URLSearchParams(window.location.search);
      var src = sanitizeToken(params.get('utm_source') || params.get('src') || params.get('ref'), 14);
      var camp = sanitizeToken(params.get('utm_campaign') || params.get('v'), 12);
      if (src && camp) return '_' + src + '_' + camp;
      if (src) return '_' + src;
      if (camp) return '_' + camp;
    } catch (e) {}
    return '';
  }

  function buildTrackedHref(zone, suffix) {
    var cleanZone = sanitizeToken(zone || 'site', 20) || 'site';
    var v = (cleanZone + suffix).slice(0, 40);
    if (ATTRIBUTION_CONFIG.amazonAttributionUrl) {
      // Log click via bridge beacon while sending user directly to Amazon Attribution URL (+10% Brand Referral Bonus)
      return ATTRIBUTION_CONFIG.amazonAttributionUrl;
    }
    return ATTRIBUTION_CONFIG.bridgeBase + '?v=' + encodeURIComponent(v);
  }

  function fireBridgeBeacon(zone, suffix) {
    if (!ATTRIBUTION_CONFIG.amazonAttributionUrl) return;
    try {
      var cleanZone = sanitizeToken(zone || 'site', 20) || 'site';
      var v = (cleanZone + suffix).slice(0, 40);
      var pingUrl = ATTRIBUTION_CONFIG.bridgeBase + '?v=' + encodeURIComponent(v);
      if (navigator.sendBeacon) {
        navigator.sendBeacon(pingUrl);
      }
    } catch (e) {}
  }

  function init() {
    var suffix = getCampaignSuffix();
    var links = document.querySelectorAll('a[data-book-zone]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      var zone = a.getAttribute('data-book-zone') || 'site';
      a.setAttribute('href', buildTrackedHref(zone, suffix));
      a.addEventListener('click', (function (z) {
        return function () { fireBridgeBeacon(z, suffix); };
      })(zone));
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
