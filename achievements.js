/* ==========================================================================
   AI-103 Journey — Achievements (Apple Fitness-style badges)
   evaluate() runs after every render (hooked from app.js) and unlocks badges
   into state.achievements = { id: ISO date } — each unlock fires a one-time
   celebration toast. renderGallery() contributes the badge gallery card to
   the Today view via the app.js hook.
   ========================================================================== */
(function () {
'use strict';

var A = window.AI103;

function hours() { return A.totalHours(); }
function anyPerfectQuiz() {
  for (var day in A.state.quizResults) {
    var r = A.state.quizResults[day];
    if (r && r.total > 0 && r.score >= r.total) return true;
  }
  return false;
}
function anyPass() {
  return (A.state.examAttempts || []).some(function (a) { return a.score >= 700; });
}
function budgetHawk() {
  var months = {};
  (A.state.spendEntries || []).forEach(function (e) {
    var m = String(e.date).slice(0, 7);
    months[m] = (months[m] || 0) + (+e.amount || 0);
  });
  for (var m in months) if (months[m] <= 150) return true;
  return false;
}
function phaseComplete(pid) {
  var phase = (window.PHASES || [])[pid - 1];
  if (!phase) return false;
  var st = A.phaseTaskStats(phase);
  return st.total > 0 && st.done >= st.total;
}

var BADGES = [
  { id: 'week-warrior',    name: 'Week Warrior',      desc: '7-day streak',                    icon: 'i-flame',     color: 'var(--orange)', check: function () { return A.streak() >= 7; } },
  { id: 'monthly-machine', name: 'Monthly Machine',   desc: '30-day streak',                   icon: 'i-calendar',  color: 'var(--red)',    check: function () { return A.streak() >= 30; } },
  { id: 'phase-1',         name: 'Phase 1 Complete',  desc: 'Python Foundations done',         icon: 'i-check',     color: 'var(--green)',  check: function () { return phaseComplete(1); } },
  { id: 'phase-2',         name: 'Phase 2 Complete',  desc: 'AI-103 Core done',                icon: 'i-check',     color: 'var(--blue)',   check: function () { return phaseComplete(2); } },
  { id: 'phase-3',         name: 'Phase 3 Complete',  desc: 'Capstone & Exam Prep done',       icon: 'i-check',     color: 'var(--pink)',   check: function () { return phaseComplete(3); } },
  { id: 'quiz-master',     name: 'Quiz Master',       desc: 'First 100% day quiz',             icon: 'i-target',    color: 'var(--purple)', check: anyPerfectQuiz },
  { id: 'bookworm',        name: 'Bookworm',          desc: '25 hours logged',                 icon: 'i-book',      color: 'var(--teal)',   check: function () { return hours() >= 25; } },
  { id: 'deep-diver',      name: 'Deep Diver',        desc: '50 hours logged',                 icon: 'i-clock',     color: 'var(--indigo)', check: function () { return hours() >= 50; } },
  { id: 'century-club',    name: 'Century Club',      desc: '100 hours logged',                icon: 'i-trophy',    color: 'var(--yellow)', check: function () { return hours() >= 100; } },
  { id: 'first-pass',      name: 'First Pass',        desc: 'Practice exam ≥ 700',             icon: 'i-doc-check', color: 'var(--green)',  check: anyPass },
  { id: 'budget-hawk',     name: 'Budget Hawk',       desc: 'A month closed ≤ $150',           icon: 'i-cloud',     color: 'var(--blue)',   check: budgetHawk },
  { id: 'half-way',        name: 'Half Way',          desc: 'Day 45 or 50% of tasks',          icon: 'i-flag',      color: 'var(--orange)', check: function () { return A.currentDay() >= 45 || A.overallPct() >= 0.5; } }
];

function esc(s) { return A.esc(s); }
function unlocked() { return A.state.achievements || (A.state.achievements = {}); }

/* ------------------------------ evaluation ------------------------------ */
/* Cheap recompute from state; unlocks persist with an ISO timestamp and each
   new unlock fires exactly one celebration toast. */
function evaluate() {
  if (typeof A.streak !== 'function') return; /* helpers not wired (tests) */
  var got = unlocked();
  var fresh = [];
  BADGES.forEach(function (b) {
    if (got[b.id]) return;
    var ok = false;
    try { ok = !!b.check(); } catch (e) { ok = false; }
    if (ok) {
      got[b.id] = new Date().toISOString();
      fresh.push(b);
    }
  });
  if (fresh.length) {
    A.save();
    toastQueue(fresh);
  }
  return fresh;
}

/* ------------------------------ celebration toast ------------------------------ */
var toastEl = null;
var queue = [];
var showing = false;

function toastQueue(badges) {
  queue = queue.concat(badges);
  if (!showing) nextToast();
}
function nextToast() {
  var b = queue.shift();
  if (!b) { showing = false; return; }
  showing = true;
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.className = 'toast-pill badge-toast';
    toastEl.setAttribute('role', 'status');
    document.body.appendChild(toastEl);
  }
  toastEl.innerHTML = '<span class="badge-toast-icon" style="--badge-color:' + b.color + '">' +
    A.icon(b.icon) + '</span><span><strong>Achievement unlocked</strong><br>' +
    esc(b.name) + ' — ' + esc(b.desc) + '</span>';
  toastEl.classList.add('show');
  setTimeout(function () {
    toastEl.classList.remove('show');
    setTimeout(nextToast, 350); /* let the hide transition finish */
  }, 3500);
}

/* ------------------------------ gallery (Today view) ------------------------------ */
function fmtDate(iso) {
  try {
    return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  } catch (e) { return ''; }
}
function renderGallery() {
  var got = unlocked();
  var done = 0;
  var tiles = '';
  BADGES.forEach(function (b) {
    var at = got[b.id];
    if (at) done++;
    tiles += '<div class="badge-tile' + (at ? ' unlocked' : '') + '" style="--badge-color:' + b.color + '">' +
      '<span class="badge-medal">' + A.icon(b.icon) + '</span>' +
      '<span class="badge-name">' + esc(b.name) + '</span>' +
      '<span class="badge-sub">' + (at ? 'Unlocked ' + esc(fmtDate(at)) : esc(b.desc)) + '</span>' +
    '</div>';
  });
  return '<section class="card" aria-label="Achievements">' +
    '<div class="card-title-row">' +
      '<h2 class="card-title" style="margin-bottom:0">' + A.icon('i-trophy') + 'Achievements</h2>' +
      '<span class="footnote text-secondary">' + done + ' of ' + BADGES.length + ' unlocked</span>' +
    '</div>' +
    '<div class="badge-grid" style="margin-top:12px">' + tiles + '</div>' +
  '</section>';
}

window.AI103Achievements = {
  evaluate: evaluate,
  renderGallery: renderGallery,
  /* Exposed for scripts/smoke-features.js */
  _test: { BADGES: BADGES }
};

})();
