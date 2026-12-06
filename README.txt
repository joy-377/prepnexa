PREPNEXA — Question Bank v2 | 06 December 2026
================================================

QUICK START (Windows / GitHub / Cloudflare Pages)
1. ZIP Extract All. index.html must be at the root of the website, next to app.js, style.css, data/, icons/ and sw.js.
2. For a local preview: open index.html in Chrome. If dynamic file loading is restricted, open Terminal inside this folder and run:
   python -m http.server 8000
   Then open http://localhost:8000/ in Chrome.
3. Cloudflare Pages: upload these extracted files or push them to the GitHub repository root. Framework preset: None. No build command. Output directory: repository root (.) for this layout. Do not upload the ZIP as a single repository file.
4. Once deployed, open the HTTPS site and refresh. If an old service worker is active, close old tabs, reopen, and use Ctrl+Shift+R. The cache name has been updated. Settings > Offline question bank download saves the subject files for offline use. Test the download, install and offline reload on the actual HTTPS site.

CONTENT
18 original HTML question banks integrated into 13 subject JS files. Total: 18,261 unique MCQs. The old 101 sample questions are not included. All original question IDs, question text, options, answer keys and explanations retained. Original question/option diagrams retained (374 questions with figureSvg). 465 questions have existing similar-PYQ references, not independently reverified; no exact PYQs in this release. Exam tags indicate practice relevance, not actual exam occurrence. Current Affairs is a dated bank, not an automatically updated feed.

Full subject counts and original filenames/hashes: qa/integration-report.json.
Master syllabus: qa/blueprint.json. Math lacks questions in three subtopics: bar graph, line graph, mixed data (the navigation still shows these with an honest empty state). All other Blueprint subtopics contain at least one question. Targets remain 45,000 overall; 26,739 questions remaining. The site is a complete functioning package of the current bank, not the completed 45,000 target.

FEATURES
Original mobile-first design and five tabs: Home, Practice, Tests, Revision, Progress. Topic > Subtopic > Micro-topic navigation; subject lazy loading; cross-subject search and custom tests load all relevant subject JS files. Daily 25, question bookmark, wrong answers, memory tricks, progress, custom practice and timed tests, answer review, mark for review, negative marks, exam-specific practice, source links. Inline SVG figures in question and choices. Dark mode, text-size controls, local progress backup/import, PWA manifest and versioned offline cache. Existing four notification-cycle mock configs retained (not claims of latest recruitment rules). Other exam patterns are marked pending. No backend, login, cross-device sync, or server report system; reports are stored locally and included in backup. No ads added.

QA AND LIMITATIONS
Integration validation: 18,261 distinct IDs, all question records map to Blueprint subject/topic/subtopic; four distinct options and valid key; zero exact same text+figure fingerprints within subjects. Figures passed restricted markup validation. Exam tag aliases and reference field names normalized; source material preserved. This is a structural audit, not independent verification of every fact, semantic duplicate, answer, explanation, or source license. Treat the question bank as a review release. Current Affairs and other factual content should be checked for accuracy before public release. Original noindex,nofollow remains in index.html during content review; after audit, remove the robots meta tag or change to index,follow to allow search indexing. No live deployment performed.

Chromium 390x844 UI test with inline exact production assets passed 10 checks, including navigation, empty subtopics, diagram choices, feedback, save/review, Current Affairs ID lookup and session resume, custom filters, exam answer concealment, question navigator/scoring, CHSL mock availability, dark mode. Browser errors: zero in this test. Browser policy blocks localhost navigation in the build environment; true dynamic script network loading, native persistent storage across reload, install and offline service worker behavior must be tested after deployment. See qa/browser-test.json. JS syntax checked for all production scripts.

Progress: v2 uses prepnexa-v2 localStorage key to avoid mapping old demo IDs to unrelated real questions. Old demo progress under prepnexa-v1 is not deleted. Exported backups may be imported, but only IDs present in the current bank are retained. Progress is per browser/device.

FUTURE UPDATES
Append reviewed questions to the appropriate data/<subject>.js window.BANK array. Keep IDs stable, sourceBatch/metadata and Blueprint IDs. Update data/catalog.js counts and SW cache version (also offline cache name in app.js). No demo generator included. Keep data files under hosting file-size limits. Do not publish unverified sources as exact PYQ. Do not overwrite real data with the prototype generator.
