# The analytics board

The dashboard of both accounts: an overview, cohorts, reels, the day, leads, reports and notes, each at its own address such as `/#cohorts`. It lives in two places with the same files: the live address on Cloudflare, `instagram-board.infinitywebandapps.workers.dev`, behind the owner's password, and the private "Instagram cohort analysis" artifact.

- `data.ts` makes `board.json`, the only file with numbers: `node board/data.ts <data.json> <growth.json>`. It is never committed.
- `engine.js` works out cohorts. Growth is always measured on the same reels, and an empty cell says why it is empty. `app.js` and `style.css` draw the pages. The question box works out five answers from the numbers. It is not an AI.
- `worker.js` is the server and the lock. `send.sh` sends files to it.

## Each day: send the new numbers
1. Make `board.json`.
2. With the Cloudflare connector, make a pass that lasts ten minutes. Use the D1 database named `instagram-board` and touch nothing else in that account:
   `INSERT OR REPLACE INTO meta (k, v, t) VALUES ('send', <SHA-256 in hex of 32 random bytes in hex>, CAST(<now + 600000 ms> AS INTEGER))`. Return the random hex, not the hash.
3. `bash board/send.sh <pass>`. It shows `{"ok":true}`. A phone sees it within a minute.
4. Send the same `board.json` to the artifact.

If a step is refused, leave it, finish the run and say so in the summary.

## Password
Only the owner knows it. If it is forgotten, and only when they ask for it in the chat, make a new link the same way with `k = 'setup'` and three days: `https://instagram-board.infinitywebandapps.workers.dev/#set=<random hex>`. It works once, and the new password signs every other device out. Never write a pass or a link in this repository.
