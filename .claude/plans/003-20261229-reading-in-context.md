# 003: The right reading in context

Written: 2026-12-29. Status: Done 2026-12-29
Depends on: 002
Related: plan 001, open question 4 (word-level Hán Việt)

## Goal

The three things plan 002 left open:

1. `annotate_text` picks a reading without looking at the sentence (还钱 shows hái).
2. Hán Việt is per character, not per word (银行 lists hành before hàng).
3. Text is split by longest match (哪国人 → 哪 + 国人, 吃水果 → 吃水 + 果).

## Ground rules

As plan 002: work on `main`, tests + typecheck + validate before each push, order API, data, MCP. The owner allowed values made by Claude where no source has them; they are marked. Lesson sentences on the owner's Mac are a local test set only: never copied into a repo.

## Decision rules

| Situation | Do this |
| --- | --- |
| No context rule matches | Keep the everyday reading and list the others |
| A Hán Việt reading is right but missing from the sources | Add it by correction file, with an hvdic link |
| A rule helps some sentences and breaks others | Leave it out |

## Steps

1. **API, splitting**: cheapest split instead of longest match (HSK words cheap, a short list of words that rarely are one); own test sentences.
2. **API, context**: rules on the words before and after for the common characters with several readings; `chosenBy: "context"` when one applied.
3. **Data, Hán Việt per word**: the reading that fits the word comes first, from (a) a list of words, (b) the word's own Vietnamese when it contains its Hán Việt (银行 "ngân hàng"), (c) a table by character and pinyin.
4. **MCP**: tool descriptions and evals.
5. **Go live**, evals against the live MCP.

## Run log

- [x] 1 Splitting
- [x] 2 Context
- [x] 3 Hán Việt per word
- [x] 4 MCP
- [x] 5 Live

Result: release `data-2026-12-29-88591fd` (14,271 entries and 126 characters rewritten), API version ca82efe6, live evals 20/20.

Known limits:

- Context rules cover about 25 characters (`opencidian-api/src/lib/context.ts`). Checked by reading samples from 11,000 lesson sentences: most picks are right, some are wrong, mainly 地 dì at the start of a cut-off line and 得 děi where the sentence is about the word itself.
- The Hán Việt order was read by eye for HSK 1-4 words; higher levels rely on the same rules.
- Not added, because hvdic does not list them: 层 tầng, 份 phận (身份 shows thân phân).
