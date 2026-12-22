/** Kinetic type. Letters rise out of a mask with overlapping timing and a touch of directional blur. */
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {ease, seg, spring} from './time';
import {font} from './brand';

type Props = {text: string; at: number; out?: number; size: number; colour?: string; weight?: number; family?: string; stagger?: number; align?: 'left' | 'center'; tracking?: number; leading?: number; by?: 'word' | 'char'; style?: React.CSSProperties};
export const KineticType: React.FC<Props> = ({text, at, out = 1e9, size, colour = '#fff', weight = 800, family = font.body, stagger = 0.045, align = 'left', tracking = -0.035, leading = 1.08, by = 'word', style}) => {
  const f = useCurrentFrame(), {fps} = useVideoConfig(), t = f / fps; let n = 0;
  if (t < at - 0.05 || t > out + 0.6) return null;
  return (
    <div style={{fontFamily: family, fontWeight: weight, fontSize: size, lineHeight: leading, letterSpacing: `${tracking}em`, color: colour, textAlign: align, ...style}}>
      {text.split('\n').map((line, li) => (
        <div key={li} style={{whiteSpace: 'nowrap'}}>
          {(by === 'word' ? line.split(' ') : [...line]).map((w, i) => {
            const d = n++ * stagger, a = ease.out(seg(t, at + d, at + d + 0.55)), b = ease.in(seg(t, out + d * 0.5, out + d * 0.5 + 0.28));
            const y = (1 - a) * 112 - b * 112, blur = (Math.abs(a - ease.out(seg(t - 1 / fps, at + d, at + d + 0.55))) + b * 0.25) * size * 0.16;
            return (
              <span key={i} style={{display: 'inline-block', overflow: 'hidden', padding: '0.06em 0.05em 0.2em', margin: '-0.06em -0.05em -0.2em', marginRight: by === 'word' ? '0.2em' : '-0.05em', verticalAlign: 'top'}}>
                <span style={{display: 'inline-block', whiteSpace: 'pre', transform: `translateY(${y}%) rotate(${(1 - a) * 5}deg)`, transformOrigin: '0% 100%', filter: blur > 0.6 ? `blur(${Math.min(14, blur)}px)` : undefined}}>{w}</span>
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};
/** A solid pill button that lands with weight. */
export const Pill: React.FC<{text: string; at: number; bg: string; ink: string; size?: number}> = ({text, at, bg, ink, size = 46}) => {
  const f = useCurrentFrame(), {fps} = useVideoConfig(), t = f / fps, p = spring(t - at, 1.7, 0.6); if (t < at) return null;
  return <div style={{display: 'inline-block', fontFamily: font.body, fontWeight: 800, fontSize: size, letterSpacing: '-0.02em', color: ink, background: bg, borderRadius: 999, padding: `${size * 0.52}px ${size * 0.95}px`, transform: `translateY(${(1 - p) * 90}px) scale(${0.86 + 0.14 * p})`, opacity: seg(t, at, at + 0.1), whiteSpace: 'nowrap'}}>{text}</div>;
};
/** Darkens the picture behind a headline so it reads over bright or busy detail. */
export const Scrim: React.FC<{out: number; height?: number; strength?: number}> = ({out, height = 760, strength = 0.8}) => {
  const f = useCurrentFrame(), {fps} = useVideoConfig(), o = 1 - seg(f / fps, out, out + 0.4); if (o <= 0) return null;
  const a = (k: number) => `rgba(8,4,6,${(strength * k).toFixed(3)})`;
  return <div style={{position: 'absolute', left: 0, right: 0, top: 0, height, opacity: o, background: `linear-gradient(${a(0.75)}, ${a(1)} 32%, ${a(0.92)} 52%, ${a(0.4)} 78%, ${a(0)})`}} />;
};
