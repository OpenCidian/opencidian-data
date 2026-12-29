# 002: The right reading first

Written: 2026-12-29. Status: Done 2026-12-29
Depends on: none
Related: plan 001 (closed; its open item "word frequency" stays open)

## Goal

Common words must come back with their everyday reading and meaning. Found on the live MCP, 2026-12-29:

1. `annotate_text` gives 高, 还, 钱 as surnames: 268 HSK words pick a proper noun over an ordinary reading (41 at HSK 1).
2. `get_character` misses readings (行 without háng, 觉 without jiào): 1,411 characters, 124 at HSK 1-3.
3. Meaning search ignores the HSK level: 觉得 is 11th for "cảm thấy", 食用 comes before 吃 for "to eat", 吃饭 isn't in the top 6 for "ăn cơm".
4. The evals only check that a word appears somewhere, so they passed with all of this.
5. About 60 HSK characters have no Hán Việt; 72 HSK entries have no Vietnamese.
6. `suggest_correction` accepts a `word` with no Chinese character (junk issues #2 and #3).

## Owner decisions (2026-12-29)

- "plan, then fix": this plan is written, then run in the same session.
- Push to main and deploy all three once every test passes.
- Hán Việt gaps: hvdic.thivien.net, one link per character; skip what it doesn't have.
- Vietnamese gaps with nothing to reuse: AI translation of the CC-CEDICT English, as correction files that say so, listed for review.

## Ground rules

- Work on `main` in the three repos; files staged by path; commits per step; verify = tests + typecheck (+ `npm run validate` in data).
- Deploy order: API (works with old and new data), data release, MCP. Nothing goes live with a failing check.
- Every command has a time limit.

## Pre-flight (the only place to stop)

Uncommitted changes in a file this plan edits, or a failing baseline.

## Decision rules

| Situation | Do this |
| --- | --- |
| A check fails and has no clean fix | Revert that change, record it |
| Two same-sound entries, no data to rank them (后 "after" / "empress") | Keep the order, return the others too, record it |
| hvdic lacks a character or is down | Leave it empty, record it |
| Two entries share the spelling but differ in meaning (糖/醣) | Never copy the Vietnamese across |
| A finding outside this plan | Record it as left for the owner |

## Steps

1. **API**: order readings by proper noun last, then HSK, then the character's main pinyin; `annotate` returns `others` (id, pinyin, meanings); meaning search scores by exact sense, HSK level and position of the sense; a correction needs a Chinese character. Tests first.
2. **Data build**: a proper noun has no HSK level when an ordinary reading of the same word has it; characters get every CC-CEDICT reading (`pinyin.extra` marks them), ordered by Unihan kHanyuPinlu; "variant of" entries take the main entry's Vietnamese (`vi.via`).
3. **Corrections**: Hán Việt from hvdic; Vietnamese for the HSK entries left; "ăn cơm" on 吃饭.
4. **MCP**: tool descriptions, the `word` check, evals that check the chosen reading and the rank.
5. **Go live**: API deploy, data push (release + sync), MCP push; evals against the live MCP; close issues #2 and #3.

## Run log

- [x] 1 API
- [x] 2 Data build
- [x] 3 Corrections
- [x] 4 MCP
- [x] 5 Live: API d0b19298, release data-2026-12-29-0acde5e (1,644 entries, 1,864 characters written), MCP deployed; live evals 16/16; issues #2 and #3 closed

Added during the run:

- Two-character words had the same fault (东西 "east and west", 告诉 "to sue", 结果 "to bear fruit"), and same-sound words too (后 "empress"). Owner, mid-run: "u can even give data yourself, not required to rely on other sources". So the everyday reading is chosen by hand where no source ranks it: `NOT_THE_HSK_READING` and `MAIN_READING` in `scripts/lib/hsk.ts`.
- Meaning search ignored tone marks ("bạn" gave 桌子 "bàn"): senses that match as typed now come first.
- A character's rare readings (那 nuó) no longer carry the HSK level.

Left for the owner:

- Review the 21 AI translations in `corrections/vi/` (evidence starts "AI translation") and "ăn cơm" on 吃饭.
- `annotate_text` doesn't read the sentence: 还钱 still shows hái first, with huán in `others`.
- Hán Việt is per character, not per word (银行 lists hành before hàng): plan 001's open question 4.
- 哪国人 still splits 哪 + 国人: needs word frequencies.
