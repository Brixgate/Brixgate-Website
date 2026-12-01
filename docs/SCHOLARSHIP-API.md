# FutureMakers — API the website needs

**For:** Backend engineering
**From:** Website
**Date:** 1 December 2026
**Read first:** `SCHOLARSHIP-FLOW.md` — it explains the process these endpoints serve.
**Status:** requested. None of this exists yet.
**Base:** `https://api.brixgate.com/api/v1`

The website is static HTML on a CDN. No database, no sessions, no server-side
code. **Every rule below has to be enforced in the API**, because anything
enforced in the browser can be edited by the person it applies to.

Conventions assumed, already true of this API: request bodies are
**snake_case**, responses are `{ success, message, data }`, money is a number in
the currency's major unit with a `currency` beside it.

The payloads here are proposals, not requirements. Rename fields, restructure
them, split or merge endpoints — we will follow whatever you settle on. What we
do need is to know the final shape before we build against it.

---

## The split

**Part A** is one endpoint. It makes the live page work and is the only thing
the sponsor half of the site needs. Small enough to ship this month.

**Part B** is the student half of the website, which does not exist yet and
cannot be started until these endpoints do.

| | Part A — sponsors | Part B — students |
|---|---|---|
| Website status | page live, form unbuilt | nothing built |
| Endpoints | 1 | 5 |
| Takes money | no | **yes** (student balance) |
| Blocked on | nothing | all of it |

---

# PART A — the sponsor side

## A1. `POST /sponsor-enquiries`

A sponsor fills the form on `/futuremakers/`. This is **a lead, not an order**
— nothing in it is binding and every detail can change on the call. Do not
create a sponsorship, a scholarship or a payment from it.

```json
{ "contact_name": "Elizabeth Adeboye",
  "email": "e.adeboye@example.com",
  "phone": "+2348012345678",
  "sponsor_type": "ORGANISATION",          // INDIVIDUAL | ORGANISATION
  "organisation_name": "Adeboye Holdings", // when ORGANISATION
  "interest": "NAMED_SCHOLARSHIP",         // SPONSOR_LEARNERS | NAMED_SCHOLARSHIP | UNSURE
  "program_id": 26,                        // optional — rough interest only
  "learner_count": 5,                      // optional
  "budget_range": "500K_1M",               // optional, see below
  "message": "We would like to fund...",
  "heard_from": "LINKEDIN"                 // optional
}
```

Required: `contact_name`, `email`, `message`. Everything else optional — an
over-long form loses the sponsor before the conversation starts.

`budget_range` as a band rather than a figure, because a sponsor will give a
range on a form and a number on a call: `UNDER_500K`, `500K_1M`, `1M_5M`,
`OVER_5M`, `PREFER_TO_DISCUSS`.

```json
{ "success": true, "data": {
    "enquiry_id": 41,
    "reference": "BXE-0041"
} }
```

We show the reference on the thank-you screen so the sponsor has something to
quote. If you would rather not expose one, say so and we will show a plain
confirmation instead.

**This endpoint must:**

- **Create a portal record and send two emails** — one to the team, one
  acknowledging the sponsor. See §1 and §2 of the email table in the flow doc.
  The portal record is the source of truth; the email is an alert.
- **Be rate limited.** It is public, unauthenticated, and will be found by
  bots. Per-IP and per-email limits, plus a honeypot field we can add on our
  side — tell us what to call it.
- **Not leak whether an email has enquired before.** Always the same success
  response.
- **Never fail silently.** An enquiry that 500s is a sponsor nobody calls back.
  If the email send fails, the record must still exist and the failure must be
  visible in the portal.

**That is all of Part A.** The rest of the sponsor journey is the portal.

---

# PART B — the student side

Nothing here is on the website yet. We would build B1–B3 first (browse and
apply), then B4–B5 (claim and pay) as they land.

## B1. `GET /scholarships` — the public directory

```
?status=OPEN&program_id=26&coverage=FULL&page=1&per_page=12
```

Only `PUBLISHED` and `CLOSED` scholarships may ever appear here. **A `DRAFT`
returned by this endpoint is an unagreed scholarship made public** — it should
not be possible, not merely unlikely.

```json
{ "success": true, "data": { "scholarships": [
  { "slug": "elizabeth-adeboye-technology-scholarship",
    "name": "The Elizabeth Adeboye Technology Scholarship",
    "sponsor_display_name": "The Adeboye Family",
    "sponsor_logo_url": "https://...",
    "coverage_type": "FULL",               // FULL | PARTIAL
    "coverage_summary": "Covers the full programme fee",
    "programme": { "program_id": 26, "title": "Data Science",
                   "level": "BEGINNER", "duration": "16 Weeks" },
    "slots_total": 5,
    "slots_available": 2,
    "application_deadline": "2027-01-31T23:59:59Z",
    "status": "PUBLISHED" }
], "meta": { "page": 1, "per_page": 12, "total": 7 } } }
```

**`slots_available` must be computed server-side** from
`total − held − filled`, as set out in the flow doc. The website must never
derive it from a count of anything.

For a `PARTIAL` scholarship, give us a human string in `coverage_summary` —
"Covers 70% of the programme fee" — rather than leaving the site to phrase it.
A student reading "coverage_percent: 70" on a card is our failure, but the
wording should be yours, so it matches what the sponsor agreed.

## B2. `GET /scholarships/{slug}`

Everything in B1, plus what a student needs in order to decide whether to
apply:

```json
{ "description": "...",
  "sponsor_bio": "...",
  "eligibility_criteria": "Open to applicants aged 18–30 resident in Nigeria...",
  "student_pays": { "amount": 56999, "currency": "NGN" },   // null when FULL
  "what_happens_next": "...",                                // optional
  "cohort": { "starts_on": "2027-02-15", "format": "Online, part-time" }
}
```

`eligibility_criteria` is free text written by the admin who created the
scholarship, because every scholarship is scoped in its own conversation. We
will render it as prose. **[WEBSITE DEPENDS]** on it being human-readable, not
a rule object.

`student_pays` is the headline figure for a partial scholarship. It must be
**the same number the student will later be charged** — if these two can
disagree, a student is quoted one price and billed another.

**Return `404` for any slug that is not `PUBLISHED` or `CLOSED`.** That 404 is
what stops a draft leaking, so it needs to be the API's behaviour rather than
something the website checks.

## B3. `POST /scholarships/{slug}/applications`

Public and unauthenticated — see the identity question in the flow doc. If you
decide applications require an account, tell us and we will put sign-in in
front of this form.

```json
{ "full_name": "...", "email": "...", "phone": "+234...",
  "date_of_birth": "2001-04-12",
  "gender": "...",                          // if criteria can reference it
  "state_of_residence": "...",
  "highest_education": "...",
  "employment_status": "...",
  "why_this_scholarship": "...",
  "financial_circumstances": "...",
  "prior_experience": "...",
  "consent_privacy": true,
  "consent_contact": true }
```

`date_of_birth` rather than an age, because an age is a self-declared number
and a date can be checked. The brief sets an 18+ floor; that check belongs
here.

```json
{ "success": true, "data": {
    "application_id": 902,
    "reference": "BXA-0902",
    "status": "SUBMITTED" } }
```

**Rules this endpoint owns.** The browser cannot be trusted with any of them,
and all four are things a determined applicant will try:

| Rule | Response |
|---|---|
| One application per email per scholarship | `409 ALREADY_APPLIED` |
| Nothing after the deadline | `422 APPLICATIONS_CLOSED` |
| Nothing unless `PUBLISHED` | `404` |
| Nothing when `slots_available` is 0 | `422 NO_SLOTS` — or accept to a waitlist, your call |

Rate limit this one too, and consider a per-scholarship cap. A scholarship
that trends on WhatsApp will get thousands of applications in a day, and the
review queue is a human being.

## B4. `GET /applications/{reference}` — a student checks their own status

A student needs to find out where they stand without an account, since under
the current proposal they may not have one yet.

**Reference alone is not enough to authorise this** — references are
sequential and guessable. Require the reference **and** the email, or issue an
opaque token in the acknowledgement email and key on that. We will build to
whichever you prefer; the token is safer.

```json
{ "success": true, "data": {
    "reference": "BXA-0902",
    "status": "AWAITING_PAYMENT",
    "scholarship": { "name": "...", "slug": "..." },
    "action_required": {
      "type": "PAY_BALANCE",               // PAY_BALANCE | CLAIM | NONE
      "amount": 56999, "currency": "NGN",
      "deadline": "2027-01-20T23:59:59Z",
      "url": "https://..."                 // claim or payment link
    } } }
```

`action_required` is what the page renders as a button. Giving us the deadline
as a timestamp lets us show "4 days left", which is the thing that actually
makes people act.

## B5. Claim and pay

Two endpoints, one for each coverage type. Both move an application toward
`ENROLLED`.

**`POST /applications/{token}/claim`** — for a `FULL` scholarship.

```json
{ "accepts_terms": true, "can_attend_cohort": true }
```

An explicit act with a timestamp, not an inference from an email open. Returns
the new status and, if enrolment is immediate, the cohort.

**`POST /applications/{token}/payment-session`** — for a `PARTIAL` one.

Returns a gateway session for the **frozen** balance stored on the application.
**The API must never accept an amount from the browser.** NGN → Paystack;
anything else → Stripe, which is integrated nowhere today.

**`POST /applications/{token}/payment/verify`** — the return page calls this.
Verifies server-side against the gateway and flips the status. **Must be
idempotent.** A student who refreshes the thank-you page must not be charged
twice and must not end up with two enrolments.

Both paths must **consume the held seat atomically** on success, and both must
refuse politely once the window has expired — with a response we can turn into
an explanation rather than a dead end.

---

## What the website is coupled to

Change anything you like, except these. If one of them has to change, tell us
and we will change the site with you.

1. **Status names** in B1 and B4 — we render them to students.
2. **`slots_available` computed server-side** — we will not derive it.
3. **`404` for non-published slugs** — our only protection against a leak.
4. **`coverage_summary` and `eligibility_criteria` as human prose.**
5. **`student_pays` matching what is actually charged.**
6. **`action_required` with a real deadline timestamp.**
7. **Idempotent payment verification.**

---

## Still unresolved from the first spec, and now more serious

**One price per programme.** `/programs` and `/pricing-plans` disagree on 12 of
15 programmes:

| id | title | `/programs` | `/pricing-plans` |
|---|---|---|---|
| 1 | AI in Software Engineering | 200,000 | **99,999** |
| 27 | Business Analysis & PM | 300,000 | **179,999** |
| 30 | Cybersecurity | 300,000 | **189,999** |
| 35 | AI in Data | 150,000 | **99,999** |

The website reads `/pricing-plans`. Under the old spec this decided what a
sponsor was charged. **It now decides what a student owes on a partial
scholarship** — a figure we put in an email to a named person, who will hold us
to it. This needs one answer before B2 is built.

**The crossed slugs on 26 and 29** (`Data Science` ↔ `Data Analytics`) are
still wrong in the admin. The website reads titles and is unaffected; anything
keyed on slug is not.

**Cohort `capacity` is null on every programme**, so nothing on the site can
show seats remaining. Worth knowing before a scholarship page is expected to.
