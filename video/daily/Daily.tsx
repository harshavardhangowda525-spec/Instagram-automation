/** Turns a Reel spec into a finished video from the scene library. */
import React from 'react';
import {AbsoluteFill, Html5Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {infinity, orbit, safe} from '../system/brand';
import {ease, rng, seg} from '../system/time';
import {KineticType, Pill, Scrim} from '../system/type';
import * as L from '../scenes/library';
import {Stage3D} from '../three/engine';
import {lookOf, type World} from '../system/worlds';
import {PaperReel} from './PaperReel';
import {FPS, messageAt, PILE_LEAD, PRICE, type Reel, type SceneSpec, type Timed, timeline} from './spec';

const tones = ['white', 'lilac', 'white', 'dark'] as const;
const Label: React.FC<{text: string; top: number; size?: number; colour?: string; at?: number}> = ({text, top, size = 32, colour = '#d6d2e6', at = 0.2}) => {
  const f = useCurrentFrame(), {fps} = useVideoConfig();
  return <div style={{position: 'absolute', left: 0, right: 0, top, textAlign: 'center', fontFamily: 'Jakarta', fontWeight: 700, fontSize: size, color: colour, opacity: seg(f / fps, at, at + 0.3)}}>{text}</div>;
};
const Headline: React.FC<{text: string; len: number; note?: string; at?: number; out?: number; scrim?: boolean}> = ({text, len, note, at = -0.4, out, scrim = true}) => { const lines = text.split('\n').length; return (
  <>{scrim ? <Scrim out={len} height={640} strength={0.6} /> : null}
    <div style={{position: 'absolute', left: safe.left, top: safe.top}}><KineticType text={text} at={at} out={out} size={78} />{note ? <div style={{fontFamily: 'Jakarta', fontWeight: 600, fontSize: 30, color: '#d6d2e6', position: 'absolute', left: 0, top: 78 * 1.08 * lines + 14, whiteSpace: 'nowrap'}}>{note}</div> : null}</div></>
); };
const Scene: React.FC<{s: SceneSpec; t: Timed; world?: World; turn: number}> = ({s, t, world, turn}) => {
  const len = t.len, k = lookOf(world), plain = !world || world === 'steel';
  switch (s.type) {
    case 'shutter': return <><Stage3D shot={L.shutterSlam} props={{word: s.word, world, turn}} /><Headline text={s.headline} len={len} /></>;
    case 'messages': {
      const r = rng(s.messages.join('').length), n = s.messages.length;
      const messages = s.messages.map((text, i) => ({text, time: `${9 + Math.floor(i / 12)}:${String((i * 5 + 1) % 60).padStart(2, '0')} PM`, x: (i % 2 ? 1 : -1) * (0.4 + r() * 1.1), tone: plain ? tones[i % 4] : k.tones[i % 4], at: messageAt(i, n, len) + PILE_LEAD}));
      return <><Stage3D shot={L.messageWall} props={{messages, seconds: len, lead: PILE_LEAD, world, turn}} /><Headline text={s.headline} len={len} note="Example messages" /></>;
    }
    case 'thrown': return <><Stage3D shot={L.thrownMessage} props={{text: s.text, time: s.time, at: 0, seconds: len, beat: t.says[1].start, world, turn}} /><Headline text={s.headline} len={len} note="Example message" /></>;
    case 'chat': return <><Stage3D shot={L.phoneChat} props={{customer: s.customer, reply: s.reply, yes: s.confirm, booked: s.booked, shop: `Orbit, for ${s.shop} (example)`, at: t.chat!, talk: t.says, world, turn}} /><Headline text={s.headline} len={len} /></>;
    case 'street': return <><Stage3D shot={L.streetIgnite} props={{hero: {name: s.name, kind: s.kind, icon: isDental(s.kind) ? 'tooth' : undefined, ...(plain ? {} : {bg: k.tones[1][0], ink: k.tones[1][1]})}, at: s.lightsOn ? 0.7 : 99, world, turn}} /><Headline text={s.headline} len={len} note="Example business" /></>;
    case 'board': return <><Stage3D shot={L.flipBoard} props={{rows: s.rows, seconds: len, world, turn}} /><Headline text={s.headline} len={len} note="Example" /></>;
    case 'bill': return <><Stage3D shot={L.billPrint} props={{title: s.title, lines: s.lines, total: s.total, seconds: len, world, turn}} /><Headline text={s.headline} len={len} note="Example" /></>;
    case 'diary': return <><Stage3D shot={L.diaryPage} props={{day: s.day, slots: s.slots, seconds: len, world, turn}} /><Headline text={s.headline} len={len} note="Example diary" /></>;
    case 'door': return <><Stage3D shot={L.doorSign} props={{from: s.from, to: s.to, note: s.note, seconds: len, world, turn}} /><Headline text={s.headline} len={len} /></>;
    case 'clock': return <><Stage3D shot={L.clockRace} props={{from: s.from, to: s.to, seconds: len, world, turn}} /><Headline text={s.headline} len={len} /></>;
    case 'site': return <><Stage3D shot={L.phoneSite} props={{query: s.search, results: s.others.slice(0, 3), missing: 'No website to visit.', dental: isDental(s.kind), toast: 'Website is live', site: {name: s.name, kind: s.kind, headline: s.siteHeadline, open: s.open}, at: t.site!, world, turn}} /><Headline text={s.headline} len={len} note="Example businesses" out={t.site!.build - 0.15} /><Headline text={s.after} len={len} at={t.site!.build + 0.25} scrim={false} /></>;
    // Paper scenes are drawn together by PaperReel, never one at a time.
    case 'cards': case 'step': case 'versus': return null;
  }
};
/** The narrator's words, a few at a time, each lit as it is spoken. */
const Captions: React.FC<{t: Timed; top?: number; accent: string}> = ({t, top = 1420, accent}) => {
  const now = useCurrentFrame() / useVideoConfig().fps, l = t.says.find((s) => s.who === 'narrator' && now >= s.start - 0.05 && now < s.start + s.seconds + 0.25); if (!l) return null;
  const words = l.text.split(' '), total = words.reduce((a, w) => a + w.length + 1, 0); let c = 0; const timed = words.map((w) => { const at = l.start + (c / total) * l.seconds; c += w.length + 1; return {w, at}; });
  const groups: (typeof timed)[] = [[]]; for (const x of timed) { const g = groups[groups.length - 1]; if (g.length && (g.map((y) => y.w).join(' ').length + x.w.length > 20 || /[.,?:]$/.test(g[g.length - 1].w))) groups.push([x]); else g.push(x); }
  // A single last word reads slowly, so it takes a neighbour with it.
  groups.forEach((x, i) => { const p = groups[i - 1]; if (x.length === 1 && p?.length > 1 && !/[.,?:]$/.test(p[p.length - 1].w) && `${p[p.length - 1].w} ${x[0].w}`.length <= 22) x.unshift(p.pop()!); });
  const g = groups.filter((x) => x[0].at <= now + 0.05).pop() ?? groups[0], p = ease.out(seg(now, g[0].at - 0.05, g[0].at + 0.14));
  return <div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center'}}><div style={{transform: `scale(${0.86 + 0.14 * p})`, opacity: p, background: 'rgba(6,5,18,.86)', borderRadius: 30, padding: '16px 34px', fontFamily: 'Jakarta', fontWeight: 800, fontSize: 62, whiteSpace: 'nowrap'}}>{g.map((x, i) => <span key={i} style={{color: now >= x.at ? accent : '#8f8ba8', marginRight: i < g.length - 1 ? 16 : 0}}>{x.w}</span>)}</div></div>;
};
const isDental = (kind: string) => /dent/i.test(kind);
/** Darkens a bright wall behind the closing words. */
const Shade: React.FC = () => <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(rgba(8,4,6,.35), rgba(8,4,6,0) 26%, rgba(8,4,6,.38) 48%, rgba(8,4,6,.55))'}} />;
const End: React.FC<{project: Reel['project']; world?: World}> = ({project, world}) => project === 'orbit' ? (
  <><Stage3D shot={L.planetReveal} props={{y: 2, world, turn: 1}} />{world && world !== 'steel' ? <Shade /> : null}
    <Label text="Coming soon" top={836} size={40} colour={orbit.mint} at={0.8} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 922, textAlign: 'center'}}>
      <KineticType text="Orbit" at={0.1} size={210} align="center" by="char" tracking={-0.05} />
      <KineticType text={'The AI front desk\nfor small businesses'} at={0.45} size={66} align="center" weight={700} colour={orbit.ink} leading={1.18} style={{marginTop: 6}} />
      <div style={{marginTop: 44}}><Pill text="Follow @infinitywebapps" at={1} bg={orbit.mint} ink={orbit.mintInk} /></div>
    </div></>
) : (
  <><Stage3D shot={L.hangingSign} props={{text: PRICE, world, turn: 1}} />{world && world !== 'steel' ? <Shade /> : null}
    <div style={{position: 'absolute', left: 0, right: 0, top: 330}}><KineticType text="Your business website for" at={0.5} size={74} align="center" /></div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 960, textAlign: 'center'}}><Pill text="DM us “WEBSITE”" at={1.1} bg={infinity.blue} ink="#04122e" size={62} /></div>
    <Label text="Infinity Web & Apps" top={1132} size={54} colour={infinity.ink} at={1.4} /></>
);
/** Joins scenes with one continuous push: out of one shot, into the next. */
const Whip: React.FC<{len: number; first: boolean; last: boolean; children: React.ReactNode}> = ({len, first, last, children}) => {
  const f = useCurrentFrame(), {fps} = useVideoConfig(), t = f / fps, a = first ? 1 : ease.out(seg(t, 0, 0.4)), b = last ? 0 : ease.in(seg(t, len - 0.22, len)), blur = (1 - a) * 18 + b * 16;
  return <AbsoluteFill style={{transform: `scale(${1 + b * 0.55 + (1 - a) * 0.28})`, filter: blur > 0.4 ? `blur(${blur}px)` : undefined}}>{children}</AbsoluteFill>;
};
export type DailyProps = {reel: Reel; audio?: string};
export const Daily: React.FC<DailyProps> = ({reel, audio}) => (
  <AbsoluteFill style={{background: '#000'}}>
    {reel.paper ? <PaperReel reel={reel} /> : timeline(reel).map((t, i) => (
      <Sequence key={i} from={Math.round(t.at * FPS)} durationInFrames={Math.round((t.at + t.len) * FPS) - Math.round(t.at * FPS)}>
        <Whip len={t.len} first={i === 0} last={t.type === 'end'}>{t.type === 'end' ? <End project={reel.project} world={reel.world} /> : <Scene s={reel.scenes[i]} t={t} world={reel.world} turn={i} />}</Whip>
        {t.type === 'end' ? null : <Captions t={t} top={['messages', 'chat', 'site'].includes(t.type) ? 462 : t.type === 'bill' ? 1510 : t.type === 'clock' ? 1490 : t.type === 'diary' ? 1470 : 1410} accent={reel.world && reel.world !== 'steel' ? lookOf(reel.world).accent : reel.project === 'orbit' ? orbit.mint : '#ffd84d'} />}
      </Sequence>
    ))}
    {audio ? <Html5Audio src={staticFile(audio)} /> : null}
  </AbsoluteFill>
);
export const sample: Reel = {project: 'website', scenes: [
  {type: 'street', headline: 'Great physio.\nNo website.', say: 'You are a great physio, but you have no website.', name: 'Move Well', kind: 'Physiotherapy', lightsOn: false},
  {type: 'site', headline: 'What patients see', after: 'Give them a website', say: 'A patient looks for a physio, and has nothing of yours to visit.', sayAfter: 'Now they can see your hours, and call you.', name: 'Move Well', kind: 'Physiotherapy', search: 'physio near me', others: ['Active Physio', 'City Physio Care', 'Back On Track'], siteHeadline: 'Move without pain again', open: 'Open today until 8 PM'}]};
