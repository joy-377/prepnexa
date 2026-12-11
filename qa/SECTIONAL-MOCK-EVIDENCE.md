# ExamHeal: sectional and Stage 2 mock extension

The forms are original-practice simulations assembled from the packaged bank, not official papers, reproduced PYQs, a recruitment status announcement, or a guarantee of question difficulty. Standard-duration timer simulations are supported; no accommodation settings, normalization, official cutoff, or separate skill/physical tests are simulated.

| Mock | Questions | Timing | Raw scoring | Official evidence |
|---|---:|---|---|---|
| SSC MTS 2025 | 90: 20 math, 20 reasoning, 25 GA, 25 English | Two mandatory consecutive 45-minute sessions; each locks at expiry | +3/0 in I; +3/−1 in II; blank 0. Max I=120 and II=150, displayed separately. Real merit uses normalized Session II scores subject to qualification in I; this mock reports only the raw scores. | [Notice §§14.5–14.6, 18.2–18.7](https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_adv_mts_2025.pdf#page=19) |
| SSC Stenographer Grade C & D 2026 CBE | 200: 50 reasoning, 50 GA, 100 English | 30/30/60 min, locked by part | +1/−0.25, blank 0 | [Notice §§13.1–13.3](https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_adv_steno_2026.pdf#page=18) |
| SSC Selection Posts Phase XIV 2026, Matriculation | 100: 25 each reasoning, GA, arithmetic, English | Four locked 15-minute parts | +2/−0.5, blank 0 | [Notice §12, scheme and syllabus](https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_RHQ_2026_phase_xiv.pdf#page=18) |
| RRB NTPC Undergraduate CBT 2 | 120: 50 GA, 35 math, 35 reasoning (indicated, not guaranteed) | One 90-minute timer | +1/−1/3, blank 0 | [CEN 06/2024 §§13.2.1–13.2.2](https://rrbcdg.gov.in/uploads/202406/Detailed%20CEN%2006-2024%20NTPC.pdf#page=24) |

## Behavior

- The session stores an absolute start time, the immutable per-stage boundaries and scoring, and stable question IDs. Resume does not reset the timer or unlock a prior part. Leaving the interface does not pause timed exams.
- Sectional mocks automatically advance and lock prior responses at exact deadlines. In-section Previous/Next and navigator remain available; neither can cross the boundary. The final stage auto-submits. Timed forms display answer explanations after submission.
- Stenographer 2025 legacy and NTPC CBT 1 remain available, with their previous form seeds preserved. Existing practice question IDs, content, and datasets were not edited. The new Stenographer 2026 and NTPC CBT 2 forms use non-overlapping question selections against their own legacy / CBT 1 forms.
- Higher Secondary and Graduation & Above Selection Posts: pending validated level-specific pools. ITI, WB TET, and additional technical/skill stages likewise are not represented using a generic full mock.
- No stage was marked ready for UP/Bihar state recruitment solely from the state-GK inventory: BSSC Inter Level open-book format and allocation require care; Bihar Constable recruitment needs independent confirmation of raw negative scoring in the selected cycle; the previous-cycle UP Police 2023 penalty is not sufficient evidence for the 2025 recruitment pattern; UP PET & Junior Assistant need specific passage/data/subject pools and notice-based verification.

## Reproduce

From the candidate site directory, run `node qa/check-sectional-mock-pools.cjs` and optionally `CHROMIUM_PATH=/path/to/chromium python qa/check-sectional-mocks-browser.py` (requires Python Playwright). Browser test makes a localhost-only ephemeral server.
