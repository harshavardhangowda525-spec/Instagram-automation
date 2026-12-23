# The daily run

Ten new reels a day, made in the cloud: five for Infinity Web and Apps, five for Orbit. The owner approved this on 23 December 2026, with automatic posting. To stop it, they only have to say so.

## Steps
1. Run `bash daily/setup.sh`.
2. In Buffer, confirm which of yesterday's reels went out. Never repost one that is unclear. List what is already scheduled today, so nothing is scheduled twice.
3. Pick ten topics from `config/next-topics.md`. If fewer than ten are left, add new ones first. Compare with `video/explain/films.ts`: no topic twice. Alternate the two Orbit sets, and mix the Infinity services.
4. Use only `config/facts.md`. Write the day's films in `video/explain/days/<date>.ts`, exported from `films.ts`, in the explainer format, with its own pictures and a strong first line.
5. `bash daily/make.sh <film>`, two at a time. Then `bash daily/check.sh <film>...`.
6. Read the verdict and the transcript. Fix faults, at most two remakes. Drop a reel that is still wrong or misleading, and say why. Never fill its place with an old one.
7. Schedule each reel as it passes, on the matching account, `automatic`, labelled as AI-generated. Slots (India time): 10:00, 11:20, 12:40, 14:00, 15:20, 16:40, 18:00, 19:20, 20:40, 22:00. Infinity first, then alternate. If a slot has passed, use the next free time today; never two at once.
8. Send the owner each preview as it is finished.
9. Read the schedule back from Buffer. Refresh the cohort analysis data with new numbers and today's schedule.
10. Move used topics out of `config/next-topics.md`, run `npm test` and `npm run typecheck`, commit and push.
11. Tell the owner, in short plain English: what is scheduled and when, what was dropped, and how yesterday did.
