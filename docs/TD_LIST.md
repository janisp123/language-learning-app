# TD list — active approved tasks for the language-learning app

## Current inventory — 2027-01-01

Current verified public source `9b7a0fb69f3e2c8321e86668bbd409b4103c4800`, [learn](https://janisp123.github.io/language-learning-app/learn/). 108 live content entries; only **English → Russian**, **English → Japanese** and **Russian → English** active through one shared Basic projection. Other directions/course variants are disabled, not merely hidden, and are not update targets. Current shared basic sequence, listening/word audio, finger writing with alphabet practice, forgiving tracing, Russian cursive and Japanese hiragana-first are delivered; Google audio preferred. Keep pronunciation, stable IDs, learner privacy, and current order. Historical L-019/020/021 source merges #50/#51/#64 complete, not pending. Earlier all-seven-direction implementation/review statements are historical.
- Sole open PR [#21](https://github.com/janisp123/language-learning-app/pull/21) L-010 reading guides: held, not integrated; its older Latvian/Cyrillic/romaji scope needs reconciliation if specifically selected. [#43](https://github.com/janisp123/language-learning-app/pull/43) editorial audit closed unmerged; preserve evidence and L-011 human review decisions, not a new update.
- No active change selected; actual learner flags/feedback on three active directions may be reviewed within owner scope. Do not open disabled courses or expand Android/store/human-review/publication scope. Zero open issues. All original L statuses below are historical.

## Prior record — historical (preserved verbatim)

## Current index — 2026-12-23

- Source: `janisp123/language-learning-app`, canonical `main`; website https://janisp123.github.io/language-learning-app/ and /learn/. Actual hosted bytes require separate verification.
- **L-010** has a separate [unshipped pronunciation review](review/BASIC_READINGS.md). Keep the held implementation separate.
- **L-011** is in editorial review. Read the [current course and conversation audit](../research/common-usage/2026-12-23-current/README.md) for all four languages, the two new Basic conversations and the L-010 guide gaps. PRs #43 and #21 and the Japanese F004 decision remain held. Any product change needs its own approval.
- **L-021** merged as #64 at d2b4bd8f. [Pages run 51261472884](https://github.com/janisp123/language-learning-app/actions/runs/51261472884) succeeded. Refer to separate delivery evidence for hosted bytes. L-019/L-020 PR #50 and L-019 banner fix #51 are merged. Older pending descriptions of these source slices are superseded.
- MEMORY-001 (Owner approved, added by chat; documentation merged; cross-client acceptance pending): compact current checkpoint, exact identity and revisions; [memory protocol](MEMORY_PROTOCOL.md). Read [current checkpoint](WORK_CHECKPOINT.md) before selecting any task. Preserve approved content and publication gates.

### L-021 — Use Basic words in real sentences

- Requested by Owner. Added by cw. [#64](https://github.com/janisp123/language-learning-app/pull/64) covers optional guided speaking for English to Russian in Kids and English to Japanese in Adults. Preserve every graded prompt and recording. [Audit, activities and checks](SENTENCES.md). Verify the release on the hosted learning route and the offline build.
- Keep L-011 translation decisions and L-010 reading guides separate.

## Existing backlog and historical context

**Repository:** `janisp123/language-learning-app` • **Branch of record:** `main` • **Canonical path:** `docs/TD_LIST.md`  
**Current handoff (2026-11-24):** **L-011 approved ten-cell slice DELIVERED/LIVE0.5.7**, PR47. Shared polite defaults and matching nine new recordings/one existing reuse;142 presentations;all other translations/audio/IDs/options and behavior preserved. [Receipt](delivery/2026-11-24-polite-defaults-live.json). Current task remains L-011:remaining meaning/safety/fluent decisions,F004 Japanese deferred. PR43/21 remain held. Checked publication authorization remains.

**Historical browser baseline (verified 2026-11-17):** Browser review build 0.4.11 is integrated through PR #18 and publicly deployed. Main CI 44168243818 and Pages 44168243948 succeeded; hosted HTML equals the committed download. Android, fluent human review, physical-device/full-accessibility checks and final release remain unfinished. No license has been selected. [Current checkpoint](WORK_CHECKPOINT.md) records the latest evidence. Task presence alone never authorizes work or publication.

**Reading older task notes:** The slice-by-slice statuses below preserve earlier branch handoffs, including statements that integration or Pages setup was pending. They are historical at those points, not the current deployment status. Browser source PRs #7–#18 have since merged; PR #19 holds the latest detailed publication receipts. Do not repeat delivered work or treat a historical “pending” note as an unimplemented feature. Remaining human/platform/release gates and original task attribution are retained.

For each task: fetch current remote `main:docs/TD_LIST.md` first; then check `AGENTS.md` and `WORK_CHECKPOINT.md`, verify whether already delivered, identify dependencies, use a short-lived branch and checked PR, and update changelog + checkpoint after completing verified work. Preserve `Added by` attribution.

## Ordered implementation backlog (Codex)

### L-001 — Choose and document the simplest maintainable dual-platform implementation
- **Status:** PARTIAL — dependency-free browser runtime decision implemented for this test build; broader Android decision PR #3 remains separate
- **Browser test-build code/content authored by:** Codex · [implementation and verification](BROWSER_TEST_BUILD.md)
- **Added by:** ChatGPT
- **Implemented by:** Not yet
- **Goal:** Inspect the empty repository and decide how the GitHub Pages browser experience and Android app will reuse **one canonical vocabulary/content source and one testable definition of learning behavior**. Compare a shared runtime implementation with small platform wrappers against alternatives; favor reliability/minimalism and Google Play compliance over architectural sophistication.
- **Acceptance:** Short architecture decision describing build system, directory structure, source format/IDs, web/Android distribution, how learning rules remain identical, audio approach, zero learner-state saves on every platform, and basic testing strategy. Flag any trade-off requiring owner approval **before** generating large application code. No future language packs or age paths implemented. PR #3's old storage/backup assumptions are superseded by the owner's 2026-11-17 decision.

### L-002 — Define the learning state machine and deterministic tests
- **Status:** IN REVIEW — pure engine and deterministic tests implemented on the browser test-build branch
- **Browser test-build code/content authored by:** Codex · [implementation and verification](BROWSER_TEST_BUILD.md)
- **Added by:** ChatGPT
- **Implemented by:** Not yet
- **Goal:** Translate the rules in `ARCHITECTURE.md` into a small, explicit engine and executable conformance tests. Confirm edge cases: wrong at first/last prompt, revisiting items, how a 10-item lesson cycles to achieve 10 consecutive successes, switching among all six LV/RU/EN directions, shuffling, and first launch.
- **Acceptance:** No off-by-one or soft-skip: correct moves forward; wrong moves back one prompt and breaks the consecutive run; the third cumulative mistake in a ten-question block restarts at lesson 1/question 1 with cleared counters; correct answers do not clear block mistakes, but completing a block does; only 10 in a row completes; every fresh session starts at lesson 1 with no saved record or record-based notification. Tests document exact boundaries, not just happy paths.

### L-003 — Author and validate the survival vocabulary and practical core
- **Status:** PARTIAL — 51 draft blocks / 510 items authored; original 500 preserved, new request core and priority order implemented for review; fluent human review pending
- **Owner-authorized revision (Codex, 2026-11-17):** ten reusable needs/repair/help-call/restriction entries added; pronouns/help brought earlier; new request block at display position 11. See the practical-core specification and tests. Stable task ID and original authorship are retained.
- **Browser test-build code/content authored by:** Codex · [implementation and verification](BROWSER_TEST_BUILD.md)
- **Added by:** ChatGPT
- **Implemented by:** Not yet
- **Goal:** Create only the **10–17** Latvian/Russian/English content pack, using the owner-approved words/short-phrases curriculum in `CONTENT_RULES.md` and `VOCABULARY_500.md`. Reuse words, phrasing and patterns; teach concrete everyday communication, including what a child might *hear* as well as say. Keep stable IDs and distinct, plausible wrong answers.
- **Acceptance:** Fifty-one usable ten-question blocks, 510 distinct items, introductory words/short phrases in the first ten blocks, practical requests from block 11, all six directions and complete source audio. Original meanings/IDs/bindings/recordings remain unchanged. No ambiguous choices or adult/workplace material; human language/pronunciation review remains pending until actually performed.

### L-004 — Build browser learning and the GitHub Pages landing page
- **Speaker-only green feedback (Codex, explicit owner request, 2026-11-17):** 0.4.11 implemented and locally verified on fix/answer-speaker-highlight. Only the speaker cell changes on touch/focus; no whole-answer outline or grading. 46 Node /29 Python tests plus light/dark320/390/1280px Chromium checks and independent review pass. Source b3cd10f on PR #18 passed CI44167704597; stable Drive upload/download compare exactly (delivery/2026-11-17-speaker-highlight-drive-sync.json). Integration/publication pending.
- **Learning dark-mode repair (Codex, explicit owner report, 2026-11-17):** 0.4.10 implemented locally on fix/learning-dark-mode. Landing dark mode carries into learning through a consumed one-use fragment; learning header has a localized toggle. No saved preferences; reload starts light/lesson1. 46 Node / 29 Python tests and Chromium layout checks pass; Source23f6d37 on PR #17 passed CI44123339528; stable Drive upload/download compare exactly (delivery/2026-11-17-learning-theme-drive-sync.json). Integration/publication pending.
- **Japanese answer audio repair (Codex, explicit owner report, 2026-11-17):** 0.4.9 in progress on fix/japanese-answer-audio; add all 510 missing Japanese target clips and enforce source+target coverage. Existing content, seven directions and 1,530 old recordings preserved. 43 Node / 29 Python tests, full Japanese browser decode/binding checks and independent review pass. Source 6913c37 on PR #14 passed CI 44118339756; stable Drive download exactly matches (delivery/2026-11-17-japanese-audio-drive-sync.json). Integration/publication pending.
- **Answer speakers (Codex, explicit owner request, 2026-11-17):** implemented locally in 0.4.8 on feat/answer-pronunciation; separate target-language speakers for all four options never grade, reshuffle or navigate. Existing LV/RU/EN recordings reused; Japanese audio unavailable and clearly disabled. 43 Node / 28 Python tests pass; Chromium target-audio/keyboard/mobile checks pass; source 00aa316 on PR #12, CI 44115225318 passed, stable Drive readback exactly matches (delivery/2026-11-17-answer-speakers-drive-sync.json). Integration/publication pending.
- **Autoplay/footer slice (Codex, 2026-11-17):** implemented on feat/current-prompt-autoplay-footer, review build 0.4.6. Current prompt automatically plays once on each appearance; replay survives blocked autoplay; source/footer links preserved. 38 Node and 23 Python tests pass; Chromium flow/playback verified in all six directions. Pushed on PR #8 (d59fabe); GitHub CI 44108161630 passed; stable Drive file uploaded and downloaded with exact byte equality (delivery/2026-11-17-autoplay-footer-drive-sync.json). Integration pending.
- **Practical-core revision (Codex, owner request, 2026-11-17):** review build 0.4.5 covers 510 items/51 blocks and 1,530 recordings; current-prompt-only speaker, zero saves and learning rules remain unchanged. Integration/device review pending.
- **Current-prompt speaker update (Codex, owner request, 2026-11-17):** 0.4.4 adds a localized speaker beside the current word/phrase; only that source-language prompt plays on request. Previous-answer replay and automatic answer sound are removed. Prepared in PR #7; integration/device review pending.
- **Audio slice (Codex, 2026-11-17):** all 500 questions have bundled LV/RU/EN pronunciation and replay in all six directions (0.4.3); English is generated locally with Flite SLT, avoiding the online synthesis blocker; see AUDIO_MODULES.md. Human pronunciation/device review remains pending.
- **Status:** PARTIAL — landing page and complete browser build integrated through PR #6; publication run 44053240327 blocked on owner enabling Settings → Pages → Source: GitHub Actions; hosted/device verification pending
- **Depends on:** L-001–L-003 for browser learning; owner explicitly requested the isolated static landing page ahead of those dependencies
- **Answer timing update authored by:** Codex at owner request — immediate feedback/answer lock, automatic transition after 500 ms, cancelled on restart/direction change; included in PR #6 test build
- **Landing-page slice authored by:** Codex · [source](discovery-preview/index.html) · [publication/verification notes](discovery-preview/LAUNCH.md)
- **Added by:** ChatGPT
- **Implemented by:** Not yet
- **Source-language UI update authored by:** Codex at owner request — LV interface for LV→RU/EN; RU interface for RU→LV/EN; EN interface for EN→LV/RU, including all controls, feedback/errors and lesson titles; review and device checks pending
- **Modularity update authored by:** Codex at owner request — catalog, concept/question/correct-answer IDs, per-block and per-language modules, source/runtime validators and unchanged-original-content regression; data-only extension is tested
- **Goal:** Minimal child-friendly learning screen, four reshuffled choices, clear feedback, optional re-playable pronunciation if supported, direct **Learn** action from a professional landing page; public GitHub Pages hosting.
- **Acceptance:** Both translation directions work; same tested lesson/engine behavior; browser stores **no** progress (including localStorage/cookies); refresh starts from lesson 1; no account, tracking or dead buttons. Test on mobile and desktop, including actual published URL. Do not display an invented Google Play link.

### L-005 — Build the Android app with zero saved learner state
- **Status:** TODO • **Depends on:** L-001–L-003
- **Added by:** ChatGPT
- **Implemented by:** Not yet
- **Owner scope update (2026-11-17, recorded by Codex):** Zero saves on every platform replaces the earlier highest-lesson record and backup/restore requirements. Stable task ID and original Added by attribution are retained.
- **Goal:** Google Play-appropriate Android application with the same course content and behavior; keep all learner state in memory only. No highest-lesson record, saved answers/preferences, Save/Restore controls, progress files or cloud storage.
- **Acceptance:** A new session/process always begins at lesson 1 with fresh counters. Verify no learner state is written to preferences, files, databases, backups or OS state-restoration. Process death/relaunch, activity recreation after process death, install/update and device backup restoration must not resume or recover learning progress. Course/audio assets remain available offline. Physical-device verification is required; Android is not implemented yet.

### L-006 — Build verification and safe delivery automation
- **Status:** PARTIAL — automated browser checks integrated; main CI run 44053240358 succeeded; cross-platform/release checks remain pending
- **Browser test-build code/content authored by:** Codex · [implementation and verification](BROWSER_TEST_BUILD.md)
- **Added by:** ChatGPT
- **Implemented by:** Not yet
- **Goal:** CI checks for content IDs, translation-option uniqueness, engine invariants and buildability, with release isolation; evidence logged per PR.
- **Acceptance:** A deliberately failing test blocks a change in a test run; browser and Android tests exercise the same conformance cases; no automatic Play release or unverified Pages publication; real small-screen and offline checks recorded.

### L-007 — Prepare and verify the first public release
- **Status:** TODO • **Depends on:** L-001–L-006, user approval
- **Added by:** ChatGPT
- **Implemented by:** Not yet
- **Goal:** Follow `RELEASE_CHECKLIST.md`: professional landing page, correct GitHub Pages Learn link, Android package and required Play Console assets/policies/testing.
- **Acceptance:** Tested website live; tested release build; actual Play listing is accessible before Play button goes live; privacy/storage claims truthful; version and changelog agree. **Owner handles Play Console account/payment/verification steps requiring their identity and explicitly approves publication.**

### L-008 — Select an explicit source-code/content license before describing this as open-source
- **Status:** TODO • **Depends on:** owner decision; required before license claims
- **Added by:** ChatGPT
- **Implemented by:** Not yet
- **Goal:** Explain suitable license choices for code and learning content; ask owner to select; only then add files and update public descriptions.
- **Acceptance:** Public description accurately matches the adopted license(s); no assumption that a public repository is freely reusable.

### L-009 — English → Japanese only
- **Status:** IN REVIEW — implemented/verified/pushed on PR #9, source d9044cd; GitHub CI 44109924376 passed. Review build 0.4.7 delivered through stable Drive with exact downloaded-byte equality; receipt delivery/2026-11-17-english-japanese-drive-sync.json. Integration pending
- **Added by:** Codex (explicit owner request, 2026-11-17)
- **Implemented by:** Codex (verified locally; integration pending)
- **Goal:** Add English → Japanese for the same 510 meanings, script-only answers (owner choice), English UI and existing English current-prompt audio. Exactly seven directions; preserve all original six directions and content/audio/bindings. No Japanese reverse or LV/RU pairings, accounts, tracking or saved preferences.
- **Verification:** 41 Node / 28 Python tests pass, including explicit allowlists, forbidden/forged session directions, full seven-direction completion, source-only UI/audio and target-first catalog order. Chromium traversed all 510 en-ja prompts at 320 px with English audio bindings, autoplay/cancellation, unchanged 499/500 ms timing, empty storage/cookies and reload reset. All 1,530 old clip hashes and all 510 old translations in each language unchanged. Independent code/content review issues resolved. Fluent human Japanese review, physical devices and full screen-reader audit remain pending.

### L-010 — Source-language reading guides in three directions
- **23 December review (codex)** · [Pronunciation proposals](review/BASIC_READINGS.md) cover the 183 missing Basic rows and three stale forms in the #65 audit. These are drafts for human review only. The older implementation and publication directions below remain superseded by the hold on #21. No integration or release is approved here.
- **Current next action after delivered L-018 (2026-11-24):** Reconcile held #21 against live0.5.6,preserve shared canonicalgoodbye, the report module/bindings,full correct playback+1000ms, mistake correction, focused100-item courses/original510/zero saves, apply greeting patch and new focused phrase/variant guide coverage. Read current checkpoint; do not blindly merge obsolete branch protocol/content. Verify then publish under standing owner authorization. Existing notes below are historical feature evidence, not current deployment claims.
- **Added by:** Codex (explicit owner request, 2026-11-17)
- **Implemented by:** Codex (local implementation; integration/review delivery tracked in the feature PR)
- **Status:** Implemented/verified/pushed on PR #21, source162e2ac, source CI44182744942 passed. Review build0.4.12 delivered in stable Drive with exact downloaded byte equality ([pinned Drive delivery receipt](https://github.com/janisp123/language-learning-app/blob/72e6ab4c106c6ee7c48703af025919c81d5c3b55/docs/delivery/2026-11-17-reading-guides-drive-sync.json)). Integration/publication and human pronunciation review remain pending; preserve this task until verified integration.
- **Scope:** lv-ru uses Latvian letters; ru-en uses Cyrillic; en-ja uses romaji below each kana with visible small-kana roles and contextual/grouped kanji readings. Exactly the existing seven selectable directions; other four unannotated. 510 guides per selected direction; separate modules keyed by original IDs.
- **Acceptance:** Full coverage/binding validation, exact original translations/recordings preserved, no grading from speakers, current full correct playback+1000ms and zero-saves unchanged; small/mobile/dark/keyboard checks. See [reading-guide modules in PR #21](https://github.com/janisp123/language-learning-app/blob/72e6ab4c106c6ee7c48703af025919c81d5c3b55/docs/READING_GUIDES.md), feature PR and current checkpoint for actual local/source/Drive/public status. Fluent human review and actual physical devices remain separate checks.

### L-011 — Audit common, natural beginner words and expressions across all languages
- **23 December review (codex)** · The [current course and conversation audit](../research/common-usage/2026-12-23-current/README.md) supersedes old usage counts. Review the eight priority decisions and speaking gaps before proposing a correction batch. No learner-facing change is included.
- **Latest shared-default implementation (codex,2026-11-24):** Owner-approved ten-cell batch delivered0.5.7 in PR47;F002/F003/F005/F006/F007 complete,F004 LV/RU complete but Japanese deferred. [Exact edits](../research/common-usage/2026-11-24-implementation-02.md) · [Verified live receipt](delivery/2026-11-24-polite-defaults-live.json).142 presentations,nine new recordings/one exact reuse;64 Node/43 Python,native playback and independent review passed. PR46 research merged;historical0.5.6 tables retained. PR43/21 remain held.
- **Latest implemented slice (codex,2026-11-24):** F001 shared canonicalgoodbye in all courses/Japanese explicitly approved;F014/F015 competing-choice fixes published0.5.6 in PR #44. [Implementation notes](../research/common-usage/2026-11-24-implementation-01.md) · [Live receipt](delivery/2026-11-24-first-audit-pause-live.json). Remaining audit findings are not automatically approved.
- **Resume priority:** Current task is the remaining audit implementation after live0.5.6. F001/F014/F015 are completed;review remaining safety/object/fluent decisions after the delivered ten-cell0.5.7 release before changing other wording. L-010 reading guides remains separate;L-001 is older architecture backlog.
- **Status:** PARTIAL — audit/reference library integrated by PR #26 at e72e032. First approved correction slice implemented/verified/pushed in PR #27 (head6640e58, merged0e81ad6), separate review0.4.13 delivered/downloaded byte-identical; Pages publication verified in0.4.13 and later0.5.0. Remaining audit proposals and fluent-human review pending; focused courses L-012 are delivered.
- **Added by:** Codex (explicit owner request, 2026-11-18)
- **Implemented by:** codex (editorial audit/library merged; first correction slice integrated by PR #27; remaining decisions/human review pending)
- **New owner-approved consistency rule (2026-11-24):** For the same meaning, use **one shared common polite-safe default** in Basic Kids, Basic Adults and Full. General goodbye is `uz redzēšanos / до свидания` rather than Basic `Uz tikšanos / До встречи`. Compare current `focus-s02` and `vocab-0002` and the 2026-11-24 focused-first audit; prioritize cross-preset mismatches. This is a research/owner-decision handoff only: **do not change app content, audio, code or deployment as part of L-011 without a separate explicitly authorized implementation**. The earlier L-010-current instruction is superseded by the checkpoint’s L-011 pointer; L-010 remains separate held work.
- **Problem:** Some existing translations can be technically correct yet less common, less natural or less suitable for a beginner than an everyday alternative. Dictionary correctness and passing technical tests alone do not establish that an item is a good teaching default.
- **Scope:** Audit all 510 words/expressions in every existing language pack (Latvian, Russian, English, Japanese), considering all seven current learning directions and their actual answer choices. This is broader than the saved Japanese-only editorial review. Reuse that review and verify its findings against current source; do not repeat completed checks without a reason.
- **Owner examples / desired defaults:** Japanese “hello” → こんにちは (konnichiwa); Russian “hello” → здравствуйте for the neutral/polite greeting. Check actual current entries first: an example may already be correct. Distinguish casual/familiar alternatives such as やあ or привет from neutral/polite stranger-facing defaults rather than declaring every alternative universally wrong.
- **Audit method:** Prefer common, practical, natural everyday beginner expressions for the intended meaning and situation. Compare alternatives using trustworthy learner materials/dictionaries and usage evidence where available; do not invent frequency rankings or blindly copy Duolingo. Check politeness/register, own/other-family wording, literal versus idiomatic phrasing, ambiguity and context-specific senses. Avoid replacing a correct common term simply because a synonym is also possible. Preserve meaning and familiar-word reuse.
- **Deliverable:** A reviewable list keyed by stable concept IDs with current wording, suggested alternative (if any), reason/context, supporting evidence and priority. Classify keep / clarify context or register / recommend replacement / ambiguous answer set. Identify questions with more than one defensible answer. Clearly state uncertainty and remaining fluent-human review needs.
- **Owner-requested reusable library (2026-11-23):** [Library](../library/README.md) and structured common-core entries hold practical phrases/words in LV/RU/EN/JA with situations, register, source scope and pending review status. Separate from active course modules; use existing research for expansion, checking only new/unresolved meanings. No automatic import or claim of universal frequency ranking.
- **Current deliverables:** [Full audit](../research/common-usage/README.md), per-language ID-specific findings and a 2,040-cell coverage matrix. Reference work is reviewable; no proposal is an implemented correction.
- **Existing evidence:** [Japanese usage audit and handoff](review/2026-11-18-japanese-usage-audit.md) on PR #21; its findings are model/editorial review, not full language certification. PR #21 remains on hold for language-quality concerns.
- **Boundaries:** Recording this task authorizes no immediate translation, prompt, ID, answer-binding, reading-guide, audio, scoring or publication change. After the audit, present proposed corrections for owner review. Any later authorized correction must synchronize affected text, reading guides and recordings, preserve other meanings/directions and ZERO saved learner state, and follow checked PR/source-before-Drive/readback rules.



### L-019 — Show remaining units and congratulate course completion
- **Status:** PARTIAL — PR50 merged/deployed 0.5.8 with automated DOM checks, but owner reports message not visible on mobile; 0.5.9 sticky-banner repair and required real browser test pending checked integration.
- **Added by:** chat
- **Requested by:** Owner
- **Implemented by:** Not yet
- **Goal:** After each successfully completed non-final lesson, display how many units remain until the end of the selected course. On completing the last lesson, show a clear, encouraging congratulations message on the existing finished screen with the total number of units completed.
- **Implementation:** Reuse existing `pending.lessonChanged` feedback and `pending.completed` / finished screen in `web/app.js`. Calculate remaining units as `course.lessons.length - pending.state.lessonIndex` on non-final transitions (next lesson index is zero-based). Keep next-lesson feedback visible and add the remaining count; for the final transition show congratulations and the selected course's completed total. Use localized LV/RU/EN text and number-neutral labels that remain grammatical for every count; update `content/ui-contract.json` and source language UI modules as necessary. Reuse existing finish controls, without extra dialogs, buttons, badges, reward sounds or persistence. No hardcoded counts (currently Basic Kids/Adults: 10 each, Full: 51).
- **Acceptance:** First and penultimate unit completion display 9/1 remaining in both Basic courses and 50/1 in Full; final completion shows congratulations and 10/51 units completed respectively. Wrong answers, third-mistake reset, restart and direction/preset changes must not display stale completion messages. Preserve ten consecutive correct answers, existing feedback/audio timing (actual correct playback plus 1000 ms), wrong-answer correction sequence, all content/recordings/options, report panel and zero saves. Verify all seven directions and three presets, locale contract, desktop/mobile/light/dark, keyboard/accessibility and generated standalone/Pages parity. Use checked PR and standing publication authorization; document results and archive task only after verified integration. L-011 remains the existing checkpoint pointer; this request is an isolated UI slice, not authorization to change audit findings or merge held reading guides.

### L-020 — Generate and verify offline HTML automatically in CI
- **Status:** PARTIAL — workflow/source/test migration committed on PR50; checks and release readback pending.
- **Added by:** chat
- **Requested by:** Owner (2026-11-25)
- **Implemented by:** Not yet (verification pending)
- **Acceptance:** A source-only change builds from a clean checkout, runs all Node/Python/protocol checks against fresh canonical output, verifies deterministic bytes, uploads a verified CI artifact, and publishes identical online/offline HTML only after successful main checks. Remove the generated 26 MB file from current tracking (historical commits unchanged); no manual generated-file edits or commits. Preserve content/audio/engine/privacy, public offline link and held PR boundaries. This supersedes the former committed-download parity rule.

## Out of scope for v1 (not backlog tasks)

Languages/directions beyond the approved Latvian/Russian/English set and English → Japanese, additional age-specific paths beyond the delivered Kids/Adults courses, user accounts, cloud sync, servers, leaderboards, monetization, AI tutors, advanced pronunciation scoring, Apple App Store. These need an explicit new owner decision, not automatic addition.

## Coordination with the questionnaire project

That project's existing TD is currently `docs/TD_LIST.md` in **another repository**. The separately discussed rename to `TD.question.md` is **not performed here**; when authorized, update that repository's references and preserve tasks/history. Never copy or edit its clinical content from this backlog.

## Standing execution authorization — 2026-11-23

Owner explicitly requested efficient checked implementation/merging/live publication rather than a separate preview. Kids/Adults0.5.0 and correction listening0.5.1 are delivered. Setup/dark default0.5.2 is delivered. Correct answer playback0.5.3 is delivered. Full correct playback plus2sec0.5.4 is delivered. Copy-only translation reports0.5.5 are delivered. First audit fixes and shorter pause0.5.6 are delivered. Current task isL-011 remaining audit implementation/decisions; preserve all delivered behavior and latest protocol. Do not repeat completed features or ask the same routine publication approval again.

- [ ] **Handwriting integration (owner 2026-12-30):** Listening/Writing toggle on EN→Japanese adults and EN→Russian kids, same canonical prompt IDs/order and volatile state, no new vocabulary. Shared trace renderer (one active symbol, forgiving ordered fill, explicit endpoint and auto-next), current word shown, previous/next within word (skipped symbols do not advance learning), actual whole-word recording preserved. Derived KanjiVG stroke dataset separate CC BY-SA3.0; original Cyrillic guides separate. Contextual/letter-name clips use owner-approved exact static recordings with documented provenance; local voice fallback honest. Both mapped courses, actual integrated mobile/offline proof and separate release review required. Other directions remain disabled; no changes to listening content or target RU/JA recordings; owner-approved English voice update below.

- [ ] Writing audio candidate: exact 119 Japanese and 32 Russian Google Translate/gTTS-compatible static clips, all manifest checksums verified. Owner selected Google Japanese over VOICEVOX Nemo by listening to the same six readings; six exact sample files reused, 113 requested once, all119 actually decoded/non-silent; original Japanese/Russian full-word listening recordings unchanged. Owner rejected prior eSpeak/Piper voice; none included. Google endpoint undocumented and no blanket redistribution rights claimed; private review and publication decision separate. No generated full-word substitutions. Both course data and exact contextual audio manifests are required for active release.

- [ ] Owner-selected all-Google active voices: English 121 unique emitted prompt IDs/texts (59 legacy/62 focused) originally Flite, all replaced with static Google voice per explicit owner decision. No exact registered Google EN matches existed; 121 requests once, every MP3 decoded non-silent with verified hash, 1,305,792B. Japanese writing 119 accepted Google clips verified 728,832B. RU114/JA114 target word audio and RU32 writing unchanged. Exact content/order/learning behavior and archived recordings preserved. Combined artifact parity and representative UI audio verification pending; no public publication yet.

- [ ] **Conversation sentence-builder tile pronunciation (owner 2026-12-30):** both existing active courses, 100 exact unique selectable tile texts including distractors (RU56, JA44), 15 existing Google recordings reused and 85 new static clips generated once (RU49/JA36). Japanese reading concatenation checked against existing canonical full-sentence readings; no new vocabulary/modes, original quiz/writing/recordings unchanged. Tap selects and plays own clip, existing undo/hint/compare retained, audio stops at undo/compare/dialog close. Exact hosted/portable parity; all 100 clips decoded non-silent; actual offline mobile RU three-tile and JA one-tile proof passed. Original all-audio fixture baseline retained for every prior file; updated one aggregate to include new assets. Source review/deployment pending; no public change or paid services.
