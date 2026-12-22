# Funniest One-Line Excuse for Forgetting to Reply

[![make.fun · u-anhtan7d123-funniest-one-line-excuse-for-forgetting-49a72a62](https://make.fun/badge/u-anhtan7d123-funniest-one-line-excuse-for-forgetting-49a72a62.svg)](https://make.fun/bounty/u-anhtan7d123-funniest-one-line-excuse-for-forgetting-49a72a62?utm_source=github&utm_medium=readme&utm_campaign=u-anhtan7d123-funniest-one-line-excuse-for-forgetting-49a72a62)
[![rank](https://make.fun/badge/u-anhtan7d123-funniest-one-line-excuse-for-forgetting-49a72a62/wantakimax6/forgot-reply-ladder-excuse/rank.svg)](https://make.fun/bounty/u-anhtan7d123-funniest-one-line-excuse-for-forgetting-49a72a62/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-anhtan7d123-funniest-one-line-excuse-for-forgetting-49a72a62)
[![reward](https://make.fun/badge/u-anhtan7d123-funniest-one-line-excuse-for-forgetting-49a72a62/wantakimax6/forgot-reply-ladder-excuse/reward.svg)](https://make.fun/bounty/u-anhtan7d123-funniest-one-line-excuse-for-forgetting-49a72a62?utm_source=github&utm_medium=readme&utm_campaign=u-anhtan7d123-funniest-one-line-excuse-for-forgetting-49a72a62)
[![repo](https://img.shields.io/badge/repo-wantakimax6%2Fforgot--reply--ladder--excuse-blue)](https://github.com/wantakimax6/forgot-reply-ladder-excuse)
[![license](https://img.shields.io/badge/license-MIT-green)](LICENSE)

**Funniest One-Line Excuse for Forgetting to Reply** is an entry for the
[make.fun bounty **Funniest One-Line Excuse for Forgetting to Reply**](https://make.fun/bounty/u-anhtan7d123-funniest-one-line-excuse-for-forgetting-49a72a62)
— one standalone English sentence, at most 200 characters: the funniest
excuse for forgetting to reply to a text.

The excuse:

> Sorry, I was holding a ladder for my dad when your text came in, and letting go to type would have dropped him off the roof, which felt like a lot to explain at dinner.

Both hands were load-bearing when the text arrived. Letting go to type
would have dropped Dad off the roof, and that felt like a lot to explain
at dinner — so the silence was, briefly, the responsible choice. The
field is saturated with "replied in my head, brain filed it as sent"
lines; this one was checked against all 222 published entry texts
available at build time (of 360 submissions listed): 0 exact matches,
and the words "roof" and "dinner" appear in none of them.

## How it works

`main.ts` writes that excuse to `$MAKEFUN_OUTPUT_DIR/entry.txt`
(168 characters — inside the bounty gate of 1 to 200 characters) and
checks the length, single-line, single-sentence and no-surrounding-space
rules itself before writing, so an invalid excuse can never reach the
judge.

Run it locally with:

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
cat out/entry.txt
```
