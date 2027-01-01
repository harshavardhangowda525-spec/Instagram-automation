import {D, MEASURE, S, cohorts} from './engine.js';
import * as P from './parts.js';
import {report} from './reports.js';
const {el} = P, h = (t) => el('h2', {textContent: t}), panel = (t, ...k) => el('section', {className: 'panel'}, t ? h(t) : null, ...k), grown = () => `${MEASURE[S.m][0]} as reels get older`;
/* The board is a list of places. A place with a list of settings is drawn again only when one of those changes. */
const SPOTS = [
  ['side', () => [el('p', {className: 'mark', textContent: 'Instagram growth'}), P.pickAccount(), P.pickBy(), P.pickMeasure()]],
  ['head', () => [P.title()]],
  ['nums', () => [P.kpiRow()]],
  ['main', () => [panel(`Cohorts: ${grown().toLowerCase()}`, P.heat())]],
  ['left', () => [panel('Chosen cohort against a typical reel', P.curves())]],
  ['right', () => [panel(`Reels in “${cohorts().sel?.name ?? ''}”`, P.inside(5))]],
  ['foot', () => [panel('What to do next', P.nextSteps()), panel('Leads', P.funnel())]],
  ['reports', () => [panel('Reports', report())], ['b', 'rb', 'rk', 'rd']],
  ['day', () => [D.today.length ? panel(P.dayTitle(), P.today()) : null, D.notes.length ? panel('What the last run learned', P.notes()) : null].filter(Boolean), []],
  ['end', () => [P.readAt()], []],
];
const main = document.querySelector('main'), spots = SPOTS.map(([at, make, uses]) => [el('div', {className: `at ${at}`, 'data-at': at}), make, uses]);
const draw = (p) => {
  const keys = p && Object.keys(p), local = keys?.every((k) => ['rb', 'rk', 'rd'].includes(k)); main.classList.toggle('quiet', !!keys?.every((k) => k === 'sel'));
  const f = document.activeElement?.closest?.('main button, main select'), at = f?.closest('[data-at]')?.dataset.at, id = f?.ariaLabel || f?.textContent;
  for (const [e, make, uses] of spots) if (!p || (uses ? uses.some((k) => keys.includes(k)) : !local)) e.replaceChildren(...make());
  if (at) [...main.querySelectorAll(`[data-at="${at}"] :is(button, select)`)].find((x) => (x.ariaLabel || x.textContent) === id)?.focus({preventScroll: true});
};
P.onChange((p) => { if ('b' in p && p.b !== 'both') Object.assign(S, {rb: p.b, rd: null}); draw(p); });
main.replaceChildren(...spots.map(([e]) => e)); draw(); window.ready = true;
/* A phone keeps the page open for days: coming back after an hour reads the numbers again. */
const opened = Date.now(); document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - opened > 36e5) location.reload(); });
