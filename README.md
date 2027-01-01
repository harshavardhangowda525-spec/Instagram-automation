# Instagram content agent

Makes Instagram reels for Infinity Web & Apps and Orbit as coded motion graphics. Nothing runs on the owner's computer: there is no dashboard, no local page and no start-up program. The daily reels are made in the cloud; see `daily/README.md`.

## What's here

| Path | What it is |
|---|---|
| `agent/` | Writing, honesty rules, review, planning and posting code |
| `growth/` | The growth engine: research, audiences, competitors, scoring of ideas, learning and reports. It cannot post |
| `daily/` | The daily run: setup, making, checking, and the steps to follow |
| `video/explain/` | The explainer reels. Every film made so far is in `films.ts` |
| `scripts/voice.ts` | The spoken voices: narrator, customer and Aria. Free (Kokoro, Apache 2.0) |
| `scripts/today.ts` | Makes a day's reels from a plan file. It never posts |
| `board/` | The analytics board, live on Cloudflare behind a password |
| `analysis/` | `data.ts` adds a new reading from Buffer and keeps the old ones |
| `config/facts.md` | The only facts the writer may use. Edit this when Orbit or your offer changes |
| `video/daily/` | Turns a script into a finished reel |
| `video/three/engine.tsx` | The renderer. Each frame averages many samples, so motion blur, depth of field and soft shadows are real |
| `video/system/` | Colour, type, easing and kinetic text |
| `video/scenes/library.ts` | 8 reusable scenes, previewed as `scene-*` |
| `video/reels/` | The two reference reels. Each has a `.data.ts` file with its words and timing |
| `scripts/audio.ts` | Sound design, synthesised in code from the same timing files |
| `briefs/` | The five-line purpose brief for each reel |

## Commands

Run the safety tests:

```bash
npm test
```

Install once:

```bash
npm install
```

Open the editor and preview any reel or scene:

```bash
npm run studio
```

Render a finished reel (`after-hours` or `lights-on`) into `out/`:

```bash
npm run reel -- after-hours
```

Rebuild the soundtracks after changing timing:

```bash
npm run audio
```

## Changing a reel

Edit the words and times in its `.data.ts` file, run `npm run audio`, then render. Picture and sound read the same file, so they stay in sync.

## Licences

- **Sound:** all synthesised by `scripts/audio.ts`. No samples or music tracks.
- **Textures and 3D models:** all generated in code.
- **Fonts:** Plus Jakarta Sans and Anton, both under the SIL Open Font License.
- **Remotion:** free for individuals and for companies of up to 3 employees. A larger team needs a company licence.
