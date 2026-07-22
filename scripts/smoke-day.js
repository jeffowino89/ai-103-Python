/* Smoke test for day.js — stubs the minimal browser surface and exercises
   the day renderer + highlighter. Run: node scripts/smoke-day.js */
'use strict';
const path = require('path');
const root = path.join(__dirname, '..');

/* Minimal stubs */
const noop = () => {};
const viewStub = { addEventListener: noop };
global.window = {};
global.document = {
  getElementById: (id) => (id === 'view' ? viewStub : null),
  createElement: () => ({ style: {}, setAttribute: noop, select: noop }),
  body: { appendChild: noop, removeChild: noop }
};

/* Real content */
require(path.join(root, 'data.js'));
for (let w = 1; w <= 13; w++) {
  require(path.join(root, 'content', 'week-' + String(w).padStart(2, '0') + '.js'));
}

/* Namespace stub matching what app.js exposes */
global.window.AI103 = {
  esc: (s) => String(s).replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
  icon: (id, cls) => `<svg class="${cls || 'icon'}"><use href="#${id}"/></svg>`,
  state: { doneTasks: {}, notes: {}, quizResults: {} },
  save: noop,
  dayData: (n) => global.window.CURRICULUM[n - 1],
  doneIdxForDay: () => [],
  isDayComplete: () => false,
  domainChip: (d) => `<span class="chip">${d}</span>`,
  pills: () => '',
  taskList: (d) => `<div class="task-list">${d.tasks.length} tasks</div>`,
  requestRender: noop
};

require(path.join(root, 'day.js'));
const render = global.window.AI103Day && global.window.AI103Day.render;

let failures = [];
const ok = (cond, msg) => { if (!cond) failures.push(msg); };

ok(typeof render === 'function', 'AI103Day.render not exposed');

/* Every day renders and contains the required building blocks */
for (let n = 1; n <= 90; n++) {
  const html = render(n);
  const tag = `day ${n}`;
  ok(html.includes('class="day-badge"'), `${tag}: missing day badge`);
  ok(html.includes('Learning objectives'), `${tag}: missing objectives`);
  ok(html.includes('>Tutorial<'), `${tag}: missing tutorial card`);
  ok(html.includes('Common pitfalls'), `${tag}: missing pitfalls`);
  ok(html.includes('Exam connection'), `${tag}: missing exam connection`);
  ok(html.includes('Definition of done'), `${tag}: missing definition of done`);
  ok(html.includes('id="quiz-card"'), `${tag}: missing quiz card`);
  ok(html.includes('id="day-notes"'), `${tag}: missing notes textarea`);
  ok(!/<script/i.test(html), `${tag}: raw <script> in output`);
}
/* Bounds */
ok(render(1).includes('aria-label="No previous day"'), 'day 1: prev not disabled');
ok(render(90).includes('aria-label="No next day"'), 'day 90: next not disabled');
ok(render(1).includes('href="#/day/2"'), 'day 1: next link missing');
ok(render(90).includes('href="#/day/89"'), 'day 90: prev link missing');

/* Code blocks render with language label, copy button, and token spans */
const withCode = render(1);
ok(withCode.includes('code-block'), 'day 1: no code block');
ok(withCode.includes('data-action="copy"'), 'day 1: no copy button');
ok(/class="tok-[kscnf]"/.test(withCode), 'day 1: no syntax tokens');

/* Saved quiz result renders review mode */
global.window.AI103.state.quizResults[1] = { score: 4, total: 4, at: new Date().toISOString() };
const reviewed = render(1);
ok(reviewed.includes('quiz-score perfect'), 'quiz: perfect score styling missing');
ok(reviewed.includes('data-action="quiz-retake"'), 'quiz: retake button missing');
ok(!reviewed.includes('data-action="quiz-check"'), 'quiz: check button shown in review mode');
delete global.window.AI103.state.quizResults[1];

/* Notes render persisted value, escaped */
global.window.AI103.state.notes[2] = 'remember <b>this</b>';
const noted = render(2);
ok(noted.includes('remember &lt;b&gt;this&lt;/b&gt;'), 'notes: value not escaped/persisted');
delete global.window.AI103.state.notes[2];

/* Fresh quiz renders check button, disabled */
ok(render(2).includes('data-action="quiz-check"'), 'quiz: check button missing');

if (failures.length) {
  console.error(`FAIL — ${failures.length} problem(s):`);
  failures.slice(0, 20).forEach((f) => console.error('  • ' + f));
  process.exit(1);
}
console.log('OK — day.js smoke test passed (90 days rendered, quiz + notes + bounds verified)');
