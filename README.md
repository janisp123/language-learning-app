# Language Learning App

**[Try the app](https://janisp123.github.io/language-learning-app/learn/)** · [Project website](https://janisp123.github.io/language-learning-app/)

Three active directions share one practical Basic 108 curriculum: English to Russian, English to Japanese, and Russian to English. The same 108 concepts and order apply to all three. The new everyday phrases are included near the start of the normal course; all earlier words remain. Older course definitions and recordings remain archived. Free to try in a browser, with pronunciation and no account or installation.

**Source review build 0.7.4 (candidate).** Publication is verified separately. The hosted app loads each pronunciation clip when it plays. The standalone download still contains the course and audio for offline use. [Verified release and remaining review work](docs/WORK_CHECKPOINT.md).

I'm Janis. I wanted a simple way to practise useful everyday words and phrases, and a chance to see how far an idea could go with AI assistance. I use ChatGPT and Codex to help turn requirements into code, tests and working applications. This is a hobby project: I enjoy experimenting, checking the results and learning as I build.

![The live learning app in English, with an English prompt, four Russian answers and separate pronunciation buttons](docs/images/learning-current.png)

## Try a conversation

Choose **English → Russian**, **English → Japanese**, or **Russian → English**, then open everyday sentence practice. The same 60 daily sentences in ten ordered scenes are used for each direction: meeting someone, asking for help, counting, directions, and school. Japanese is displayed in hiragana first. The former direction-specific scenes remain archived.

Each of the ten conversations gives you a model, two lines to assemble and two more to say from memory. Say your answer before revealing the example. There can be several good ways to say the same thing. Try answering the other speaker, then switch roles. The app does not record you. Every model and example line has its own recorded Google pronunciation; no local voice is required for the active conversations. The original quizzes keep their recorded audio.

## What works today

- Three selectable learning directions share 108 items in eleven short lessons, beginning with yes, no, Help!, to eat, to drink, pain, I am lost, money, here and there. The final lesson has eight prompts.
- The former Full 510-item bank and the superseded curriculum remains in source/history, not normal selection, publication or routine updates. Stable IDs and existing recordings are unchanged.
- Prompts and interface follow the course source language. Japanese beginner answers and conversation practice display hiragana first, including deliberate beginner hiragana spellings of loanwords; original Japanese spelling and recorded pronunciation remain preserved.
- Recorded pronunciation for every item and answer choice in both directions. The current prompt attempts playback automatically; its speaker replays it if autoplay is blocked. Each answer has its own speaker, which plays without submitting an answer.
- Listening / Writing toggle for both active directions: trace one symbol at a time in the same lesson order, with recorded whole-word audio, contextual Japanese readings and Russian letter names. A separate Learn alphabet mode practises the full Russian alphabet in upper/lowercase, or basic Japanese hiragana. It does not change quiz scoring or progress. No saved learning state.
- A responsive browser interface with light/dark mode. The project website has EN/RU/LV reading controls; the learning interface follows the source language.
- Offline practice after downloading the self-contained HTML. No accounts, ads or tracking in the app.

**Zero saved learner progress:** answers, counters and preferences stay in current page memory. Every reload or fresh session starts at lesson 1. There are no progress files, saved records or daily streaks. The website and app start in dark mode on every fresh load. A manual light-mode choice carries into learning for that visit only; it is never saved.

**Still a review build:** fluent human translation/pronunciation review, physical-device testing and a full accessibility review remain pending. Android and Google Play delivery are not implemented. Working browser features do not mean the course has been independently reviewed.

## How practice works

Choose any Basic 108 direction and start. Select answer text to submit it, or tap any speaker just to listen. Use the flag beside a question to propose a question/answer correction and copy its exact text, course/direction and stable IDs for review. Nothing is submitted automatically or saved; clipboard failure offers selectable text. Choices reshuffle each time a prompt appears. Feedback is immediate. Correct selections play their pronunciation fully, then wait one more second before advancing. Playback timing follows the actual recording, so longer phrases get enough time. After a mistake, the current question and correct answer play in sequence three times before the app automatically steps back; no retry button is needed. If playback fails, the correct text/error is shown and navigation recovers automatically.

Ten consecutive correct answers complete a lesson. A wrong answer steps back one prompt and resets the consecutive run. The third mistake within the same lesson restarts at lesson 1 after the three correction pairs, even if correct answers came between mistakes. Completing a lesson or restarting clears that lesson's mistake counter.

Speaking practice shows the selected target-language word. A correct recognition at or above the configurable confidence threshold reveals and plays the existing source-language meaning before moving on. Recognition confidence is not a pronunciation score. If the meaning audio cannot play, Continue moves forward only after an explicit tap.

## Use it offline

[Download the portable HTML](https://janisp123.github.io/language-learning-app/language-learning-test.html), save it with the `.html` extension and open the saved file in a browser. Listening and handwriting need no server or network after download; course and audio are bundled. Speaking requires a compatible browser, microphone permission and an installed on-device recognition language pack; downloaded files may restrict microphone access. If on-device recognition is unavailable, you may explicitly opt into the browser speech service, which may send voice to its provider. The app does not save voice, transcripts or learner progress.

The verified portable HTML is also available as the `language-learning-test` artifact from a successful [Browser test build checks run](https://github.com/janisp123/language-learning-app/actions/workflows/browser-checks.yml). Generated HTML is not committed to the repository. Local HTML handling varies by phone; physical-device verification remains pending.

## Source and checks

The app uses plain JavaScript, HTML and CSS, JSON course modules, Python packaging, Node/Python tests and GitHub Actions. There is no framework or runtime dependency installation. ChatGPT and Codex assist with implementation and documentation; the source and verification records remain inspectable.

```sh
npm test
python -m unittest discover -s tests -p 'test_*.py' -v
python tools/build_browser.py
```

Requires Node 24+ and Python 3.12+. The default build and audit include only the three active selections; explicit `--archive-review` generates a nonpublished read-only historical regression fixture. Only active clips can be authored with the existing audio generator. `npm test` first generates `dist/language-learning-test.html` from canonical sources. CI checks that a second build is identical and uploads the verified artifact. The separately approved Pages workflow publishes the hosted app with on-demand audio and checks that the standalone download matches the tested offline build byte for byte.

| Area | Source |
|---|---|
| Course | `content/` for the original bank; `content/focused/` for shared focused-course selections and new-only meanings/translations |
| Learning rules | `core/`: platform-independent learning behavior |
| Browser interface | `web/`: template, styles, audio and event handling |
| Packaging and checks | `tools/` and `tests/` |
| Website | `docs/discovery-preview/index.html`, staged by the existing Pages workflow |

## Contributing and project records

Start with [contribution guidance](CONTRIBUTING.md) and [AGENTS.md](AGENTS.md). Project feedback: [janis@paegle.dev](mailto:janis@paegle.dev). Helpful feedback includes unclear wording, audio issues and reproducible browser problems; use synthetic examples and never include personal learner information.

- [Testing guide and verification limits](docs/BROWSER_TEST_BUILD.md)
- [Common words and phrases reference library](library/README.md) · [Common-usage audit and proposed corrections](research/common-usage/README.md) (reference/review only)
- [Content module guide](docs/CONTENT_MODULES.md) · [Current curriculum](docs/VOCABULARY_500.md) · [Audio boundaries](docs/AUDIO_MODULES.md)
- [Architecture](docs/ARCHITECTURE.md) · [Release checklist](docs/RELEASE_CHECKLIST.md) · [Publication instructions](docs/discovery-preview/LAUNCH.md)
- [Active tasks](docs/TD_LIST.md) · [Current checkpoint](docs/WORK_CHECKPOINT.md) · [Change history](docs/CHANGELOG.md)

New content must preserve stable concept/question/correct-answer IDs. Changes to existing translations, distractors or recordings require specific owner approval, synchronized dependent assets and explicit regression exceptions; unrelated content stays unchanged. Directions use an explicit allowlist; adding a language does not authorize every possible pairing. The earlier 100-item draft remains in `archive/course-0.3/`. Android proposal PR #3 is historical and needs reconciliation with the zero-saves rule before use.

No final brand name or source-code/content license has been selected. Public visibility does not grant a reuse license.

More of my experiments: [GitHub profile](https://github.com/janisp123) · [Mental-health questionnaire](https://github.com/janisp123/mental-health-questionnaire), a separate appointment-preparation project with its own safety and privacy requirements.
