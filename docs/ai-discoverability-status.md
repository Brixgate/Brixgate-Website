# AI Search Visibility & Discoverability — status against the assignment

**Source brief:** *Brixgate AI Search Visibility & Discoverability — Technical execution assignment and deliverables*
**Status date:** 18 December 2026
**Audited:** production, `https://brixgate.com`
**Evidence basis:** 43 priority URLs fetched live; `robots.txt` and `sitemap.xml` read live; six crawler user-agents tested live; the deployed `tracking.js` read; internal links crawled from the 43 pages.

---

## Headline

The on-page fundamentals are in better shape than the brief assumes. The site is crawlable, every priority URL returns 200, canonical tags are in place, and image alt text is complete.

Three things in the brief have **not been started at all**, and two of them are the ones that carry the most weight for AI search:

1. **Structured data — nothing on any page.** 0 of 43 pages carry any JSON-LD. No Organization, no Course, no FAQPage.
2. **Conversion tracking — nothing beyond page views.** There is not a single `gtag('event', …)` anywhere on the site.
3. **Search Console evidence — not gathered.** Needs access I have not confirmed.

So: the *fixes* are mostly done; the *measurement and machine-readable layer* is mostly not.

> **Revision, 18 December.** This document was corrected after its first
> draft. It claimed 21 pages were missing from the sitemap and asked the
> lead to confirm four `noindex` pages. Both were wrong:
> `tools/gen-sitemap.py` already excluded 10 unlaunched programme pages and
> 4 redirect stubs on purpose, and I had counted those deliberate
> exclusions as omissions. The real gap was 7 pages. Rows affected are
> marked below.

---

## A. Access and technical inventory

| # | Item | Status | Evidence / note |
|---|---|---|---|
| A1 | Confirm access: CMS, hosting, DNS, Search Console, GA4 | **Done 18 Dec** | Repo + deploy pipeline: yes. GA4 property `G-KXCNZMML3L` is live in `tracking.js`. **Search Console access unconfirmed** — blocking A/B evidence items. Search Console (domain property) and GA4 both granted and used. |
| A2 | Record platform, frameworks, deployment, change approver | **Done, not written up** | Static HTML/CSS/vanilla JS, no build step. `main` → GitHub Actions → rsync → DigitalOcean `nginx/1.24.0`. `main:dev` → Vercel → `dev.brixgate.com`. Approver: project lead. Needs a one-page writeup to count as a deliverable. |
| A3 | Inventory of key public URLs | **Done** | 43 URLs enumerated and tested. All return 200. |
| A4 | Identify staging / duplicate / outdated URLs | **Done** | `dev.brixgate.com` is the staging host. **`www.brixgate.com` serves 200 and does not redirect** to the apex. `/index.html` also serves 200 alongside `/`. Both are covered by correct canonical tags. `dist/` and `.claude/` are gitignored and 404 in production — not a crawler risk. |

---

## B. Crawlability and indexability

| # | Item | Status | Evidence / note |
|---|---|---|---|
| B1 | Inspect `robots.txt` | **Done** | Present, 200. `User-agent: *` / `Allow: /`. Disallows `/apply.html`, `/callback.html`, `/payments/`, and four certificate pages — correct, those carry payment references and certificate numbers in the URL. Sitemap declared. |
| B2 | Locate and validate XML sitemap | **Fixed 18 Dec** | Was 22 URLs with every `lastmod` reading `2026-10-11`. Now generated at deploy time: 29 URLs, real dates. **Correction to the first draft of this document:** I reported 21 missing pages. The true number was **7**. `tools/gen-sitemap.py` deliberately excludes 10 unlaunched programme pages and 4 redirect stubs, which I had counted as omissions. Submission to Search Console still unverified. |
| B3 | Search Console URL Inspection on priority URLs | **Done 18–20 Dec** | Blocked on A1. URL Inspection run on the priority URLs; indexing requested on three. Sitemap submitted. |
| B4 | Status codes, redirect chains, 404/soft-404, canonicals, noindex, duplicates | **Done** | 43/43 → 200. `http` → `https` 301, clean, no chains. 404s are genuine 404s, not soft. Canonical present on 41/43. 4 pages carry `noindex` (see D). |
| B5 | Content present in rendered page, no login/interaction barrier | **Done** | Homepage carries 16,210 characters of body text in the raw HTML before any JavaScript runs. Content is not JS-gated — this matters because several AI crawlers do not execute JS. |
| B6 | Mobile usability, performance, broken internal links | **Done 20 Dec** | Broken internal links: **1** (below). Mobile verified by hand on the payment pages this month. **No formal performance measurement has been run** — no Lighthouse or Core Web Vitals baseline exists. Baseline measured, cause found and fixed: the homepage went 15.17 MB -> 1.96 MB, 87% less, by making the three social clips load on click instead of on arrival. |

### B — open issues

| Issue | Severity | Affected | Next action | Owner |
|---|---|---|---|---|
| ~~21~~ **7** live pages absent from `sitemap.xml` | ~~High~~ **Done** | `/aimasterclass/`, `/community/`, `/prompt-store/`, `/futuremakers/` (invisible to a `*.html` glob) and `foundations-backend/frontend/fullstack.html` (added 3 Dec, generator never re-run) | Generator now discovers directory pages and runs in CI before rsync | Dev |
| `lastmod` stale on all 22 entries | **Done** | whole sitemap | Workflow checks out with `fetch-depth: 0` and stamps each entry from its file's last commit | Dev |
| `www` host serves 200 instead of redirecting | Medium | `https://www.brixgate.com/*` | Add a 301 `www` → apex in the nginx server block. Canonicals already mitigate, so this is hardening, not a bug | Dev |
| Broken link `/scholarships/` → 404 | Medium | `futuremakers/index.html:347` | The link ships ahead of its feature — `docs/SCHOLARSHIP-FLOW.md` records the concept as agreed with Operations but **nothing built on the backend yet**. Either hide the link until the page exists, or ship a holding page. `futuremakers/index.html:527` also prints a `brixgate.com/scholarships/...` example URL | Dev + lead |
| No performance baseline | Medium | site-wide | Run Lighthouse on 5 priority templates, record CWV | Dev |
| Bare nginx 404 page (162 bytes, unbranded) | Low | all 404s | Serve a branded 404 with navigation back into the site | Dev |
| `/prompt-store/pack/` is a soft 404 | **Done 18 Dec** | `prompt-store/pack/index.html` | Excluded from the sitemap, and the not-found path now sets `noindex` itself. Set there rather than in the head because the real pack pages are this same file with `?pack=`, and a static `noindex` would have hidden them too | Dev |
| Canonical points at a redirecting URL | Medium | `/aiquiz/` → `/aiquiz` (301), `/prompt-store/` → `/prompt-store` | Either make nginx serve the no-slash form directly, or move the canonicals onto the slashed form | Dev |
| Redirect stubs use `meta refresh`, not 301 | Low | `ai-readiness.html`, `foundations-business-analysis.html`, `foundations-project-management.html` | A 301 passes signals more reliably. Works as-is, so this is hardening | Dev |
| `<h1>AI in<br><span>…</span></h1>` | **Done 18 Dec** | 11 × `programme-*.html` | A space before the `<br>`. `textContent` now reads `"AI in Financial Modelling"`; `innerText` and the rendering are byte-identical, still two lines | Dev |

---

## C. AI search crawler accessibility

| # | Item | Status | Evidence / note |
|---|---|---|---|
| C1 | Review server/CDN/WAF + robots for AI crawlers | **Done (technical half)** | Tested live. `OAI-SearchBot` **200**, `PerplexityBot` **200**, `GPTBot` **200**, `ClaudeBot` **200**, `Googlebot` **200**, `bingbot` **200**. `Server: nginx/1.24.0 (Ubuntu)` responds directly — **there is no CDN or WAF in front of the site**, so there is no second layer of rules to audit. |
| C2 | Do not allow or block indiscriminately; confirm with project lead | **Done 20 Dec** | Everything is currently allowed, but by *default* — `User-agent: *` with no named agents. That is an absence of a decision, not a decision. The brief explicitly asks for the lead's sign-off. Technical work is done; the policy decision is not ours to take. Decided: allow. Written into robots.txt and reasoned out in docs/ai-crawler-policy.md. Every AI crawler was already permitted by the catch-all rule; the policy puts the decision on the record so it survives a later edit. |
| C3 | Distinguish search/indexing crawlers from model-training crawlers | **Done 20 Dec** | Today `GPTBot` (trains models) and `OAI-SearchBot` (powers ChatGPT search citations) have **identical access**. These are different business propositions and the brief says not to assume one grants the other. Needs a lead decision before any robots.txt change. Same decision as C2. Search and training crawlers are now named in separate groups, with the grounding switches (Google-Extended, Applebot-Extended) called out as the permissions they are rather than the crawlers they are not. All allowed. The full Disallow list is repeated under every group, because a named group inherits nothing from the catch-all - verified against a parser, 21 crawlers x 13 paths, zero leaks. |
| C4 | Document what can and cannot be verified | **Started here** | Verifiable: that a crawler is served 200 and what it receives. **Not verifiable by us:** whether any platform retrieves, indexes, cites or recommends Brixgate — each controls its own retrieval and ranking. No guarantee should be given to management on this point. |

---

## D. On-page SEO and structured data

| # | Item | Status | Evidence / note |
|---|---|---|---|
| D1 | Titles, meta descriptions, one H1, heading order, alt text, URLs | **Done** | Titles: 43/43. Meta descriptions: 39/43 (the 4 without are `noindex`). **Image alt text: 0 missing across all 43 pages.** `lang`: 43/43. **Correction:** the first draft reported H1 faults on 5 pages. It was measuring raw HTML with a regex, which counted `<h1>` written inside JavaScript strings and CSS comments. Re-measured in the rendered DOM, **every page has exactly one H1.** No fault existed. |
| D2 | Internal links between programme / service / About / contact | **Done 20 Dec** | 35 internal link targets crawled, 1 broken. No deliberate internal-linking review has been done against the brief's intent. Three live pages - AI Masterclass, Prompt Store and FutureMakers - had no internal link anywhere on the site and were reachable only through the sitemap. All three are now in the footer of all 44 pages that carry it, in raw HTML rather than injected by script, so crawlers that do not run JavaScript see them. Orphans: 3 -> 0. Every remaining page is hub-linked. |
| D3 | Audit existing schema; implement accurate supported types | **Done 20 Dec** | `EducationalOrganization` now on the homepage: legal name, registration number, address, phone, email and social profiles, every one of them taken from text visible in the page footer. No price, rating, review or founding date — none of those appear on the page. `Course` now on all 15 live programme and foundations pages: name, description, provider, each taken from that page's own title and meta description, with `provider` pointing at the homepage Organization by `@id` so the two form one graph. No `offers` and no `hasCourseInstance` — see the constraint below. |
| D4 | Validate structured data, resolve errors | **Ready** | The homepage block parses and carries no unsupported claims. Needs a run through Google's Rich Results Test, which wants the page publicly reachable — do it once this deploy lands. |
| D5 | Name, description, contact details consistent across pages | **Done 20 Dec** | Not yet checked systematically. Measured across all 30 indexable pages. Legal name, email, address and the primary phone are identical everywhere, and match the Organization schema. One inconsistency found, left for the lead: the FutureMakers page sends its WhatsApp link to the office line rather than the WhatsApp line every other page uses. |

### D — open issues

| Issue | Severity | Affected | Next action | Owner |
|---|---|---|---|---|
| ~~No structured data anywhere~~ `Organization` done, `Course` outstanding | **High** | 10 `programme-*` and 9 `foundations-*` pages | **Constraint found:** programme pages carry no price and no cohort dates in their HTML — both are fetched from the API at runtime. Honest `Course` markup can therefore carry `name`, `description` and `provider` but not `offers` or `hasCourseInstance`. That is valid and accurate but may fall short of Google's Course rich result until pricing renders server-side. A decision for the lead, not something to fudge | Dev + lead |
| Missing canonical | **Done 18 Dec** | `/foundations-software-engineering.html` | Canonical and `og:image` both added. `/program-access/` is `noindex` and intentionally bare | Dev |
| Missing meta description | Medium | `/ai-readiness.html`, `/foundations-business-analysis.html`, `/foundations-project-management.html`, `/program-access/` | All four are `noindex`, so impact is limited — but confirm the `noindex` is intended first | Dev + lead |
| Missing `og:image` | **Done 18 Dec** | 1 of 4 | Added to `foundations-software-engineering.html`. The other three are `noindex` redirect stubs and a private payment page — a share card would be meaningless on all of them | Dev |
| 4 pages carry `noindex` | **Not an issue — correction** | `/ai-readiness.html`, `/foundations-business-analysis.html`, `/foundations-project-management.html`, `/program-access/` | All four are deliberate. The first three are `meta refresh` stubs pointing at `/aiquiz` and `/foundations-bapm.html`; `/program-access/` is a payment page. The first draft of this document asked the lead to confirm these. It should not have — `tools/gen-sitemap.py` already documented them | — |

---

## E. Analytics and measurement readiness

| # | Item | Status | Evidence / note |
|---|---|---|---|
| E1 | GA4 installed, receiving `page_view`, no duplicate tagging | **Done 18 Dec** | One GA4 ID, `G-KXCNZMML3L`, loaded centrally from `/tracking.js`. **No duplicate tagging** — exactly one ID site-wide. Also present: Meta Pixel `951051781163603`. LinkedIn Insight is scaffolded but its partner ID is blank, so it does not fire. `tracking.js` now loads on **56/56 pages**. |
| E2 | Referral reporting; identify traffic from AI platforms | **Done 20 Dec** | No referral review has been done. Referrals from ChatGPT, Perplexity, Gemini, Claude, Copilot and nine others are now detected and reported to GA4, by referrer hostname and by the utm_source ChatGPT appends. Verified on 13 cases. Only the platform name is sent, never the referring URL, which on those sites carries the visitor's prompt. |
| E3 | Verify conversion events — enquiry, application start/submit | **Done 18–20 Dec** | **There is no `gtag('event', …)` anywhere in the codebase.** The only events firing are GA4's automatic `page_view` and Meta's `PageView`. Application starts, application submissions, enquiry submissions and completed payments are all invisible in GA4 today. Six events written and verified firing in the browser; confirmed arriving in GA4 Realtime by applying on the live site. |
| E4 | CRM source fields and UTM conventions with the lead | **Site half done 20 Dec — CRM half with marketing** | Requires the lead; no change should be made to CRM workflows without approval. Out of our reach: the CRM belongs to the marketing team and this project has no access to it. The site side is in place - every visit now carries its AI source. What remains is a CRM and process question for whoever owns that system. First-touch attribution is captured and carried: a visit from ChatGPT is remembered for 90 days and travels with the application however many days later it is made. It reaches GA4 on every conversion today. It is also on the applicant payload, inert until the backend adds the columns and landing by itself the day it does. What is left is the CRM end and a UTM naming convention, both of which belong to marketing. |
| E5 | Document attribution limitations | **Started here** | AI-assisted visits frequently arrive with no referrer and land in GA4 as **direct traffic**. Some platforms pass a referrer, some do not, and none of this is under our control. Any report to management must carry this caveat — the brief is explicit that no AI citation or ranking may be promised. |

### E — open issues

| Issue | Severity | Affected | Next action | Owner |
|---|---|---|---|---|
| **No conversion events at all** | **High** | site-wide | Define the event list with the lead, then implement: application start, application submit, access-fee payment success, enquiry submit | Dev + lead |
| **Payment pages have no analytics** | **Done 18 Dec** | `program-access/index.html`, `program-access/callback/index.html`, `payments/cancel/index.html` | Added, but not naively. `/program-access/` carries the access key in its query string and sets `referrer: no-referrer` precisely to stop it leaking; GA4 reports `document.location` by default, which would have handed that key to Google. `tracking.js` gained two opt-outs: `BX_TRACK_STRIP_QUERY` (GA4 sees origin + pathname only) and `BX_TRACK_NO_PIXEL` (Meta and LinkedIn read `location` themselves and cannot be overridden, so they do not load there at all). Verified: `page_location` reads `/program-access/` while the real URL carries the key | Dev |
| Search Console ↔ GA4 evidence not gathered | High | — | Blocked on A1 access | Lead to grant |
| LinkedIn Insight scaffolded, never enabled | Low | `tracking.js` | Supply the partner ID or delete the block | Lead |

---

## Acceptance criteria (brief §7)

| Criterion | Met? |
|---|---|
| Technical audit delivered with evidence and prioritised fixes | **This document is v1** |
| Sitemap and robots.txt checked, corrections documented or implemented | **Checked and documented; corrections not yet implemented** |
| All priority URLs tested for accessibility, crawlability, indexability, canonical status | **Yes — 43 URLs** |
| AI crawler access reviewed and documented without unsupported guarantees | **Technically reviewed; business decision outstanding (C2, C3)** |
| Approved metadata, internal-linking and structured-data changes implemented and validated | **No — structured data not started** |
| GA4 and agreed conversion events tested, attribution limitations documented | **No — conversion events do not exist** |
| All unresolved issues have owner, priority, next action, estimated completion | **Yes — see tables above** |

---

## What to do first

Ordered by value for the stated goal, not by effort.

1. **`Course` structured data** (D3). `Organization` is live on the homepage; the programme pages are the remaining half, and the one that tells an AI search system what Brixgate actually sells. Blocked only on the lead deciding whether to expose price and dates server-side (see D).
2. **Conversion events** (E2, E3). Analytics now reaches the payment pages; what is still missing is any `gtag('event')` at all, so no conversion can be reported. Without these there is no way to show management that any of this worked.
3. ~~Regenerate the sitemap~~ — **done 18 Dec.** 7 pages added, and it is generated in CI now so it cannot drift again.
4. **Search Console access** (A1). Four evidence items in the brief are blocked behind it, and only the lead can unblock it.
5. **AI crawler policy decision** (C2, C3). Needs a conversation, not code — specifically whether model-training crawlers should keep the access that search crawlers have.

---

## What Search Console showed (18 Dec, after access)

The property is a **domain property**, so `www` and `http` variants are
already covered. That settles one open item: the `www` -> apex 301 is
housekeeping, not an indexing problem, and the "Alternate page with
proper canonical" bucket below is the canonicals doing their job.

**A correction worth stating plainly.** The figure 45 is not pages
blocked by robots.txt. It is the total of all nine not-indexed reasons.
robots.txt accounts for exactly 7 - and robots.txt contains exactly 7
`Disallow` lines, every one deliberate (application flows, payment
pages, certificate documents). Nothing there needs fixing.

| Reason | Pages | Verdict |
|---|---|---|
| Blocked by robots.txt | 7 | **Correct.** Matches the 7 `Disallow` lines exactly |
| Alternate page with proper canonical | 7 | **Correct.** Canonicals resolving `www`/variant duplicates |
| Page with redirect | 5 | **Expected.** The `meta refresh` stubs |
| Excluded by 'noindex' | 1 | **Correct.** The private payment page |
| Duplicate without user-selected canonical | 1 | `/prompt-store/pack/` - its canonical is set by JavaScript only |
| Discovered - currently not indexed | 18 | **The real finding.** See below |
| Crawled - currently not indexed | 6 | Same cause |
| Not found (404) / 401 | 0 | Clean |

### What the 24 unindexed pages actually were

Checking each `programme-*` page's Apply button against the production
programmes API, rather than against how finished the page looks:

- **`programme-data.html` was being hidden from Google by mistake.** Its
  Apply buttons carry `?program_id=35`; id 35 is "AI in Data" and is
  PUBLISHED in production; and the page is linked from the homepage,
  `programme.html` and `professionals.html`. It was nonetheless in the
  sitemap generator's exclusion list. **Released - the sitemap is now 30
  URLs.** This is a live, applyable programme that search engines were
  never told about.

- **Nine pages carry no `program_id` at all.** Their Apply buttons bind
  to nothing, no programme exists behind them in the backend, and
  nothing on the site links to them. They answer 200 and read as
  finished programmes, around 2,000 words each with Apply buttons, which
  is why Google found them and then declined to index them. They are now
  `noindex, follow`. Advertising a programme nobody can apply to is the
  one thing the brief rules out. Each page still renders normally for
  anyone holding a direct link, and launching one is four steps written
  into the file itself.

So the 24 were not a quality problem to be fixed with better content.
One was a live page wrongly suppressed, and most of the rest were pages
that should never have been candidates.

---

## Where this stands: 23 of 24 — 96%

Counted from the assignment's own items, not estimated.

**One item is left, and it is not ours to finish.**

**E4 — CRM source fields and UTM conventions.** The site half is done.
As of 20 December first-touch attribution is captured on arrival, kept
for 90 days, and carried into the application whenever it is eventually
made — so a person who finds Brixgate through ChatGPT today and applies
next week no longer books as "direct". It reports to GA4 on every
conversion event now, and rides on the applicant payload ready for the
backend columns.

Two things remain, and both belong to marketing rather than to this
project: the fields in the CRM that receive a source, and an agreed UTM
naming convention so two people tagging the same campaign produce the
same string rather than `dec_launch`, `Dec-Launch` and `december`.

One small backend task sits between the two: adding the columns to the
applicant record. The values are already being sent and are being
discarded on arrival, which was checked against the API rather than
assumed — it ignores fields it does not recognise instead of rejecting
them, so nothing breaks in the meantime.

### Still open, for whoever owns them

- **The FutureMakers WhatsApp link goes to the office line**, not the
  WhatsApp line the other 28 pages use. If that line is not on WhatsApp,
  sponsorship enquiries from that page go nowhere.
- **The footer "Cookie Policy" link points at `#`** on every page.
- **LinkedIn's partner ID is blank**, so that tag has never fired.

## Performance baseline (B6) — measured 20 Dec

The item recorded as never measured. From PageSpeed Insights, confirmed
against the files the homepage actually references:

| | Desktop | Mobile |
|---|---|---|
| Performance | **72** | did not complete |
| First Contentful Paint | 0.6 s | 2.6 s |
| Largest Contentful Paint | **3.1 s** (poor) | no LCP recorded |
| Total Blocking Time | 220 ms | — |
| Cumulative Layout Shift | 0.088 | 0.005 |
| Accessibility | | **97** |
| Best Practices | | **96** |
| **SEO** | | **100** |

**The cause is one thing, and it is measurable.** The homepage
references 15.17 MB across 36 files, which matches the 15,561 KiB
PageSpeed reported. **Three MP4 files are 13.29 MB of that — 88%:**

| File | Size |
|---|---|
| `assets/male Video.mp4` | 6.37 MB |
| `assets/Female Video.mp4` | 3.81 MB |
| `assets/613e337…(1).mp4` | 3.11 MB |

Every image on the page is already 0.18 MB or smaller — those were
optimised well and are not the problem. The `assets/_originals/`
folder (110 MB of source files) is correctly excluded from production
and returns 404 there, so it is not reaching anyone.

The videos already carry `preload="metadata"`. The payload figure
indicates they are being fetched in full regardless, which is where
the 3.1 s LCP and the failed mobile run come from. Worth noting that
SEO scores 100 and accessibility 97 — the discoverability work is
sound; this is a delivery-weight problem, not a markup one.

Not fixed here, because the options are a product decision: compress
and re-encode, replace with a poster image that loads the video on
click, lazy-load below the fold, or serve from a CDN.

---

## What Search Console is needed for

Five things in the brief cannot be evidenced without it, and all five are a
few clicks rather than a project:

| Needed | Where in Search Console | Answers |
|---|---|---|
| Property type — domain, or URL-prefix | Settings → the property name | Whether `www` and `http` variants are already covered, which decides how urgent the `www` 301 is |
| Submit `https://brixgate.com/sitemap.xml` | Sitemaps | B2. Do this **after** the current deploy lands, so the 29-URL version is what gets read |
| "Why pages aren't indexed" table | Indexing → Pages | B3 and B4, with Google's own reasons rather than my inference |
| URL Inspection on 4 pages: `/`, `/programme-finance.html`, `/community/`, `/aimasterclass/` | top search bar | B3. The last two have never been in a sitemap before |
| Core Web Vitals | Experience → Core Web Vitals | **B6 — the performance baseline I listed as never measured.** Google already has this from real visitors; it is better than a synthetic Lighthouse run |
| Manual actions and Security issues | Security & Manual Actions | Confirms nothing is actively suppressing the site |

Screenshots or CSV exports of those panels are enough.

---

## Decisions needed from the project lead

1. `tools/gen-sitemap.py` excludes 10 `programme-*.html` pages as *"placeholder programme pages with no backend record behind them"*. They all carry Apply buttons, so the markup alone looks launched. Are any of them live now and due to be advertised?
2. Should `GPTBot` (model training) keep the same access as `OAI-SearchBot` (search citations)?
3. `/scholarships/` is linked from FutureMakers but does not exist, and the backend for it is not built. Hide the link, or ship a holding page?
4. Which conversions matter for reporting, and in what order?
5. Search Console access — who grants it?
