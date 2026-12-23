/** Script and cue sheet for "The invisible clinic". Picture and sound both read these times (seconds). */
export const FPS = 30;
export const T = {
  line2: 0.8, hookOut: 2.55, search: 2.75, typed: 3.75, r1: 3.85, r2: 4.1, r3: 4.35, miss: 4.9, 
  build: 6.7, blocks: [6.85, 7.2, 7.55, 7.9], charge: 8.35, live: 9.1, again: 9.6, on: 11.1, found: 12.25, foundOut: 14.5, price: 14.7, total: 19.2,
};
export const DURATION = Math.round(T.total * FPS);
export const copy = {
  hook1: 'This clinic is open.', hook2: 'Nobody can tell.', query: 'dentist near me', missing: 'No website to visit.', found1: 'Now they can see', found2: 'you’re open.',
  offer: 'Your business website for', price: '₹10,000', cta: 'DM us “WEBSITE”', brand: 'Infinity Web & Apps', handle: '@infinity.webandapps', note: 'Example businesses',
};
export const clinic = {name: 'Smile House', kind: 'Dental Clinic', headline: 'Gentle dental care in your neighbourhood', open: 'Open today until 9 PM'};
export const results = ['Bright Teeth Dental', 'City Dental Studio', 'Pearl Dental Care'];
