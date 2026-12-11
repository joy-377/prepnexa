# ExamHeal V3 — verified continuation checkpoint
**Result: review candidate, not AdSense-ready.** Checked 2026-12-10. No production changes, deployment, indexing or AdSense submission.

## Source and static verification
- Resumed from the actual previous V3 ZIP (SHA-256 5ecf7516929f93d9c35e4fc77385f0fe22136c911351ef5f7275e13c6265ef4e). Its baseline was 18,464 IDs, 863 URLs and 75 playable forms. Compared 899 shared files of the saved V2 baseline byte-for-byte with GitHub main at 52eb74ec32fe9a4409ffe6dcbad645f3fc0649f5. Two unused files remained in GitHub only (legacy README and starter bank generator); we did not remove them. The production sitemap was HTTP 200 with identical bytes to the saved V2 sitemap (853 URLs).
- All 18,464 previous IDs and their exact anchors preserved; all prior V3 sitemap URLs retained. Original answer keys, 374 main diagrams and 1,184 option figures unchanged. 34 legacy records received documented wording, explanation or source corrections. No questions withheld or removed. No exact matching stem+options+figure duplicates identified; 339 same-normalized-stem IDs are a triage list, not confirmed duplicates.
- **18,697/18,697 IDs** match initial HTML in 692 solved sets. Zero missing, extra, duplicate-ID or malformed-option items. All **872** local sitemap routes returned HTTP 200 without redirects, with correct self-canonical, no noindex and crawlable HTML links; 37,734 links, none broken, no orphans. Deliberately nonexistent path returned 404. Largest HTML: 457,307 bytes. Real JS-disabled Chromium: 75 page/viewport checks across all 14 subjects at 390, 820 and 1440 px.
- Publisher and verification settings were preserved, including ads.txt, robots.txt, the Search Console verification tag and ca-pub-5839775677116272. This does not prove a Googlebot fetch or indexing.

## Question bank and editorial audit
| Content | Added | Bank total |
|---|---:|---:|
| Hindi language | 47 | 205 |
| Bihar state GK | 80 | 100 |
| UP state GK | 106 | 131 |
| All unique MCQ IDs | 233 | 18,697 |

Hindi additions cover all 18 existing subtopics, with Hindi questions and Hindi/Bengali explanations. Bihar and UP have separate real Hindi/Bengali stems, options and explanations for the same IDs. No new exact PYQs; state facts carry item-linked primary evidence; NCERT links for Hindi refer to scope, not question origin. Existing question/diagram rights not exhaustively audited.

Structure screened across all 18,697 IDs. Recomputed 1,444 legacy math keys independently with exact fractions (includes 24 age-ratio stems clarified without key changes). Compared 16 legacy current-affairs answers/explanations with officiating/issuing primary sources. 17,004 prior IDs had no new factual review. Arithmetic key verification is not full editorial or rights approval. The resumable audit status and correction ledgers, subject hashes, source and scope details are saved in qa/.

| Subject | Questions | Solved sets |
|---|---:|---:|
| math | 5,074 | 178 |
| reason | 3,808 | 133 |
| science | 1,295 | 51 |
| history | 780 | 31 |
| geo | 780 | 32 |
| english | 1,009 | 37 |
| gk | 697 | 29 |
| polity | 720 | 29 |
| wb | 1,020 | 38 |
| bengali | 1,506 | 54 |
| economy | 735 | 28 |
| computer | 1,000 | 36 |
| current | 68 | 6 |
| hindi | 205 | 10 |

## Mock inventory and tested behavior
95 playable forms across 16 cards and 19 playable variants. New: five each for SSC MTS 2025, Stenographer 2026, Selection Post XIV Matriculation, and RRB NTPC UG CBT 2. In the three SSC modes, section clocks lock completed parts, advance after expiry, work across reload/resume and score correctly. MTS session raw scores are kept separate. NTPC CBT 2 uses the official overall time with indicative section allocations; the earlier Stenographer 2025 and NTPC CBT 1 options remain. No actual past papers or normalization/cutoffs are simulated. Actual generator verified every form has unique eligible IDs and exact section sizes; Chromium tested representative launches, boundary navigation, deadline, scoring, review, resume and retake, not every form. Sources, exact rules, and status: qa/SECTIONAL-MOCK-EVIDENCE.md and qa/v3-state-exam-source-matrix.json.

| Exam ID | Variant | Forms | Questions per form |
|---|---|---:|---:|
| WBSSC_C | Base | 5 | 60 |
| WBSSC_D | Base | 5 | 40 |
| CLERK | Base | 5 | 100 |
| FOOD | Base | 5 | 100 |
| WBP | Base | 5 | 85 |
| KP | Base | 5 | 100 |
| RRB_D | Base | 5 | 100 |
| NTPC | CBT 1 | 5 | 100 |
| NTPC|cbt2 | CBT 2 | 5 | 120 |
| ALP | Base | 5 | 75 |
| TECH | Base | 5 | 100 |
| RPF | Base | 5 | 120 |
| MTS | Base | 5 | 90 |
| GD | English | 5 | 80 |
| GD|hi | Hindi | 5 | 80 |
| CHSL | Base | 5 | 100 |
| STENO|2026 | 2026 · Sectional timer | 5 | 200 |
| STENO | 2025 · Legacy format | 5 | 200 |
| SELECTION|matric | Matriculation level · Phase XIV | 5 | 100 |
| ITI | Base | 0 | — |
| WB_TET | Base | 0 | — |
| BSSC_INTER_PRELIMS | Base | 0 | — |
| CSBC_BIHAR_CONSTABLE_WRITTEN | Base | 0 | — |
| UP_PET | Base | 0 | — |
| UP_POLICE_CONSTABLE | Base | 0 | — |
| UP_JUNIOR_ASSISTANT | Base | 0 | — |

- Bihar still needs 200 to reach the 300-question planning floor. BSSC Inter Level is open-book in the reviewed notice; section allocation and aligned full Hindi practice need work. Bihar Police written scoring/medium require confirmation. No full Bihar mock published.
- UP still needs 169 to reach 300. PET requires correctly grouped passages/graphs/tables; the relevant UP Police incorrect-answer penalty and sectional allocations were not confirmed. The Junior Assistant pool now supplies enough UP GK for five 20-item sections, but other sections still need adequate verified composition. No full UP mock published.
- Higher Selection Post levels, RRB Technician Grade I, ITI and WB TET lack validated aligned pools. Rajasthan, MP, Haryana, Delhi, Jharkhand and Chhattisgarh remain research scope, not new live cards. Legacy exams are cycle-labelled where evidence is available; further official-cycle/source review is pending rather than assumed.

## UI, preview and publisher gates
Chromium repeated mobile/tablet/desktop checks for hero, responsive Custom QBank, default collapsed mocks, Back/Forward, sidebar, profile/notification separation, and exam-topic practice. UP Hindi preference and the same practice answer survived reload. Daily opens to a 25-item session and resumes it; an actual service-worker cache reload with network disabled retained the bank, progress and preferences.

Privacy, terms, about, contact, editorial policy and image credits are reachable. Preserved [Cup of Couple's study photo](https://www.pexels.com/photo/close-up-shot-of-a-pen-on-a-notebook-7657388/) ([Pexels license](https://www.pexels.com/license/)). No new ad slots; policy pages contain no embedded ad unit. Can't verify live Auto ads exclusions or CMP settings locally. Before serving personalized ads where required, verify [Google's certified CMP requirements](https://support.google.com/adsense/answer/13554116). Legacy PYQ/diagram rights and remaining factual reviews are release gates.

**Cloudflare Preview URL: none.** The connected browser reached Cloudflare Sign In, not an authenticated dashboard. No branch was pushed or deployed. Once an authenticated review-only preview is available, recheck raw HTML samples in every subject plus edge headers/redirects on its exact URL. [Search Console URL Inspection](https://support.google.com/webmasters/answer/9012289), CMP and actual account configuration are separate owner-side checks. A local pass is not a guarantee of indexing or AdSense approval.

**Resume from this archive**, not V2. Start with the source-linked Bihar/UP syllabus gaps and the ID-level editorial ledger. Do not use the old generator to replace the bank.
