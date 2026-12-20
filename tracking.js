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

/* ─── AI REFERRAL DETECTION ─────────────────────────────────────────────────

   Until 20 Dec 2026 a visit from ChatGPT, Perplexity or Gemini landed in
   GA4 as plain "referral" next to every blog and directory, so the one
   question this whole assignment exists to answer - is any of this
   reaching the AI tools people actually ask? - had no data behind it.

   Two signals, because the platforms do not agree:
     the referrer hostname, which most of them send, and
     utm_source, which ChatGPT appends to links it hands out.

   Only the PLATFORM NAME is ever sent. Never the referring URL, which on
   these sites carries the user's prompt in the query string - that is a
   third party's text about the person, and it is not ours to collect.
   ─────────────────────────────────────────────────────────────────── */

var BX_AI_SOURCES = {
  'chatgpt.com':'chatgpt', 'chat.openai.com':'chatgpt', 'openai.com':'chatgpt',
  'perplexity.ai':'perplexity', 'copilot.microsoft.com':'copilot',
  'gemini.google.com':'gemini', 'bard.google.com':'gemini',
  'claude.ai':'claude', 'meta.ai':'meta_ai', 'poe.com':'poe',
  'you.com':'you', 'phind.com':'phind', 'grok.com':'grok', 'x.ai':'grok',
  'deepseek.com':'deepseek', 'chat.mistral.ai':'mistral', 'mistral.ai':'mistral'
};

/* Bare names, for a utm_source that is not a hostname. */
var BX_AI_BARE = {
  'chatgpt':'chatgpt', 'openai':'chatgpt', 'perplexity':'perplexity',
  'copilot':'copilot', 'gemini':'gemini', 'bard':'gemini', 'claude':'claude',
  'anthropic':'claude', 'meta_ai':'meta_ai', 'metaai':'meta_ai', 'poe':'poe',
  'phind':'phind', 'grok':'grok', 'deepseek':'deepseek', 'mistral':'mistral'
};

var BX_AI_SOURCE = (function () {
  function match(host) {
    if (!host) return '';
    host = host.toLowerCase().replace(/^www\./, '');
    if (BX_AI_SOURCES[host]) return BX_AI_SOURCES[host];
    /* a subdomain of a known platform still counts */
    for (var k in BX_AI_SOURCES) {
      if (host === k || host.slice(-(k.length + 1)) === '.' + k) return BX_AI_SOURCES[k];
    }
    return '';
  }
  try {
    /* the referrer, where the browser sends one */
    if (document.referrer) {
      var hit = match(new URL(document.referrer).hostname);
      if (hit) return hit;
    }
    /* ChatGPT tags its outbound links instead of sending a referrer.
       The value may be a hostname ("chatgpt.com") or a bare name
       ("perplexity"), so both are tried before giving up. */
    var q = new URLSearchParams(location.search);
    var tagged = (q.get('utm_source') || q.get('ref') || '').toLowerCase().trim();
    if (tagged) {
      var t = match(tagged);
      if (t) return t;
      if (BX_AI_BARE[tagged]) return BX_AI_BARE[tagged];
    }
  } catch (e) {}
  return '';
}());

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

/* Set before config, so GA4's own page_view carries it too. */
if (BX_AI_SOURCE) gtag('set', { ai_source: BX_AI_SOURCE });

/* page_location is set explicitly rather than left to GA4's default of
   document.location, so BX_TRACK_STRIP_QUERY actually takes effect.
   page_referrer gets the same treatment: on a page reached from another
   page of ours that also carried a key, the referrer would leak it. */
gtag('config', GA_ID, {
  page_location: BX_PAGE_LOCATION,
  page_referrer: window.BX_TRACK_STRIP_QUERY ? undefined : document.referrer
});

/* A named event as well as the parameter. The parameter is richer but
   needs ai_source registered as a custom dimension before it appears in
   a report; this event is countable in GA4 the moment it arrives, with
   nothing configured. Fired once per page view, never on a page of ours. */
if (BX_AI_SOURCE) gtag('event', 'ai_referral', { ai_source: BX_AI_SOURCE });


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


/* ─── FIRST-TOUCH ATTRIBUTION ───────────────────────────────────────────────

   The gap this closes: someone finds Brixgate through ChatGPT on a
   Tuesday and applies the following week. By then the referrer is long
   gone, so the application looks like it came from nowhere and the
   source that actually produced it gets no credit. Marketing cannot fix
   that from the CRM end - by the time a record exists the evidence has
   already been thrown away. It has to be kept here, at the moment of
   arrival.

   So: the FIRST visit is written down and never overwritten, and the
   most recent visit is kept alongside it. First touch answers "what
   found this person", last touch answers "what brought them back".

   The window is 90 days, the usual attribution period. After that a
   returning stranger starts a new first touch, because a referral from
   four months ago did not produce today's application.

   WHAT IS DELIBERATELY NOT STORED
   Never the query string. /program-access/ carries an access key in it
   and the prompt-store pack pages carry a pack id; the path alone is
   enough to know where someone landed. Never the full referring URL,
   which on an AI platform contains the person's prompt. Never a name,
   an email or a phone number - this records where a visit came from,
   not who it was.

   Degrades to nothing if localStorage is unavailable (private mode, or
   a browser with storage disabled). Attribution is worth having, not
   worth an exception on page load.
   ─────────────────────────────────────────────────────────────────── */

window.BXAttr = (function () {
  'use strict';

  var KEY  = 'bx_attr_v1';
  var DAYS = 90;

  function store(read, val) {
    try {
      var ls = window.localStorage;
      if (!ls) return null;
      if (read) return ls.getItem(KEY);
      ls.setItem(KEY, val);
      return val;
    } catch (e) { return null; }   /* private mode, quota, disabled */
  }

  /* What this visit looks like. Path only, never the query. */
  function visit() {
    var q = {};
    try { q = new URLSearchParams(location.search); } catch (e) { q = { get: function () { return null; } }; }
    var host = '';
    try { if (document.referrer) host = new URL(document.referrer).hostname.replace(/^www\./, ''); } catch (e) {}

    /* Our own pages are not a source. A visit that arrives from
       brixgate.com is the same visit continuing. */
    var internal = host && host.replace(/^www\./, '') === location.hostname.replace(/^www\./, '');
    if (internal) host = '';

    var utmS = q.get('utm_source') || '';
    var src  = BX_AI_SOURCE || utmS || host || 'direct';
    var med  = q.get('utm_medium') ||
               (BX_AI_SOURCE ? 'ai_assistant' : (host ? 'referral' : (utmS ? 'unknown' : 'direct')));

    var v = { src: src, med: med, ts: new Date().toISOString().slice(0, 10), lp: location.pathname };
    if (BX_AI_SOURCE)         v.ai  = BX_AI_SOURCE;
    if (q.get('utm_campaign')) v.cmp = q.get('utm_campaign');
    if (q.get('utm_content'))  v.cnt = q.get('utm_content');
    if (q.get('utm_term'))     v.trm = q.get('utm_term');
    return v;
  }

  var now  = visit();
  var data = null;
  try { data = JSON.parse(store(true) || 'null'); } catch (e) { data = null; }

  var expired = false;
  if (data && data.first && data.first.ts) {
    var age = (Date.now() - new Date(data.first.ts).getTime()) / 86400000;
    if (!(age >= 0) || age > DAYS) expired = true;
  }
  if (!data || !data.first || expired) data = { first: now };

  /* A direct hit should not erase the source that is already recorded:
     someone who returns by typing the address still came from wherever
     found them the first time. */
  if (!(now.src === 'direct' && data.last && data.last.src !== 'direct')) data.last = now;

  store(false, JSON.stringify(data));

  /* Flattened for GA4, which takes no nested objects. */
  function params() {
    var f = data.first || {}, l = data.last || {}, o = {};
    if (f.src) o.first_source   = f.src;
    if (f.med) o.first_medium   = f.med;
    if (f.cmp) o.first_campaign = f.cmp;
    if (f.ts)  o.first_seen     = f.ts;
    if (l.src) o.last_source    = l.src;
    if (l.med) o.last_medium    = l.med;
    return o;
  }

  /* snake_case, because the API reads snake_case whatever swagger says. */
  function payload() {
    var f = data.first || {}, l = data.last || {};
    return {
      first_touch_source:   f.src || null,
      first_touch_medium:   f.med || null,
      first_touch_campaign: f.cmp || null,
      first_touch_at:       f.ts  || null,
      first_touch_landing:  f.lp  || null,
      last_touch_source:    l.src || null,
      last_touch_medium:    l.med || null
    };
  }

  return { first: data.first, last: data.last, params: params, payload: payload };
}());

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
  /* Every conversion carries what found the person. Set explicitly by a
     caller wins, so this can always be overridden at the call site. */
  try {
    if (window.BXAttr) {
      var a = BXAttr.params();
      for (var k in a) if (params[k] === undefined) params[k] = a[k];
    }
  } catch (e) {}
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
