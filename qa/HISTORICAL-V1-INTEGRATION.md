EXAMHEAL — RELEASE 1.0 | 9 December 2026
================================================
Complete Cloudflare Pages static-site package. GitHub repo stays joy-377/prepnexa.
Local working folder: D:\WebProjects\Examheal
Production URL: https://examheal.pages.dev/

DEPLOYMENT
1. Back up the existing local repository. Do NOT delete or replace its hidden .git folder.
2. Extract ZIP into the existing folder. Overwrite matching site files; do not copy a nested root folder. Keep Git history and existing Google verification file (if present).
3. GitHub Desktop: review changes, commit, Push origin to main.
4. Cloudflare Pages uses Framework None, build command exit 0, output ., root empty. Watch successful production deployment. Verify live homepage and ads.txt in Incognito.
5. Check https://examheal.pages.dev/robots.txt and /sitemap.xml and /privacy-policy/; submit sitemap to Google Search Console. If the live URL differs from examheal.pages.dev, update all canonical URLs/sitemap/robots before submitting.
6. Verify publisher ID against your AdSense account: ca-pub-5839775677116272. Root ads.txt and meta/script are included (copied from MedSpore). AdSense dashboard site approval and consent/CMP setup are manual; configure privacy policy URL /privacy-policy/ and required regional consent before enabling ads. No ad slots were manually inserted. Keep Auto ads off until consent and placements are reviewed, especially quiz/test screens. Approval is not guaranteed.

CONTENT AND FEATURES
18,261 original bank records across 13 subjects; all original data/*.js byte-identical, IDs and answers unchanged. 146 populated topic pages, 13 subject pages, 171 sitemap URLs. 412 visual reasoning questions have a figure or figure options (374 have figureSvg). Full original question/topic/subtopic/microtopic, saved questions, exam/practice modes, custom tests, history, review, daily 25, local offline download, search. V5-style pastel subject cards with counts, top nav, menu drawer, mobile bottom nav, Study Toolkit, local emoji profile, settings, notifications and install entry points. Original SVG hero background local and offline-capable; real stock photo retrieval unavailable. No third-party image hotlink. Study guides (3), legal pages and editorial disclaimer included. The existing localStorage key prepnexa-v2 is intentionally retained for same-origin progress compatibility. No server account sync or scheduled push; inbox stores local messages. Reports save locally; use provided email link to send corrections. Contact address reused from MedSpore; confirm it is the intended ExamHeal support address.

QA / LIMITATIONS
Node syntax checks, original data hash comparison, XML and static internal link validation, Chromium inline DOM testing at five widths (320, 390, 768, 1024, 1440). Actual app files and all bank scripts used, network external ads and service worker unavailable; live Cloudflare, Google indexing, PWA installation, real devices and end-to-end consent/AdSense were not tested. Full factual/rights audit of questions and official PYQ/source verification not performed. 3 math blueprint subtopics still lack questions. Existing exam patterns and current-affairs bank need current source verification. Existing site is public: public repository or static JS exposes bank files; privacy policy does not prevent copying. QA folder is for owner diagnostics and not included in sitemap; robots and headers do not make it private. Review sample content and legal disclosures before application. No actual changes made to GitHub/Cloudflare by the assistant.
