# FutureMakers — how the whole thing works

**For:** Backend engineering, portal engineering, Operations
**From:** Website
**Date:** 1 December 2026
**Status:** concept agreed with Operations. Nothing is built on the backend yet.
**Read this before** `SCHOLARSHIP-API.md` and `SCHOLARSHIP-PORTAL.md`.

---

## Why this document replaces the earlier one

The first version of this spec assumed sponsors would buy seats on the website
with a card, and that a named scholarship would be created automatically by
whatever the sponsor typed into a form.

**That is not the process.** Sponsorship is a relationship, not a checkout.
A sponsor makes contact, the team talks to them, scope is agreed in a call, and
only then does a scholarship exist — created by our own team, in the portal,
from what was agreed. The sponsor never creates anything directly.

This changes the shape of the system substantially:

| | Old assumption | Actual process |
|---|---|---|
| Sponsor pays | On the website, by card | Offline, after a conversation |
| Scholarship created by | The sponsor's form submission | **Our team, in the portal** |
| Website's sponsor job | Take money | **Capture an enquiry** |
| Who pays online | The sponsor | **The student**, when partially funded |
| Student side | One application endpoint | **A whole second flow**, with its own lifecycle |

**A note on how to read this.** Operations described the business process; we
have written it as a system. Where you know the process better than we do —
especially around payments, identity and how enrolment already works in the
portal — change it, and tell us what changed. The only parts the website is
actually coupled to are marked **[WEBSITE DEPENDS]**. Everything else is yours
to shape.

---

## The two halves of the website

There are two separate audiences and the site serves them in two separate
places. They are built at different times.

**Half 1 — the sponsor side.** Live now at `/futuremakers/`. Explains the
programme, shows what a seat costs, shows the sponsor tiers. Its one unbuilt
piece is the enquiry form. **This half takes no money and needs almost nothing
from you** — one endpoint.

**Half 2 — the student side.** Not built. A public directory of open
scholarships, a page per scholarship, and an application form. **This half
cannot be started until the endpoints exist**, because there is nothing to
list. We build it when you are ready.

---

## The sponsor journey

```
    SPONSOR                      BRIXGATE TEAM                   SYSTEM
       │
  1. fills enquiry  ──────────────────────────────────────▶  ENQUIRY created
     form on site                                            + email to team
       │
  2.                     ◀── team reads it in the portal
       │                     or the email
       │
  3.  call / meeting   ◀──▶  team discusses scope,
       │                     programme, how many learners,
       │                     named or not, how much
       │
  4.  pays (offline)   ──────▶ team records the payment
       │
  5.                          team creates the scholarship ──▶  SCHOLARSHIP
       │                      in the portal, from what               DRAFT
       │                      was agreed
       │
  6.                          team publishes it ─────────────▶  PUBLISHED
       │                                                       live on website
       │
  7.  gets reports     ◀────  impact report as beneficiaries
                              are selected and complete
```

**Steps 1 is the website. Steps 2 to 6 are the portal. Nothing between them is
automated**, and that is deliberate — a human agrees every scholarship.

### What the enquiry form carries  **[WEBSITE DEPENDS]**

The form exists so the team can have an informed first conversation. It is a
lead, not an order — nothing it says is binding, and the sponsor can change
every detail on the call.

Who they are, how to reach them, whether they are an individual or an
organisation, roughly which programme and how many learners interest them,
whether they are thinking about a named scholarship, their budget range, and a
free-text message. All of it optional except name, email and message.

**It must reach the team two ways: a record in the portal, and an email.** The
portal record is the source of truth; the email is a notification so nothing
sits unseen over a weekend. Not two systems — one record, one alert.

---

## The scholarship, once it exists

A scholarship is created **by an admin, in the portal**, after the call. It
carries what was agreed: the name, who it honours, which programme or
programmes, how many seats, what the coverage is, who may apply, and a
deadline.

### Full and partial coverage

This is the single most consequential field. A scholarship covers either
**all** of a programme's fee or **part** of it.

- **Full** — the student pays nothing. After qualifying, they **claim** the
  scholarship, then they are enrolled.
- **Partial** — the student pays the remaining balance. After qualifying, they
  **pay**, then they are enrolled.

**The balance must be calculated and frozen server-side at the moment a
student qualifies**, and stored on their application. If a programme's price
changes next month, a student who already qualified still owes what they were
told they owed. Never recompute it from the live price at payment time.

Whether coverage is a percentage or a fixed amount is yours to decide — a
percentage is easier to explain to a sponsor, a fixed amount is easier to
reconcile. We would suggest storing both the rule and the resulting figure.

### Lifecycle

```
DRAFT ──▶ PUBLISHED ──▶ CLOSED ──▶ COMPLETED
  │           │
  │           └──▶ (reopened, if a seat is released)
  └──▶ CANCELLED
```

- **DRAFT** — created, not public. Invisible to the website.
- **PUBLISHED** — live, students can see and apply. **[WEBSITE DEPENDS]**
- **CLOSED** — deadline passed, or every seat filled. Still visible, marked
  closed, no new applications.
- **COMPLETED** — every beneficiary finished the programme.
- **CANCELLED** — called off. Needs a reason and a record.

**Only `PUBLISHED` and `CLOSED` should ever be returned to the website.** A
draft leaking is how an unagreed scholarship becomes public.

### One question we cannot answer for you

**Should publishing require that the sponsor's money is already recorded?**

Publishing a scholarship is a public promise of seats. If the money has not
arrived, that promise is unfunded, and the people who find out are students who
applied. Our recommendation is that **`FUNDED` is a precondition of
`PUBLISHED`**, with a deliberate, logged override for the cases where
Operations knows a transfer is in flight.

But you and Operations know how these payments actually land. If an invoice is
routinely settled weeks after a cohort opens, say so and we will model it
differently.

---

## The student journey

This is the half that does not exist on the website yet, and it is the more
complicated of the two.

```
  1. student browses open scholarships on the website
  2. opens one, reads it, applies
  3. ────────────────────────────▶  APPLICATION: SUBMITTED
                                    (a temporary status — not yet a student)
  4. team reviews it in the portal against the scholarship's own criteria
         │
         ├── does not meet them ──▶ NOT_QUALIFIED ──▶ email
         │
         └── meets them ─────────▶ QUALIFIED ──▶ email, seat held
                   │
                   ├── FULL scholarship ───▶ AWAITING_CLAIM
                   │        student claims it ──▶ CLAIMED
                   │
                   └── PARTIAL scholarship ─▶ AWAITING_PAYMENT
                            student pays balance ──▶ PAID
                   │
                   └────────────────────────▶ ENROLLED in a cohort
                                               now a full student
```

### Application lifecycle  **[WEBSITE DEPENDS on the names]**

```
SUBMITTED ──▶ UNDER_REVIEW ──▶ QUALIFIED ──▶ AWAITING_CLAIM   ──▶ CLAIMED ──┐
                    │                   └──▶ AWAITING_PAYMENT ──▶ PAID ─────┤
                    │                                                        │
                    │                                                        ▼
                    └──▶ NOT_QUALIFIED                                   ENROLLED

  from any pre-enrolment state:  WITHDRAWN (applicant pulled out)
  from AWAITING_CLAIM / AWAITING_PAYMENT:  EXPIRED (ran out of time)
```

The website shows a student their own status, so **these names end up in front
of people**. Rename them if ours read badly — just tell us the final list.

### Four things in this flow that need engineering care

**1. A held seat is not a filled seat, and both must be exact.**

When an application becomes `QUALIFIED`, a seat is **held** — not yet consumed.
It is consumed at `ENROLLED`, and released on `EXPIRED` or `WITHDRAWN`. So a
scholarship needs three counts, not one:

```
slots_total  ·  slots_held  ·  slots_filled
slots_available = slots_total − slots_held − slots_filled
```

Two admins qualifying two applicants at the same instant must not be able to
over-hold a three-seat scholarship. This wants a transaction and a constraint,
not application-level checking.

**2. `EXPIRED` has to actually happen.**

A student who qualifies and then disappears holds a seat forever unless
something expires them. That needs a real deadline stamped on the application
when the qualifying email is sent, and a scheduled job that releases seats past
it. Without the job, a popular scholarship silently runs out of seats that
nobody is using.

**How long is the window?** Operations' call. We would suggest 7 days to claim
a full scholarship and 14 to pay a balance, but it should be stored per
scholarship rather than hard-coded, because a cohort starting next week needs a
shorter fuse than one starting in March.

**And when a seat is released — does the next person get it automatically?** Our
suggestion: no. Release it to the pool and let the team decide. Automatic
promotion from a shortlist is the kind of thing that sends an acceptance email
to someone nobody reviewed.

**3. Why "claim" exists at all, and what it should do.**

For a fully funded student there is no payment, so the claim step is the only
thing standing between "we offered" and "they are in the cohort". It is a
commitment: the student confirms they accept, that they can attend, and agrees
to the terms. It is also what stops a seat being burnt on someone who applied
in March and forgot.

So a claim should capture an explicit action and a timestamp, and probably an
accepted-terms flag — not merely be inferred from the student opening an email.

**4. Identity: what is a student, before they are a student?**

Operations' phrasing was that an applicant gets a *temporary status* and later
*becomes a full student*. That reads like one person record whose status
changes — not an applicant record that gets copied into a student record.

We think that is right, and we would push for it: **one identity from
application to enrolment.** It means a person applying to two scholarships is
one person, their history survives, and "becoming a student" is a status change
rather than a migration.

**But this is squarely your call** — you know what the portal's existing user
and enrolment tables look like, and whether a provisional user breaks anything
that assumes a user is enrolled. If it does, tell us and we will model the
applicant separately.

Related, and worth deciding early: **does a student need an account to apply,
or does applying create one?** Requiring sign-up first loses applicants.
Creating an account silently means an email address is now an account the person
did not ask for. Our instinct is to let them apply with an email and create the
account at the point they qualify, when there is something to log in for.

### Eligibility criteria live on the scholarship, not in the code

Every scholarship is scoped in its own conversation with its own sponsor. One
is for women in Kano, another for graduates under 25, another for anyone.

So criteria are **a field on the scholarship**, written by the admin who created
it — not a rule in the codebase. The portal's job is to show those criteria
beside the application being reviewed, so the reviewer judges against the right
bar. The system does not decide who qualifies; a person does, with the criteria
in front of them.

---

## Where money actually moves

This is the biggest practical change from the old spec, and it is worth being
blunt about.

| Payment | Who pays | How | Needs a gateway? |
|---|---|---|---|
| Sponsorship | Sponsor | **Offline** — transfer or invoice, after a call | No |
| Scholarship balance | **Student** | Online, after qualifying | **Yes** |

**The sponsor's money never touches the website.** It arrives by transfer or
invoice and is *recorded* in the portal by whoever confirmed it. That recording
is an audit trail, not a transaction: who recorded it, when, against which
reference, with the gateway or bank evidence attached.

**The student's balance payment is now the only online payment in the system.**
Paystack already works for NGN elsewhere on the site. If scholarships are ever
offered to students paying in another currency, Stripe is needed — and it is
integrated nowhere today.

A balance payment must also be **idempotent**. A student who refreshes the
return page must not pay twice, and must not end up with two enrolments.

---

## Emails the system sends

| # | When | To | Carries |
|---|---|---|---|
| 1 | Enquiry submitted | **Team** | the enquiry, link to the portal record |
| 2 | Enquiry submitted | Sponsor | acknowledgement, what happens next |
| 3 | Payment recorded | Sponsor | receipt, reference |
| 4 | Scholarship published | Sponsor | the public link |
| 5 | Application received | Applicant | acknowledgement |
| 6 | **Qualified** | Applicant | **what to do next, and by when** |
| 7 | Not qualified | Applicant | decided, kindly |
| 8 | Claim / payment reminder | Applicant | deadline approaching |
| 9 | Window expired | Applicant | seat released |
| 10 | Enrolled | Applicant | cohort, dates, portal access |
| 11 | Beneficiary selected | Sponsor | who, with consent |
| 12 | Progress / completion | Sponsor | impact report |

**№6 is the one that must not fail.** It is the only thing telling a student
they got a scholarship and that a clock is running. It needs a delivery record
visible in the portal and a way to resend it, because "they say they never got
it" is a support conversation that will definitely happen.

№1 is the other one worth hardening — an enquiry that silently fails to email
is a sponsor nobody called back.

---

## Open questions, grouped by who answers them

### Operations
1. How long should a student have to claim? To pay a balance?
2. When a seat is released, who gets it?
3. Can one student hold offers from two scholarships at once?
4. Does the balance have to be paid in one go, or in instalments?
5. Who in the team may publish a scholarship? (carried over — still open)
6. Can a sponsor be anonymous on the public page?

### Backend engineering
7. One identity from applicant to student, or two records? (our recommendation:
   one)
8. Must funding be recorded before a scholarship can publish? (our
   recommendation: yes, with a logged override)
9. Is coverage a percentage, a fixed amount, or both?
10. Can coverage differ per beneficiary inside one scholarship?
11. Account at application time, or at qualification time?

### Carried over from the first spec, still unresolved and now more urgent
12. **One price per programme.** `/programs` and `/pricing-plans` disagree on
    12 of 15 programmes. This used to decide what a sponsor was charged. It now
    decides **what a student owes on a partial scholarship**, which is a figure
    we will put in an email to a person. It has to be settled.
13. **The crossed slugs on programmes 26 and 29** (`Data Science` ↔
    `Data Analytics`). Unchanged, still wrong in the admin.
14. **Cohort `capacity` is null on every programme**, so nothing can show seats
    remaining anywhere.

---

## What we would like to build first

The website is blocked on nothing for the sponsor half, and blocked on
everything for the student half.

| Order | What | Who | Unblocks |
|---|---|---|---|
| 1 | `POST /sponsor-enquiries` | Backend | the sponsor form — the only thing the live page is missing |
| 2 | Enquiry inbox | Portal | the team can work leads |
| 3 | Create & publish a scholarship | Portal | there is something to list |
| 4 | `GET /scholarships` + `/{slug}` | Backend | we can build the student directory |
| 5 | `POST .../applications` | Backend | students can apply |
| 6 | Review & qualify | Portal | the team can select |
| 7 | Claim / pay / enrol | Both | the loop closes |

**Steps 1 and 2 are small and would let the live page start earning its keep
this month.** Everything from 3 onwards is the real build.
