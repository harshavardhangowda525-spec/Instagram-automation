/** Orbit's inbox conversation, redrawn from the real app: same colours, same layout, same behaviour. */
import {clamp, ease, seg, spring} from '../../system/time';
import {rr, SCREEN, wrap} from '../phone';

export type ChatScript = {customer: string; reply: string; yes: string; booked: string[]; shop: string; at: {m1: number; typing: number; m2: number; m3: number; booked: number}; /** When the customer, Aria and the customer again say their lines aloud. */ talk?: {start: number; seconds: number}[]};
export const drawChat = (s: ChatScript) => (c: CanvasRenderingContext2D, t: number) => {
  const {w, h} = SCREEN;
  const bg = c.createLinearGradient(0, 0, w * 0.4, h); bg.addColorStop(0, '#211c5c'); bg.addColorStop(0.35, '#14123a'); bg.addColorStop(1, '#0b0a1f'); c.fillStyle = bg; c.fillRect(0, 0, w, h);
  c.textBaseline = 'middle'; c.fillStyle = '#f1efff'; c.font = '700 34px Jakarta'; c.fillText('9:04', 62, 58);
  c.fillStyle = '#05050f'; rr(c, w / 2 - 105, 32, 210, 54, 27); c.fill();
  c.fillStyle = '#f1efff'; rr(c, w - 120, 46, 54, 26, 8); c.fill();
  // header
  c.fillStyle = '#5ee0b5'; c.beginPath(); c.arc(98, 176, 46, 0, 7); c.fill(); c.fillStyle = '#10332a'; c.font = '800 46px Jakarta'; c.textAlign = 'center'; c.fillText('A', 98, 179); c.textAlign = 'left';
  c.fillStyle = '#f1efff'; c.font = '800 44px Jakarta'; c.fillText('Aria', 168, 156); c.fillStyle = '#b3aed6'; c.font = '600 32px Jakarta'; c.fillText(s.shop, 168, 204);
  c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(0, 262, w, 2);
  let y = 312;
  const bubble = (text: string, at: number, side: 'l' | 'r', label: string, talk?: {start: number; seconds: number}) => {
    const p = spring(t - at, 1.9, 0.62); if (t < at) return;
    c.font = '600 47px Jakarta'; const lines = wrap(c, text, 540), tw = Math.max(...lines.map((l) => c.measureText(l).width), talk ? 320 : 210);
    const bw = tw + 76, bh = lines.length * 62 + 92, x = side === 'l' ? 40 : w - 40 - bw, ax = side === 'l' ? x : x + bw;
    c.save(); c.translate(ax, y + bh); c.scale(0.55 + 0.45 * p, 0.55 + 0.45 * p); c.translate(-ax, -(y + bh)); c.globalAlpha = clamp(seg(t, at, at + 0.1));
    if (side === 'r') { c.fillStyle = '#5ee0b5'; } else { c.fillStyle = '#312d63'; }
    rr(c, x, y, bw, bh, side === 'l' ? [36, 36, 36, 10] : [36, 36, 10, 36]); c.fill();
    if (side === 'l') { c.strokeStyle = 'rgba(200,190,255,.28)'; c.lineWidth = 2; c.stroke(); }
    c.fillStyle = side === 'r' ? '#1d5a48' : '#b3aed6'; c.font = '700 28px Jakarta'; c.fillText(label, x + 38, y + 40);
    c.fillStyle = side === 'r' ? '#0c2a22' : '#f4f2ff'; c.font = '600 47px Jakarta'; const said = talk ? seg(t, talk.start, talk.start + talk.seconds) * text.length : Infinity; let n = 0;
    lines.forEach((l, i) => { let wx = x + 38; for (const w of l.split(' ')) { c.save(); c.globalAlpha *= n <= said ? 1 : 0.38; c.fillText(w, wx, y + 96 + i * 62); c.restore(); wx += c.measureText(`${w} `).width; n += w.length + 1; } });
    if (talk && t > talk.start && t < talk.start + talk.seconds) for (let k = 0; k < 5; k++) { const v = 10 + 22 * Math.abs(Math.sin(t * 11 + k * 1.7)); rr(c, x + bw - 92 + k * 13, y + 40 - v / 2, 7, v, 3); c.fill(); }
    c.restore();
    y += (bh + 28) * ease.out(seg(t, at, at + 0.25));
  };
  bubble(s.customer, s.at.m1, 'l', 'Customer · 9:04 PM', s.talk?.[0]);
  if (t > s.at.typing && t < s.at.m2) { const p = spring(t - s.at.typing, 2.4, 0.6); c.fillStyle = '#5ee0b5'; c.save(); c.translate(w - 40, y); c.scale(p, p); rr(c, -170, 0, 170, 92, [36, 36, 10, 36]); c.fill(); c.fillStyle = '#10332a'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(-122 + i * 37, 46 - Math.max(0, Math.sin((t * 2.2 - i * 0.16) * 6.28)) * 13, 9, 0, 7); c.fill(); } c.restore(); }
  bubble(s.reply, s.at.m2, 'r', 'Aria · 9:04 PM', s.talk?.[1]); bubble(s.yes, s.at.m3, 'l', 'Customer · 9:05 PM', s.talk?.[2]);
  if (t > s.at.booked) {
    const p = spring(t - s.at.booked, 1.7, 0.6), bh = 300; c.save(); c.translate(w / 2, y + 16 + bh / 2); c.scale(0.7 + 0.3 * p, 0.7 + 0.3 * p); c.translate(-w / 2, -bh / 2); c.globalAlpha = seg(t, s.at.booked, s.at.booked + 0.12);
    const g = c.createLinearGradient(40, 0, w, bh); g.addColorStop(0, '#fbfaff'); g.addColorStop(1, '#e4deff'); c.fillStyle = g; rr(c, 40, 0, w - 80, bh, 44); c.fill();
    c.fillStyle = '#5b4ce0'; c.beginPath(); c.arc(148, bh / 2, 62, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 14; c.lineCap = c.lineJoin = 'round';
    const k = ease.out(seg(t, s.at.booked + 0.12, s.at.booked + 0.5)), P = [[120, bh / 2 + 2], [140, bh / 2 + 24], [178, bh / 2 - 22]]; c.beginPath(); c.moveTo(P[0][0], P[0][1]);
    const a = Math.min(1, k * 2.6), b = clamp((k - 0.385) / 0.615); c.lineTo(P[0][0] + (P[1][0] - P[0][0]) * a, P[0][1] + (P[1][1] - P[0][1]) * a); if (b > 0) c.lineTo(P[1][0] + (P[2][0] - P[1][0]) * b, P[1][1] + (P[2][1] - P[1][1]) * b); c.stroke();
    c.fillStyle = '#5b4ce0'; c.font = '800 34px Jakarta'; c.fillText('Booked', 246, 78); c.fillStyle = '#17162a'; c.font = '800 56px Jakarta'; c.fillText(s.booked[0], 246, 146); c.fillStyle = '#4b4768'; c.font = '700 42px Jakarta'; c.fillText(s.booked[1], 246, 212); c.restore();
  }
  // reply bar
  c.fillStyle = '#1f1b4a'; rr(c, 40, h - 176, w - 80, 104, 52); c.fill(); c.strokeStyle = 'rgba(200,190,255,.25)'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#a19bcb'; c.font = '600 36px Jakarta'; c.fillText(t > s.at.booked ? 'Booked by Aria' : t > s.at.typing && t < s.at.m2 ? 'Aria is replying' : 'Message', 92, h - 122);
  c.fillStyle = '#6a5af0'; c.beginPath(); c.arc(w - 96, h - 124, 40, 0, 7); c.fill();
  c.fillStyle = 'rgba(255,255,255,.7)'; rr(c, w / 2 - 130, h - 34, 260, 9, 5); c.fill();
};
