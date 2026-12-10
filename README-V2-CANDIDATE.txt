ExamHeal V2 crawlable candidate — 2026-12-10
Base: ExamHeal Final V1 ZIP, plus current Search Console token from repository.
Original 13 subject JS files unchanged byte-for-byte. 100 original Hindi starter MCQs added.
18,361 unique public static MCQs in 678 solved sets, 853 canonical sitemap URLs. See qa/v2-static-verification.json and qa/v2-question-url-map.json. All URLs reachable using ordinary HTML anchors in local files; no actual Googlebot or live HTTP verified.
Existing interactive practice and localStorage key retained. JS is still necessary for interactive scoring/tests.
9 of 18 exam categories have five playable sets each; SSC GD Hindi variant adds five sets. Other categories remain pending source/pool verification. ALP allocation indicative. Prior pattern files partly inherited; verify all official cycles. Hindi starter is not a full syllabus audit.
Hero is an original clear study desk SVG, not a photograph; no verified real photo obtained.
Browser in-memory fixture passed selected interactions (see qa/v2-browser-fixture.json); network navigation was blocked by environment; real PWA/Cloudflare preview, CMP, actual AdSense, editorial factual and copyright verification remain pending.
Older qa reports refer to V1, not current candidate.
DO NOT overwrite live production before verifying against latest repository and running preview. No .git or production commit included. Preserve existing .git when applying.
Rebuild static: python scripts/build_solved.py ; verify: python scripts/verify_static.py (requires beautifulsoup4).
