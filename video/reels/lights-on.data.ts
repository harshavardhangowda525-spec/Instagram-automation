/** Script and cue sheet for "The invisible clinic". Picture and sound both read these times (seconds). */
export const FPS = 30;
export const T = {
  line2: 1.2, hookOut: 2.55, search: 2.75, typed: 4.0, r1: 4.15, r2: 4.4, r3: 4.65, miss: 5.15, 
  build: 6.7, blocks: [6.85, 7.2, 7.55, 7.9], charge: 8.35, live: 9.35, on: 9.8, found: 11.0, foundOut: 13.3, price: 13.5, total: 18.0,
};
export const DURATION = Math.round(T.total * FPS);
export const copy = {
  hook1: 'This clinic is open.', hook2: 'Nobody can tell.', query: 'dentist near me', missing: 'No website. Not on the list.', found1: 'Now they', found2: 'can find you.',
  offer: 'Your business website', price: '₹10,000', cta: 'DM us “WEBSITE”', brand: 'Infinity Web & Apps', handle: '@infinitywebapps', note: 'Example businesses',
};
export const clinic = {name: 'Smile House', kind: 'Dental Clinic', headline: 'Gentle dental care in your neighbourhood', open: 'Open today until 9 PM'};
export const results = ['Bright Teeth Dental', 'City Dental Studio', 'Pearl Dental Care'];
