/* The daily and weekly report of each brand. */
import {D, NAME, S} from './engine.js';
import {el, set} from './parts.js';
const say = (d, o) => new Date(`${d}T12:00:00+05:30`).toLocaleDateString('en-IN', {timeZone: 'Asia/Kolkata', ...o}), short = {day: 'numeric', month: 'short'}, cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const seg = (label, items, key, more = {}) => el('div', {className: 'opts', role: 'group', ariaLabel: label}, Object.entries(items).map(([k, t]) => el('button', {type: 'button', textContent: t, ariaPressed: String(S[key] === k), onclick: () => set({[key]: k, ...more})})));
export const report = () => {
  const all = D.reports.filter((r) => r.brand === S.rb && r.kind === S.rk).sort((a, b) => b.date.localeCompare(a.date)), r = all.find((x) => x.date === S.rd) ?? all[0];
  const top = el('div', {className: 'rbar'}, seg('Brand', {infinity: NAME.infinity, orbit: NAME.orbit}, 'rb'), seg('Report', {daily: 'Day', weekly: 'Week'}, 'rk', {rd: null}), all.length ? el('select', {ariaLabel: 'Date', onchange: (e) => set({rd: e.target.value})}, all.map((x) => el('option', {value: x.date, selected: x === r, textContent: S.rk === 'daily' ? say(x.date, short) : `${say(x.from, short)} to ${say(x.to, short)}`}))) : null);
  if (!r) return [top, el('p', {textContent: 'No report of this kind yet.'})];
  const part = (t, ...k) => el('div', {}, el('h3', {textContent: t}), ...k), known = r.numbers.filter((n) => n.value !== 'Not known'), not = r.numbers.filter((n) => n.value === 'Not known');
  return [top,
    el('div', {className: 'six'}, r.six.map((x) => part(x.q, el('p', {textContent: x.a})))),
    el('dl', {className: 'figs'}, known.map((n) => el('div', {}, el('dt', {textContent: n.name}), el('dd', {textContent: n.value}), n.note ? el('small', {textContent: n.note}) : null))),
    not.length ? el('p', {className: 'read', textContent: `Not known yet: ${not.map((n) => n.name.charAt(0).toLowerCase() + n.name.slice(1)).join(', ')}.`}) : null,
    el('details', {}, el('summary', {textContent: 'See the full report'}),
      el('div', {className: 'lists'}, r.lists.map((l) => part(l.title, el('ul', {}, l.items.map((i) => el('li', {textContent: i})))))),
      r.tables.map((t) => part(t.title, el('div', {className: 'scroll'}, el('table', {className: 'plain'}, el('thead', {}, el('tr', {}, t.head.map((x) => el('th', {scope: 'col', textContent: x})))), el('tbody', {}, t.rows.map((w) => el('tr', {}, w.map((c, i) => el(i ? 'td' : 'th', i ? {textContent: c} : {scope: 'row', textContent: cap(c)})))))))))),
  ].filter(Boolean);
};
