/** The paper format: one table seen from above. Spoken words land at the top, cards arrive, and each step adds a piece to the same picture. Nothing cuts away. */
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, cancelRender, continueRender, delayRender, useCurrentFrame, useVideoConfig} from 'remotion';
import {fontsReady} from '../system/fonts';
import {type Desk, deskOf} from '../system/papers';
import {clamp, ease, lerp, rng, seg, spring} from '../system/time';
import {cardAt, PARTS, PRICE, type Reel, type SceneSpec, type Show, STEP, type Timed, timeline, twoLines} from './spec';

type Step = Extract<SceneSpec, {type: 'step'}>;
type Box = {x: number; y: number; r: number; s: number};
const CARD = {w: 420, h: 300}, FONT = 'Jakarta, sans-serif';
const between = (a: Box, b: Box, p: number): Box => ({x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p), r: lerp(a.r, b.r, p), s: lerp(a.s, b.s, p)});

/* Drawings, on a 24 by 24 grid. "f" is filled softly, "l" is the outline. */
const ICONS: Record<string, {f?: string; l: string}> = {
  clock: {f: 'M12 3a9 9 0 100 18 9 9 0 000-18z', l: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3.5 2'}, door: {f: 'M6 3h12v18H6z', l: 'M6 3h12v18H6zM3.5 21h17M14.7 12.2v.6M8.6 6h6.8v3.6H8.6z'},
  phone: {f: 'M7 2.5h10v19H7z', l: 'M8.5 2.5h7a1.5 1.5 0 011.5 1.5v16a1.5 1.5 0 01-1.5 1.5h-7A1.5 1.5 0 017 20V4a1.5 1.5 0 011.5-1.5zM10.8 18.8h2.4'}, chat: {f: 'M4 5h16v11H11l-4 4v-4H4z', l: 'M5.5 5h13A1.5 1.5 0 0120 6.500v8a1.500 1.500 0 01-1.500 1.500H11l-4 4v-4H5.500A1.500 1.500 0 014 14.500v-8A1.500 1.500 0 015.500 5zM8 9h8M8 12.200h5'},
  calendar: {f: 'M4 5.500h16v4.500H4z', l: 'M5.500 5.500h13A1.500 1.500 0 0120 7v12a1.500 1.500 0 01-1.500 1.500h-13A1.500 1.500 0 014 19V7a1.500 1.500 0 011.500-1.500zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4'}, person: {f: 'M12 4a4 4 0 100 8 4 4 0 000-8z', l: 'M12 4a4 4 0 100 8 4 4 0 000-8zM4.500 20.500c.6-4 3.600-6 7.500-6s6.900 2 7.500 6'},
  note: {f: 'M5 3h14v12l-5 6H5z', l: 'M5 3h14v12l-5 6H5zM14 21v-6h5M8.500 7.500h7M8.500 11h5'}, pin: {f: 'M12 2.500a7 7 0 00-7 7c0 5 7 12 7 12s7-7 7-12a7 7 0 00-7-7z', l: 'M12 2.500a7 7 0 00-7 7c0 5 7 12 7 12s7-7 7-12a7 7 0 00-7-7zM12 7a2.600 2.600 0 100 5.200A2.600 2.600 0 0012 7z'},
  bag: {f: 'M5 8h14l1 13H4z', l: 'M5 8h14l1 13H4zM8.500 10.500V7a3.500 3.500 0 017 0v3.500'}, moon: {f: 'M20 14.500A8.500 8.500 0 119.500 4a7 7 0 0010.500 10.500z', l: 'M20 14.500A8.500 8.500 0 119.500 4a7 7 0 0010.500 10.500zM17 4v3M15.500 5.500h3'},
  scissors: {f: 'M6 15a3 3 0 100 6 3 3 0 000-6zM18 15a3 3 0 100 6 3 3 0 000-6z', l: 'M6 15a3 3 0 100 6 3 3 0 000-6zM18 15a3 3 0 100 6 3 3 0 000-6zM7.800 15.600L16.500 3M16.200 15.600L7.500 3'}, cup: {f: 'M4 8h12v7a4 4 0 01-4 4H8a4 4 0 01-4-4z', l: 'M4 8h12v7a4 4 0 01-4 4H8a4 4 0 01-4-4zM16 9.500h1.500a2.500 2.500 0 010 5H16M8 2.500v2.500M12 2.500v2.500'},
  camera: {f: 'M3 7h18v13H3z', l: 'M4.500 7H8l1.500-2.500h5L16 7h3.500A1.500 1.500 0 0121 8.500v10a1.500 1.500 0 01-1.500 1.500h-15A1.500 1.500 0 013 18.500v-10A1.500 1.500 0 014.500 7zM12 9.500a3.800 3.800 0 100 7.600 3.800 3.800 0 000-7.600z'}, pen: {f: 'M4 20l1-5L16 4l4 4L9 19z', l: 'M4 20l1-5L16 4l4 4L9 19zM13.500 6.500l4 4'},
  bell: {f: 'M6 17V11a6 6 0 0112 0v6z', l: 'M6 17V11a6 6 0 0112 0v6l1.500 1.500h-15zM10 21h4M12 3v2'}, call: {f: 'M5 4h4l2 5-2.500 1.500a11 11 0 005 5L15 13l5 2v4a1.500 1.500 0 01-1.500 1.500A15 15 0 013.500 5.500 1.500 1.500 0 015 4z', l: 'M5 4h4l2 5-2.500 1.500a11 11 0 005 5L15 13l5 2v4a1.500 1.500 0 01-1.500 1.500A15 15 0 013.500 5.500 1.500 1.500 0 015 4z'},
  book: {f: 'M5 3.500h14v17H5z', l: 'M5 3.500h14v17H5zM8.500 3.500v17M11.500 8h5M11.500 12h5'},
  link: {l: 'M10 14a4 4 0 005.700 0l3-3a4 4 0 00-5.700-5.700l-1.200 1.200M14 10a4 4 0 00-5.700 0l-3 3a4 4 0 005.700 5.700l1.200-1.200'}, globe: {f: 'M12 3a9 9 0 100 18 9 9 0 000-18z', l: 'M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c3.500 4 3.500 14 0 18M12 3c-3.500 4-3.500 14 0 18'}, search: {f: 'M10.500 4a6.500 6.500 0 100 13 6.500 6.500 0 000-13z', l: 'M10.500 4a6.500 6.500 0 100 13 6.500 6.500 0 000-13zM15.500 15.500L20 20'},
  heart: {f: 'M12 20C5 15 3 11.500 3 8.500A4.500 4.500 0 0112 7a4.500 4.500 0 019 1.500c0 3-2 6.500-9 11.500z', l: 'M12 20C5 15 3 11.500 3 8.500A4.500 4.500 0 0112 7a4.500 4.500 0 019 1.500c0 3-2 6.500-9 11.500z'}, sun: {f: 'M12 7.500a4.500 4.500 0 100 9 4.500 4.500 0 000-9z', l: 'M12 7.500a4.500 4.500 0 100 9 4.500 4.500 0 000-9zM12 2v2.500M12 19.500V22M2 12h2.500M19.500 12H22M5 5l1.700 1.700M17.300 17.300L19 19M19 5l-1.700 1.700M6.700 17.300L5 19'},
  cake: {f: 'M4 13h16v7.500H4z', l: 'M4 20.500V13h16v7.500zM4 16.500c2.700 2 5.300-2 8 0s5.300-2 8 0M8 13v-3M12 13V9M16 13v-3M12 6v.3'}, tooth: {f: 'M7 3c-3 0-4 3-3 6 .8 2.500 1 4 1.500 7 .4 2.500.8 5 2 5 1.500 0 1.500-6 4.500-6s3 6 4.500 6c1.200 0 1.600-2.500 2-5 .5-3 .7-4.500 1.500-7 1-3 0-6-3-6-2 0-3 1-5 1S9 3 7 3z', l: 'M7 3c-3 0-4 3-3 6 .8 2.500 1 4 1.500 7 .4 2.500.8 5 2 5 1.500 0 1.500-6 4.500-6s3 6 4.500 6c1.200 0 1.600-2.500 2-5 .5-3 .7-4.500 1.500-7 1-3 0-6-3-6-2 0-3 1-5 1S9 3 7 3z'},
  gate: {f: 'M4 8h16v12H4z', l: 'M3 21V5M21 21V5M3 8h18M3 19h18M7.500 8v11M12 8v11M16.500 8v11'}, cookie: {f: 'M12 3a9 9 0 100 18 9 9 0 000-18z', l: 'M12 3a9 9 0 100 18 9 9 0 000-18zM8.500 9v.3M14 8v.3M16 13v.3M11 13.500v.3M9 17v.3M14 17v.3'}, chair: {f: 'M7 3h10v11H7z', l: 'M7 3v11h10V3zM5 14h14M7 14v7M17 14v7'}, cupboard: {f: 'M4 3h16v16H4z', l: 'M4 3h16v16H4zM12 3v16M9.700 10v2M14.300 10v2M6 19v2M18 19v2'}, table: {f: 'M3 7h18v3H3z', l: 'M3 7h18v3H3zM5.500 10v10M18.500 10v10'}, rupee: {l: 'M7 4h10M7 8.500h10M7 4h3.500a4.500 4.500 0 010 9H7l7 7.500'}, zoom: {l: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'},
  bolt: {f: 'M13 2.500L5 13.500h6l-1 8 8-11h-6z', l: 'M13 2.500L5 13.500h6l-1 8 8-11h-6z'}, gift: {f: 'M4 11h16v10H4z', l: 'M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7C9 7 7 6 7 4.500S10.500 2.500 12 7M12 7c3 0 5-1 5-2.500S13.500 2.500 12 7'}, repeat: {l: 'M4 11V9.500A3.500 3.500 0 017.500 6H19M16 3l3 3-3 3M20 13v1.500a3.500 3.500 0 01-3.500 3.500H5M8 21l-3-3 3-3'}, gym: {f: 'M5 7h3v10H5zM16 7h3v10h-3z', l: 'M5 7h3v10H5zM16 7h3v10h-3zM8 12h8M2.500 9.500v5M21.500 9.500v5'}, list: {f: 'M4 4h16v16H4z', l: 'M4 4h16v16H4zM4 9.300h16M4 14.600h16M10 4v16'},
  tick: {l: 'M5 12.500l4.500 4.500L19 7.500'}, cross: {l: 'M6 6l12 12M18 6L6 18'}, star: {f: 'M12 3l2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z', l: 'M12 3l2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z'},
};
const PICTURE: Partial<Record<Show, string>> = {hours: 'clock', map: 'pin', work: 'star', reply: 'chat', booked: 'calendar', reminder: 'bell', books: 'book'};
export const Icon: React.FC<{name: string; size: number; colour: string; draw?: number; w?: number}> = ({name, size, colour, draw = 1, w = 1.7}) => { const i = ICONS[name] ?? ICONS.note; return (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{display: 'block', flex: 'none'}}>{i.f ? <path d={i.f} fill={colour} opacity={0.2 * draw} /> : null}<path d={i.l} opacity={draw > 0.01 ? 1 : 0} fill="none" stroke={colour} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={draw < 1 ? `${draw} 2` : undefined} /></svg>
); };
/** A ring drawn by hand around what just changed. */
const Ring: React.FC<{x: number; y: number; w: number; h: number; colour: string; p: number; fade?: number}> = ({x, y, w, h, colour, p, fade = 1}) => p <= 0.03 || fade <= 0 ? null : (
  <svg width={w} height={h} viewBox="0 0 100 100" preserveAspectRatio="none" style={{position: 'absolute', left: x, top: y, opacity: fade, overflow: 'visible'}}><path d="M58 3C22-2-1 24 3 54c4 34 38 47 63 40 30-8 40-44 27-68C84 8 60 0 36 8" fill="none" stroke={colour} strokeWidth={7} vectorEffect="non-scaling-stroke" strokeLinecap="round" pathLength={1} strokeDasharray={`${p} 2`} /></svg>
);
/** Paper grain, drawn once per tab and reused as a picture. */
export const grain = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="420" height="420"><filter id="n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75 .55" numOctaves="4" seed="4" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .9 .5 0 0 -.45"/></filter><rect width="420" height="420" filter="url(#n)"/></svg>')}")`;
const Grain: React.FC<{o: number; radius?: number}> = ({o, radius}) => <div style={{position: 'absolute', inset: 0, backgroundImage: grain, opacity: o, borderRadius: radius, pointerEvents: 'none'}} />;
/** An edge cut with scissors: nearly straight, never quite. */
const rough = (seed: number) => { const r = rng(seed * 91 + 7), n = 9, p: string[] = [], j = () => (r() * 1.7).toFixed(2); for (let i = 0; i <= n; i++) p.push(`${(i / n) * 100}% ${j()}%`); for (let i = 1; i <= n; i++) p.push(`${100 - Number(j())}% ${(i / n) * 100}%`); for (let i = n - 1; i >= 0; i--) p.push(`${(i / n) * 100}% ${100 - Number(j())}%`); for (let i = n - 1; i > 0; i--) p.push(`${j()}% ${(i / n) * 100}%`); return `polygon(${p.join(',')})`; };
/** A piece of paper lying on the desk, cut the way this desk cuts things. */
const Piece: React.FC<{k: Desk; w: number; h: number; bg: string; seed?: number; lift?: number; tape?: boolean; children?: React.ReactNode; style?: React.CSSProperties}> = ({k, w, h, bg, seed = 1, lift = 0, tape, children, style}) => {
  const chalk = k.cut === 'chalk', cut = k.cut === 'rough', radius = cut ? 4 : k.cut === 'taped' ? 10 : 30, y = 8 + lift * 34, blur = 14 + lift * 46;
  return <div style={{position: 'absolute', width: w, height: h, filter: `drop-shadow(0 3px 2px rgba(10,8,4,.22)) drop-shadow(0 ${y}px ${blur / 2}px rgba(10,8,4,${0.26 - lift * 0.04}))`, ...style}}>
    <div style={{position: 'absolute', inset: 0, background: bg, borderRadius: radius, clipPath: cut ? rough(seed) : undefined, overflow: 'hidden', boxShadow: chalk ? 'inset 0 0 0 5px rgba(255,255,255,.5)' : 'inset 0 2px 0 rgba(255,255,255,.35), inset 0 -3px 0 rgba(0,0,0,.1)'}}><Grain o={cut ? 0.3 : 0.14} />{children}</div>
    {(tape ?? k.cut === 'taped') ? <div style={{position: 'absolute', left: w / 2 - 70, top: -24, width: 140, height: 46, background: 'rgba(255,246,205,.62)', transform: `rotate(${seed % 2 ? -4 : 3}deg)`, boxShadow: '0 2px 5px rgba(0,0,0,.14)'}} /> : null}
  </div>;
};

/** Keeps "10 pm" on one line. */
const nb = (t: string) => t.replace(/(\d) ([ap]m)\b/gi, '$1\u00a0$2');

/* ---------- The words at the top ---------- */
const plain = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
type Word = {w: string; at: number; key: boolean};
const words = (text: string, start: number, seconds: number, keys: string[]): Word[] => { const all = text.split(/\s+/), on = new Set<number>(); for (const key of keys) { const q = key.split(/\s+/).map(plain), i = all.findIndex((_, j) => q.every((x, n) => plain(all[j + n] ?? '') === x)); if (i >= 0) q.forEach((_, n) => on.add(i + n)); }
  const total = all.reduce((a, w) => a + w.length + 1, 0); let c = 0; return all.map((w, i) => { const at = start + (c / total) * seconds; c += w.length + 1; return {w, at, key: on.has(i)}; }); };
const Words: React.FC<{k: Desk; list: Word[]; now: number; top: number; size?: number; /** How well the words not yet spoken can be read. */ ahead?: number; /** Words on the first line. */ split: number}> = ({k, list, now, top, size = 80, ahead = 0.28, split}) => {
  const page = [list.slice(0, split), list.slice(split)].filter((l) => l.length), current = list.filter((x) => x.at <= now + 0.04).pop();
  return <div style={{position: 'absolute', left: 60, right: 60, top, textAlign: 'center', fontFamily: FONT, fontSize: size, lineHeight: 1.24, letterSpacing: '-0.035em', color: k.ink}}>
    {page.map((line, li) => <div key={li} style={{whiteSpace: 'nowrap'}}>{line.map((x, i) => { const p = ease.out(seg(now, x.at - 0.05, x.at + 0.16)), box = x.key ? ease.out(seg(now, x.at + 0.05, x.at + 0.32)) : 0, lit = x === current; return (
      <span key={i} style={{position: 'relative', display: 'inline-block', margin: `0 ${x.key ? 0.15 : 0.12}em`, fontWeight: lit || x.key ? 800 : 700, opacity: lerp(ahead, lit || x.key ? 1 : 0.74, p), transform: `translateY(${(1 - p) * 7}px)`}}>
        {x.key ? <><span style={{position: 'absolute', left: -12, right: -12, top: 9, bottom: 5, background: k.mark, border: `4px solid ${k.accent}`, clipPath: `inset(-12px ${(1 - box) * 104}% -12px -12px)`}} />{box > 0.9 ? [[-19, 2], [null, 2], [-19, null], [null, null]].map(([l, t], c) => <span key={c} style={{position: 'absolute', width: 15, height: 15, borderRadius: 4, background: k.accent, ...(l === null ? {right: -19} : {left: l}), ...(t === null ? {bottom: -2} : {top: t})}} />) : null}</> : null}
        <span style={{position: 'relative'}}>{x.w}</span></span>); })}</div>)}
  </div>;
};
const Chips: React.FC<{k: Desk; n: number; on: number; name: string; o: number}> = ({k, n, on, name, o}) => <div style={{position: 'absolute', left: 0, right: 0, top: 236, display: 'flex', justifyContent: 'center', gap: 12, opacity: o, fontFamily: FONT, fontWeight: 800, fontSize: 32}}>{Array.from({length: n}, (_, i) => <div key={i} style={{padding: '6px 18px', borderRadius: 10, opacity: i > on ? 0.6 : 1, background: i === on ? k.accent : 'transparent', color: i === on ? k.accentInk : k.soft, border: `3px ${i > on ? 'dashed' : 'solid'} ${i === on ? k.accent : k.soft}`, textTransform: 'uppercase', whiteSpace: 'nowrap', letterSpacing: '.01em'}}>{i === on ? `${i + 1} · ${name}` : i + 1}</div>)}</div>;

/* ---------- Cards ---------- */
const Card: React.FC<{k: Desk; i: number; label: string; show: Show; b: Box; lift?: number; dim?: number; done?: number; good?: boolean}> = ({k, i, label, show, b, lift = 0, dim = 0, done = 0, good}) => { const [bg, ink] = k.cards[i % 4]; return (
  <div style={{position: 'absolute', left: b.x - CARD.w / 2, top: b.y - CARD.h / 2, width: CARD.w, height: CARD.h, transform: `rotate(${b.r}deg) scale(${b.s})`, opacity: 1 - dim * 0.52, zIndex: lift > 0.02 ? 20 : i}}>
    <Piece k={k} w={CARD.w} h={CARD.h} bg={bg} seed={i + 2} lift={lift}>
      <div style={{position: 'absolute', left: 34, top: 32}}><Icon name={PICTURE[show] ?? show} size={104} colour={ink} /></div>
      <div style={{position: 'absolute', right: 34, top: 26, fontFamily: 'Anton', fontSize: 72, color: ink, opacity: 0.34}}>{i + 1}</div>
      <div style={{position: 'absolute', left: 34, right: 20, bottom: 28, fontFamily: FONT, fontWeight: 800, fontSize: label.length > 11 ? 47 : 60, lineHeight: 1.04, letterSpacing: '-0.035em', color: ink}}>{label}</div>
    </Piece>
    {done > 0 ? <div style={{position: 'absolute', right: -24, top: -24, width: 104, height: 104, borderRadius: 60, background: good ? k.good : k.sheet, display: 'grid', placeItems: 'center', transform: `scale(${done})`, boxShadow: '0 5px 12px rgba(0,0,0,.25)'}}>{good ? <Icon name="tick" size={72} colour={k.cut === 'chalk' ? '#0b2016' : '#fff'} w={3} /> : <div style={{width: 40, height: 40, borderRadius: 30, background: k.accent}} />}</div> : null}
  </div>
); };
/** Where card i of n lies in the opening. */
const opening = (k: Desk, i: number, n: number): Box => {
  const c = i - (n - 1) / 2;
  if (k.layout === 'fan') return {x: 540 + c * (n > 3 ? 232 : 322), y: 930 + c * c * (n > 3 ? 62 : 90) + (i % 2 ? 130 : 0), r: c * 7, s: n > 3 ? 0.76 : 0.84};
  if (k.layout === 'stairs') return {x: 540 + c * (n > 3 ? 170 : 220), y: 1040 + c * (n > 3 ? 238 : 296), r: i % 2 ? 3 : -3, s: n > 3 ? 0.8 : 0.96};
  if (k.layout === 'string') return {x: n === 2 ? 540 + c * 480 : i % 2 ? 775 : 300, y: n === 2 ? 950 : 760 + i * (n > 3 ? 165 : 220), r: i % 2 ? 5 : -6, s: 1};
  return {x: n === 3 && i === 2 ? 540 : i % 2 ? 772 : 308, y: 800 + Math.floor(i / 2) * 370, r: [-2.5, 2, 1.5, -2][i], s: 1.04};
};
const slot = (i: number, n: number): Box => { const gap = Math.min(236, 900 / n); return {x: 236, y: 672 + i * gap, r: 0, s: 0.72}; };
/** String and pegs behind the opening cards. */
const Line: React.FC<{k: Desk; boxes: Box[]; o: number}> = ({k, boxes, o}) => o <= 0 ? null : <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, opacity: o}}><path d={`M-20 ${boxes[0].y - 220} ${boxes.map((b) => `Q ${b.x} ${b.y - 90} ${b.x} ${b.y - 118}`).join(' ')} T 1100 ${boxes[boxes.length - 1].y - 190}`} fill="none" stroke={k.soft} strokeWidth={5} strokeDasharray="2 14" strokeLinecap="round" /></svg>;

/* ---------- What the steps build ---------- */
const PH = {x: 446, y: 560, w: 556, h: 940};
const Part: React.FC<{k: Desk; s: Step; p: number; w: number; h: number}> = ({k, s, p, w, h}) => {
  const [a, b] = s.text.map(nb), ink = k.sheetInk, dark = k.cut === 'chalk', soft = dark ? 'rgba(255,255,255,.13)' : 'rgba(20,20,30,.07)', text = (size: number, o = 1): React.CSSProperties => ({fontFamily: FONT, fontWeight: 800, fontSize: size, lineHeight: 1.12, letterSpacing: '-0.03em', color: ink, opacity: o});
  const row = (icon: string, size = 40) => <div style={{position: 'absolute', inset: 0, background: soft, borderRadius: 22, display: 'flex', alignItems: 'center', gap: 22, padding: '0 24px'}}><Icon name={icon} size={82} colour={k.cut === 'chalk' ? k.accent : k.good} draw={seg(p, 0.2, 1)} w={2} /><div><div style={text(size)}>{a}</div>{b ? <div style={text(size * 0.82, 0.72)}>{b}</div> : null}</div></div>;
  const bubble = (t: string, mine: boolean, at: number) => { const q = ease.out(seg(p, at, at + 0.4)); return <div style={{alignSelf: mine ? 'flex-end' : 'flex-start', maxWidth: '88%', background: mine ? k.good : soft, borderRadius: 24, padding: '12px 22px', opacity: q, transform: `translateY(${(1 - q) * 26}px)`, ...text(33), color: mine ? (dark ? '#08221a' : '#fff') : ink}}>{t}</div>; };
  return <div style={{position: 'absolute', width: w, height: h}}>
    {s.show === 'call' ? <div style={{position: 'absolute', inset: '8px 0', background: k.accent, borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, transform: `scale(${1 - 0.06 * Math.sin(clamp((p - 0.75) * 4) * Math.PI)})`}}><Icon name="call" size={66} colour={k.accentInk} w={2.2} /><span style={{...text(48), color: k.accentInk}}>{a}</span></div>
      : s.show === 'map' ? <div style={{position: 'absolute', inset: 0, background: dark ? '#35524a' : '#dcebd9', borderRadius: 22, overflow: 'hidden'}}><svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{position: 'absolute'}}><g stroke={dark ? '#5d7d73' : '#fff'} strokeWidth={17} fill="none"><path d={`M-10 ${h * 0.7}L${w} ${h * 0.35}M${w * 0.3} -10L${w * 0.42} ${h + 10}M${w * 0.75} -10L${w * 0.66} ${h + 10}`} /></g><path d={`M${w * 0.1} ${h * 0.66}L${w * 0.35} ${h * 0.56}L${w * 0.7} ${h * 0.46}`} stroke={k.accent} strokeWidth={9} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={`${seg(p, 0.3, 0.9)} 2`} opacity={seg(p, 0.3, 0.33)} /></svg><div style={{position: 'absolute', left: w * 0.7 - 42, top: h * 0.46 - 78 - (1 - spring(p - 0.5, 1.6, 0.4)) * 60, opacity: seg(p, 0.5, 0.6)}}><Icon name="pin" size={84} colour={k.bad} w={2.4} /></div><div style={{position: 'absolute', left: 16, bottom: 14, background: k.sheet, borderRadius: 14, padding: '6px 16px', ...text(32)}}>{a}</div></div>
      : s.show === 'reply' ? <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 12}}>{bubble(a, false, 0)}{bubble(b, true, 0.45)}</div>
      : s.show === 'work' ? <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', gap: 16}}>{[a, b].filter(Boolean).map((t, i) => <div key={i} style={{flex: 1, height: h - 8, borderRadius: 22, background: k.cards[(i + 1) % 4][0], display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 6, transform: `scale(${spring(p - i * 0.2, 1.8, 0.55)})`}}><Icon name={i ? 'star' : 'person'} size={62} colour={k.cards[(i + 1) % 4][1]} w={2} /><span style={{...text(t.length > 12 ? 29 : 35), color: k.cards[(i + 1) % 4][1], textAlign: 'center'}}>{t}</span></div>)}</div>
      : row(s.show === 'hours' ? 'clock' : s.show === 'booked' ? 'calendar' : s.show === 'reminder' ? 'bell' : 'book')}
  </div>;
};
const at = (f: number, a: number, z = a + 0.4) => ease.out(seg(f, a, z));
/** The shop's page, or Orbit's screen. It starts empty and every product step fills one part. */
const Screen: React.FC<{k: Desk; reel: Reel; shop: string; kind: string; steps: {s: Step; at: number}[]; now: number; b: Box}> = ({k, reel, shop, kind, steps, now, b}) => {
  const orbit = reel.project === 'orbit', n = steps.length, head = 176, gap = 18, h = Math.min(290, (PH.h - head - 48 - gap * (n - 1)) / n), w = PH.w - 56, tall = head + n * (h + gap) + 14;
  return <div style={{position: 'absolute', left: b.x, top: b.y, width: PH.w, height: tall, transform: `rotate(${b.r}deg) scale(${b.s})`}}>
    <Piece k={k} w={PH.w} h={tall} bg={k.sheet} seed={13} tape={false}>
      <div style={{position: 'absolute', left: 28, right: 28, top: 26, height: head - 40, display: 'flex', alignItems: 'center', gap: 20}}>
        <div style={{width: 92, height: 92, borderRadius: orbit ? 50 : 24, background: orbit ? '#5b4ce0' : k.accent, display: 'grid', placeItems: 'center', fontFamily: 'Anton', fontSize: 52, color: orbit ? '#fff' : k.accentInk, flex: 'none'}}>{orbit ? 'A' : shop[0]}</div>
        <div style={{fontFamily: FONT, fontWeight: 800, color: k.sheetInk, letterSpacing: '-0.03em', whiteSpace: 'nowrap'}}><div style={{fontSize: orbit ? 40 : shop.length > 10 ? 42 : 50, lineHeight: 1.1}}>{orbit ? 'Aria, by Orbit' : shop}</div><div style={{fontSize: 30, opacity: 0.72, marginTop: 4}}>{orbit ? 'Coming soon · example' : `${kind} · example`}</div></div>
      </div>
      {Array.from({length: n}, (_, i) => { const x = steps[i], top = head + i * (h + gap), on = x ? spring(now - x.at, 1.9, 0.62) : 0; return <div key={i} style={{position: 'absolute', left: 28, top, width: w, height: h}}><div style={{position: 'absolute', inset: 0, borderRadius: 22, border: `4px dashed ${k.sheetInk}`, opacity: 0.2 * (1 - clamp(on))}} />{x && now >= x.at ? <div style={{transform: `scale(${0.8 + 0.2 * on})`, opacity: seg(now, x.at, x.at + 0.12), width: w, height: h}}><Part k={k} s={x.s} p={seg(now, x.at, x.at + 1)} w={w} h={h} /></div> : null}</div>; })}
    </Piece>
    {steps.map((x, i) => <Ring key={i} x={6} y={head + i * (h + gap) - 16} w={PH.w - 12} h={h + 32} colour={k.bad} p={ease.inOut(seg(now, x.at + 0.45, x.at + 0.95))} fade={1 - seg(now, x.at + 1.7, x.at + 2)} />)}
  </div>;
};
/** A plain step: one big drawing, drawn as you watch, with a strip of words under it. */
const Drawing: React.FC<{k: Desk; s: Step; i: number; now: number; from: number; to: number}> = ({k, s, i, now, from, to}) => {
  if (now < from - 0.02 || now > to + 0.4) return null; const q = spring(now - from, 1.5, 0.62), out = ease.in(seg(now, to, to + 0.3)), [bg, ink] = k.cards[i % 4], [a, b] = s.text.map(nb);
  return <div style={{position: 'absolute', left: PH.x, top: PH.y, width: PH.w, height: PH.h, transform: `translate(${(1 - q) * 620 + out * 700}px, ${out * -90}px) rotate(${(1 - q) * 9 + out * 12 + 1.2}deg)`}}>
    <Piece k={k} w={PH.w} h={PH.h} bg={k.sheet} seed={i + 21}>
      <div style={{position: 'absolute', left: 48, top: 70, width: PH.w - 96, height: 460, borderRadius: 34, background: bg, display: 'grid', placeItems: 'center'}}><Grain o={0.16} radius={34} /><div style={{transform: `rotate(${Math.sin((now - from) * 2.2) * 3}deg)`}}><Icon name={PICTURE[s.show] ?? s.show} size={330} colour={ink} draw={ease.inOut(seg(now, from + 0.1, from + 0.9))} w={1.3} /></div></div>
      <div style={{position: 'absolute', left: 40, right: 40, top: 580, textAlign: 'center', fontFamily: FONT, fontWeight: 800, letterSpacing: '-0.035em', color: k.sheetInk}}><div style={{fontSize: Math.max(42, Math.min(62, 860 / a.length)), lineHeight: 1.12, textWrap: 'balance', clipPath: `inset(0 ${(1 - ease.out(seg(now, from + 0.45, from + 0.95))) * 100}% 0 0)`}}>{a}</div>{b ? <div style={{fontSize: 42, lineHeight: 1.18, opacity: 0.75 * at(now, from + 0.8), marginTop: 16}}>{b}</div> : null}</div>
    </Piece>
    <Ring x={30} y={556} w={PH.w - 60} h={a.length > 20 ? 160 : 118} colour={k.bad} p={ease.inOut(seg(now, from + 0.95, from + 1.4))} />
  </div>;
};
/** Two slips side by side. The bad one is crossed out and drops, the good one gets its tick. */
const Versus: React.FC<{k: Desk; s: Extract<SceneSpec, {type: 'versus'}>; now: number; len: number}> = ({k, s, now, len}) => {
  if (now < -0.1) return null; const a = spring(now + 0.05, 1.6, 0.6), b = spring(now - 0.25, 1.6, 0.6), hit = Math.max(1, len * 0.42), cross = spring(now - hit, 2, 0.5), drop = ease.inOut(seg(now, hit + 0.3, hit + 0.8)), good = spring(now - hit - 0.45, 2, 0.5);
  const slip = (t: [string, string], left: boolean) => <Piece k={k} w={470} h={620} bg={left ? k.sheet : k.cards[2][0]} seed={left ? 31 : 32}><div style={{position: 'absolute', inset: 40, display: 'flex', flexDirection: 'column', gap: 26, color: left ? k.sheetInk : k.cards[2][1], fontFamily: FONT, fontWeight: 800, letterSpacing: '-0.035em'}}><Icon name={left ? 'note' : 'star'} size={150} colour={left ? k.sheetInk : k.cards[2][1]} /><div style={{fontSize: t[0].length > 12 ? 52 : 64, lineHeight: 1.06}}>{nb(t[0])}</div><div style={{fontSize: 42, lineHeight: 1.2, opacity: 0.8, textWrap: 'balance'}}>{nb(t[1])}</div></div></Piece>;
  return <>
    <div style={{position: 'absolute', left: 48, top: 700, transform: `translate(${(a - 1) * 620}px, ${drop * 70}px) rotate(${-3 - drop * 7}deg)`, opacity: 1 - drop * 0.25, width: 470, height: 620}}>{slip(s.bad, true)}<div style={{position: 'absolute', left: -14, top: -40, width: 150, height: 150, borderRadius: 90, background: k.bad, display: 'grid', placeItems: 'center', transform: `scale(${cross})`, boxShadow: '0 6px 16px rgba(0,0,0,.3)'}}><Icon name="cross" size={104} colour={k.cut === 'chalk' ? '#2b0500' : '#fff'} w={3} /></div></div>
    <div style={{position: 'absolute', left: 562, top: 700, transform: `translate(${(1 - b) * 620}px, ${-drop * 40}px) rotate(3deg) scale(${1 + 0.06 * drop})`, width: 470, height: 620}}>{slip(s.good, false)}<div style={{position: 'absolute', right: -14, top: -40, width: 150, height: 150, borderRadius: 90, background: k.good, display: 'grid', placeItems: 'center', transform: `scale(${good})`, boxShadow: '0 6px 16px rgba(0,0,0,.3)'}}><Icon name="tick" size={104} colour={k.cut === 'chalk' ? '#0b2016' : '#fff'} w={3} /></div></div>
  </>;
};

/* ---------- The ending ---------- */
const End: React.FC<{k: Desk; reel: Reel; now: number}> = ({k, reel, now}) => {
  const a = spring(now, 1.5, 0.6), b = spring(now - 0.45, 1.6, 0.58), c = spring(now - 1.1, 1.8, 0.55), big = (size: number, colour = k.ink): React.CSSProperties => ({fontFamily: FONT, fontWeight: 800, fontSize: size, letterSpacing: '-0.04em', lineHeight: 1.08, color: colour, whiteSpace: 'nowrap'});
  const pill = (t: string, bg: string, ink: string) => <div style={{position: 'relative', display: 'inline-block', padding: '26px 48px', borderRadius: k.cut === 'rough' ? 8 : 999, background: bg, ...big(52, ink), transform: `scale(${c})`, boxShadow: '0 10px 22px rgba(10,8,4,.28)'}}>{t}</div>;
  if (reel.project === 'orbit') return <>
    <div style={{position: 'absolute', left: 230, top: 300 - (1 - a) * 700, transform: `rotate(${(1 - a) * 40 - 14}deg)`}}><svg width={620} height={520} viewBox="0 0 620 520" style={{overflow: 'visible', filter: 'drop-shadow(0 16px 12px rgba(10,8,4,.3))'}}>
      <path d="M96 330C20 370 10 430 90 420 220 404 470 270 546 170 590 110 540 96 470 122" fill="none" stroke={k.cards[3][0]} strokeWidth={30} strokeLinecap="round" /><circle cx={310} cy={260} r={170} fill="#5b4ce0" /><path d="M150 212c80 26 230 8 312-34M142 290c100 34 260 6 334-44" stroke="#8d80ff" strokeWidth={18} fill="none" strokeLinecap="round" /><path d="M96 330C190 340 400 240 470 122" fill="none" stroke={k.cards[3][0]} strokeWidth={30} strokeLinecap="round" pathLength={1} strokeDasharray={`${ease.inOut(seg(now, 0.25, 1))} 2`} opacity={seg(now, 0.25, 0.3)} />
      <circle cx={96 + 374 * ease.inOut(seg(now, 0.5, 2.6))} cy={330 - 208 * ease.inOut(seg(now, 0.5, 2.6)) ** 1.5} r={30} fill={k.accent} /></svg></div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 836, textAlign: 'center'}}><div style={{...big(190), transform: `scale(${0.7 + 0.3 * a})`}}>Orbit</div><div style={{...big(64), marginTop: 14, opacity: at(now, 0.4)}}>The AI front desk<br />for small businesses</div>
      <div style={{margin: '30px 0 34px'}}><span style={{display: 'inline-block', background: k.mark, border: `4px solid ${k.accent}`, padding: '8px 26px', ...big(42), transform: `scale(${b}) rotate(-2deg)`}}>Coming soon</span></div>{pill('Follow @orbit_ai_bingo', k.accent, k.accentInk)}</div></>;
  const typed = 'WEBSITE'.slice(0, Math.round(seg(now, 1.35, 2.3) * 7));
  return <>
    <div style={{position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', ...big(76), opacity: at(now, 0)}}>Your business website</div>
    <div style={{position: 'absolute', left: 130, top: 470, width: 820, height: 330, transform: `translateY(${(a - 1) * 900}px) rotate(${-2.5 + (1 - a) * 14}deg)`}}><Piece k={k} w={820} h={330} bg={k.cards[3][0]} seed={41}><div style={{position: 'absolute', left: 30, top: 141, width: 48, height: 48, borderRadius: 30, background: k.bg, boxShadow: 'inset 0 4px 6px rgba(0,0,0,.35)'}} /><div style={{position: 'absolute', inset: '0 0 0 60px', display: 'grid', placeItems: 'center', ...big(168, k.cards[3][1])}}>{PRICE}</div></Piece></div>
    <Ring x={110} y={440} w={870} h={390} colour={k.bad} p={ease.inOut(seg(now, 0.7, 1.25))} />
    <div style={{position: 'absolute', left: 130, top: 900, width: 820, height: 340, transform: `translateY(${(1 - b) * 900}px) rotate(1.5deg)`}}><Piece k={k} w={820} h={340} bg={k.sheet} seed={42}><div style={{position: 'absolute', left: 46, top: 36, ...big(44, k.sheetInk), opacity: 0.72}}>Send us a DM</div><div style={{position: 'absolute', left: 46, top: 118, ...big(128, k.cut === 'chalk' ? k.accent : k.good)}}>{typed}<span style={{opacity: now % 0.8 < 0.4 ? 0.7 : 0, fontWeight: 400}}>|</span></div><div style={{position: 'absolute', right: 34, bottom: 34, width: 96, height: 96, borderRadius: 60, background: k.good, display: 'grid', placeItems: 'center', transform: `scale(${spring(now - 2.35, 2, 0.5)})`}}><Icon name="tick" size={64} colour={k.cut === 'chalk' ? '#0b2016' : '#fff'} w={3} /></div></Piece></div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1310, textAlign: 'center', ...big(50), opacity: at(now, 1.5)}}>Infinity Web &amp; Apps<div style={{...big(40, k.soft), marginTop: 10}}>@infinity.webandapps</div></div></>;
};

export const PaperReel: React.FC<{reel: Reel}> = ({reel}) => {
  const [wait] = useState(() => delayRender('Loading fonts')); useEffect(() => { fontsReady().then(() => continueRender(wait), cancelRender); }, [wait]);
  const f = useCurrentFrame(), {fps} = useVideoConfig(), t = f / fps, k = deskOf(reel.paper), tl = timeline(reel), now = tl.findIndex((x) => t < x.at + x.len), i = now < 0 ? tl.length - 1 : now, cur = tl[i], local = t - cur.at;
  const first = reel.scenes[0] as Extract<SceneSpec, {type: 'cards'}>, steps = reel.scenes.map((s, j) => ({s, j, t: tl[j]})).filter((x): x is {s: Step; j: number; t: Timed} => x.s.type === 'step'), n = steps.length, dock = steps[0]?.t.at ?? 1e9, own = PARTS[reel.project], isPart = (s: Step) => own.includes(s.show);
  const product = steps.filter((x) => isPart(x.s)).map((x) => ({s: x.s, at: x.t.at + STEP.show})), firstPart = steps.find((x) => isPart(x.s)), lastStep = steps[n - 1], away = lastStep ? lastStep.t.at + lastStep.t.len : 1e9, gone = ease.in(seg(t, away - 0.05, away + 0.3)), end = tl[tl.length - 1].at, active = steps.findIndex((x) => x.j === i);
  const boxes = steps.map((_, c) => opening(k, c, n)), out = ease.in(seg(t, end - 0.25, end)), spec = reel.scenes[i], line = cur.says[0], home = {x: PH.x, y: PH.y, r: 0, s: 1}, side = {x: 1180, y: PH.y + 40, r: 10, s: 1};
  return <AbsoluteFill style={{background: k.bg, overflow: 'hidden', wordSpacing: '0.09em'}}>
    <div style={{position: 'absolute', inset: -120, backgroundImage: k.lines, backgroundSize: k.size, transform: k.layout === 'string' || reel.paper === 'notebook' ? undefined : `translate(${Math.sin(t * 0.25) * 26}px, ${-t * 3}px)`}} /><Grain o={k.grain} />
    <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 32% 24%, rgba(255,255,255,.22), transparent 46%), radial-gradient(circle at 75% 90%, rgba(0,0,0,.2), transparent 60%)'}} />
    <div style={{position: 'absolute', inset: 0, transform: `scale(${1 + 0.018 * seg(local, 0, cur.len)})`, transformOrigin: '50% 46%'}}>
      {t < away + 0.4 ? <div style={{position: 'absolute', inset: 0, transform: `translateX(${-gone * 1250}px)`}}>
        {k.layout === 'string' ? <Line k={k} boxes={boxes} o={1 - seg(t, dock - 0.1, dock + 0.2)} /> : null}
        {t >= dock ? steps.map((_, c) => { const b = slot(c, n); return <div key={c} style={{position: 'absolute', left: b.x - 151, top: b.y - 108, width: 302, height: 216, borderRadius: 22, border: `4px dashed ${k.soft}`, opacity: 0.55 * seg(t, dock, dock + 0.3)}} />; }) : null}
        {firstPart && t > firstPart.t.at - 0.1 ? <Screen k={k} reel={reel} shop={first.shop} kind={first.kind} steps={product} now={t} b={between(side, home, spring(t - firstPart.t.at - 0.05, 1.3, 0.72))} /> : null}
        {steps.map((x, c) => { if (isPart(x.s)) return null; const next = steps[c + 1]; return <Drawing key={c} k={k} s={x.s} i={c} now={t} from={x.t.at + STEP.lift + 0.35} to={next ? x.t.at + x.t.len - 0.05 : 1e8} />; })}
        {steps.map((x, c) => { const drop = spring(t - cardAt(c), 1.7, 0.55), b0 = boxes[c], start = {x: b0.x + (c % 2 ? 260 : -260), y: -260, r: b0.r + (c % 2 ? 38 : -38), s: 1.15}; let b = between(start, b0, drop), lift = clamp(1 - drop), dim = 0, done = 0;
          if (t >= dock) { const q = ease.inOut(seg(t, dock - 0.02 + c * 0.05, dock + 0.45 + c * 0.05)); b = between(b0, slot(c, n), q); dim = q; const l = t - x.t.at; if (l >= 0) { const up = ease.out(seg(l, STEP.lift, STEP.lift + 0.4)), down = ease.inOut(seg(l, STEP.back, STEP.back + 0.38)), hero: Box = {x: 540, y: 1000, r: c % 2 ? 5 : -5, s: 1.5}; b = between(between(b, hero, up), slot(c, n), down); lift = up * (1 - down); dim = (1 - seg(l, STEP.lift, STEP.lift + 0.12)) * q; done = spring(l - STEP.back - 0.36, 2.2, 0.5); if (l < STEP.back + 0.38 && !isPart(x.s)) b = {...b, x: b.x - 60 * lift}; } }
          else b.r += Math.sin(t * 2.4 + c) * 0.9;
          return <Card key={c} k={k} i={c} label={x.s.card} show={x.s.show} b={b} lift={lift} dim={dim} done={done} good={isPart(x.s)} />; })}
      </div> : null}
      {reel.scenes.map((s, j) => s.type === 'versus' && t > tl[j].at - 0.1 && t < tl[j].at + tl[j].len + 0.35 ? <div key={j} style={{position: 'absolute', inset: 0, transform: `translateX(${-1250 * ease.in(seg(t, tl[j].at + tl[j].len - 0.22, tl[j].at + tl[j].len + 0.12))}px)`}}><Versus k={k} s={s} now={t - tl[j].at} len={tl[j].len} /></div> : null)}
    </div>
    {cur.type !== 'end' ? <div style={{opacity: 1 - out}}>{active >= 0 ? <Chips k={k} n={n} on={active} name={steps[active].s.card} o={seg(local, 0, 0.25)} /> : <div style={{position: 'absolute', top: 246, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 32, color: k.soft}}>{cur.type === 'cards' ? `For ${first.who}` : 'Example'}</div>}
      <Words k={k} list={words(line.text, line.start, line.seconds, spec && 'keys' in spec ? spec.keys : [])} now={local} top={318} ahead={cur.type === 'cards' ? 0.62 : undefined} split={cur.type === 'cards' ? first.headline.split('\n')[0].split(/\s+/).length : twoLines(line.text) ?? Math.ceil(line.text.split(/\s+/).length / 2)} /></div> : <End k={k} reel={reel} now={local} />}
  </AbsoluteFill>;
};
