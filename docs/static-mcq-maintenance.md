# ExamHeal V5 — Static Interactive MCQ maintenance

## Current review candidate
The input is the supplied V4 review ZIP, not the user's live Git checkout. No Git branch, commit, push, merge or deployment was made here. All original data files and app.js/style.css are unchanged. The one deliberate shared runtime edit is sw.js: its cache name advances and its core list includes the two new static-only assets. Existing V4 review gaps remain: 31,812 missing language variants across 17,086 records, and 553 state records pending independent source/editorial/rights review. No new MCQs or translations were authored. Do not deploy merely because archive/static tests pass.

## Design and navigation
The genuine app's menu is Home, Daily, Custom, Tests, Insights. Static pages reuse original style.css, original icon paths extracted from app.js, and the existing app's hash destinations. The additional top Settings icon and avatar both navigate to the existing Profile & Settings. The static menu uses real app routes. The page has an Explore QBank hook, compact palette, question finder, share link, previous/next, save, detailed source explanations, related group practice, and reading view. The right column is learning feature cards, not an open palette. Original static content is delivered in the HTML body before JS. With JS disabled, the solved list is readable. No Google search query is inferred. An existing #QUESTION-ID link opens that question; a plain URL starts at question 1. Native text-fragment behavior is not verified; the Find and Read all controls are the supported fallback. A student's local answer session uses sessionStorage scoped by canonical page path (hi/en route prefixes normalized), and the same prepnexa-v2 records/saved/days keys are updated only on an intentional answer/save. No viewing counts as attempting. Completion is a static practice summary; it does not add a full app mock/session history entry or replace the app's active session. A repeat explicitly started in another practice group is a separate practice attempt.

## Where to edit
| Purpose | File |
|---|---|
| Shared page layout | scripts/static-mcq/template.html |
| Shared head/metadata defaults | scripts/static-mcq/head.html |
| Authentic icon paths | scripts/static-mcq/icons.json |
| Static-specific design | assets/static-mcq.css |
| Static interaction / storage adapter | assets/static-mcq.js |
| Source question renderer | scripts/static_mcq_render.py |
| Append-only generator | scripts/build_solved.py |
| Permanent route/group registry | scripts/static-mcq/registry.json |
| Explicit locale review approvals | scripts/static-mcq/locale-approvals.json |

Do not edit hundreds of generated HTML files individually. CSS/JS changes affect every generated page once deployed/cache refreshed. Layout, content, metadata, registry changes require regeneration. The original app CSS/JS remain independent. Update service worker cache name if necessary for a later asset release.

## Run from Windows or another local checkout
Use Python 3.10+; the core generator needs only the standard library. Keep the original site in a separate backup or Git checkpoint. From the extracted website root:

```
python scripts/build_solved.py --check
python scripts/build_solved.py
python -m pip install -r scripts/requirements-v5.txt
python qa/verify_v5.py
python qa/test_v5_http.py
python qa/test_v5_dom.py
python qa/test_v5_browser.py
node qa/test_v4_logic.cjs
```

Playwright needs installed Chromium; set CHROMIUM_PATH to the executable or use `python -m playwright install chromium`. The browser script runs actual HTTP, not a hosted live site. Use `python -m http.server 8000` from the website root and open `http://localhost:8000/subjects/math/math-t01/set-001/#MATH-PRACTICE-000018` to preview. The provided no-network DOM fixture uses mocked storage and is not a replacement for the real HTTP browser suite. The real browser suite in this environment was blocked by ERR_BLOCKED_BY_ADMINISTRATOR; run it locally before release. The V5 preservation test deliberately pins the current 20,197-record release; after a reviewed data update, use a fresh explicit source/URL baseline and adapt release-count assertions rather than pretending unchanged content. The historical V4 field verifier is for the canonical V4 layout and assumes no duplicate locale routes in sitemap; do not run it unmodified after new locale pages are emitted.

## Stable URL policy and future questions
The registry freezes 742 historical sets, their ordered IDs and original anchors, and 922 sitemap URLs. Of the 742, 543 cross more than one subtopic; even more span multiple microtopics. The actual source has 1,535 practiceSetId/microtopicId groups (IDs agree). Fourteen already match a whole canonical set, so reuse those. The remaining 1,521 have dedicated static practice views at `/subjects/<subject>/<topic>/practice/<practiceSetId>/`, with `noindex,follow`, self-canonical, and links from the original set. These are deliberate practice-only views, not extra indexable copies. The original 742 pages remain canonical/indexable with exactly one source ID occurrence each across them. New source IDs get new stable numbered sets grouped by original group ID; existing canonical pages are never rechunked, and group views append IDs. Do not change previously registered source group membership or delete IDs; generator fails if that happens. For an entirely new topic, register its actual catalog/topic hub first; the generator intentionally fails rather than inventing a hub. After data update, run --check first, review registry allocation diff, then rebuild. Do not remove the registry or reuse retired route IDs. Source order changes do not change existing mapping.

## Multilingual future workflow
Existing unprefixed pages preserve all actual original variants and current indexability. No fabricated translated pages. One question ID represents the same concept across languages. Eligibility uses scripts/language_policy.py, actual permitted variant fields and an explicit reviewed SHA-256 fingerprint in locale-approvals.json. The initial approvals file is empty because the input contains no independent full group variant approval evidence. Therefore zero new locale URLs are emitted in this candidate. To add a verified variant, first complete and independently review it; then record the fingerprint returned by `build_solved.fingerprint(q, language)` in the approvals JSON under the exact question ID and language. This is not a translation or review tool. The generator verifies every question in a group is eligible before creating an indexable `/hi/...` or `/en/...` route; it uses self-canonical and reciprocal alternate tags for actual equivalents, links to real routes, adds them to sitemap, and never treats a mixed protected legacy page as a pure Bengali alternate. An approved language route overrides a saved app preference on entry. Previously allocated locale routes cannot silently disappear when approvals change: the generator fails and requires review. Current legacy bilingual source variants remain readable and selectable. Full UI localization and independent content/rights review remain future tasks.

## QA files
`qa/v5-preservation.json`: exhaustive source hashes, original article hashes, URLs/anchors, group copies, local links and isolated expansion/locale fixtures. `qa/v5-canonical-field-parity.json`: full source-to-static canonical question, option, key, explanation and SVG parity. `qa/v5-generation.json`: locale eligibility report. `qa/v5-http-results.json`: all local HEAD routes. `qa/v5-determinism.json`: no-write dry run and byte-stable rebuild. `qa/v5-dom-results.json`: representative Chromium DOM checks (mocked storage). `qa/v5-browser-results.json`: actual HTTP browser gate blocked; not a pass. `qa/v5-core-logic-regression.json`: original V4 Node VM logic tests. `qa/v5-screenshots/`: real offline fixture screenshots, not live website screenshots. Production and live Google behavior have not been verified.
