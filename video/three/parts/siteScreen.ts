/** Phone screens for website ads: a neutral local search, then a small business site assembling itself. */
import {clamp, ease, seg, spring} from '../../system/time';
import {rr, SCREEN, wrap} from '../phone';

export type SiteScript = {
  /** Tooth icons for dental clinics; every other business gets its initial. */
  dental?: boolean;
  /** A green card in the middle of the page when it goes live, clear of Instagram's own buttons. */
  toast?: string;
  query: string; results: string[]; missing: string; site: {name: string; kind: string; headline: string; open: string};
  at: {search: number; typed: number; rows: number[]; miss: number; build: number; blocks: number[]; charge: number; live: number; again?: number};
};
const tooth = (c: CanvasRenderingContext2D, x: number, y: number, s: number) => { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(0, -38); c.bezierCurveTo(16, -52, 46, -48, 44, -14); c.bezierCurveTo(43, 8, 32, 20, 28, 46); c.bezierCurveTo(25, 60, 13, 58, 11, 42); c.bezierCurveTo(8, 22, -8, 22, -11, 42); c.bezierCurveTo(-13, 58, -25, 60, -28, 46); c.bezierCurveTo(-32, 20, -43, 8, -44, -14); c.bezierCurveTo(-46, -48, -16, -52, 0, -38); c.fill(); c.restore(); };
export const drawSite = (s: SiteScript) => (c: CanvasRenderingContext2D, t: number) => {
  const {w, h} = SCREEN, a = s.at, again = a.again ?? Infinity, found = t > again; c.textBaseline = 'middle';
  const mark = (cc: CanvasRenderingContext2D, x: number, y: number, k: number, name = s.site.name) => { if (s.dental !== false) return tooth(cc, x, y, k); cc.save(); cc.font = `800 ${96 * k}px Jakarta`; cc.textAlign = 'center'; cc.fillText(name[0].toUpperCase(), x, y + 3 * k); cc.restore(); };
  c.fillStyle = '#eef1f6'; c.fillRect(0, 0, w, h);
  // --- search
  if (t < a.build + 0.4 || found) {
    c.fillStyle = '#10151f'; c.font = '800 58px Jakarta'; c.fillText('Search nearby', 54, 190);
    c.fillStyle = '#fff'; rr(c, 44, 250, w - 88, 124, 62); c.fill(); c.strokeStyle = '#2563eb'; c.lineWidth = 5; c.stroke();
    c.strokeStyle = '#5b6780'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.arc(112, 308, 22, 0, 7); c.stroke(); c.beginPath(); c.moveTo(129, 325); c.lineTo(143, 339); c.stroke();
    const n = Math.round(seg(t, a.search + 0.35, a.typed) * s.query.length), typed = s.query.slice(0, n); c.fillStyle = '#10151f'; c.font = '700 52px Jakarta'; c.fillText(typed, 172, 314);
    if (Math.floor(t * 2.6) % 2 === 0 || t < a.typed) { c.fillStyle = '#2563eb'; c.fillRect(178 + c.measureText(typed).width, 284, 5, 58); }
    s.results.forEach((name, i) => {
      const p = spring(t - a.rows[i], 1.9, 0.62); if (t < a.rows[i]) return; const y = 430 + i * 246; c.save(); c.translate(w / 2, y + 108 + (1 - p) * 130); c.scale(0.9 + 0.1 * p, 0.9 + 0.1 * p); c.translate(-w / 2, -108); c.globalAlpha = seg(t, a.rows[i], a.rows[i] + 0.1);
      c.fillStyle = '#fff'; rr(c, 44, 0, w - 88, 216, 36); c.fill(); c.fillStyle = ['#ffd9b8', '#c9ecdc', '#d9d3ff'][i]; rr(c, 72, 28, 160, 160, 26); c.fill(); c.fillStyle = ['#b0602a', '#20805a', '#5647c4'][i]; mark(c, 152, 108, 1.05, name);
      c.fillStyle = '#10151f'; c.font = '800 46px Jakarta'; c.fillText(name, 264, 76); c.fillStyle = '#26303f'; c.font = '700 36px Jakarta'; c.fillText('Website  ·  Call  ·  Directions', 264, 142); c.restore();
    });
    const p = spring(t - a.miss, 2.1, 0.45); if (t > a.miss && !found) { const y = 1190; c.save(); c.translate(w / 2, y + 150); c.scale(1.25 - 0.25 * p, 1.25 - 0.25 * p); c.translate(-w / 2, -150); c.globalAlpha = seg(t, a.miss, a.miss + 0.08); c.fillStyle = '#2a0d10'; rr(c, 44, 0, w - 88, 290, 40); c.fill(); c.setLineDash([22, 16]); c.strokeStyle = '#ff6b5e'; c.lineWidth = 6; c.stroke(); c.setLineDash([]); c.fillStyle = '#fff'; c.font = '800 60px Jakarta'; c.fillText(s.site.name, 92, 88); c.fillStyle = '#ffb1a8'; c.font = '700 44px Jakarta'; wrap(c, s.missing, 700).forEach((l, i) => c.fillText(l, 92, 164 + i * 58)); c.restore(); }
  }
  // --- the same search again: this time there is a website to visit
  if (found) {
    const p = spring(t - again - 0.4, 2.0, 0.5), y = 430 + 3 * 246; c.save(); c.translate(w / 2, y + 125); c.scale(0.9 + 0.1 * p, 0.9 + 0.1 * p); c.translate(-w / 2, -125); c.globalAlpha = seg(t, again + 0.4, again + 0.5);
    c.fillStyle = '#0a57c9'; rr(c, 44, 0, w - 88, 250, 40); c.fill(); c.fillStyle = '#fff'; rr(c, 72, 45, 160, 160, 26); c.fill(); c.fillStyle = '#0a57c9'; mark(c, 152, 125, 1.05);
    c.fillStyle = '#fff'; c.font = '800 56px Jakarta'; c.fillText(s.site.name, 264, 72); c.font = '700 38px Jakarta'; c.fillText('Website  ·  Call  ·  Directions', 264, 134); c.fillStyle = '#c8f7de'; c.fillText(s.site.open, 264, 190); c.restore();
  }
  // --- website: a clean sheet wipes up, then each block drops into place
  const sheet = ease.inOut(seg(t, a.build, a.build + 0.4)) * (1 - ease.inOut(seg(t, again, again + 0.4))); if (sheet > 0) {
    c.save(); c.beginPath(); c.rect(0, h * (1 - sheet), w, h); c.clip(); c.fillStyle = '#f7fbff'; c.fillRect(0, 0, w, h);
    const block = (i: number, y: number, bh: number, draw: () => void) => { const at = a.blocks[i], q = ease.out(seg(t, at, at + 0.42)); c.strokeStyle = '#5f93dd'; c.lineWidth = 6; c.setLineDash([16, 14]); if (q < 1) { rr(c, 40, y, w - 80, bh, 34); c.stroke(); } c.setLineDash([]); if (t < at) return; const k = t - at - 0.2, sq = k > 0 ? 0.025 * Math.exp(-k * 12) * Math.cos(k * 40) : 0; c.save(); c.translate(w / 2, y + bh / 2 - (1 - q) * 900); c.scale(1 + sq, 1 - sq); c.translate(-w / 2, -bh / 2); draw(); c.restore(); };
    block(0, 116, 116, () => { c.fillStyle = '#0a57c9'; rr(c, 40, 0, w - 80, 116, 34); c.fill(); c.fillStyle = '#fff'; mark(c, 104, 60, 0.62); c.font = '800 46px Jakarta'; c.fillText(s.site.name, 156, 61); for (let i = 0; i < 3; i++) c.fillRect(w - 134, 40 + i * 17, 50, 6); });
    block(1, 256, 760, () => {
      const g = c.createLinearGradient(0, 0, w, 760); g.addColorStop(0, '#0d6be8'); g.addColorStop(1, '#58c4ff'); c.fillStyle = g; rr(c, 40, 0, w - 80, 760, 40); c.fill(); c.save(); c.clip();
      c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.arc(w - 170, 610, 330, 0, 7); c.fill(); c.fillStyle = '#fff'; mark(c, w - 220, 590, 3.4); c.fillStyle = 'rgba(10,87,201,.16)'; mark(c, w - 204, 604, 2.5); c.restore();
      c.fillStyle = '#fff'; c.font = '800 78px Jakarta'; wrap(c, s.site.headline, 700).forEach((l, i) => c.fillText(l, 88, 104 + i * 88));
      c.fillStyle = '#ffb347'; rr(c, 88, 600, 300, 108, 54); c.fill(); c.fillStyle = '#2b1600'; c.font = '800 46px Jakarta'; c.fillText('Call now', 142, 656); });
    block(2, 1046, 190, () => { c.fillStyle = '#e2f7ec'; rr(c, 40, 0, w - 80, 190, 36); c.fill(); c.fillStyle = '#12a066'; c.beginPath(); c.arc(114, 95, 20, 0, 7); c.fill(); c.fillStyle = '#0c3d29'; c.font = '800 50px Jakarta'; c.fillText(s.site.open, 160, 97); });
    block(3, 1266, 380, () => { c.fillStyle = '#dfe7ef'; rr(c, 40, 0, w - 80, 380, 36); c.fill(); c.save(); c.clip(); c.strokeStyle = '#fff'; c.lineWidth = 34; for (const [x1, y1, x2, y2] of [[0, 110, w, 60], [0, 300, w, 250], [230, 0, 300, 380], [600, 0, 560, 380]]) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); } c.fillStyle = '#bfe3c8'; rr(c, 330, 120, 190, 120, 14); c.fill(); c.restore(); c.fillStyle = '#e5383b'; c.beginPath(); c.arc(430, 150, 52, Math.PI * 0.85, Math.PI * 2.15); c.lineTo(430, 262); c.closePath(); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(430, 150, 20, 0, 7); c.fill(); });
    const load = ease.inOut(seg(t, a.charge, a.live)); if (load > 0) { c.fillStyle = 'rgba(10,20,50,.12)'; rr(c, 40, 1690, w - 80, 34, 17); c.fill(); c.fillStyle = load < 1 ? '#0a57c9' : '#12a066'; rr(c, 40, 1690, (w - 80) * clamp(load, 0.05, 1), 34, 17); c.fill(); c.fillStyle = load < 1 ? '#10151f' : '#0b7a4c'; c.font = `800 ${load < 1 ? 42 : 66}px Jakarta`; c.textAlign = 'center'; c.fillText(load < 1 ? 'Going live' : 'Live', w / 2, 1772); c.textAlign = 'left'; }
    if (t > a.live) { c.fillStyle = `rgba(255,255,255,${0.4 * Math.exp(-(t - a.live) * 9)})`; c.fillRect(0, 0, w, h); }
    if (s.toast && t > a.live) { const p = spring(t - a.live, 1.9, 0.55); c.save(); c.translate(w / 2, 1300); c.scale(0.6 + 0.4 * p, 0.6 + 0.4 * p); c.shadowColor = 'rgba(0,30,20,.45)'; c.shadowBlur = 60; c.fillStyle = '#0b8a55'; rr(c, -370, -110, 740, 220, 60); c.fill(); c.shadowBlur = 0; c.fillStyle = '#fff'; c.font = '800 74px Jakarta'; c.textAlign = 'center'; c.fillText(s.toast, 0, 4); c.restore(); }
    c.restore();
  }
  c.fillStyle = '#10151f'; c.font = '700 34px Jakarta'; c.fillText('8:15', 62, 58); c.fillStyle = '#05050f'; rr(c, w / 2 - 105, 32, 210, 54, 27); c.fill();
};
