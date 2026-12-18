/**
 * Brixgate — Centralised Tracking
 * ─────────────────────────────────
 * All analytics/pixel scripts live here.
 * To add a new pixel, paste its code in the relevant section below and
 * set the ID constant at the top. No need to touch individual HTML pages.
 *
 * Loaded from: <script src="/tracking.js"></script> in every page <head>.
 *
 * ── Two opt-outs, for pages whose URL is not safe to hand to a vendor ──
 *
 * Some pages carry a secret in the query string. /program-access/ is
 * reached with ?key=<access key>, and its <head> sets referrer
 * no-referrer precisely so that key does not leak to anything the page
 * loads. GA4 reports document.location as page_location by default,
 * which would hand that key straight to Google and quietly undo it.
 *
 *   window.BX_TRACK_STRIP_QUERY = true
 *     GA4 reports origin + pathname only. No query, no hash. Set this on
 *     any page whose URL carries a key, a payment reference or anything
 *     else that identifies a person or authorises an action.
 *
 *   window.BX_TRACK_NO_PIXEL = true
 *     Skips Meta and LinkedIn entirely. They read document.location
 *     themselves and offer no supported way to override it, so a page
 *     with a secret in its URL cannot safely run them at all.
 *
 * Both must be set BEFORE this file loads, in an inline script above it.
 */

/* Resolved once, before anything reads it. */
var BX_PAGE_LOCATION = window.BX_TRACK_STRIP_QUERY
  ? (location.origin + location.pathname)
  : location.href;

/* ─── 1. GOOGLE ANALYTICS 4 ─────────────────────────────────────────────── */
var GA_ID = 'G-KXCNZMML3L';

(function() {
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
  document.head.appendChild(s);
})();

window.dataLayer = window.dataLayer || [];
function gtag() { dataLayer.push(arguments); }
window.gtag = gtag;
gtag('js', new Date());

/* page_location is set explicitly rather than left to GA4's default of
   document.location, so BX_TRACK_STRIP_QUERY actually takes effect.
   page_referrer gets the same treatment: on a page reached from another
   page of ours that also carried a key, the referrer would leak it. */
gtag('config', GA_ID, {
  page_location: BX_PAGE_LOCATION,
  page_referrer: window.BX_TRACK_STRIP_QUERY ? undefined : document.referrer
});


/* ─── 2. META PIXEL ─────────────────────────────────────────────────────── */
var META_PIXEL_ID = '951051781163603';

if (window.BX_TRACK_NO_PIXEL) META_PIXEL_ID = '';

if (META_PIXEL_ID) {

!function(f,b,e,v,n,t,s) {
  if(f.fbq) return; n=f.fbq=function() { n.callMethod ?
  n.callMethod.apply(n,arguments) : n.queue.push(arguments) };
  if(!f._fbq) f._fbq=n; n.push=n; n.loaded=!0; n.version='2.0';
  n.queue=[]; t=b.createElement(e); t.async=!0;
  t.src=v; s=b.getElementsByTagName(e)[0];
  s.parentNode.insertBefore(t,s)
}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');

fbq('init', META_PIXEL_ID);
fbq('track', 'PageView');

/* noscript fallback — appended to body */
document.addEventListener('DOMContentLoaded', function() {
  var ns = document.createElement('noscript');
  var img = document.createElement('img');
  img.height = 1; img.width = 1; img.style.display = 'none';
  img.src = 'https://www.facebook.com/tr?id=' + META_PIXEL_ID + '&ev=PageView&noscript=1';
  ns.appendChild(img);
  document.body && document.body.insertBefore(ns, document.body.firstChild);
});


}

/* ─── 3. LINKEDIN INSIGHT TAG ───────────────────────────────────────────── */
/* Paste your LinkedIn Partner ID here (numeric) */
var LINKEDIN_PARTNER_ID = ''; /* ← add ID when received */

if (LINKEDIN_PARTNER_ID && !window.BX_TRACK_NO_PIXEL) {
  window._linkedin_partner_id = LINKEDIN_PARTNER_ID;
  window._linkedin_data_partner_ids = window._linkedin_data_partner_ids || [];
  window._linkedin_data_partner_ids.push(LINKEDIN_PARTNER_ID);

  (function(l) {
    if (!l) {
      window.lintrk = function(a,b) { window.lintrk.q.push([a,b]) };
      window.lintrk.q = [];
    }
    var s = document.getElementsByTagName('script')[0];
    var b = document.createElement('script');
    b.type = 'text/javascript';
    b.async = true;
    b.src = 'https://snap.licdn.com/li.lms-analytics/insight.min.js';
    s.parentNode.insertBefore(b, s);
  })(window.lintrk);
}


/* ─── 4. CONVERSION EVENTS ──────────────────────────────────────────────────

   Until 18 Dec 2026 the site reported page views and nothing else. An
   application, an enquiry and a completed payment were all invisible,
   which made it impossible to show that any marketing worked.

   One helper so events are written the same way everywhere, and so a
   page that suppresses the pixels does not throw when it fires one.

     bxTrack('application_submit', { programme: 'Data Analytics' })
     bxTrack('purchase', { value: 10000, currency: 'NGN' }, 'Purchase')

   `meta` is the Meta standard-event name, when one genuinely matches.
   Leave it out and only GA4 is told.

   Two rules about what goes in `params`, both of which matter:

     Never a name, an email, a phone number or an access key. GA4's
     terms prohibit it and it is not needed to count a conversion.

     Amounts are the real charged amount and currency, read from the
     payment, never a figure typed in here. A hardcoded value silently
     becomes a lie the first time pricing changes.
   ───────────────────────────────────────────────────────────────────── */

window.bxTrack = function (name, params, meta) {
  params = params || {};
  try {
    if (typeof window.gtag === 'function') window.gtag('event', name, params);
  } catch (e) {}
  try {
    /* fbq is absent wherever BX_TRACK_NO_PIXEL is set, which is the
       point - the call still has to be harmless there. */
    if (meta && typeof window.fbq === 'function') {
      var mp = {};
      if (params.value != null)    mp.value    = params.value;
      if (params.currency != null) mp.currency = params.currency;
      window.fbq('track', meta, mp);
    }
  } catch (e) {}
};


/* ─── 4. ZOHO THRIVE (affiliate / loyalty) ──────────────────────────────────
   Thrive attributes a referral to an affiliate, so what it records decides
   who gets paid. That shapes two decisions here.

   First, ztUserData is declared before the widget script is appended.
   Zoho's own snippet does the same, and the order is not cosmetic: the
   widget reads the object as it initialises, so anything written after it
   loads is not seen.

   Second, identifying a member needs thrive_digest — an HMAC the server
   signs. It is deliberately not computed here and cannot be: the key that
   signs it would have to ship in this file, and anyone could then sign
   themselves in as anyone. bxThriveIdentify() below is the seam the
   backend fills once it exposes that digest.
   ────────────────────────────────────────────────────────────────────── */
var THRIVE_WIDGET_CODE = 'db2b3412dd6de35dd54effe5ad801e60542aa4520685487ad77c3008770ea1de';

if (THRIVE_WIDGET_CODE) {
  window.platformType = 'custom_user_site';
  window.thriveWidgetCode = THRIVE_WIDGET_CODE;

  /* Present and empty from the first line, so the widget never reads an
     undefined object on a page where nobody has identified themselves. */
  window.ztUserData = window.ztUserData || {};

  /* Called once the backend can sign a digest. Until then nothing calls
     it, and Thrive runs in anonymous tracking mode — which is the correct
     behaviour for a visitor we have not identified, not a degraded one.

     Every field is required by Zoho; a partial identify is worse than
     none, because it attributes a referral against an unverified email. */
  window.bxThriveIdentify = function (d) {
    if (!d || !d.email || !d.userId || !d.digest) return false;
    window.ztUserData['za_email_id']    = d.email;
    window.ztUserData['user_unique_id'] = d.userId;
    window.ztUserData['thrive_digest']  = d.digest;
    window.ztUserData['signUpPage']     = d.signUpPage || 'https://portal.brixgate.com/signup';
    window.ztUserData['signInPage']     = d.signInPage || 'https://portal.brixgate.com/login';
    return true;
  };

  (function () {
    var s = document.createElement('script');
    s.id = 'thrive_script';
    s.src = 'https://thrive.zohopublic.com/thrive/publicpages/thrivewidget';
    document.head.appendChild(s);
  })();
}
