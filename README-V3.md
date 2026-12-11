# ExamHeal V3 review candidate

This is one complete replacement **candidate** for the existing ExamHeal static Cloudflare Pages project, based on V2 `52eb74ec32fe9a4409ffe6dcbad645f3fc0649f5`. Do not put it on `main` or request AdSense review until production/preview and policy gates in **ExamHeal-V3-Verification.md** are closed. No branch, deployment, publishing setting, or account was changed during this work.

## Preview without altering the live site

1. Use a review-only branch or a fresh directory. Keep the live ZIP, any newer checkout, and your Git directory as backups; never overwrite `.git`.
2. Extract this ZIP's contents directly into the review copy. Serve from the site root, not a nested folder. For a local Windows smoke test, use `py -m http.server 8000` in the extracted directory, and open localhost port 8000. Cloudflare-specific headers and redirects are not reproduced by that server.
3. Preserve the existing Cloudflare project, publisher verification, and same-origin progress. A branch preview has a different browser storage origin. Don't migrate personal study records to it just to test. Use a fresh demo profile.
4. After authorizing a preview, verify the exact branch/commit URL and confirm it is not production. Test browser Back in Exam Practice, the mock accordion, the Hindi selector in an eligible UP/Bihar drill, and service-worker reload. Compare production scoping separately after approved deployment. Google Search Console checks and the AdSense dashboard are separate.
5. Reports and snapshots are under `qa/`, excluded from sitemap and marked noindex by `_headers`. They are not part of the learning interface. Do not add them to search navigation.

## Reproduce build and exact HTML audit

Same root as `index.html`:

```bash
python -m pip install -r scripts/requirements.txt
python scripts/build_solved.py
python scripts/verify_static.py
```

Eleven legacy subject-bank files are byte-identical; math and current affairs carry documented corrections, and Hindi/Static GK have append-only additions. New items in Static GK are an append-only supplemental file and Hindi additions are appended to the original 100. The site still uses `prepnexa-v2` for progress. Bilingual renderings do not create separate question IDs. Build uses stable URL anchors; see verification report.

The build can be reviewed without a Codex run. If you choose to extend the state coverage or finish the remaining staged mock coverage, use Codex Medium rather than High initially; use higher reasoning only for reconciling conflicting official schemes.
