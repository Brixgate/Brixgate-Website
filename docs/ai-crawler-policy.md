# AI crawler policy

**Decision:** allow AI assistants to crawl, cite and train on Brixgate.
**Decided:** 20 December 2026 · **Covers:** assignment items C2 and C3
**Implemented in:** `robots.txt`

---

## The recommendation, in one paragraph

Allow all of it. Every crawler that fetches a page in order to answer a
question is allowed, and so is every crawler that trains on pages. For a
company whose actual problem is being found at all, appearing inside the
answer is worth more than withholding marketing copy that was written to
be spread. There is no licensing business here to protect and no private
content at stake — the pages in question are the ones already written to
persuade strangers.

## What was already true

Nothing below is a new permission. `robots.txt` read `User-agent: *` and
`Allow: /`, which already permitted every AI crawler in existence. The
site was never blocking ChatGPT or Perplexity; it had simply never said
anything about them either way.

So this change does not unlock traffic that was previously blocked. What
it does is put the decision on the record, in the file, so that it
survives the day someone edits the general rule without realising what
else they are changing.

## The three kinds of crawler, and what blocking each would cost

**Answer engines** — `OAI-SearchBot`, `PerplexityBot`, `Claude-SearchBot`,
`ChatGPT-User`, `Perplexity-User` and the rest. These fetch a page in
order to quote and link it. Blocking any one of them removes Brixgate
from that assistant's answers entirely. This group is the whole point of
the policy and the reason the decision was easy.

**Grounding switches** — `Google-Extended` and `Applebot-Extended`. These
are not crawlers and fetch nothing. They are permissions over pages
Google and Apple have already crawled: `Google-Extended` governs Gemini
and AI Overviews, `Applebot-Extended` governs Apple Intelligence.
Neither affects Google Search ranking in any way, which is worth stating
plainly because the fear that it might is the usual reason people block
them by accident. Allowed, so Brixgate can appear in an AI Overview.

**Training crawlers** — `GPTBot`, `CCBot`, `Meta-ExternalAgent`. This is
the only genuinely arguable group, because training produces no link,
no attribution and no referral. You give the content away and get
nothing measurable back.

Allowed anyway, and deliberately. Being in the training data is how a
model answers "where can I learn AI in Nigeria?" *without* anyone having
searched for Brixgate first. That is a different and deeper kind of
discoverability than a citation, and it is the one a new brand needs
most. The argument for blocking — preserving leverage to license the
content later — describes a business Brixgate is not in.

## The thing that nearly went wrong

Naming a crawler in `robots.txt` is more dangerous than it looks.

A crawler obeys **only** the most specific `User-agent` group that
matches it. It does not inherit anything from `*`. So a well-meaning
block like this:

```
User-agent: *
Disallow: /apply.html

User-agent: GPTBot
Allow: /
```

...does not mean "GPTBot is allowed, subject to the rules above". It
means GPTBot is allowed **everywhere**, including `/apply.html` and the
certificate URLs, some of which carry a payment reference or a
certificate number. The act of naming a crawler to be friendly to it
silently strips the protections from it.

This was verified against a robots.txt parser rather than assumed. The
implemented file therefore repeats the full `Disallow` list under every
group. **Any group added later must repeat it too** — there is a comment
in the file saying so.

Verification run: 21 crawlers against 13 paths, zero failures. Every
named crawler can reach every public page; not one can reach any
protected URL.

## What this does not do

`robots.txt` is a request, not a control. A crawler that ignores it is
not prevented by it. Allowing citation also does not cause citation: it
removes an obstacle, and the content still has to be worth quoting.

It is also reversible at any time, in one file, with no code change.

## How we will know whether it worked

This is no longer a matter of opinion. As of 20 December the site
detects referrals from thirteen AI platforms and reports them to GA4 as
an `ai_referral` event, so the question "is any of this reaching the
tools people actually ask?" now has data behind it.

Worth reviewing in about a month. If `ai_referral` stays at zero while
the assistants are demonstrably able to reach the site, the obstacle is
the content rather than the permissions, and the answer is more of the
kind of specific, answerable material an assistant can quote — not a
change to this file.
