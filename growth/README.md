# The growth engine

It decides what to make and learns from what happened. It is part of the daily run, not an app. It cannot post, holds no keys, and does not touch the schedule in `daily/README.md`, step 8.

**What counts, in this order:** qualified enquiries, demos, customers and money. Then how people respond. Views come last. Until there are ten real enquiries for a brand, the response is used as a stand-in, and every report says so.

## Each day
1. Fetch `data.json` and `growth.json` from the analysis page. Put `growth.json` at `data/growth.json`. Refresh the numbers with `analysis/data.ts`.
2. `node growth/cli.ts research` lists what to search today, what is out of date and what was only seen in search. Put what you find in `research.json` with its link and date, and set the search's `last`. Mark it `opened` only if you read the page itself. Your own thinking goes in `hypothesis`. A finding that was only seen in search may suggest a topic, never back a claim. Update `competitors.json` and `audiences.json` when something new was learned.
3. `node growth/cli.ts learn <data.json>` checks old changes and makes new ones, if any.
4. Write the ideas in `briefs/<date>.json`, then `node growth/cli.ts plan <date> judge`. It refuses faults, a second reader scores the rest blind, and it picks. To judge a rewritten idea again, take out its `marks`.
5. Make the films from the picked ideas. The word in the brief is the word in the film and the caption. Never use a word twice, since it is what links a message to its reel.
6. `node growth/cli.ts report daily <data.json> <yesterday> [seen.json]`, and on Monday `report weekly <data.json> <Sunday>`. `seen.json` may hold `worked`, `failed`, `why` and `test` for each brand, from watching the films. They are shown as opinion.
7. Send `data/growth.json` to the analysis page as `growth.json`, then make and send `board.json` (`board/README.md`).

## When the owner tells us about a message
`node growth/cli.ts lead infinity message 2 SHELF`, then the same with `enquiry`, `qualified`, `demo` or `customer` (with rupees last) as the person moves on. Counts only. Never write a name, a number or what they said. Profile visits and taps, read from the Instagram app: `node growth/cli.ts visits orbit 40 6 2`, with `-` for what is not known. Fetch `data/growth.json` first and send it back after.

## What it may change alone
Only the likings in `strategy.json` under `prefs`: for a kind of post, an audience or an opening. One step of 0.1, between 0.7 and 1.3, then seven days of rest. It needs five reels on each side, three days old, seen by enough people, and a gap that still stands after allowing for how many groups were compared. Each change is written to `log.json` with the reason, what we expect, and later what happened. A change that proves wrong is undone.

**The owner decides the rest:** weights, limits, objectives, locks, how many posts, prices, offers, accounts. Put the idea in `log.json` under `proposals` and say it in the summary. Never act on it before a yes.

## Files
| File | What it is |
|---|---|
| `strategy.json` | Weights, limits, objectives for each brand, locks, learned likings |
| `research.json`, `audiences.json`, `competitors.json`, `keywords.json` | What we know, with sources |
| `briefs/` | The ideas of each day with their scores, also those left out |
| `tags.json` | What each reel was about. A reel without a number yet is filed under its campaign name |
| `log.json` | Changes, proposals and decisions |
| `types.ts` `plan.ts` `judge.ts` `measure.ts` `learn.ts` `report.ts` `cli.ts` | The code. `npm test` covers it |

## What it cannot know
Buffer does not give profile visits, link taps, messages, or reach among people who do not follow. They read "Not known" until someone types them in. Nobody here can read search volumes, so `volume` in `keywords.json` is empty. Links in Instagram captions cannot be tapped, so the word in the message does the tracing. `trackedLink` in `plan.ts` is ready for a link in the profile or a story.
