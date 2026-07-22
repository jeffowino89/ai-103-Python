/* Smoke test for the feature modules (search.js, stats.js, achievements.js,
   library.js) — stubs the minimal browser surface and exercises the pure
   logic each module exposes under _test. Run: node scripts/smoke-features.js */
'use strict';
const path = require('path');
const root = path.join(__dirname, '..');

/* ---- Minimal DOM stubs ---- */
const noop = () => {};
const viewStub = { addEventListener: noop };
const elementStub = () => ({
  classList: { add: noop, remove: noop, toggle: noop },
  setAttribute: noop,
  addEventListener: noop,
  style: {},
  innerHTML: ''
});
global.window = { addEventListener: noop, open: noop };
global.document = {
  readyState: 'loading', // defers mountHint/timer mount paths
  getElementById: (id) => (id === 'view' ? viewStub : null),
  querySelector: () => null,
  createElement: elementStub,
  addEventListener: noop,
  body: { appendChild: noop, removeChild: noop },
  activeElement: null
};

/* ---- Real content ---- */
global.window.AI103 = undefined;
require(path.join(root, 'data.js'));
for (let w = 1; w <= 13; w++) {
  require(path.join(root, 'content', 'week-' + String(w).padStart(2, '0') + '.js'));
}

/* ---- AI103 namespace stub matching what app.js exposes ---- */
const state = {
  notes: { 4: 'remember to enable RAG grounding on the search index' },
  quizResults: { 3: { score: 4, total: 4, at: new Date().toISOString() } },
  hoursLogged: { 1: 2, 2: 1.5, 8: 3 },
  examAttempts: [],
  spendEntries: [],
  doneTasks: {},
  achievements: {}
};
global.window.AI103 = {
  esc: (s) => String(s).replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
  icon: (id, cls) => `<svg class="${cls || 'icon'}"><use href="#${id}"/></svg>`,
  state,
  save: noop,
  dayData: (n) => global.window.CURRICULUM[n - 1],
  doneIdxForDay: () => [],
  isDayComplete: () => false,
  domainChip: (d) => `<span class="chip">${d}</span>`,
  pills: () => '',
  taskList: () => '',
  requestRender: noop,
  streak: () => 0,
  totalHours: () => 6.5,
  overallPct: () => 0,
  currentDay: () => 20,
  journeyComplete: () => false,
  phaseTaskStats: () => ({ done: 0, total: 10 }),
  monthSpend: () => 0,
  logHours: noop,
  TOTAL_TASKS: 360
};

require(path.join(root, 'search.js'));
require(path.join(root, 'stats.js'));
require(path.join(root, 'achievements.js'));
require(path.join(root, 'library.js'));

let failures = [];
const ok = (cond, msg) => { if (!cond) failures.push(msg); };

/* ================= (a) search index + query ================= */
const S = global.window.AI103Search && global.window.AI103Search._test;
ok(S, 'search: _test not exposed');
if (S) {
  const idx = S.buildIndex();
  ok(idx.length > 200, `search: index suspiciously small (${idx.length})`);
  const groups = new Set(idx.map((e) => e.group));
  ['days', 'tutorials', 'skills', 'notes', 'resources'].forEach((g) =>
    ok(groups.has(g), `search: index missing group ${g}`));

  const res = S.query(idx, 'RAG');
  ok(res.days.length > 0, 'search: "RAG" returned no day results');
  ok(res.days.length <= S.PER_GROUP, 'search: day results exceed per-group cap');
  ok(res.notes.length === 1 && res.notes[0].href === '#/day/4',
    'search: "RAG" should find the day-4 note');

  /* title matches rank above content matches */
  const tutRes = S.query(idx, 'agent');
  const ranks = tutRes.tutorials.map((e) => e._rank);
  ok(ranks.every((r, i) => i === 0 || ranks[i - 1] >= r),
    'search: results not sorted by rank');
  tutRes.tutorials.forEach((e) => ok(/^#\/day\/\d+$/.test(e.href), 'search: tutorial href malformed'));

  /* resources dedupe in index: no duplicate URLs */
  const urls = idx.filter((e) => e.group === 'resources').map((e) => e.url);
  ok(new Set(urls).size === urls.length, 'search: duplicate resource URLs in index');

  /* empty query -> no groups */
  const none = S.query(idx, '   ');
  ok(Object.keys(none).every((k) => none[k].length === 0), 'search: empty query should return nothing');
}

/* ================= (b) achievements unlock, no duplicates ================= */
const AV = global.window.AI103Achievements;
ok(AV && typeof AV.evaluate === 'function', 'achievements: evaluate not exposed');
if (AV) {
  const first = AV.evaluate();
  ok(Array.isArray(first) && first.length === 1 && first[0].id === 'quiz-master',
    `achievements: expected only quiz-master to unlock, got ${(first || []).map((b) => b.id).join(',')}`);
  ok(!!state.achievements['quiz-master'], 'achievements: unlock not persisted to state.achievements');
  const stamp = state.achievements['quiz-master'];
  ok(!Number.isNaN(Date.parse(stamp)), 'achievements: unlock value is not an ISO date');
  const second = AV.evaluate();
  ok(Array.isArray(second) && second.length === 0, 'achievements: re-evaluation unlocked duplicates');
  ok(state.achievements['quiz-master'] === stamp, 'achievements: unlock timestamp changed on re-evaluation');
}

/* ================= (c) stats weekly-hours aggregation ================= */
const ST = global.window.AI103Stats && global.window.AI103Stats._test;
ok(ST, 'stats: _test not exposed');
if (ST) {
  const weeks = ST.weeklyHours();
  ok(weeks.length === 3, `stats: expected 3 weeks up to current week, got ${weeks.length}`);
  ok(weeks[0].week === 1 && Math.abs(weeks[0].hours - 3.5) < 1e-9,
    `stats: week 1 should sum to 3.5h, got ${weeks[0].hours}`);
  ok(weeks[1].week === 2 && Math.abs(weeks[1].hours - 3) < 1e-9,
    `stats: week 2 should sum to 3h, got ${weeks[1].hours}`);
  ok(weeks[2].week === 3 && weeks[2].hours === 0 && weeks[2].current,
    'stats: week 3 should be the current week with 0h');
  const total = weeks.reduce((a, w) => a + w.hours, 0);
  ok(Math.abs(total - 6.5) < 1e-9, `stats: weekly sum ${total} != hoursLogged total 6.5`);

  const byDom = ST.hoursByDomain();
  const domSum = Object.values(byDom).reduce((a, h) => a + h, 0);
  ok(Math.abs(domSum - 6.5) < 1e-9, `stats: domain donut sums ${domSum} != 6.5`);

  const html = global.window.AI103Stats.renderInsights();
  ['Weekly hours', '90-day completion', 'Hours by domain', 'best streak', 'quiz average',
   'practice best', 'heat-grid', 'stats-donut'].forEach((frag) =>
    ok(html.includes(frag), `stats: insights HTML missing "${frag}"`));
}

/* ================= (d) library dedupe ================= */
const L = global.window.AI103Library && global.window.AI103Library._test;
ok(L, 'library: _test not exposed');
if (L) {
  const all = L.collect();
  const raw = L.rawCount();
  ok(raw > 0 && all.length > 0, 'library: no resources collected');
  ok(all.length < raw, `library: dedupe ineffective (${all.length} unique vs ${raw} raw)`);
  const urls = all.map((e) => e.url);
  ok(new Set(urls).size === urls.length, 'library: duplicate URLs after dedupe');
  const multi = all.find((e) => e.days.length > 1);
  ok(multi, 'library: expected at least one resource used on multiple days');
  if (multi) ok(multi.days.every((d) => d >= 1 && d <= 90), 'library: day refs out of range');
  const page = global.window.AI103Library.render();
  ok(page.includes('Resource Library') && page.includes('id="lib-filter"'),
    'library: page missing header or filter field');
}

/* ---- Report ---- */
if (failures.length) {
  console.error(`FAIL — ${failures.length} problem(s):`);
  failures.slice(0, 20).forEach((f) => console.error('  • ' + f));
  process.exit(1);
}
console.log('OK — features smoke test passed (search index + "RAG" query, achievement unlock/no-dup, weekly-hours sums, library dedupe)');
