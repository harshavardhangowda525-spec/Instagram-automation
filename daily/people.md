# The people in the reels

The user asked for realistic people, never cartoon ones (31 December 2026).

- Every person is a picture made by an open model, Z-Image Turbo (Apache 2.0), from a written description. None of them is a real person, and none is ever called a customer or given a review.
- They are in `public/people/`, one happy and one sad picture each, already cut out. Draw them with `Person` (waist up) or `Face` (round and square frames) from `video/tale/People.tsx`.
- There are eight: red, gold, pink and green are women; violet, blue, orange and teal are men. The names are the colours of their clothes. Do not show the same one as two people in one scene.
- Keep the "example" tag on any scene that gives them a name, and keep Instagram's AI label on.
- New people are only needed when a story needs someone these eight cannot play. Then add a line to `WHO` in `daily/people/people.py` (at the end, so the others keep their faces) and follow the steps at its top. Cut each picture out with `node cut.cjs <in>:<out>` in a folder where `@imgly/background-removal-node` is installed, then run `daily/people/trim.py`. Do not render a film at the same time.
- What did not work on 31 December: the Figma image maker turned every request into a drawing, and the Vercel one needs a card on the account.
