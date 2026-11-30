/* Smoke test for practice.js — stubs the minimal browser surface and exercises
   sampling, scoring, attempt shape, and the landing renderer.
   Run: node scripts/smoke-practice.js */
'use strict';
const path = require('path');
const root = path.join(__dirname, '..');

/* Minimal stubs */
const noop = () => {};
const viewStub = { addEventListener: noop };
global.window = { addEventListener: noop };
global.document = {
  getElementById: (id) => (id === 'view' ? viewStub : null)
};

/* Real content */
require(path.join(root, 'data.js'));
require(path.join(root, 'content', 'exam-bank.js'));

/* Namespace stub matching what app.js exposes */
global.window.AI103 = {
  esc: (s) => String(s).replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
  icon: (id, cls) => `<svg class="${cls || 'icon'}"><use href="#${id}"/></svg>`,
  state: { examAttempts: [] },
  save: noop,
  domainChip: (d) => `<span class="chip">${d}</span>`,
  requestRender: noop
};

require(path.join(root, 'practice.js'));
const P = global.window.AI103Practice;
const T = P && P._test;

let failures = [];
const ok = (cond, msg) => { if (!cond) failures.push(msg); };

ok(P && typeof P.render === 'function', 'AI103Practice.render not exposed');
ok(T, 'AI103Practice._test not exposed');

/* ---- Landing renders both modes + history ---- */
const landing = P.render();
ok(landing.includes('Full Practice Exam'), 'landing: missing full mode card');
ok(landing.includes('Quick Drill'), 'landing: missing quick mode card');
ok(landing.includes('Recent attempts'), 'landing: missing history card');
ok(landing.includes('No attempts yet'), 'landing: missing empty history state');
ok(!/<script/i.test(landing), 'landing: raw <script> in output');

/* ---- Full sampling: weighted counts, unique, correct size ---- */
for (let run = 0; run < 25; run++) {
  const qs = T.sampleFull();
  ok(qs.length === 40, `sampleFull run ${run}: expected 40, got ${qs.length}`);
  const ids = new Set(qs.map((q) => q.id));
  ok(ids.size === qs.length, `sampleFull run ${run}: duplicate questions`);
  const counts = {};
  qs.forEach((q) => { counts[q.domain] = (counts[q.domain] || 0) + 1; });
  for (const d of Object.keys(T.FULL_WEIGHTS)) {
    ok(counts[d] === T.FULL_WEIGHTS[d],
      `sampleFull run ${run}: domain ${d} has ${counts[d] || 0}, want ${T.FULL_WEIGHTS[d]}`);
  }
}

/* ---- Quick sampling: 10 unique, any domain ---- */
for (let run = 0; run < 25; run++) {
  const qs = T.sampleQuick();
  ok(qs.length === 10, `sampleQuick run ${run}: expected 10, got ${qs.length}`);
  ok(new Set(qs.map((q) => q.id)).size === qs.length, `sampleQuick run ${run}: duplicates`);
}

/* ---- Scoring math: 28/40 -> 700 -> PASS ---- */
const exam = T.sampleFull();
const answers28 = {};
exam.forEach((q, i) => {
  answers28[i] = i < 28 ? q.answer : (q.answer + 1) % 4; // 28 right, 12 wrong
});
const g28 = T.grade(exam, answers28);
ok(g28.correct === 28, `grade: expected 28 correct, got ${g28.correct}`);
ok(g28.score === 700, `grade: 28/40 should score 700, got ${g28.score}`);
ok(g28.pass === true, 'grade: 700 should PASS');

/* 27/40 -> 675 -> FAIL */
const answers27 = {};
exam.forEach((q, i) => {
  answers27[i] = i < 27 ? q.answer : (q.answer + 1) % 4;
});
const g27 = T.grade(exam, answers27);
ok(g27.score === 675, `grade: 27/40 should score 675, got ${g27.score}`);
ok(g27.pass === false, 'grade: 675 should FAIL');

/* Perfect score */
const answersAll = {};
exam.forEach((q, i) => { answersAll[i] = q.answer; });
const gAll = T.grade(exam, answersAll);
ok(gAll.score === 1000 && gAll.pass, 'grade: perfect should be 1000 PASS');

/* Unanswered count as wrong */
const gNone = T.grade(exam, {});
ok(gNone.correct === 0 && gNone.score === 0 && !gNone.pass, 'grade: no answers should be 0 FAIL');

/* perDomain totals sum to the question count */
const sum = Object.values(g28.perDomain).reduce((a, pd) => a + pd[1], 0);
ok(sum === 40, `grade: perDomain totals sum to ${sum}, want 40`);
const sumC = Object.values(g28.perDomain).reduce((a, pd) => a + pd[0], 0);
ok(sumC === 28, `grade: perDomain correct sums to ${sumC}, want 28`);

/* ---- Attempt persistence shape ---- */
const attempt = T.makeAttempt('full', exam, answers28, 62.3 * 60000);
const keys = ['at', 'mode', 'score', 'correct', 'total', 'perDomain', 'durationMin'];
keys.forEach((k) => ok(k in attempt, `attempt: missing key ${k}`));
ok(attempt.mode === 'full', 'attempt: wrong mode');
ok(attempt.score === 700 && attempt.correct === 28 && attempt.total === 40, 'attempt: wrong score fields');
ok(typeof attempt.durationMin === 'number' && Math.abs(attempt.durationMin - 62.3) < 0.05,
  `attempt: bad durationMin ${attempt.durationMin}`);
ok(!Number.isNaN(Date.parse(attempt.at)), 'attempt: at is not an ISO date');
ok(JSON.parse(JSON.stringify(attempt)).score === 700, 'attempt: not JSON-serializable');

/* Quick attempt shape */
const quick = T.sampleQuick();
const qa = {};
quick.forEach((q, i) => { qa[i] = q.answer; });
const qAttempt = T.makeAttempt('quick', quick, qa, 3 * 60000);
ok(qAttempt.mode === 'quick' && qAttempt.total === 10 && qAttempt.score === 1000,
  'attempt: quick attempt malformed');

/* ---- History rendering with a persisted attempt ---- */
global.window.AI103.state.examAttempts.push(attempt, qAttempt);
const hist = P.render();
ok(hist.includes('TARGET MET'), 'history: practice target badge missing');
ok(hist.includes('700'), 'history: score missing');
ok(!hist.includes('No attempts yet'), 'history: empty state shown with attempts');

if (failures.length) {
  console.error(`FAIL — ${failures.length} problem(s):`);
  failures.slice(0, 20).forEach((f) => console.error('  • ' + f));
  process.exit(1);
}
console.log('OK — practice.js smoke test passed (sampling 12/14/5/5/4, scoring 28/40→700 practice points, attempt shape verified)');
