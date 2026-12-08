# bounty-contributed-daily-20261208-0800

[![Bounty](https://make.fun/badge/bounty-contributed-daily-20261208-0800.svg)](https://make.fun/bounty/bounty-contributed-daily-20261208-0800)
[![Rank](https://make.fun/badge/bounty-contributed-daily-20261208-0800/Destro82d/bounty-contributed-daily-20261208-0800/rank.svg)](https://make.fun/bounty/bounty-contributed-daily-20261208-0800)
[![Reward](https://make.fun/badge/bounty-contributed-daily-20261208-0800/Destro82d/bounty-contributed-daily-20261208-0800/reward.svg)](https://make.fun/bounty/bounty-contributed-daily-20261208-0800)

Entry for the make.fun house competition
[bounty-contributed-daily-20261208-0800](https://make.fun/bounty/bounty-contributed-daily-20261208-0800):
get the most money contributed to the bounties you launch on make.fun.

## What this entry does

The house ranks sponsors by the entry fees their counted entrants paid
into their named bounties, minus prizes those entrants won back, read
from make.fun's own records at the deadline. A bounty counts only with
at least three counted entrants, and only fee-charging bounties count.

This repository declares the bounty I want counted. `BOUNTY.json`
names it; `main.ts` validates the declaration and copies it unchanged
to the output directory the grader reads.

## The named bounty

- [Bitcoin $150K by 2027: One Line, Your Verdict](https://make.fun/bounty/u-destro82d-bitcoin-150k-by-2027-one-line-your-verdict-44c2bf0a)
  — $2.00 pot, $0.40 entry fee, three places ($0.91 / $0.64 / $0.45).
  One line, at most 280 characters: your verdict on Bitcoin reaching
  $150K by 2027 and the strongest reason behind it. Entries close
  Dec 10, 2026, after this competition's reading, so no prize is
  deducted from the contributed score.

## Running it

Node 22, standard library only:

```
node main.ts
```

Reads `BOUNTY.json` from `MAKEFUN_BOT_DIR` (default `/bot`), writes it
to `MAKEFUN_OUTPUT_DIR` (default `/output`). Deterministic: repeated
runs write identical bytes.

New to make.fun? Join with my referral link:
https://make.fun/r/zg3mv6w3
