# The people in the reels

The user asked for realistic people, never cartoon ones (31 December 2026).

- Every person is a picture made by an open model, Z-Image Turbo (Apache 2.0), from a written description. None of them is a real person, and none is ever called a customer or given a review.
- They are in `public/people/`, one happy and one sad picture each, already cut out. Draw them with `Person` (waist up) or `Face` (round and square frames) from `video/tale/People.tsx`.
- There are eight: red, gold, pink and green are women; violet, blue, orange and teal are men. The names are the colours of their clothes. Do not show the same one as two people in one scene.
- Keep the "example" tag on any scene that gives them a name, and keep Instagram's AI label on.
- New people are only needed when a story needs someone these eight cannot play. Then add a line to `WHO` in `daily/people/people.py` (at the end, so the others keep their faces) and follow the steps at its top. Cut each picture out with `node cut.cjs <in>:<out>` in a folder where `@imgly/background-removal-node` is installed, then run `daily/people/trim.py`. Do not render a film at the same time.
- What did not work on 31 December: the Figma image maker turned every request into a drawing, and the Vercel one needs a card on the account.

## The things

Since 1 January 2027 the things in a story are realistic pictures too, because flat drawings looked cheap beside realistic people. They are in `public/things/` and were made the same way with `daily/people/things.py`: redcake, chococake, pinecake, emptystand, tiffin, tap, curtains, chair. None of them is a real shop's product. Draw them with `Thing` in `video/tale/Pictures01.tsx`.

- White plates on a pale ground can vanish when they are cut out. Look at every cut-out on a bright colour before using it.
- Make three or four new ones when a story needs them. Reuse the old ones otherwise.

## Before a render, look for these

- No drawn faces anywhere, also not in small places: `Art n="hair"` and `<Chair who>` still draw a cartoon face. Use `Face` or `Person` instead.
- A person stands with a card, a counter or dark ground in front of the waist. On a bare background the waist fades out, which is fine only near the bottom of the frame.
- The face matches the moment: `sad` until the problem is solved.
- Speech bubbles and notes stay clear of the heads.
- A screen that names a time sets the same `clock` in its look, so the phone's own clock agrees.
