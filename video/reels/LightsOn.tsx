import React from 'react';
import {AbsoluteFill, Html5Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {infinity, safe} from '../system/brand';
import {seg} from '../system/time';
import {KineticType, Pill, Scrim} from '../system/type';
import {Stage3D} from '../three/engine';
import {lightsOn} from '../three/lightsOn';
import {copy, T} from './lights-on.data';

const Fade: React.FC<{at: number; out?: number; children: React.ReactNode; style: React.CSSProperties}> = ({at, out = 1e9, children, style}) => {
  const f = useCurrentFrame(), {fps} = useVideoConfig(), t = f / fps; return <div style={{position: 'absolute', left: 0, right: 0, textAlign: 'center', fontFamily: 'Jakarta', ...style, opacity: seg(t, at, at + 0.35) * (1 - seg(t, out, out + 0.2))}}>{children}</div>;
};
export const LightsOn: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Stage3D shot={lightsOn} props={{}} />
    <Scrim out={T.hookOut} height={620} strength={0.55} />
    <div style={{position: 'absolute', left: safe.left, top: safe.top}}>
      <KineticType text={copy.hook1} at={-0.75} out={T.hookOut} size={92} />
      <KineticType text={copy.hook2} at={T.line2} out={T.hookOut + 0.05} size={92} colour="#8fbcff" />
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: safe.top + 10}}>
      <KineticType text={`${copy.found1}\n${copy.found2}`} at={T.found - 0.35} out={T.foundOut - 0.5} size={108} align="center" leading={1.04} />
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 330}}><KineticType text={copy.offer} at={T.price + 0.7} size={74} align="center" /></div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 960, textAlign: 'center'}}><Pill text={copy.cta} at={T.price + 1.3} bg={infinity.blue} ink="#04122e" size={62} /></div>
    <Fade at={T.price + 1.7} style={{top: 1132, fontSize: 54, fontWeight: 700, color: infinity.ink}}>{copy.brand}</Fade>
    <Fade at={0.9} out={T.hookOut} style={{bottom: safe.bottom + 20, fontSize: 32, fontWeight: 600, color: '#c6d2ea'}}>{copy.note}</Fade>
    <Html5Audio src={staticFile('audio/lights-on.wav')} />
  </AbsoluteFill>
);
