# Evaluation fixes and v2 run

No new secrets, database migrations or model changes are required. Install existing dependencies, run `npm run dev`, and run `npm run verify:release`. The conservative request-budget check remains below Groq's 8,000-token allowance. This bounds one request, not total traffic across the organization.

`catalog-response.ts` handles clear catalog requests using verified JSON/Neon data: cheapest tandem cards per destination, experience-specific course facts, same-currency course price differences, multi-destination media and booking review cards. Responses use existing AI SDK message/tool parts and persist normal session/usage records with zero provider tokens when no model is called. Other questions still use Groq. A native price is never ranked against another currency without a sourced exchange rate.

`catalog-selection.ts` separates package variants from experiences and supports multiple destinations. Unknown package IDs produce an explicit invalid-selection message. Only verified playable media is eligible. No Dubai video is invented when none has been verified. Course highlights and durations are returned with their source links; differences are calculated from canonical same-currency package amounts.

A named experience booking request opens a disclosed variant for review (the cheapest listed variant if none is named). The user can request another variant before confirming. Date selection and the explicit **Confirm Booking** click remain mandatory. The booking tool has no server execute handler and no catalog response writes a booking or callback. Unsupported location/medical/custom discount questions open a reviewable human-contact form; its explicit submission remains the only lead write.

## Reproduce the live evaluation

1. Deploy the reviewed commit and wait for Vercel Ready. Leave the v1 report and raw evidence intact.
2. In PowerShell set `EVAL_PREFIX=EVAL-V2-`, `EVAL_VERSION=2`, and `EVAL_DEPLOYMENT_URL` to the verified Vercel deployment overview URL using normal `$env:` assignments.
3. Run `node scripts/evaluate-live.mjs`. It types queries through the live chat widget, reads only evaluation-created Neon sessions and intentionally creates one clearly labeled booking and callback through their actual buttons. Those synthetic rows remain for audit.
4. Run `node scripts/evaluate-restoration.mjs` for the synchronized repeat of the three course-context queries. Reruns appear as separate cases and are included in token/cost totals.
5. Set `$env:EVAL_REPORT_PATH='eval-report-v2.html'` and run `node scripts/build-eval-report.mjs`. The original `eval-report.html` is not overwritten.

The harness now reads SQL `DATE` as text, waits for restored messages before measuring their count, samples first assistant content rather than the speaker label, and closes independent browser contexts promptly to limit memory and disk pressure. No production responses are mocked. The original v1 report retains its original measurements and disclosed adjudication; v2 does not inherit its failed assertions or diagnoses.

## Completed v2 results

The production application at commit `21c81f6` passed all 28 cases, including 24 completed live chat queries and a second course-context/reload flow. v1 recorded 19 pass, 4 partial and 5 fail. The v2 run verified exactly one new synthetic booking and one callback in its own sessions, zero premature customer writes, playable Pattaya video, loaded multi-destination photos, and desktop/mobile brand checks. A missing verified Dubai video remains an explicit source gap.

Unique scoped Neon usage rows total 6,899 provider tokens and USD 0.00236681 estimated cost, including one completed query from an interrupted browser-startup attempt. This is about 65% fewer tokens than v1's 19,969; it is an observation from these cases, not a throughput guarantee. The setup attempt and its cost are retained separately in the report. First-content timing is a sampled DOM proxy with disclosed coverage, not provider TTFT. The original report's SHA-256 remains `2559a767a2a1016d215c36c03d4ce0e6cfd7baf58affde6b8c05267c05d7fc82`.

The generated local deliverable is `eval-report-v2.html`; source data is under `output/evaluation/EVAL-V2-2026-12-08T19-39-53-619Z/`. Reports and raw session evidence are local artifacts and are not automatically published with the application.
