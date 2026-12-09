/* ============================================================
   Access-fee registration — the shared half.

   One programme, one page key, one payment. The key is not secret:
   it only tells the backend which programme and price a page is for.

   This file holds the parts that must not drift between the pages
   that use it: the three API calls, and the two normalisations the
   API is fussy about. Presentation stays in each page, because a
   dedicated programme page and the generic /program-access page
   should not have to look alike to share a payment path.

   Every call sends credentials. The backend sets __Secure-bga_claim
   during checkout, and the claim on the return page is authorised by
   that cookie rather than by the reference — so a call that skips
   cookies here breaks a step that happens minutes later, somewhere
   else, with nothing to point at the cause.
   ============================================================ */
(function (root) {
  'use strict';

  var API = 'https://dev.api.brixgate.com/api/v1';   /* rewritten to api.brixgate.com at deploy */

  /* Keys the return page reads. Named here so the two ends cannot
     disagree about them. The resource LABEL may be stored; the URL
     behind it never is — it exists on this origin only after the
     claim returns it, once the payment is verified. */
  var STORE = {
    reference: 'bx_access_fee_reference',
    label:     'bx_access_fee_label',
    expects:   'bx_access_fee_expects_resource'
  };

  function json(res) {
    return res.json()
      .catch(function () { return {}; })
      .then(function (body) { return { ok: res.ok, status: res.status, body: body }; });
  }

  /* The programme, its price and its terms. Nothing here is secret,
     and nothing here should ever contain the resource URL — if it
     does, the page is leaking it before anyone has paid. */
  function load(key) {
    return fetch(API + '/waitlist/access-fee-pages/' + encodeURIComponent(key), {
      credentials: 'include'
    }).then(json);
  }

  /* One API field, max 150. Collapsed so a stray double space in
     either box does not travel. */
  function fullName(first, last) {
    return String(first + ' ' + last).replace(/\s+/g, ' ').trim();
  }

  /* A leading zero is how the number is written locally, but
     +2340801... is not a reachable number and +234801... is. */
  function e164(countryCode, local) {
    var digits = String(local || '').replace(/\D/g, '');
    if (!digits) return '';
    return countryCode + digits.replace(/^0+/, '');
  }

  /* Files the registration AND starts the checkout. access_fee is a
     literal, never read from form state: without it the same endpoint
     quietly records a free waitlist signup instead, and the person
     never reaches a payment page at all. */
  function register(fields) {
    var body = {
      name: fields.name,
      email: fields.email,
      program_id: fields.program_id,
      access_fee: true,
      currency: fields.currency,
      current_role: fields.current_role
    };
    if (fields.full_phone_number) body.full_phone_number = fields.full_phone_number;

    return fetch(API + '/waitlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(body)
    }).then(json);
  }

  /* Hand the return page what it needs to tell the two outcomes
     apart without inferring them from a status code. */
  function remember(reference, page) {
    try {
      sessionStorage.setItem(STORE.reference, reference);
      if (page && page.resource_label) sessionStorage.setItem(STORE.label, page.resource_label);
      else sessionStorage.removeItem(STORE.label);
      sessionStorage.setItem(STORE.expects, expectsResource(page) ? '1' : '0');
    } catch (e) { /* private mode: the return page falls back to its own reading */ }
  }

  /* True when the programme hands something over the moment payment
     clears. resource_label names the button and says one exists; the
     URL is never sent here. send_password_setup_email:false is the
     backend's own switch for "these people are not portal users",
     which is the same class of programme. */
  function expectsResource(page) {
    return !!(page && (page.resource_label || page.send_password_setup_email === false));
  }

  /* Home currency leads, the rest alphabetically, so the row is
     stable and does not reshuffle under the cursor. */
  function currencies(page) {
    return Object.keys((page && page.amounts) || {}).sort(function (a, b) {
      if (a === 'NGN') return -1;
      if (b === 'NGN') return 1;
      return a < b ? -1 : 1;
    });
  }

  var SYMBOL = { NGN: '₦', USD: '$', GBP: '£', EUR: '€' };

  function money(amount, code) {
    var n = parseFloat(amount);
    if (isNaN(n)) return '';
    /* Whole naira reads as a price; 10000.00 reads as a spreadsheet. */
    var dp = (n % 1 === 0) ? 0 : 2;
    var body = n.toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp });
    return SYMBOL[code] ? SYMBOL[code] + body : body + ' ' + code;
  }

  root.BxAccessFee = {
    API: API,
    STORE: STORE,
    load: load,
    register: register,
    remember: remember,
    expectsResource: expectsResource,
    currencies: currencies,
    money: money,
    fullName: fullName,
    e164: e164
  };
}(window));
