/** Every moment of "Your shop sleeps", in seconds. The picture and the sound both read it, so a landing is heard when it is seen. */
export const SAY = ['Your shop sleeps.', 'Your customers don’t.', 'So we keep it open.', 'Websites that sell.', 'Apps they order from.', 'AI that replies.', 'And you wake up to orders.', 'Infinity Web and Apps.', 'Want something like this for your business? We build it.', 'Just message us the word open.'];
export const T = {
  voice: [0.56, 1.9, 3.74, 5.62, 7.4, 9.22, 11.62, 14.78, 16.02, 18.94],
  hook: [0.2, 0.62, 1.02], nap: 1.3, shutter: 1.42, shut: 1.78,
  knock: [1.9, 2.1, 2.56], bubbles: [1.84, 2.0, 2.3, 2.66, 2.8, 2.94, 3.06], smash: 3.5,
  turn: [3.74, 4.0, 4.36], lit: 4.4, through: 5.1,
  site: 5.32, siteTitle: [5.6, 6.02], siteTap: 6.62,
  app: 7.2, appTitle: [7.38, 7.72], adds: [8.0, 8.3], order: 8.72,
  ai: 9.04, aiTitle: [9.2, 9.46], chat: [9.36, 9.95, 10.45, 10.8],
  whip: 11.14, day: 11.4, wake: [11.58, 11.78, 12.2], panel: 11.72, orders: [12.12, 12.46, 12.76, 13.0, 13.22, 13.42],
  fold: 14.34, end: 14.66, name: 14.78, line: 15.2, ask: [16.02, 16.98, 17.3], serve: 18.1, button: 18.94, press: 20.0, loop: 20.84, total: 21.2,
};
export const ORDERS: [string, string, number, string][] = [['Strawberry cake', '11:48 pm', 640, 'cake'], ['Butter buns, 4', '12:15 am', 180, 'bun'], ['Coffee and cookies', '1:02 am', 450, 'cup'], ['Tea cake', '5:40 am', 320, 'cake'], ['Birthday box', '6:12 am', 1250, 'cake'], ['Bun box', '6:45 am', 580, 'bun']];
