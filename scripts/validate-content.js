/* Content validator for AI-103 Journey.
   Loads data.js + all content files in browser script-tag order and checks
   schema, coverage, and cross-consistency. Run: node scripts/validate-content.js */
'use strict';
const path = require('path');
const root = path.join(__dirname, '..');

global.window = {};
require(path.join(root, 'data.js'));

const weekFiles = Array.from({ length: 13 }, (_, i) => 'week-' + String(i + 1).padStart(2, '0') + '.js');
const contentFiles = [...weekFiles, 'exam-bank.js'];
for (const f of contentFiles) require(path.join(root, 'content', f));

let errors = [];
const err = (m) => errors.push(m);

/* ---- Tutorials ---- */
const T = global.window.TUTORIALS || {};
for (let w = 1; w <= 13; w++) {
  if (!T[w]) err(`TUTORIALS[${w}] missing (file content/${weekFiles[w - 1]})`);
}
const tutorials = [];
for (let w = 1; w <= 13; w++) if (T[w]) tutorials.push(...T[w]);

const byDay = new Map();
for (const t of tutorials) {
  if (byDay.has(t.day)) err(`duplicate tutorial for day ${t.day}`);
  byDay.set(t.day, t);
}
for (let d = 1; d <= 90; d++) if (!byDay.has(d)) err(`no tutorial for day ${d}`);
if (tutorials.length !== 90) err(`expected 90 tutorials, got ${tutorials.length}`);

const curriculum = global.window.CURRICULUM || [];
const placeholderRe = /lorem ipsum|\bFIXME\b/i;

for (const t of tutorials) {
  const tag = `day ${t.day}`;
  const c = curriculum.find((x) => x.day === t.day);
  if (!c) { err(`${tag}: not in CURRICULUM`); continue; }
  if (!Array.isArray(t.objectives) || t.objectives.length < 3 || t.objectives.length > 5)
    err(`${tag}: objectives must be 3–5, got ${t.objectives && t.objectives.length}`);
  if (!Array.isArray(t.sections) || t.sections.length < 3)
    err(`${tag}: needs >=3 sections, got ${t.sections && t.sections.length}`);
  (t.sections || []).forEach((s, i) => {
    if (!s.heading || !s.body) err(`${tag}: section ${i} missing heading/body`);
    if (s.code && !s.codeLang) err(`${tag}: section ${i} has code without codeLang`);
    if (s.codeLang && !['bash', 'python', 'json'].includes(s.codeLang)) err(`${tag}: section ${i} bad codeLang ${s.codeLang}`);
    if (placeholderRe.test(String(s.body) + String(s.code || ''))) err(`${tag}: section ${i} contains placeholder text`);
  });
  if (!Array.isArray(t.pitfalls) || t.pitfalls.length < 2) err(`${tag}: needs >=2 pitfalls`);
  if (!t.examTie) err(`${tag}: missing examTie`);
  if (!Array.isArray(t.quiz) || t.quiz.length < 3) err(`${tag}: needs >=3 quiz questions`);
  (t.quiz || []).forEach((q, i) => {
    if (!q.q || !Array.isArray(q.choices) || q.choices.length !== 4) err(`${tag}: quiz ${i} malformed`);
    else if (!(q.answer >= 0 && q.answer <= 3)) err(`${tag}: quiz ${i} answer out of range`);
    if (!q.explain) err(`${tag}: quiz ${i} missing explanation`);
  });
  const words = (t.sections || []).reduce((a, s) => a + String(s.body).split(/\s+/).length, 0);
  if (words < 500) err(`${tag}: only ~${words} instruction words (min ~500)`);
}

/* ---- Exam bank ---- */
const bank = global.window.EXAM_BANK || [];
const want = { plan: 18, genai: 21, vision: 7, text: 7, extract: 7 };
const got = {};
const ids = new Set();
if (bank.length !== 60) err(`EXAM_BANK: expected 60 questions, got ${bank.length}`);
for (const q of bank) {
  got[q.domain] = (got[q.domain] || 0) + 1;
  if (ids.has(q.id)) err(`EXAM_BANK: duplicate id ${q.id}`);
  ids.add(q.id);
  if (!want[q.domain]) err(`EXAM_BANK ${q.id}: bad domain ${q.domain}`);
  if (!q.q || !Array.isArray(q.choices) || q.choices.length !== 4) err(`EXAM_BANK ${q.id}: malformed`);
  else if (!(q.answer >= 0 && q.answer <= 3)) err(`EXAM_BANK ${q.id}: answer out of range`);
  if (!q.explain) err(`EXAM_BANK ${q.id}: missing explanation`);
}
for (const d of Object.keys(want)) if (got[d] !== want[d]) err(`EXAM_BANK: domain ${d} has ${got[d] || 0}, want ${want[d]}`);

/* ---- Report ---- */
if (errors.length) {
  console.error(`FAIL — ${errors.length} problem(s):`);
  errors.forEach((e) => console.error('  • ' + e));
  process.exit(1);
}
console.log(`OK — 90 tutorials across 13 weeks, exam bank 60 (${JSON.stringify(got)})`);
