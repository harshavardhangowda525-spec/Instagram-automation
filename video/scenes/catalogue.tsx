/** Previews of every reusable scene, with example data. */
import React from 'react';
import {Composition} from 'remotion';
import {Stage3D} from '../three/engine';
import * as L from './library';
import {chat, messages} from '../reels/after-hours.data';
import {clinic, copy, results} from '../reels/lights-on.data';

const shift = messages.map((m) => ({...m, at: m.at - 1.6}));
const list: [string, number, React.FC][] = [
  ['scene-1-shutter-slam', 3, () => <Stage3D shot={L.shutterSlam} props={{word: 'CLOSED'}} />],
  ['scene-2-message-wall', 5, () => <Stage3D shot={L.messageWall} props={{messages: shift, seconds: 5.2}} />],
  ['scene-3-thrown-message', 3, () => <Stage3D shot={L.thrownMessage} props={{text: 'Can you send me the price again?', time: '7:40 PM', at: 0.7}} />],
  ['scene-4-planet-reveal', 4, () => <Stage3D shot={L.planetReveal} props={{}} />],
  ['scene-5-phone-chat', 6, () => <Stage3D shot={L.phoneChat} props={{...chat, shop: 'Orbit, for Glow Studio (example)', at: {m1: 1, typing: 1.6, m2: 2.3, m3: 3.4, booked: 4.2}}} />],
  ['scene-6-phone-site', 7, () => <Stage3D shot={L.phoneSite} props={{query: copy.query, results, missing: copy.missing, site: clinic, at: {search: 0.6, typed: 1.8, rows: [1.9, 2.1, 2.3], miss: 2.7, build: 4, blocks: [4.2, 4.5, 4.8, 5.1], charge: 5.5, live: 6.4}}} />],
  ['scene-7-street-ignite', 4, () => <Stage3D shot={L.streetIgnite} props={{hero: {name: 'Move Well', kind: 'Physiotherapy', bg: '#f2fff6', ink: '#0b6b4a'}, at: 1.2}} />],
  ['scene-8-hanging-sign', 4, () => <Stage3D shot={L.hangingSign} props={{text: 'Open now'}} />],
];
export const Catalogue: React.FC = () => <>{list.map(([id, s, C]) => <Composition key={id} id={id} component={C} durationInFrames={s * 30} fps={30} width={1080} height={1920} />)}</>;
