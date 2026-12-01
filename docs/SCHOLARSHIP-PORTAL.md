# FutureMakers — what the portal has to do

**For:** Portal engineering
**From:** Website
**Date:** 1 December 2026
**Read first:** `SCHOLARSHIP-FLOW.md`
**Companion to:** `SCHOLARSHIP-API.md`
**Status:** requested. None of this exists yet.

**The portal is where FutureMakers actually runs.** The website captures one
enquiry at the front and shows scholarships at the back; everything between —
the conversation, the scholarship, the selection, the enrolment — happens here.

That is a change in weight from the first version of this spec, where the
portal was mostly an approval queue. Under the real process **a scholarship
cannot exist without the portal**, so none of the student half of the website
can be built until the create-and-publish screens work.

Five jobs, roughly in the order the team does them.

---

## Job 1 — Work the enquiries

**Screen: Enquiries**

Every submission from the website form, newest first. Reference, name,
organisation, interest, programme, learner count, budget band, date, and who on
the team owns it.

Pipeline: `NEW → CONTACTED → IN_DISCUSSION → AGREED → CONVERTED`, plus
`DECLINED` and `LAPSED`.

`CONVERTED` means a scholarship was created from it. **Link the two records**,
so anyone looking at a scholarship can see the conversation it came from, and
anyone looking at an enquiry can see what it became.

Three things this screen needs that are easy to leave out:

- **An owner.** An enquiry with no name against it is an enquiry nobody calls.
- **Notes with timestamps.** The scope is agreed verbally on a call, and
  whoever creates the scholarship a week later needs to know what was said.
  This is the only record of it.
- **An age indicator.** A sponsor who filled a form eleven days ago and heard
  nothing is a lost sponsor. Surface the wait, don't bury it in a date column.

The email alert exists so nothing sits unseen over a weekend, but **the portal
record is the source of truth.** The team should not be working out of an
inbox.

---

## Job 2 — Create and publish a scholarship

**Screen: Scholarships → New**

This is the heart of the system. An admin fills it in from what was agreed on
the call, and what they type becomes a public page.

| Field | Notes |
|---|---|
| Name | Appears publicly. "The Elizabeth Adeboye Technology Scholarship" |
| Honouree | The person it is named for, if anyone |
| Sponsor | Linked to the enquiry; may be an individual or an organisation |
| Public sponsor name | May differ from the legal one, or be anonymous |
| Logo / photograph | Appears publicly |
| Description | Appears publicly |
| Sponsor bio | Appears publicly |
| Programme(s) | From the live programme list, not free text |
| Slots | How many learners |
| **Coverage** | **FULL or PARTIAL — and the figure if partial** |
| Eligibility criteria | Free text. Shown to applicants, and to reviewers |
| Application deadline | Date |
| Claim / payment window | How long a qualified student has |
| Cohort | Which intake the beneficiaries join |

**Coverage is the field to get right.** It decides whether a student pays, how
much, and which of two different flows they go down. Our strong suggestion is
that it is **locked once the scholarship is published** — changing a published
scholarship from full to partial means telling people who already applied that
they now owe money.

**Slug:** the API should generate it from the name and own it. The website
reads it; nobody should be typing it. Guard against collisions when two
sponsors pick similar names.

### Publishing

`DRAFT → PUBLISHED` is the moment this becomes public and students can apply.

**Two gates we would put in front of it:**

1. **Funding recorded** (see Job 3). Publishing is a public promise of seats;
   an unfunded promise is discovered by students who already applied. Allow a
   deliberate override for a transfer genuinely in flight — logged, with a
   reason and a name.
2. **A second pair of eyes.** A published scholarship carries a real person's
   name, photograph and message. It is the one thing in the system that cannot
   be quietly fixed. **Who may publish should be a named role, not "any
   admin"** — one person publishing their own friend's scholarship is only a
   problem after it is a problem.

A preview of the public page before publishing would prevent most of the
mistakes that matter here, and is cheap next to the cost of one of them.

**Screen: Scholarships (list)** — every scholarship, any status, with its
slots, applications, and where it is in its lifecycle. This is the log
Operations asked for.

Changes to a published scholarship need an audit trail: who changed what, when.
Not optional on a screen that publishes people's names.

---

## Job 3 — Record the money

**Screen: Scholarship → Funding**

Sponsorship money **arrives offline** — transfer or invoice, after the call. It
is not a transaction in our system; it is a fact recorded by whoever confirmed
it.

Per payment: amount, currency, date received, method, bank or gateway
reference, evidence attachment, **who recorded it**, and when.

Because it is recorded by hand, the controls have to come from the audit trail
rather than from a gateway:

- **Never a bare "mark as funded" toggle.** A single click that makes a
  scholarship publishable, with nothing attached and nobody's name on it, is
  how an unfunded scholarship goes live.
- **Attach the evidence.** When a sponsor queries what they paid, the question
  is always "what did the bank actually say", and an admin should not need a
  developer to answer it.
- **Partial funding is normal.** A sponsor may pay in two instalments. Show
  what was agreed, what has arrived, and the gap.

Distinguish **agreed** from **received**. The first is a commitment from a
call, the second is money in the account. Publishing should depend on the
second.

The *student's* balance payment is a different thing entirely — a real online
transaction, verified against the gateway, never hand-recorded. See Job 4.

---

## Job 4 — Review applications, and get people enrolled

**Screen: Applications**, filtered by scholarship.

Per application: applicant, age, location, education, employment, their
answers, status, and how long it has been waiting.

**The reviewer must see the scholarship's eligibility criteria on the same
screen as the application.** Every scholarship has its own bar, agreed with its
own sponsor. A reviewer judging from memory across four scholarships will get
it wrong, and the person who finds out is an applicant.

### The pipeline

```
SUBMITTED → UNDER_REVIEW → QUALIFIED → AWAITING_CLAIM   → CLAIMED → ENROLLED
                      │             └→ AWAITING_PAYMENT → PAID    → ENROLLED
                      └→ NOT_QUALIFIED
```

`QUALIFIED` is the decisive action. It **holds a seat**, sets a deadline, and
sends the email that tells a student they got it.

Which means three things about that one click:

**1. It must hold the seat atomically.** Two admins qualifying two applicants
at the same instant must not over-hold a three-seat scholarship. A transaction
and a database constraint, not a check in application code.

**2. The portal must show held seats as distinct from filled ones.**

```
slots_total  ·  held  ·  filled  ·  available
```

An admin looking at "2 of 5 filled" and qualifying three more people has
over-committed the scholarship, and nothing on screen told them.

**3. It must be reversible, but visibly.** A qualification sent in error needs
to be withdrawable — releasing the seat, with a record of who withdrew it and
why. The email has already gone out, so this is a conversation, not a silent
revert.

### Expiry

A qualified student who disappears holds a seat forever unless something
expires them. That needs **a scheduled job**, not a screen: past the deadline,
the application goes `EXPIRED` and the seat returns to the pool.

The portal's part is to make it visible — **a queue of windows closing in the
next few days**, so the team can chase someone before the seat is lost rather
than find out afterwards. A reminder email at the halfway point is worth more
than any screen here.

**When a seat is released, our suggestion is that it returns to the pool and
the team decides who gets it** — not automatic promotion from a shortlist.
Automatic promotion sends an acceptance email to someone nobody reviewed.

### Bulk actions

A scholarship that trends will get hundreds of applications. Bulk
`NOT_QUALIFIED` with a shared reason is necessary or the queue never clears.

**Bulk `QUALIFIED` is a different matter** — it holds seats and sends offers. If
you build it, cap it at the number of available seats and confirm the count
explicitly. We would rather it did not exist.

### Enrolment

`CLAIMED` or `PAID` becomes `ENROLLED`. **Use the enrolment the portal already
has** — a FutureMakers beneficiary is a student in a cohort like any other, and
a parallel enrolment path will drift from the real one within a term.

This is also where the status change Operations described happens: the person
stops being an applicant and becomes a student. Whether that is one record
changing status or two records being reconciled is the identity question in the
flow doc — **your call, and it shapes this screen.**

---

## Job 5 — Show the sponsor it worked

**Screen: Scholarship → Impact**

Slots funded, held, filled. Applications received, qualified, enrolled,
completed. Attendance and completion for the cohort.

Exportable as a PDF the sponsor can forward. For a corporate CSR budget **that
document is the product** — it is what the sponsor shows their own board, and
what makes a second scholarship likely.

Beneficiary names and photographs only with consent, recorded per beneficiary,
and defaulting to off.

---

## Dashboard

Enquiries waiting, by age. Scholarships by status. Applications awaiting
review. **Claim and payment windows closing this week.** Seats held versus
filled. Total funding recorded **by currency — do not add NGN and USD into one
number.**

The two numbers that should be hardest to ignore are **enquiries nobody has
contacted** and **windows about to expire**, because both are losses that
happen through inattention rather than decision.

---

## Emails the portal triggers

The full table is in `SCHOLARSHIP-FLOW.md`. What matters here: **every one of
them needs a sent / failed record visible on the relevant screen, and a resend
button.**

Two are load-bearing:

- **The qualified email (№6)** is the only thing telling a student they got a
  scholarship and that a clock is running. If it fails silently, a student
  loses a seat they won.
- **The team alert (№1)** is the only thing telling the team a sponsor is
  waiting.

"Did they get the email" is a support question that will be asked in week one.

---

## What will hold the launch up

Not the screens. These:

1. **Eligibility and selection criteria.** Now per-scholarship, written by the
   admin who creates it — so this is no longer one policy document blocking
   everything, but each scholarship still needs its criteria agreed with its
   sponsor before it publishes.
2. **Claim and payment windows.** How long does a student get? Operations'
   call, and the expiry job cannot be built without it.
3. **Who may publish a scholarship.** Carried over from the first spec, still
   open.
4. **One price per programme.** `/programs` and `/pricing-plans` disagree on 12
   of 15. This now sets **what a student owes on a partial scholarship**, which
   goes in an email to a named person.
5. **Identity: applicant and student, one record or two.** Shapes Job 4 and the
   whole student side of the API.
6. **Stripe**, if a scholarship will ever be offered to a student paying in
   another currency. Paystack works for NGN. Stripe is integrated nowhere.

The first three are decisions, not engineering, and all three can be settled in
one meeting.
