# Instagram content agent

Makes Instagram posts for Infinity Web & Apps and Orbit as coded motion graphics. The full agent will run on your own computer and publish only what you approve.

**To install it, follow [SETUP.md](SETUP.md).**

Every day it writes reels, checks them against the honesty rules, has a second Claude score still frames, renders the ones that pass, and shows them to you on a page on your PC (Telegram is optional). Nothing is posted without your approval.

## What's here

| Path | What it is |
|---|---|
| `agent/` | The daily agent: writing, rules, review, approval page, Telegram, Instagram, schedule |
| `install.ps1`, `agent/setup.ts` | One-command setup for Windows |
| `scripts/voice.ts` | The spoken voices: narrator, customer and Aria. Runs on your PC, free (Kokoro, Apache 2.0) |
| `config/facts.md` | The only facts the writer may use. Edit this when Orbit or your offer changes |
| `video/daily/` | Turns a script into a finished reel |
| `video/three/engine.tsx` | The renderer. Each frame averages many samples, so motion blur, depth of field and soft shadows are real |
| `video/system/` | Colour, type, easing and kinetic text |
| `video/scenes/library.ts` | 8 reusable scenes, previewed as `scene-*` |
| `video/reels/` | The two reference reels. Each has a `.data.ts` file with its words and timing |
| `scripts/audio.ts` | Sound design, synthesised in code from the same timing files |
| `briefs/` | The five-line purpose brief for each reel |

## Commands

Run the agent, or its safety tests:

```bash
npm run agent
```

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
