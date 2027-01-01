/* Daily and weekly reports for each brand, from growth.json. All of it is text, never markup. */
const $ = (id) => document.getElementById(id), el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
const res = await fetch('./growth.json').catch(() => null), R = res?.ok ? (await res.json()).reports : []; let brand = 'infinity', kind = R.some((r) => r.kind === 'daily') ? 'daily' : 'weekly', date = null;
const say = (d, o = {day: 'numeric', month: 'long'}) => new Date(`${d}T12:00:00+05:30`).toLocaleDateString('en-IN', {timeZone: 'Asia/Kolkata', ...o});
const seg = (id, items, get, set) => { const n = $(id); n.replaceChildren(...Object.entries(items).map(([k, t]) => { const b = el('button', {type: 'button', textContent: t, onclick: () => { set(k); draw(); for (const x of n.children) x.setAttribute('aria-pressed', x === b); }}); b.setAttribute('aria-pressed', k === get()); return b; })); };
function draw() {
  const all = R.filter((r) => r.brand === brand && r.kind === kind).sort((a, b) => b.date.localeCompare(a.date)), r = all.find((x) => x.date === date) ?? all[0]; if (!r) { $('gd').replaceChildren(); $('gr').replaceChildren(el('p', {textContent: 'No report of this kind yet.'})); return; }
  $('gd').replaceChildren(...all.map((x) => el('option', {value: x.date, textContent: kind === 'daily' ? say(x.date) : `${say(x.from, {day: 'numeric', month: 'short'})} to ${say(x.to, {day: 'numeric', month: 'short'})}`, selected: x === r})));
  const wrap = (title, ...k) => el('div', {}, el('h3', {textContent: title}), ...k);
  $('gr').replaceChildren(
    el('dl', {className: 'nums'}, ...r.numbers.map((n) => el('div', {className: n.value === 'Not known' ? 'no' : ''}, el('dt', {textContent: n.name}), el('dd', {textContent: n.value}), n.note ? el('p', {textContent: n.note}) : ''))),
    el('div', {className: 'six'}, ...r.six.map((x) => wrap(x.q, el('p', {textContent: x.a})))),
    el('div', {className: 'lists'}, ...r.lists.map((l) => wrap(l.title, el('ul', {}, ...l.items.map((i) => el('li', {textContent: i})))))),
    ...r.tables.map((t) => {
      const head = el('tr', {}, ...t.head.map((h) => el('th', {textContent: h}))), rows = t.rows.map((w) => el('tr', {}, ...w.map((c, i) => el(i ? 'td' : 'th', {textContent: c}))));
      return wrap(t.title, el('div', {className: 'scroll'}, el('table', {}, el('thead', {}, head), el('tbody', {}, ...rows))));
    }));
}
if (R.length) { $('growth').hidden = false; $('gd').onchange = (e) => { date = e.target.value; draw(); }; seg('gb', {infinity: 'Infinity', orbit: 'Orbit'}, () => brand, (k) => { brand = k; }); seg('gk', {daily: 'Day', weekly: 'Week'}, () => kind, (k) => { kind = k; date = null; }); draw(); }
