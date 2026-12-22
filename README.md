# Instagram content agent

Makes Instagram posts for Infinity Web & Apps and Orbit as coded motion graphics. The full agent will run on your own computer and publish only what you approve.

**Status: step 1 of 6.** The motion system and two reference reels are built. Nothing is automated or published yet.

## What's here

| Path | What it is |
|---|---|
| `video/three/engine.tsx` | The renderer. Each frame averages many samples, so motion blur, depth of field and soft shadows are real |
| `video/system/` | Colour, type, easing and kinetic text |
| `video/scenes/library.ts` | 8 reusable scenes, previewed as `scene-*` |
| `video/reels/` | The two reference reels. Each has a `.data.ts` file with its words and timing |
| `scripts/audio.ts` | Sound design, synthesised in code from the same timing files |
| `briefs/` | The five-line purpose brief for each reel |

## Commands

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
