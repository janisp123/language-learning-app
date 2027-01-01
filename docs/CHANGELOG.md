## 0.7.4 - L-022 - speaking practice (local candidate, 2 January 2027)

Owner requested optional speaking recognition on the existing three directions. Target word is displayed without the source meaning; a matching recognised phrase at the chosen confidence threshold reveals and plays the existing source-language clip after recognition ends, then advances only after actual audio completion. Audio failure offers manual Continue. On-device recognition preferred; explicit opt-in before browser-service processing, no saved learner state or transcripts. Recognition confidence is not pronunciation quality. Local synthetic tests and muted mobile browser proof completed; physical mic, hosted checks, independent review and deployment pending. No new content or recordings.

## 23 December 2026 · L-010 · codex

[Draft pronunciations](review/BASIC_READINGS.md) cover 183 missing Basic entries and three stale answers flagged by #65 on ba698510. The offline checker verified source and target bindings, all 1,242 uses, scripts, Japanese sound units and overlap with the pinned 153 modules. The app, recordings and held branches are unchanged. Listening and fluent-speaker approval remain pending.

## 23 December 2026 · L-011 · codex

The [current course and conversation audit](../research/common-usage/2026-12-23-current/README.md) compares all 4,970 presentations on d2b4bd8f with the held review, maps 200 Basic prompts to speaking practice and identifies 186 guide gaps or stale texts. Added read-only tooling and tests for runtime parity, repeated cues and guide drift. Local verification passed 25 Node tests with Chromium and fixture audio, two Python audit tests and the project protocol check. See the audit PR for canonical build checks. Human fluency and pronunciation review remain open. No course, audio, browser, release or progress change.

## 0.5.11 · L-021 · 23 December 2026 · Work and Codex

[Sentence practice #64](https://github.com/janisp123/language-learning-app/pull/64) adds 10 optional conversation scenes to each of two Basic courses. Each has 60 lines across examples, guided assembly and unaided recall. Work audited the source courses and wrote the Japanese scenes. Codex implemented the browser interactions, build checks, tests and Russian scenes. No changes to the scored questions, correction audio, saved data or Full course. Check both formats and review [evidence](SENTENCES.md) before publication.

## 2026-12-23 · L-021 · STARTED · Work (cw)

Owner requested sentence practice for English to Russian in Basic Kids and English to Japanese in Basic Adults, with natural everyday dialogue in familiar situations. Main 804f9ee0 has useful basic phrases and no opportunity to assemble or recall whole sentences. Keep the 100 graded prompts intact and add guided examples, recombination and independent spoken recall. Work coordinates, Codex implements the exercise and Russian material. Work provides Japanese content. Plan changes in content/sentences, browser templates, scripts and styles, browser build and tests. Verify both courses on small screens, privacy, quiz isolation, test suite and checked publication. No learner storage, transcript collection or new directions. No adoption of held #21 or #43.

## 0.5.10 — project feedback contact (candidate)

Show the work mailbox next to the correction form so learners can paste and send their copied report themselves. No automatic sending, learner storage, course or audio changes.

## 0.5.9 — visible unit-completion announcement (chat, pending checks)

Owner reported completion feedback not visible on mobile in0.5.8. Move it from below answer choices to a prominent sticky status banner that remains visible through the next prompt until the learner answers. No extra click, delay, engine or audio changes. Add required Chromium phone-viewport checks to PR and Pages CI. PR50's0.5.8 CI and Pages passed; independent hosted readback was not performed.

## 2026-11-25 — L-020 CI-owned offline HTML (chat, pending verification)

Owner approved replacing the manually committed portable HTML with automatic canonical build before Node tests. CI independently rebuilds for byte equality and uploads the tested artifact; Pages stages the exact tested HTML to both public routes after successful checks. Tracked generated copy retired without rewriting history. Version0.5.8 includes L-019. PR50 checks and deployment remain pending.

## 2026-11-25 — L-019 unit completion feedback (chat, source-only, pending verification)

Owner-requested remaining-unit count after each completed lesson, plus localized final congratulations and total completed. Source UI uses selected course length and next lesson index; no scoring, vocabulary, audio or learner-storage changes. Added regression coverage for all three presets and seven directions. PR50 remains unmerged: CI verification and release readback pending.

## 2026-11-23 — Correction listening publicly deployed/read back (codex)

## 2026-11-24 — Current-release documentation refresh (codex)

README,real-app screenshot,current testing/audio/module/hosting guidance and release checklist reconciled with verified0.5.7. Latest checkpoint release now appears first;historical evidence retained and marked clearly. Corrected outdated separate-selector,preservation and unpublished-site claims. Also corrected the localized build badge from0.5.6 to0.5.7;rebuilt standalone output and screenshot from that source. No vocabulary,audio,scoring or behavior changes. [PR49](https://github.com/janisp123/language-learning-app/pull/49) records exact checked source,publication and readback for the presentation revision;the original0.5.7 delivery receipt remains historical.

## 0.5.7 — approved shared polite defaults (codex,2026-11-24)

Owner-approved F002–F007 ten-cell batch updates Japanese thanks and seven focused LV/RU polite-address forms plus LV/RU apology. Nine scoped recordings authored;Russian apology reuses existingизвините bytes.142 directed course presentations updated through shared IDs;all other translations/audio,question/answer bindings,courses,seven directions,scoring,full correct playback+1000ms,reports,dark default and zero saves preserved. [Exact edits/verification/dependencies](../research/common-usage/2026-11-24-implementation-02.md). Japanese name wording and held guide integration remain separate. Verified64 Node/43 Python,native audio cases and independent review;PR47 merged/deployed with [actual hosted-byte receipt](delivery/2026-11-24-polite-defaults-live.json).

## 2026-11-24 — L-011 research reconciliation and correction preparation (codex)

[Current-source audit package](../research/common-usage/2026-11-24-reconciled/README.md) preserves held PR43 while rebinding its tables to live0.5.6:4970 presentations,577 stored concepts,2308 audio bindings;70 presentations changed by the three already released fixes. Prepared ten proposed F002–F007 text cells with142 affected presentations,nine new recordings/one exact reuse;Japanese name wording deferred. Research checks pass;no application/content/audio/guide/deployment change. Owner approval and remaining language review still pending.

## 0.5.6 — first common-usage fixes and one-second correct pause (codex,2026-11-24)

Correct audio still plays fully, then pauses1000ms instead of2000ms. PR #43 F014/F015 remove two defensible competing choices without changing taught translations or recordings: dinner no longer competes with lunch, and what price no longer competes with how many. Correct IDs/history locks are preserved with explicit allowed-binding exceptions; legacy bank/audio revision0.6.2-test. After explicit Owner approval,Basic now reuses Full’s canonicalvocab-0002 goodbye in all7directions,includingさようなら;questionfocused-s02/slotS02 and all existing recordings are preserved. Focused catalog/audio revisionfocused-0.1.1. Verified63Node/42Python and independent review;PR #44 merged/deployed with [actual hosted-byte receipt](delivery/2026-11-24-first-audit-pause-live.json).


### 2026-11-24 · Owner vocabulary-default consistency decision (documentation only)

Owner requested a single common, polite-safe translation for the same meaning across Basic Kids, Basic Adults and Full. Recorded in `docs/DECISIONS.md`, `docs/CONTENT_RULES.md`, `AGENTS.md` and the existing L-011 audit task. Example: generic “goodbye” should teach `до свидания` in every preset, not `до встречи` in the Basic presets. Existing L-010 stays the current task. Added by/recorded by: cw (ChatGPT Work). No course content, language modules, recordings, guides, application logic or live deployment changed. Evidence: PR/merge record for the documentation-only coordination change. Later implementation requires a separate verified task.


## 0.5.5 — copy-only translation correction reports (codex,2026-11-24)

L-017 adds a localized flag panel on every question. Choose Question or any displayed Answer, type a proposed correction and copy original wording, direction/preset/version and stable IDs. Snapshot stays pinned across normal advancement; no report submission, saved drafts or learner-history export. Manual-copy fallback and stale-copy/close/reset protections included. Learning content/recordings/scoring/full-correct-audio+2sec/mistake correction/seven directions unchanged. Verified61Node/41Python,21 report browser cases and independent review. Merged PR #39 and deployed;[actual hosted-byte receipt](delivery/2026-11-24-translation-report-live.json).


## 0.5.4 — full correct pronunciation plus two seconds (codex,2026-11-23)

L-016: correct selections wait for actual recording completion and then2000ms before advancing. This supersedes0.5.3’s fixed500ms cutoff. Old sound and delayed navigation cancel on reset/course/direction. Correct audio errors/unavailability recover after2000ms; existing30s stall watchdog remains. Incorrect-answer correction, recordings/content/scoring/directions/dark default/ZERO saves unchanged. Verified58Node/41Python and21 actual-browser cases, independent review approved. Merged PR #37 and deployed; [actual hosted-byte receipt](delivery/2026-11-23-correct-delay-live.json).


## 0.5.3 — correct answer selection pronunciation (codex,2026-11-23)

L-015: correct submissions immediately reuse the ordinary target-language speaker action, with no extra waiting step. Correct navigation remains500ms and cancels old sound on prompt change; wrong-answer three-pair correction remains unchanged. Speaker-only playback never grades. No content/recordings/engine/directions/saved-state changes. Verified56Node/41Python and21 browser combinations; PR #35 merged and publicly deployed. [Live receipt](delivery/2026-11-23-selected-answer-live.json).


## 0.5.2 — simple setup and dark default (codex, 2026-11-23)

Owner-authorized L-014: choose direction first, then Basic Kids100 / Basic Adults100 / Full510 in one selector. Website/app default dark on fresh loads; light toggle stays volatile and optional landing handoff is consumed immediately. No changes to content IDs/meanings, recordings, engine, seven directions, scoring,500ms correct transition or three-pair correction.55 Node/41 Python tests; all21 direction/course starts and320/390/1280 dark/light layouts pass locally. Merged PR #33 and deployed via Pages45260975524; actual app/landing/offline bytes verified. [Delivery receipt](delivery/2026-11-23-simple-course-dark-live.json).


PR #31 merged4605a86, sourcebb313e5, source CI45254413472/main CI45254638977 PASS. Pages45254639189 attempt1 failed on Create Pages deployment Connect Timeout; failed-deployment-only retry succeeded (attempt2). Live0.5.1 app and landing downloaded through verified HTTPS and compare exactly with tested source:26,170,224 bytes, SHA256275430397ffdcb95e1ac0d660615a3023f4f1025dc7b543e4d399aa24e2813d2.54Node/41Python, real six-clip playback,14 course/direction event cases and independent review evidence retained. Archived completed L-013; restored L-010 reading integration as exact next task. No new app bytes or Drive replacement in this receipt.

## 2026-11-23 — Three listening pairs after a mistake,0.5.1 (codex)

Owner-requested correction plays the current source prompt then its correct target answer three times, waiting for actual completion, before automatically applying the existing step-back/third-mistake reset. No Try again control. Correct answers keep500ms. Added cancellable completion-aware playback with blocked/error/stall recovery, localized listening counts and locked replay/options; reset/course/direction invalidates stale sequences. Engine/counters, vocabulary/bindings, all recordings and zero saves unchanged. Updated EN/RU/LV instructions/website and README to explain the new wrong-answer flow. New regressions observed failing first; exact unit/browser/source/live results are recorded in checkpoint/receipts after verification. Reading-aid integration remains pending separately.

## 2026-11-23 — Focused courses publicly deployed and read back (codex)

PR #29 merged at eed6e9d, source8b3995f; source CI45244251413/main CI45244458566/Pages45244458557 succeeded. Live0.5.0 learning HTML and landing downloaded through verified HTTPS and compared byte-identical to checked sources. App26,166,776 bytes; SHA2569ef61fb215c644a2858d95b509af31ba6e6206f6f8f584538a016c91c998325d.48Node/41Python local,14×100 Chromium, independent review and268-clip decode evidence retained. Website/README/offline description/link match the two100-item courses; original510 and2040 clips protected. Archived completed L-012 and selected L-010 reading integration as the exact next action. Live receipt records environment headless certificate limitation and failed optional GitHub About update (403), rather than claiming those operations completed. No app bytes changed by this receipt; no Drive replacement or reading-guide publication.

## 2026-11-23 — Focused Kids/Adults courses,0.5.0 (codex)

Implemented owner-approved100-item courses (80 shared +20 relevant to each audience), source-language audience selection and a separate original510-item course control. Canonical new-only extensions add67 meanings/variants with268 matching bundled recordings; original dictionary/blocks/audio remain intact. A pure selector compiles course/direction identity before the existing state machine; scoring,500ms timing, replay/autoplay and zero saves preserved. Choice pools vary by speech/word type/direction and exclude reviewed overlapping intents. Updated website EN/RU/LV copy/metadata and README to explain the focused courses accurately. Reading-guide integration remains pending; no claim that PR #21 is live.

Independent review issues resolved before publication: replace trivial fixed noun decoys; repair generated README URL spacing; reject stale legacy audio revision before composition. Exact test, source, merge and live evidence is recorded in the checkpoint after verification. Owner explicitly authorized checked live publication, preserving original510 access and remaining language/device review limits.

## 2026-11-23 — First approved usage corrections, review0.4.13 (codex)

Owner approved Japanese neutral daytime hello and the six proven ambiguous choice pairs from L-011. Changed only Japanese vocab-0001 toこんにちは, reusing the existing0269 pronunciation bytes under its permanent asset path. Replaced the overlapping distractor in0091/0134/0148/0209/0402/0403 with an unrelated same-block concept; correct-answer/question/meaning IDs and all other translations/recordings preserved. Kept original historical digests, comparing only the exact authorized distractor edits through explicit before/after evidence. Legitimate sharedこんにちは at0001/0269 no longer triggers the global duplicate-text test; per-question four-distinct-choice validation stays strict. Prepared matching per-symbol reading data for later heldPR #21 reconciliation; did not import reading guides.

46Node/35Python/protocol checks pass locally after observed regression failures. Real Chromium all510/all7, greeting decode/speaker binding/no grading,499/500ms,completion,reload/zero-storage and320/390/1280 light/dark overflow checks pass. Independent review passed; Sourcecabf68e pushed in PR #27, source CI45198541573/protocol45198541506 passed; separate0.4.13 Drive review delivered and downloaded byte-identical (21,393,935 bytes; SHA256642cd267a5ac6d7e8b8793f4009bdfb1bb0676b16a521d06a52d280f4fc645c3). Receipt: docs/delivery/2026-11-23-usage-corrections-drive-sync.json. PR #26 audit/library is merged at e72e032; corrected stale integration wording and archived the prior checkpoint verbatim. No merge, public deployment or replacement of the held0.4.12 reading-guide Drive file is authorized by this slice.


## 2026-11-23 — Focused course design approved; implementation plan prepared (codex)

Owner approved the100-item Kids/Adults lists/design (80 shared +20 specific each), including useful phrases from lesson1. Recorded the approval in the design, decisions, canonical L-012 status and checkpoint. Prepared a bounded implementation plan covering existing/new canonical meaning mapping, shared course manifests, pure session selection, original510 compatibility, source-language UI, exact audio/reading variants and verification/review delivery. Default audience/original-bank access and specific technical limits remain explicit author proposals. No app/data/audio/Drive change, merge or deployment; implementation has not started. Documentation checks and actual PR CI are recorded on PR #28.

## 2026-11-23 — Focused Kids / Adults lists drafted (codex)

Owner requested audience selection for every existing direction and accepted100–150 essential starting items per course, preserving existing510 outside the starters. Drafted100-item Kids and100-item Adults lists (80 shared +20 specific each),120 distinct proposal entries. Marked62 exact course-label and10 library-wording reuse candidates;48 require new wording or sense mapping. Lists prioritize useful questions/responses and repeated patterns, not broad vocabulary categories or politeness polish. Explicitly proposed phrases from lesson1, audience validation and text-limit/access decisions for review; no active rules or app files changed. Added L-012/current pointer/approved-direction record and archived the previous checkpoint. Corrected stale PR #26 integration wording, preserving pending PR #27/#21 status. This is a documentation proposal, not implemented courses or publication.

## 2026-11-23 — Common-usage audit and reusable starter library (codex)

Owner authorized L-011 execution and a reusable common-word/phrase reference library. Audited all 510 IDs per language (2,040 editorial decisions), using full LV/RU/EN passes and the saved full Japanese review rebound to current source. Saved 79 language findings with current forms, ID-specific proposals, priority, evidence level and source URLs; unflagged entries are working keep decisions, not native certification. Added a reference-only library of 60 practical words/expressions in four languages (240 forms), situation/register notes, stable library IDs and source provenance. Linked both from README and updated the canonical TD/checkpoint; archived the prior checkpoint verbatim.

Verification: 46 Node and 32 Python tests passed; project protocol, JSON/ID/current-form/hash/source-reference/local-link checks passed. Browser build is byte-identical to the committed main download: 21,388,029 bytes, SHA256 e5bb8fee28d2d3f781de41f0e59f9592e27163bdf73ef7e4323039db6ab07c40. No active course, answer binding, recording, reading guide, application or website source changed. Reference work is prepared for checked PR review; no merge, Drive replacement or app publication. Owner correction decisions and fluent-human review remain pending. See research/common-usage/README.md, library/README.md and the verification receipt.

## 2026-11-23 — Reconcile common-usage handoff after task-path migration (codex)

Restored pending L-010/L-011 task metadata from PR #21 into the canonical docs/TD_LIST.md while preserving attribution, feature-hold and audit-only scope. Replaced the stale main checkpoint with an explicit L-011 current-task pointer, last authorization and exact next step; archived its prior text verbatim. Preserved the Japanese-only review as evidence, not a claim that the broader audit is complete. Updated agent/shared protocol instructions to reconcile held-branch handoffs separately and avoid selecting L-001 architecture from a common-usage request. Extended the existing protocol checker and regression tests so a missing current-task pointer or an ID absent from the canonical list fails. No app, vocabulary, audio, generated HTML, Drive or publication changes. Runtime/review checks and integration evidence belong to this coordination PR; no held feature or audit execution is authorized by this entry.

## 2026-11-18 — Owner command convention for cross-agent resumes (chat; documentation only)

Defined read-only **continue** (inspect, plan and ask), bounded **continue and implement**, and read-only **check status** across chat/cw/codex. Recorded PRO-004. No task content, product code, assets or releases changed. Verification and integration are tracked in the PR; no automatic agent resumption is claimed.

## 2026-11-18 — Shared AI project protocol v1.0 (chat; documentation/CI only)

Owner-requested standardization of the active task path to `docs/TD_LIST.md`, with role labels chat/cw/codex, durable decisions, a project preflight, PR checklist and future-project setup guidance. Existing task IDs and attribution remain intact. No learning logic, content, audio, generated artifact, public release or Google Drive delivery changed. The PR and GitHub CI are the evidence for integration; this note does not claim deployment or device verification.

## 2026-11-17 — GitHub presentation polish (Codex; PR pending)

Owner-authorized documentation-only slice from main `a159c6618be40e7acdd53966e3fca60264abad7e`. README foregrounds the real browser app, hobby motivation, ChatGPT/Codex assistance, seven directions, zero saves and outstanding review limits. Added a genuine live-app screenshot and contribution guidance. Corrected current checkpoint/TD/Pages-handoff summaries while retaining old handoffs and preserving the previous checkpoint. Existing homepage/topics/description already present; no license or repository setting changed. Pending receipts PR #19 and older overlapping documentation PRs remain separate. App, content, audio, generated HTML and workflow bytes unchanged; no release/Drive update. Link/render and verification results are recorded in the presentation PR; runtime results must be taken from actual CI, not inferred from this prose.

## 2026-11-17 — Practical request core and earlier communication tools, 0.4.5

Delivery verified: source 67eef5721f0ba3a61bb23009095d0dae5976131c is pushed, CI 44082103872 succeeded and independent whole-change review found no actionable findings. Stable Drive HTML replaced and downloaded back exactly: SHA-256 7320a60100a762fc948173eabcea23e070dd23596a08567190457dbca467cbf7, 15,802,419 bytes. Current receipt: delivery/2026-11-17-practical-core-drive-sync.json. Integration remains pending PR #7; no public deployment.

Owner authorized implementation of the situation-audit recommendations. Codex preserved every original meaning/translation/prompt/binding and added ten practical items: needs for help/water/doctor/medicine, not understanding, calling ambulance/police, allergy and without milk/sugar. New total: 510 items in 51 blocks. Pronouns/help move earlier; the new request block is lesson 11 after 100 introductory words/short phrases, followed by the main action blocks. Thirty new LV/RU/EN recordings extend the current-prompt-only speaker; all original 1,500 MP3 hashes remain unchanged. Engine, player, grading, 500 ms timing and zero saves are unchanged. Original lock files/digests are preserved; snapshot verification uses recorded order and new regressions pin the approved live order/ten translations. Local checks: 37 Node and 23 Python tests pass after observed RED failures; all thirty new clips decode. Chromium traverses the introductory core and plays all ten new phrases in every direction; long LV text fits at 320 px and reload starts lesson 1 with empty storage. No concrete issue from independent meaning review; fluent review/physical Android remain pending. See the specification, current checkpoint and delivery receipts for final source/upload state. No merge/publication performed.

## 2026-11-17 — Zero learner-state saves on every platform

Owner decision recorded by Codex: progress exists only in current session memory on browser, Android and any future wrapper. Removed the planned highest-lesson record, record-based congratulation and backup/export/import requirements from active instructions, architecture, release checklist and L-005 while preserving task IDs/attribution. Updated website copy and marked the former backup playbook advice superseded. Headless Chromium reached lesson 2 in all six directions; reload and same-profile browser restart started at lesson 1 with zero localStorage/sessionStorage/IndexedDB/cookies. See delivery/2026-11-17-zero-saves-verification.json. Website staging and app-byte parity verified; no runtime change, new version or repeated Drive upload is needed. Android is not implemented and native checks remain pending. Older architecture PR #3 requires reconciliation before use; this update remains in PR #7 pending integration.

## 2026-11-17 — Current-prompt speaker, review build 0.4.4

Implemented by Codex at the owner's request: a 48 px speaker beside the current word/phrase plays its existing recording in the displayed source language. The owner explicitly removed previous-answer sound: its replay section and automatic target-answer audio are removed. Current sound stops on question changes, reset/direction changes and completion. Localized accessible names and playback errors cover LV/RU/EN. Learning engine, vocabulary, recorded assets and grading are unchanged. Version labels and generated HTML agree on 0.4.4. Validation: 37 Node and 20 Python tests pass; new regressions observed failing first; all 500 questions/six directions traversed with source-clip binding and no sound from answering. Headless Chromium at mobile size verifies real playback, keyboard replay, cancellation, grading isolation and layout in all six directions. Source 02d1da8 is pushed; CI 44069083521 succeeded; independent review found no actionable issues. Stable Drive HTML replaced and downloaded back with exact byte equality, SHA-256 3c55f24a42fd119fba8bccac5c51e8dbcc57cc79a2be49b109f61a486e2aceb7; see delivery/2026-11-17-current-prompt-drive-sync.json. Physical Android/full accessibility remain pending. Included with the website handoff in PR #7; no merge or public deployment performed.

## 2026-11-17 — Website setup and durable editing handoff

Recorded by Codex at the owner's request: the webpage is already built; the remaining owner action is repository Settings → Pages → Source: GitHub Actions. Expanded discovery-preview/LAUNCH.md with the exact setup, editable sources, existing main-only publication workflow, failed-job retry and hosted-byte verification. Corrected the active checkpoint and relevant TD status: PR #6 is merged at 85e4dc4, version 0.4.3 is synchronized, and main browser CI 44053240358 succeeded. Publication run 44053240327 failed at Pages configuration with “Get Pages site failed / Not Found”; deploy was skipped. Checked the source, workflow/job logs, merged history and existing delivery pointers. Documentation only; no app/source behavior, settings, Drive files or publication changed. No new runtime tests claimed. This handoff update is pending its own PR integration.

## 2026-11-17 — GitHub Pages publication preparation

Owner requested online availability like the mental-health test. Codex updated the existing landing copy to about 500 survival essentials and complete LV/RU/EN audio, linked the stable Drive folder for downloads, and enabled main-only publication triggers in the existing Pages workflow. Source synchronization recovered; completed audio commits are now on PR #6. Build/site/download bytes match the verified Drive artifact. Pages Source selection, checked integration and live URL verification remain pending until delivery evidence is recorded.

## 2026-11-17 — English complete, full audio build 0.4.3

Codex completed all 500 English recordings offline with Flite cmu_us_slt after online synthesis failures, saving ten batches of fifty. Enabled all six directions through the existing manifest; consolidated pending records. No changes to vocabulary, player/view or engine; RU/LV clips retained. Added optional network-free authoring helper and regression. 36 Node/20 Python checks pass locally; all 1,500 MP3 clips decode; Chrome English playback/replay/cancellation and English-source UI verified. Human pronunciation/device review pending. Drive HTML replaced in place and downloaded back with exact byte equality; build source d8ab062, full evidence in delivery/2026-11-17-english-complete-drive-sync.json. GitHub push remains blocked by proxy HTTP 503; local commits preserve progress. No merge/publication.

## 2026-11-17 — Full Russian–Latvian audio, batch 1

Codex extended the accepted audio modules to all 500 questions in both RU↔LV directions, preserving the first twenty clips, vocabulary, player/view and engine. Manifest completeness is validated at build time. Build 0.4.2 has 1,000 bundled clips; 36 Node/17 Python checks pass. English is PARTIAL and disabled: 111 cached clips before synthesis HTTP 503, retained in the pending audio manifest. No merge/public release. All 1,000 clips decode. Drive batch replaced and downloaded back byte-for-byte; see delivery/2026-11-17-audio-batch1-drive-sync.json. Local source commit 99016d3 is retained; GitHub push and English synthesis are blocked by shared environment network/proxy 503.

## 2026-11-17 — Communication efficiency over formal grammar

Recorded by Codex: maximize reuse of familiar words/patterns, minimize competing word choices, accept understandable fragments and imperfect grammar for survival communication. Updated CONTENT_RULES.md and AGENTS.md to supersede the earlier grammatical-correctness requirement while preserving intended meaning and unambiguous answer bindings. Documentation only; current translations, engine, recordings and Drive build are unchanged. No content audit is claimed.

## 2026-11-17 — Survival-basics scope clarification

Recorded by Codex in CONTENT_RULES.md, AGENTS.md and WORK_CHECKPOINT.md: approximately 500 crucial words/phrases for survival and everyday communication; current work focuses on Russian ↔ Latvian. Practical usefulness takes priority over breadth or hitting an arbitrary count. A broad curriculum and Duolingo-style feature expansion are out of scope. Documentation only; the current 500-entry bank, build and Drive package are unchanged. No new implementation task or content-review claim.

## 2026-11-17 — Modular first-block audio (PR #6 review branch)

Implemented by Codex: twenty bundled RU/LV clips for the first ten vocabulary IDs, automatic correct-target pronunciation and replay, isolated manifest/loader/player/view modules. Engine and vocabulary bindings unchanged. Build 0.4.1 is self-contained; scope excludes other questions and English audio. Applied prior questionnaire lessons through explicit contracts, deterministic assembly, stable IDs and default Drive pointers. 36 Node and 16 Python tests pass; all twenty MP3 files decode; Chrome preview verified played ranges and replay/cancellation in both directions. Local-file navigation is blocked by Cloud browser policy; physical devices and fluent pronunciation review remain pending. No merge/public release. Build source 851fdea pushed to PR #6; CI run 44025844650 passed. Stable Drive HTML replaced and downloaded back with exact byte equality (see delivery/2026-11-17-audio-drive-sync.json). See AUDIO_MODULES.md and current checkpoint.


## 2026-11-16 — 500-item basic vocabulary draft (PR #6, not merged)

Owner requested 500 basic words/short phrases and no sentences in the first ten blocks. Implemented by Codex: 50 ten-question blocks, 500 distinct concepts, 1,500 LV/RU/EN translations and 150 localized block titles; all six directions use the existing engine. New course/concept/block/question IDs avoid overwriting old meanings; original 0.3 content archived with unchanged identity lock, plus a new active 500-item lock. Loader validates curriculum counts, form tags, short translations and no sentence punctuation. Independent review corrected a duplicate meaning and wording mismatches. Thirty Node and thirteen Python checks pass, including full-course traversal in all six directions and generated artifact parity. Fluent human review, actual browser/device checks, deployment and Android remain NOT RUN. Authored source and generated portable HTML are prepared for PR #6; no merge/publication performed.


## 2026-11-17 — 0.4.6 current-prompt autoplay and author footer (Codex)

L-004, owner-requested slice on feat/current-prompt-autoplay-footer, based on PR #7 head 51878ef. Audio-view binding now attempts playback once per appearance through the existing cancellation/error path; no answer audio. Manual replay, scoring and 500 ms timing remain intact. Both public page footers include the exact author credit/profile link and retain project source links. No content IDs, translations, answer bindings, recordings or storage behavior changed. Verification: 38 Node and 23 Python tests; actual Chromium playback, advance/wrong return/restart/replay/cancellation and empty storage/reload reset in all six directions. See delivery/2026-11-17-autoplay-footer-browser.json. Physical devices, fluent pronunciation and full screen-reader review not run. No merge/public deployment.

0.4.6 delivery verified: source d59fabe pushed on PR #8 before stable Drive upload; full downloaded bytes compare equal. GitHub CI 44108161630 passed. Receipt: delivery/2026-11-17-autoplay-footer-drive-sync.json.


## 2026-11-17 — 0.4.7 English → Japanese only (Codex)

L-009: owner-authorized Japanese script-only translations for all existing 510 meanings, English UI, seven explicitly allowed directions. Catalog schema 2 and runtime allowlists replace automatic combinations; engine rejects forbidden or forged Japanese direction state. Target-only languages need translations, not source interface packs; English source audio reuses existing recordings. No accounts, tracking or saved state. Core scoring, 500 ms transition, question IDs/bindings and all six old directions preserved.

Verification: 41 Node / 28 Python tests pass after missing-feature failures; Chromium completed all 510 en-ja items and verified English media bindings, source UI/target tags, once-per-appearance autoplay, wrong/restart/reload/completion behavior, 499/500 ms timing, empty storage/cookies and 320 px request layout. Original archived/vocabulary locks unchanged; direct comparison preserved every old translation and all 1,530 audio manifest records/hashes. Independent reviews identified target-first locale anchoring and sister/brother/glass ambiguity; fixes have regressions. Fluent human language review, physical devices and full screen-reader audit remain pending. Receipt: delivery/2026-11-17-english-japanese-browser.json. Source d9044cd pushed on PR #9; GitHub CI 44109924376 passed before stable Drive replacement. Downloaded bytes compare exactly; receipt delivery/2026-11-17-english-japanese-drive-sync.json. No merge/public deployment.


## 2026-11-17 — Direct website access and README links (Codex)

Owner requested the current app directly on the existing GitHub Pages site and a README page link. Added prominent direct app, project website and hosted portable HTML links to README; corrected outdated manual-only workflow wording. Before integration, HTTPS landing and /learn/ returned 200 but hosted app hash matched 0.4.3. Existing checked PRs #7 → #8 → #9 contain the 0.4.7 app; integration/publication and hosted hash/browser readback are authorized by this request. No app/content/audio changes in this documentation slice. Publication evidence will be recorded after deployment.


## 2026-11-17 — 0.4.8 answer pronunciation speakers (Codex)

L-004, owner-requested independent speakers beside each answer. Speaker clicks play the exact target-language option from existing bundled LV/RU/EN recordings and do not select, grade, shuffle or navigate. Sibling buttons preserve separate keyboard actions. Shared playback cancels older audio; old/locked controls cannot play stale answers. Existing prompt autoplay, scoring, seven directions and 500 ms transitions preserved. Japanese answer recordings remain unavailable and those speakers are labeled/disabled; Japanese selection remains usable. No stored state, course/answer IDs, translations or recordings changed. 43 Node / 28 Python tests pass after observed failures; independent review found no actionable issues. Chromium verified four decoded target clips per direction, keyboard replay without grading, unchanged timing/cancellation and mobile/desktop layout. Source 00aa316 on PR #12 passed CI 44115225318; stable Drive file uploaded after source push and downloaded back with exact equality. Evidence: delivery/2026-11-17-answer-speakers-browser.json and delivery/2026-11-17-answer-speakers-drive-sync.json. No merge/public deployment at review delivery.


## 2026-11-17 — 0.4.9 Japanese answer audio repair (Codex)

L-004, explicit owner bug report: Japanese answer speaker controls in 0.4.8 were disabled because target clips were absent. Added all 510 exact Japanese translation recordings with gTTS 2.5.4; total 2,040 clips. No old recording, translation, ID, answer/distractor binding, player/engine or direction changes. All-phrases coverage now includes source and target languages, rejecting missing Japanese clips. Existing buttons become playable through data; source-English prompt autoplay, 500 ms transitions and zero saves remain intact.

43 Node / 29 Python tests pass after observed missing-feature failures. Independent asset review verified all 510 JA bindings/hashes and all 1,530 original records/hashes unchanged. Browser decode/UI evidence and delivery receipts are recorded separately. Fluent human pronunciation, physical-device and full-screen-reader review remain pending. No merge/publication at implementation checkpoint.

0.4.9 Japanese audio review delivery: source 6913c37 on PR #14 passed CI 44118339756 before stable Drive upload. Complete downloaded bytes compare exactly; receipt delivery/2026-11-17-japanese-audio-drive-sync.json.


## 2026-11-17 — 0.4.10 keep dark mode while learning (Codex)

L-004, owner bug report: landing dark mode was not passed to the separate learning document, which had no dark styles or theme control. Added one-use Learn-link theme handoff, consumed and removed before rendering with null history state; no preferences stored. Added localized learning-header theme toggle and dark colors for setup/practice/answers/audio/feedback/completion. Theme changes do not grade, reset, cancel audio or alter 500 ms transitions. Restart, direction changes and completion retain the in-memory theme; cleaned-URL reload starts light/lesson 1.

Baseline real-browser regression reproduced the missing theme. 46 Node / 29 Python tests pass, including keyboard/source-language toggle, URL cleanup, null history state, dark answer audio, toggle during pending answer, full course completion, restart/direction/theme reset, empty storage/cookies and320/1280px layout. Independent review found no actionable issue. All content/audio/directions/scoring preserved. Browser evidence: delivery/2026-11-17-learning-theme-browser.json. Source push/review delivery/integration pending; physical-device/full-screen-reader checks not run.

0.4.10 review delivery: source23f6d37 pushed on PR #17, CI44123339528 passed before stable Drive upload. Downloaded full file matches exactly; receipt delivery/2026-11-17-learning-theme-drive-sync.json. No merge/publication at this checkpoint.


## 2026-11-17 — 0.4.11 speaker-only green feedback (Codex)

L-004, explicit owner request after a phone screenshot: activating an answer speaker highlighted the full answer row through answer-option:focus-within. Removed that shared row outline and confined green focus/active styling to the speaker button. Keyboard focus remains visible on both independent buttons. Answer text, grading, audio, 500 ms transitions, source/theme behavior and all content/recordings are unchanged.

The touch-browser regression reproduced the original full-row outline and now passes, checking unchanged answer text styling, green speaker cell, previous highlight clearing and keyboard focus. 46 Node /29 Python tests pass; independent review found no actionable issue. Chromium touch checks at320/390/1280px in light/dark verify actual replay without progress/feedback changes and no overflow. Receipt: delivery/2026-11-17-speaker-highlight-browser.json. Physical-phone/full-screen-reader checks remain pending. Source/review delivery/integration pending.

Prior-task completion: PR #17 dark learning mode is merged ataae5147, deployed by44127976379 and passed main CI44127976406. Actual hosted phone-layout checks passed; prior evidence preserved in delivery/2026-11-17-learning-theme-deployment.json and learning-theme-hosted-browser.json.

0.4.11 review delivery: source b3cd10f pushed on PR #18; CI44167704597 passed. Stable Drive upload followed source push and downloaded full bytes compare exactly; receipt delivery/2026-11-17-speaker-highlight-drive-sync.json. No merge/publication at delivery.

## 2026-11-30 — MEMORY-001 STARTED (chat)

Owner approved shared memory upgrade; baseline d8b741aeabb77d419a74ee851d86f2db30ac4f8c. Documentation-only candidate; corrected current PR pointers using GitHub metadata, previous checkpoint retained at exact revision. No app, recordings, workflow or release changes. Tests NOT RUN at start.

### 2026-12-10 · App footer credit — LOCAL VERIFIED (not released)

The app credit uses paegle.dev · 2026. A phone-sized browser verified the link opens separately without a referrer. No publication.
