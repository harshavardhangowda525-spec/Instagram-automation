/* Realistic people for the reels. Every face is made by an open image model from a written description;
   none of them is a real person. How they were made: daily/people.md */
import React from 'react';
import {Img, staticFile} from 'remotion';
export type Who = 'red' | 'gold' | 'pink' | 'green' | 'violet' | 'blue' | 'orange' | 'teal';
const WOMEN: Record<string, Who> = {'#e2383f': 'red', '#ffc24a': 'gold', '#ffab1f': 'gold', '#c21f6b': 'pink', '#6a3dff': 'pink', '#1f55ff': 'green', '#1c8f7a': 'green', '#c98a00': 'gold'};
const MEN: Record<string, Who> = {'#6a3dff': 'violet', '#e2383f': 'orange', '#ff5a3c': 'orange', '#1f55ff': 'blue', '#1c8f7a': 'teal', '#0d7f86': 'teal'};
type P = {c?: string; who?: Who; f?: boolean; sad?: boolean};
const src = ({c = '', who, f, sad}: P) => staticFile(`people/${who ?? (f ? WOMEN : MEN)[c] ?? (f ? 'red' : 'blue')}-${sad ? 'sad' : 'happy'}.webp`);
/** The waist fades out, so nobody looks cut in half. */
const FADE = 'linear-gradient(#000 80%, transparent 99%)';
/** A person from the waist up. The box is w wide and 1.5 w tall; the shoulders may pass its sides a little. */
export const Person: React.FC<P & {w: number}> = ({w, ...p}) => <div style={{position: 'relative', width: w, height: w * 1.5, filter: 'drop-shadow(0 14px 16px rgba(40,10,30,.26))'}}><Img src={src(p)} style={{position: 'absolute', bottom: 0, left: '50%', height: w * 1.62, maxWidth: 'none', transform: 'translateX(-50%)', WebkitMaskImage: FADE, maskImage: FADE}} /></div>;
/** Only the face and shoulders, to fill a round or square picture frame. */
export const Face: React.FC<P & {z?: number}> = ({z = 1.75, ...p}) => <div style={{position: 'relative', width: '100%', height: '100%', overflow: 'hidden'}}><Img src={src(p)} style={{position: 'absolute', top: '6%', left: '50%', height: `${z * 100}%`, maxWidth: 'none', transform: 'translateX(-50%)'}} /></div>;
