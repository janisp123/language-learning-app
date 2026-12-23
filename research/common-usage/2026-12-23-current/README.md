# Can the learner use the words in a conversation?

L-011 editorial review of [main after #64](https://github.com/janisp123/language-learning-app/tree/d2b4bd8f0500b627affcbca018b0c8c0380f57d4) · 23 December 2026 · codex

The Russian course already connects introductions, asking for things, times and play. Its highest-value missing exchange is telling a trusted adult that the child is lost. Japanese teaches useful short reactions between friends. Its last two quizzes teach shopping and transport, yet their speaking scenes practise warnings and meeting a friend. Keep the informal dialogue and add a checkout and a ticket counter exchange.

These are editorial proposals for owner and fluent-speaker review. No course, audio, guide, grading, UI or learner-state change is part of this audit. The holds on #43, #21 and the Japanese part of F004 remain in force.

## Where the 100 questions lead

[Sentence coverage](sentence-coverage.csv) maps all 200 graded slots to a model line or a gap. Each of the two packs has ten scenes. Each scene has two model lines, two guided constructions and two recall lines. There are also open challenges. A learner can use another natural construction or word order.

| Course | Direct | Related | Gap |
| --- | ---: | ---: | ---: |
| Kids, English to Russian | 47 | 9 | 44 |
| Adults, English to Japanese | 12 | 11 | 77 |

These are manual judgements about **graded concepts used in the 60 written target lines per course**. A row links to one example, even if a concept recurs. A single line can cover several concepts. The sample reference 6.3 means scene 6, third line. Direct allows ordinary inflection, contextual shortening or extra detail, such as один → одно яблоко, schoolbag → рюкзак in the school scene, or 三 → 三時. Related means a different formality level, sense or speech act, such as reassuring a friend versus greeting someone, or pointing right versus turning right. A gap means no useful explicit model for that goal in the six-line sets across all ten scenes. An open challenge, cue, tip, similar character or unrelated occurrence alone does not count. The numbers measure overlap only. An original exchange can teach a lot of useful speech outside the quiz.

### Discussion / not approved

| Priority | What to keep | Next speaking check and model |
| --- | --- | --- |
| 1 · RU 8 | Explaining illness and requesting a doctor | Rehearse finding a trusted adult. «Извините, я не могу найти дорогу. Вы можете мне помочь?» Then «Мне нужно позвонить маме». Separately practise refusing an unwanted action with «Прекратите, пожалуйста. Я этого не хочу». Avoid asking for a real name, address or phone number. |
| 1 · JA 9–10 | The warning and meeting scenes reuse verbs naturally | At checkout ask «これはいくらですか。カードで払えますか。» Then move to a station and ask «切符はどこで買えますか。» Answer «あそこで買えます。» Swap the destination or payment method on the next attempt. This connects 駅, 切符 and カード to a conversation. |
| 2 · JA 1–3 | もう大丈夫？, 言ってる, 一緒に行かない？ sound conversational among friends | Introduce a character with «こんにちは。アンナです。ラトビアから来ました。» Contrast «もう一回言って» with the quiz's polite «もう一度お願いします». Distinguish checking after a fall from 元気ですか. Keep the deferred name question unchanged. |
| 2 · JA 4–7 | People use いる, things use ある in scene 5. Scene 6 contrasts 待って and 待ってください | Link numbers to requests with «お茶を一つください» and «二つください». Teach the counter readings explicitly. Bridge 今日 to the final challenge with «今日、三時に駅で会おう». Current line 10.6 models tomorrow. |
| 2 · JA 8–9 | 何か and 何も with a negative verb in scene 8 | Recognize the difference between «誰か、助けて！» in danger and «ちょっと手伝ってもらえますか» for practical help. Avoid using a warning as the polite request. |
| 2 · RU 1–4 | Classmate ты and teacher вы, then changing a request from water to an apple | Ask a classmate «Откуда ты?» and answer «Я из Латвии». At lunch ask «Хочешь ещё?» and answer «Нет, спасибо. Хватит». Change the answer to «Да, ещё, пожалуйста». |
| 2 · RU 5–7 | Counting apples with яблоко, яблока and яблок, then agreeing on a time | Contrast motion «Иди направо» with position «Школа справа». Change the meeting time to seven or eight and ask «Который час?» separately. |
| 2 · RU 9–10 | мой рюкзак vs моя ручка, joining a game and asking a friend to wait | Ask «Можно взять ручку на время?» and answer «Да, конечно». Then practise both turns with «Сейчас моя очередь. Потом твоя». |

For a transfer check, hide the screen and switch roles. Can a child ask a teacher for help, replace Mum with Dad and say where the book is? Can an adult catch a casual invitation at normal speed and make a polite request at the station? Accept a natural equivalent. No child testing, listening-frequency estimate, pronunciation score or fluent-human sign-off is claimed. [Scene sources, teaching approach and limits](../../../docs/SENTENCES.md).

## Decisions for the graded course

[Concepts](concepts.csv) contains all 577 stable IDs, four current forms, presets, question IDs, actual correct and distractor use counts, decision, priority and context. Of these, 522 stand as written, 45 have lower-priority review notes, eight require a priority decision, one has a deferred Japanese decision and one is retired. The meaning and F numbers carry forward the [pinned prior findings and evidence](https://github.com/janisp123/language-learning-app/blob/b04732fea576b8c7e65536913ce6b75c98bcb3be/research/common-usage/2026-11-24-directed/findings.csv). Current forms and uses come from main. Keep means there is no new reason to edit that entry.

The order below puts safety first, then a possibly unfair answer set, object mismatches and lesson aims. Counts refer to distinct affected quiz presentations across the three presets and seven directions. They include distractors and are scoped to the indicated change.

| Rank | Decision | Recommendation and scope |
| --- | --- | --- |
| 1 | F010 · focus-s72 | Use **Stop doing that!** for action cessation, preserving motion stop at vocab-0032. Compare やめてください with 止まって. Changing English touches 16 presentations. [Stop senses](https://dictionary.cambridge.org/dictionary/english/stop). |
| 2 | F011 · focus-s75 | Prefer **I am injured** and У меня травма for an existing injury. Keep pain at vocab-0085 and feeling unwell at focus-s76 separate. Check whether Es savainojos and けがをしました communicate the intended event or ongoing condition. English alone touches 14. [Hurt senses](https://dictionary.cambridge.org/dictionary/english/hurt). |
| 3 | F013 · vocab-0083 | Choose the emergency incident noun **ugunsgrēks / пожар / a fire / 火事**. Existing LV uguns and RU огонь can suggest flame. The first three changes touch 25. A shouted warning would be a different teaching objective. [MLVV](https://mlvv.tezaurs.lv/ugunsgr%C4%93ks%3A1), [Gramota](https://gramota.ru/meta/pozhar), [Irodori lesson 12](https://www.irodori.jpf.go.jp/assets/data/pre-intermediate/pdf/ZZ_L12.pdf#page=13). |
| 4 | F016 · vocab-0432 | In basic-44-prompt-02, **to look at** and **to watch** can both fit an unspecified visual action. The 0433 alternative appears beside 0432 in all seven directions. Test replacing only that distractor with 0440, to pay. Replacing 0433 in memory left four distinct labels and no repeated-cue conflicts across all seven directions. The other IDs are 0432, 0435 and 0437. Keep translations for now. Ask fluent reviewers to contrast 目を向ける, 観る and everyday 見て in JA scene 6. [Look and watch](https://dictionary.cambridge.org/grammar/british-grammar/watch). |
| 5 | F008 · focus-k20 | Pick the school backpack scenario with vocab-0391. Match the noun and the lost-bag sentence. A generic bag, a backpack and a schoolbag need different context. Retain the natural shorter рюкзак in the school scenes. Check LV skolas soma and JA 通学かばん in context. LV, RU and JA changes to k20 alone would touch 47. [Schoolbag](https://dictionary.cambridge.org/dictionary/english/schoolbag). |
| 6 | F009 · focus-a03 | Prefer **カード** in the payment setting, as in vocab-0280 and focus-a13. クレジットカード excludes debit. Japanese touches eight. [Payment cards](https://dictionary.cambridge.org/dictionary/english/card?topic=payment-methods). |
| 7 | F017 · vocab-0098 | Keep Full block 10 short. Compare **How much?** to the isolated “what price”, then use the existing complete shop question at focus-a11. Check the nearby quantity question 0097 in each direction before approval. English alone touches 11. |
| 8 | F018 · vocab-0158 | Keep the adjective objective separate for now. Russian испытывающий жажду is awkward for a child asking for a drink. Use the existing Я хочу пить at focus-s38 for that situation. Ask a fluent reviewer whether the standalone adjective remains useful. Changing RU alone touches ten. |

Review F012, focus-s74, alongside the Russian help scene. Test whether a stranger understands «Я не могу найти дорогу» or «Es nevaru atrast ceļu» without the destination. Retain the gender-neutral phrases pending that check. Other useful distinctions include describing one's own family versus addressing a parent, cooked versus uncooked rice, and hot objects versus hot weather. For the English object labels, frying pan at 0210 and paintbrush at 0398 are more specific. These lower-priority cases are searchable in the concepts table.

## Answer fairness and previous fixes

The script recreates 100 Kids, 100 Adults and 510 Full presentations in each of seven directions. This gives 4,970 presentations and 19,880 options. Sharing 80 Basic prompts produces 630 distinct question IDs and 4,410 direction/question pairs. Of 510 Full and 67 focused concepts, only focus-s02 is unused. All 2,308 manifest labels match their current text. The check does not audition recordings.

The earlier audit differs on 190 presentations. Grouping by the first applicable cause counts 56 with the retired farewell, 14 other choice-ID repairs at F014 and F015, and 120 remaining text-only changes. Ten approved form changes are present, including polite LV/RU introductions and ありがとうございます. Some wording changes affect rows already counted under farewell. Preserve здравствуйте and こんにちは as the neutral greetings and the approved shared goodbye at vocab-0002.

No question offers another answer already accepted for its normalized cue in that direction. There are ten direction/cue combinations worth checking across different questions. English help and stop each recur across three directions, Latvian šis across two and Russian извините across two. Some are punctuation or register effects. Normalizing case, punctuation and spaces cannot judge semantic overlap such as F016 or the same Japanese pronunciation written as 分かりません and わかりません. The latter two forms currently stay apart as options.

## Reading and pronunciation review

[Guide gaps](guide-gaps.csv) lists every stale or missing direction and ID. Of 153 modules in [held #21](https://github.com/janisp123/language-learning-app/tree/72e6ab4c106c6ee7c48703af025919c81d5c3b55/content/readings), 1,527 of 1,530 entries reconstruct and match today's target text. Matching spelling gives no assurance of accurate pronunciation.

| Direction | Matching / required | Stale | Missing |
| --- | ---: | --- | ---: |
| lv-ru, Latvian letters | 509 / 571 | 0005 извини → извините | 61 |
| ru-en, Cyrillic | 510 / 571 | None | 61 |
| en-ja, romaji | 508 / 571 | 0001 やあ → こんにちは and 0004 ありがとう → ありがとうございます | 61 |

The three stale targets occur 12 times each. The 61 missing IDs per direction account for 402 appearances per direction. In total 186 guide entries across 1,242 option appearances need work. Include the direction-specific s18/s19 pairs, respectively ru/lv, en/ru and ja/en. Check stress and softness with a Latvian-speaking learner of Russian, English sounds that lack a Cyrillic equivalent, and Japanese small kana, long vowels, counters and particles. In こんにちは, the last は sounds like wa. The 60 Japanese sentence answers already have kana readings. Those cover a separate activity. The Russian sentence pack has no written reading line. Leave all four other quiz directions unannotated.

## Reproduce the checks

From the repository root, run the following against the audited app revision with this audit PR applied. The comparison flags accept read-only local checkouts. Use [the exact #43 tree](https://github.com/janisp123/language-learning-app/tree/b04732fea576b8c7e65536913ce6b75c98bcb3be) and the #21 tree linked above. No prior branch is required for the first two commands.

```sh
python tools/audit_courses.py
npm test
python tools/audit_courses.py --rows \
  --prior ../review43/research/common-usage/2026-11-24-directed \
  --readings ../review21/content/readings > current-audit.json
python -m unittest discover -s tests -p 'test_audit_courses.py'
```

The runtime test checks every projected prompt, keyed answer and option against the built quiz with shuffled choices. The comparison checks the historical CSV row coverage and segment reconstruction. The editorial tables are dated snapshots. Any later wording change needs its own approval, checks of all affected prompts and distractors, aligned readings and recordings, and the normal release review. This review requires no deployment.
