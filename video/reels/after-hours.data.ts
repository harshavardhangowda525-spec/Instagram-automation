/** Script and cue sheet for "The 9 PM phone". Picture and sound both read these times (seconds). */
export const FPS = 30;
export const T = {
  slam: 0.34, line2: 1.15, rainStart: 1.75, hookOut: 2.5, rainEnd: 6.0, last: 6.5, hush: 6.55, open: 8.75,
  sweep: 9.0, gathered: 11.3, phoneIn: 11.15, msg1: 12.35, typing: 12.95, msg2: 13.6, msg3: 14.75, booked: 15.55, phoneOut: 18.0, end: 18.5, total: 22.4,
};
export const DURATION = Math.round(T.total * FPS);
const raw: [string, string, number, ('white' | 'lilac' | 'dark')?][] = [
  ['Hi, are you open?', '9:01 PM', -1.0], ['Price for hair colour?', '9:02 PM', 0.7, 'lilac'], ['Hello?', '9:04 PM', -1.6],
  ['Any slot tomorrow at 6?', '9:05 PM', 0.4], ['Do you do bridal makeup?', '9:07 PM', -0.8, 'dark'], ['??', '9:08 PM', 1.7],
  ['Can I book for two?', '9:10 PM', -0.9, 'lilac'], ['Are you there?', '9:12 PM', 1.1], ['How much is a facial?', '9:14 PM', -0.5],
  ['Is Sunday open?', '9:15 PM', 1.3, 'dark'], ['Need a haircut today', '9:18 PM', -1.1], ['Please reply', '9:20 PM', 1.2, 'lilac'],
  ['Where is your shop?', '9:21 PM', -0.6], ['Can I come at 10 AM?', '9:24 PM', 0.8], ['Hello??', '9:26 PM', -1.7, 'dark'],
  ['Any offers this week?', '9:28 PM', 0.6, 'lilac'], ['Do you take cards?', '9:31 PM', -0.9], ['Can someone call me?', '9:33 PM', 0.9],
  ['Still waiting', '9:36 PM', -1.2, 'lilac'], ['Is anyone there?', '9:39 PM', 1.0, 'dark'], ['One haircut, 5 PM?', '9:41 PM', -0.7],
  ['Hi, quick question', '9:44 PM', 0.9], ['Okay, no reply', '9:47 PM', -0.8, 'lilac'],
];
export const messages = raw.map(([text, time, x, tone], i) => {
  const k = i / (raw.length - 1);
  return {text, time, x, tone, at: T.rainStart + (T.rainEnd - T.rainStart - 0.35) * (1 - (1 - k) ** 1.25 * 1) * 1};
});
export const lastMessage = {text: 'Never mind. Booked somewhere else.', time: '9:52 PM'};
export const chat = {
  customer: 'Hi, any slot tomorrow evening at 6?', reply: 'Hi! Yes, 6:00 PM is free tomorrow. Shall I book it for you?', yes: 'Yes please', booked: ['Haircut', 'Tomorrow, 6:00 PM'],
};
export const copy = {
  hook1: 'Your shop is closed.', hook2: 'Your customers aren’t.', answer: 'Answered at 9:04 PM.', answer2: 'While you had dinner.',
  name: 'Orbit', what: 'The AI front desk\nfor small businesses', soon: 'Coming soon', cta: 'Follow @infinitywebapps', note: 'Example business and messages',
};
