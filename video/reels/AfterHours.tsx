import React from 'react';
import {AbsoluteFill, Html5Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {orbit, safe} from '../system/brand';
import {ease, seg} from '../system/time';
import {KineticType, Pill, Scrim} from '../system/type';
import {afterHours} from '../three/afterHours';
import {Stage3D} from '../three/engine';
import {copy, messages, T} from './after-hours.data';

const Unread: React.FC = () => {
  const f = useCurrentFrame(), {fps} = useVideoConfig(), t = f / fps;
  const n = messages.filter((m) => t > m.at + 0.35).length + (t > T.last ? 1 : 0), inP = ease.out(seg(t, 2.75, 3.2)), out = ease.in(seg(t, T.open - 0.35, T.open));
  if (t < 2.7 || out >= 1) return null;
  const since = Math.min(...messages.map((m) => (t > m.at + 0.35 ? t - m.at - 0.35 : 9)), t > T.last ? t - T.last : 9), pop = 1 + 0.13 * Math.exp(-since * 11);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: safe.top - 10, display: 'flex', justifyContent: 'center', opacity: inP * (1 - out), transform: `translateY(${(1 - inP) * -60 - out * 60}px)`}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 24, background: 'rgba(12,10,20,.86)', borderRadius: 999, padding: '18px 44px 18px 20px', fontFamily: 'Jakarta', fontWeight: 800, fontSize: 52, color: '#fff', letterSpacing: '-0.02em'}}>
        <span style={{background: orbit.coral, color: '#2b0900', borderRadius: 999, minWidth: 104, padding: '8px 16px', textAlign: 'center', fontVariantNumeric: 'tabular-nums', transform: `scale(${pop})`}}>{n}</span>unanswered
      </div>
    </div>
  );
};
export const AfterHours: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Stage3D shot={afterHours} props={{}} />
    <Scrim out={T.hookOut} />
    <div style={{position: 'absolute', left: safe.left, top: safe.top}}>
      <KineticType text={copy.hook1} at={-0.2} out={T.hookOut} size={88} />
      <KineticType text={copy.hook2} at={T.line2} out={T.hookOut + 0.05} size={88} colour="#ffd2a6" />
    </div>
    <Unread />
    <div style={{position: 'absolute', left: 0, right: 0, top: safe.top - 20}}>
      <KineticType text={copy.answer} at={T.booked + 0.1} out={T.phoneOut - 0.1} size={84} align="center" />
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1010, textAlign: 'center'}}>
      <KineticType text={copy.name} at={T.end + 0.25} size={210} align="center" by="char" stagger={0.05} tracking={-0.05} />
      <KineticType text={copy.what} at={T.end + 0.65} size={66} align="center" weight={700} colour={orbit.ink} leading={1.18} style={{marginTop: 6}} />
      <div style={{marginTop: 44}}><Pill text={copy.cta} at={T.end + 1.25} bg={orbit.mint} ink={orbit.mintInk} /></div>
    </div>
    <Note />
    <Html5Audio src={staticFile('audio/after-hours.wav')} />
  </AbsoluteFill>
);
const Note: React.FC = () => {
  const f = useCurrentFrame(), {fps} = useVideoConfig(), t = f / fps, o = seg(t, T.end + 1.1, T.end + 1.5), ex = seg(t, 2.9, 3.2) * (1 - seg(t, T.open - 0.3, T.open));
  return <>
    <div style={{position: 'absolute', left: 0, right: 0, top: 922, textAlign: 'center', fontFamily: 'Jakarta', fontWeight: 700, fontSize: 40, letterSpacing: '0.02em', color: orbit.mint, opacity: o}}>{copy.soon}</div>
    <div style={{position: 'absolute', left: 0, right: 0, bottom: safe.bottom - 60, textAlign: 'center', fontFamily: 'Jakarta', fontWeight: 600, fontSize: 30, color: '#fff', opacity: ex}}><span style={{background: 'rgba(12,10,20,.8)', padding: '10px 24px', borderRadius: 99}}>{copy.note}</span></div>
  </>;
};
