/* ==========================================================================
   AI-103 Journey — Practice Exam view (#/practice)
   Two modes drawn from window.EXAM_BANK (60 questions):
     · Full Practice Exam — 40 questions weighted by official domain shares
       (plan 12 / genai 14 / vision 5 / text 5 / extract 4), 100-minute
       countdown, scored to 1000, pass mark 700.
     · Quick Drill — 10 random questions, untimed, instant feedback.
   Attempt history persists in state.examAttempts.
   Depends on the helpers app.js exposes as window.AI103.
   ========================================================================== */
(function () {
'use strict';

var A = window.AI103;
var view = document.getElementById('view');

var FULL_MINUTES = 100;
var PASS_SCORE = 700;
var QUICK_COUNT = 10;
var MAX_HISTORY = 30;
var FULL_WEIGHTS = { plan: 12, genai: 14, vision: 5, text: 5, extract: 4 };

/* ------------------------------ module state ------------------------------ */
/* Kept in closure (not localStorage) so an in-progress attempt and its timer
   survive route re-renders but never a page reload. */
var screen = 'landing';        // 'landing' | 'exam' | 'results'
var session = null;            // active attempt (see startSession)
var results = null;            // { attempt, review } for the results screen
var gridOpen = false;          // question-grid overview sheet
var timerId = null;

function pad2(n) { return (n < 10 ? '0' : '') + n; }
function esc(s) { return A.esc(s); }
function bank() { return window.EXAM_BANK || []; }

/* ------------------------------ sampling ------------------------------ */
function shuffle(arr) {
  var a = arr.slice();
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}
function sampleFull() {
  var picked = [];
  for (var d in FULL_WEIGHTS) {
    var pool = shuffle(bank().filter(function (q) { return q.domain === d; }));
    picked = picked.concat(pool.slice(0, FULL_WEIGHTS[d]));
  }
  return shuffle(picked);
}
function sampleQuick() {
  return shuffle(bank()).slice(0, QUICK_COUNT);
}

/* ------------------------------ grading ------------------------------ */
/* answers: { [questionIndex]: choiceIndex } */
function grade(questions, answers) {
  var correct = 0;
  var perDomain = {};
  questions.forEach(function (q, i) {
    var pd = perDomain[q.domain] || (perDomain[q.domain] = [0, 0]);
    pd[1]++;
    if (answers[i] === q.answer) { pd[0]++; correct++; }
  });
  var score = Math.round(correct / questions.length * 1000);
  return {
    correct: correct,
    total: questions.length,
    perDomain: perDomain,
    score: score,
    pass: score >= PASS_SCORE
  };
}
function makeAttempt(mode, questions, answers, durationMs) {
  var g = grade(questions, answers);
  return {
    at: new Date().toISOString(),
    mode: mode,
    score: g.score,
    correct: g.correct,
    total: g.total,
    perDomain: g.perDomain,
    durationMin: Math.round(durationMs / 6000) / 10
  };
}

/* ------------------------------ ring (mirrors app.js, which is private) ------------------------------ */
function ring(pct, size, stroke, color, labelHTML) {
  pct = Math.max(0, Math.min(1, pct || 0));
  var r = (size - stroke) / 2;
  var c = 2 * Math.PI * r;
  var target = c * (1 - pct);
  return '<span class="ring" style="width:' + size + 'px;height:' + size + 'px" role="img" aria-label="' +
    Math.round(pct * 100) + ' percent">' +
    '<svg width="' + size + '" height="' + size + '">' +
      '<circle class="ring-track" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r +
        '" stroke-width="' + stroke + '"/>' +
      '<circle class="ring-fill" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r +
        '" stroke="' + color + '" stroke-width="' + stroke +
        '" stroke-dasharray="' + c.toFixed(2) + '" stroke-dashoffset="' + c.toFixed(2) +
        '" data-target="' + target.toFixed(2) + '"/>' +
    '</svg>' +
    (labelHTML ? '<span class="ring-label">' + labelHTML + '</span>' : '') +
  '</span>';
}

/* ------------------------------ timer ------------------------------ */
function stopTimer() {
  if (timerId) { clearInterval(timerId); timerId = null; }
}
function remainingMs() {
  return session ? session.deadline - Date.now() : 0;
}
function fmtTime(ms) {
  if (ms < 0) ms = 0;
  var s = Math.ceil(ms / 1000);
  return Math.floor(s / 60) + ':' + pad2(s % 60);
}
function timePillClass(ms) {
  if (ms < 5 * 60000) return 'time-pill crit';
  if (ms < 10 * 60000) return 'time-pill warn';
  return 'time-pill';
}
/* Ticks update only the pill's DOM node — the view itself is never
   re-rendered by the timer, so radio state and scroll are untouched. */
function tick() {
  if (!session || session.mode !== 'full') { stopTimer(); return; }
  var ms = remainingMs();
  if (ms <= 0) { submitSession(); return; }
  var el = document.getElementById('px-time');
  if (el) {
    el.textContent = fmtTime(ms);
    el.className = timePillClass(ms);
  }
}
function startTimer() {
  stopTimer();
  timerId = setInterval(tick, 1000);
}

/* ------------------------------ session lifecycle ------------------------------ */
function startSession(mode) {
  var qs = mode === 'full' ? sampleFull() : sampleQuick();
  if (!qs.length) return;
  session = {
    mode: mode,
    questions: qs,
    idx: 0,
    answers: {},     // { [questionIndex]: choiceIndex }
    flagged: {},     // { [questionIndex]: true }
    revealed: false, // quick drill: feedback shown for current question
    startTime: Date.now(),
    deadline: mode === 'full' ? Date.now() + FULL_MINUTES * 60000 : 0
  };
  results = null;
  gridOpen = false;
  screen = 'exam';
  if (mode === 'full') startTimer();
  A.requestRender();
  window.scrollTo(0, 0);
}
function endSession() {
  stopTimer();
  session = null;
  gridOpen = false;
  screen = 'landing';
}
function submitSession() {
  if (!session) return;
  var durationMs = Date.now() - session.startTime;
  var attempt = makeAttempt(session.mode, session.questions, session.answers, durationMs);
  var review = session.questions.map(function (q, i) {
    return { q: q, chosen: (i in session.answers) ? session.answers[i] : null };
  });
  A.state.examAttempts.unshift(attempt);
  if (A.state.examAttempts.length > MAX_HISTORY) A.state.examAttempts.length = MAX_HISTORY;
  A.save();
  results = { attempt: attempt, review: review };
  endSession();
  screen = 'results';
  A.requestRender();
  window.scrollTo(0, 0);
}
function answeredCount() {
  return Object.keys(session.answers).length;
}
function endExam() {
  if (!session) return;
  var unanswered = session.questions.length - answeredCount();
  if (unanswered > 0) {
    if (!window.confirm('You still have ' + unanswered + ' unanswered question' + (unanswered === 1 ? '' : 's') +
        '. Unanswered questions are scored as wrong. End the exam?')) return;
  } else if (!window.confirm('End the exam and see your results?')) return;
  submitSession();
}
function quitSession() {
  if (!session) return;
  if (window.confirm('Abandon this ' + (session.mode === 'full' ? 'exam' : 'drill') +
      '? Progress in this attempt will be lost.')) {
    endSession();
    A.requestRender();
  }
}

/* Navigating away mid-attempt asks for confirmation; declining restores the
   #/practice hash (the guard flag swallows the re-entrant hashchange). */
var restoringHash = false;
window.addEventListener('hashchange', function () {
  if (restoringHash) { restoringHash = false; return; }
  if (!session) return;
  var h = location.hash.replace(/^#\/?/, '');
  if (h === 'practice') return;
  if (window.confirm('Leave the ' + (session.mode === 'full' ? 'exam' : 'drill') +
      '? Your progress in this attempt will be lost.')) {
    endSession();
  } else {
    restoringHash = true;
    location.hash = '#/practice';
  }
});

/* ------------------------------ shared bits ------------------------------ */
function modeLabel(mode) { return mode === 'full' ? 'Full Practice Exam' : 'Quick Drill'; }
function fmtDate(iso) {
  try {
    return new Date(iso).toLocaleString('en-US',
      { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  } catch (e) { return iso; }
}
function domainLabel(d) {
  return (window.DOMAIN_LABELS && window.DOMAIN_LABELS[d]) || d;
}
function domainColor(d) {
  return (window.DOMAIN_COLORS && window.DOMAIN_COLORS[d]) || 'var(--blue)';
}

/* ------------------------------ view: Landing ------------------------------ */
function modeCard(mode, iconId, iconCls, name, desc, chips) {
  var chipsHTML = '';
  chips.forEach(function (c) {
    chipsHTML += '<span class="stat-chip">' + A.icon(c[0]) + c[1] + '</span>';
  });
  return '<button type="button" class="mode-card" data-action="px-start" data-mode="' + mode + '">' +
    '<span class="mode-icon ' + iconCls + '">' + A.icon(iconId) + '</span>' +
    '<span class="mode-name">' + name + '</span>' +
    '<span class="mode-desc">' + desc + '</span>' +
    '<span class="stat-chips">' + chipsHTML + '</span>' +
  '</button>';
}
function renderLanding() {
  var html = '<header class="view-header"><h1 class="large-title">Practice</h1>' +
    '<p class="subtitle">Timed mocks and quick drills from a ' + bank().length + '-question bank.</p></header>';

  if (!bank().length) {
    return html + '<section class="card"><div class="empty-state">' + A.icon('i-warn') +
      '<span class="empty-title">Question bank unavailable</span>' +
      '<span class="empty-sub">content/exam-bank.js did not load — check the file and reload.</span></div></section>';
  }

  html += '<div class="mode-grid" role="group" aria-label="Choose a practice mode">' +
    modeCard('full', 'i-doc-check', 'full',
      'Full Practice Exam',
      '40 questions sampled by domain, with a 100-minute countdown. Authored refresher questions; percentage-based practice points are not Microsoft’s scaled exam score. Personal practice target: 70%.',
      [['i-clock', '100 min'], ['i-target', '40 questions'], ['i-doc-check', '70% practice target']]) +
    modeCard('quick', 'i-sparkle', 'quick',
      'Quick Drill',
      '10 random questions from any domain, untimed, with instant feedback and an explanation after each answer.',
      [['i-sparkle', '10 questions'], ['i-check', 'Instant feedback'], ['i-clock', 'Untimed']]) +
  '</div>';

  /* Attempt history */
  var attempts = A.state.examAttempts || [];
  html += '<section class="card" aria-label="Attempt history">' +
    '<h2 class="card-title">' + A.icon('i-clock') + 'Recent attempts</h2>';
  if (!attempts.length) {
    html += '<div class="empty-state">' + A.icon('i-doc-check') +
      '<span class="empty-title">No attempts yet</span>' +
      '<span class="empty-sub">Take a practice run to identify topics to revisit.</span></div>';
  } else {
    attempts.forEach(function (a) {
      var pass = a.score >= PASS_SCORE;
      html += '<div class="attempt-row">' +
        '<span class="attempt-main">' +
          '<span class="attempt-mode">' + modeLabel(a.mode) + '</span><br>' +
          '<span class="attempt-date">' + esc(fmtDate(a.at)) + ' · ' + a.correct + '/' + a.total + ' correct' +
            (a.durationMin != null ? ' · ' + a.durationMin + ' min' : '') + '</span>' +
        '</span>' +
        '<span class="attempt-score">' + a.score + '</span>' +
        '<span class="attempt-badge ' + (pass ? 'pass' : 'fail') + '">' + (pass ? 'TARGET MET' : 'REVIEW') + '</span>' +
      '</div>';
    });
  }
  return html + '</section>';
}

/* ------------------------------ view: Exam runner ------------------------------ */
function choiceRows(q, selected, revealed) {
  var html = '<div class="quiz-choices" id="px-choices" role="radiogroup" aria-label="Answer choices">';
  q.choices.forEach(function (c, ci) {
    var cls = 'choice-row';
    if (revealed) {
      if (ci === q.answer) cls += ' correct';
      else if (selected === ci) cls += ' wrong';
    }
    html += '<label class="' + cls + '">' +
      '<input type="radio" name="pxq" value="' + ci + '"' +
        (selected === ci ? ' checked' : '') + (revealed ? ' disabled' : '') + '>' +
      '<span class="choice-text">' + esc(q.choices[ci]) + '</span>' +
      (revealed ? A.icon('i-check', 'icon choice-mark') : '') +
    '</label>';
  });
  return html + '</div>';
}

function gridSheet() {
  if (!gridOpen || session.mode !== 'full') return '';
  var html = '<div class="q-grid" role="group" aria-label="Question overview">';
  session.questions.forEach(function (_, i) {
    var answered = i in session.answers;
    var flagged = !!session.flagged[i];
    var label = 'Question ' + (i + 1) +
      (answered ? ', answered' : ', unanswered') + (flagged ? ', flagged' : '');
    html += '<button type="button" id="px-cell-' + i + '" class="q-cell' +
      (answered ? ' answered' : '') + (flagged ? ' flagged' : '') +
      (i === session.idx ? ' current' : '') + '"' +
      (i === session.idx ? ' aria-current="true"' : '') +
      ' data-action="px-jump" data-idx="' + i + '" aria-label="' + label + '">' +
      (i + 1) + '<span class="q-flag" aria-hidden="true"></span></button>';
  });
  return html + '</div>';
}

function renderSession() {
  var i = session.idx;
  var q = session.questions[i];
  var total = session.questions.length;
  var full = session.mode === 'full';
  var selected = (i in session.answers) ? session.answers[i] : null;
  var revealed = !full && session.revealed;

  var html = '<header class="view-header"><h1 class="large-title">' + modeLabel(session.mode) + '</h1>' +
    '<p class="subtitle">' + (full
      ? 'No feedback until you submit. Flag anything you want to revisit.'
      : 'Pick an answer to see instant feedback.') + '</p></header>';

  html += '<section class="card" aria-label="Question ' + (i + 1) + ' of ' + total + '">';

  /* Top bar: counter, domain chip, timer (full), flag + grid (full) */
  html += '<div class="exam-topbar">' +
    '<span class="exam-counter">Question ' + (i + 1) + ' of ' + total + '</span>' +
    A.domainChip(q.domain);
  if (full) {
    var ms = remainingMs();
    html += '<span class="' + timePillClass(ms) + '" id="px-time" role="timer" aria-label="Time remaining">' +
      fmtTime(ms) + '</span>' +
      '<button type="button" class="flag-btn" data-action="px-flag" aria-pressed="' + (!!session.flagged[i]) + '">' +
        A.icon('i-flag') + (session.flagged[i] ? 'Flagged' : 'Flag for review') + '</button>' +
      '<button type="button" class="icon-btn" data-action="px-grid" aria-expanded="' + gridOpen + '" aria-label="Question overview">' +
        A.icon('i-grid') + '</button>';
  }
  html += '</div>';

  html += gridSheet();

  /* Question + choices */
  html += '<p class="quiz-q-text">' + A.esc(q.q) + '</p>' +
    choiceRows(q, selected, revealed);

  /* Quick drill: instant feedback */
  if (revealed) {
    html += '<div class="quiz-explain">' +
      '<strong>' + (selected === q.answer ? 'Correct. ' : 'Not quite. ') + '</strong>' +
      A.esc(q.explain) + '</div>';
  }

  /* Navigation */
  html += '<div class="exam-nav">';
  if (full) {
    html += '<button type="button" class="btn btn-secondary btn-small" data-action="px-prev"' +
      (i === 0 ? ' disabled' : '') + '>' + A.icon('i-chevron-left') + 'Previous</button>' +
      '<span class="exam-progress" id="px-answered" aria-live="polite">' +
        answeredCount() + ' of ' + total + ' answered</span>' +
      '<button type="button" class="btn btn-secondary btn-small" data-action="px-next"' +
      (i === total - 1 ? ' disabled' : '') + '>Next' + A.icon('i-chevron') + '</button>';
  } else if (revealed) {
    html += '<span class="exam-progress">' + (i + 1) + ' of ' + total + '</span>';
    if (i < total - 1) {
      html += '<button type="button" class="btn btn-primary btn-small" data-action="px-next">Next question' +
        A.icon('i-chevron') + '</button>';
    } else {
      html += '<button type="button" class="btn btn-primary btn-small" data-action="px-finish">' +
        A.icon('i-check') + 'See results</button>';
    }
  } else {
    html += '<span class="exam-progress">' + (i + 1) + ' of ' + total + ' · choose an answer</span>';
  }
  html += '</div>';

  /* Danger zone */
  html += '<div class="exam-actions">' +
    (full ? '<button type="button" class="btn btn-danger" data-action="px-end">End exam</button>' : '') +
    '<button type="button" class="btn btn-secondary" data-action="px-quit">' +
      (full ? 'Quit exam' : 'Quit drill') + '</button>' +
  '</div>';

  return html + '</section>';
}

/* ------------------------------ view: Results ------------------------------ */
function reviewList() {
  var html = '';
  results.review.forEach(function (item, ri) {
    var q = item.q;
    var ok = item.chosen === q.answer;
    html += '<div class="quiz-q">' +
      '<div class="review-q-head">' +
        '<span class="review-mark ' + (ok ? 'ok' : 'no') + '">' + (ok ? 'Correct' : (item.chosen === null ? 'Unanswered' : 'Wrong')) + '</span>' +
        A.domainChip(q.domain) +
      '</div>' +
      '<p class="quiz-q-text" id="px-rq-' + ri + '">' + (ri + 1) + '. ' + A.esc(q.q) + '</p>' +
      '<div class="quiz-choices" role="radiogroup" aria-labelledby="px-rq-' + ri + '">';
    q.choices.forEach(function (c, ci) {
      var cls = 'choice-row';
      if (ci === q.answer) cls += ' correct';
      else if (item.chosen === ci) cls += ' wrong';
      html += '<label class="' + cls + '">' +
        '<input type="radio" disabled' + (item.chosen === ci ? ' checked' : '') + '>' +
        '<span class="choice-text">' + A.esc(c) + '</span>' +
        A.icon('i-check', 'icon choice-mark') +
      '</label>';
    });
    html += '</div>' +
      '<div class="quiz-explain">' + A.esc(q.explain) + '</div>' +
    '</div>';
  });
  return html;
}

function renderResults() {
  var a = results.attempt;
  var color = a.pass ? 'var(--green)' : 'var(--red)';

  var html = '<header class="view-header"><h1 class="large-title">Results</h1>' +
    '<p class="subtitle">' + modeLabel(a.mode) + ' · ' + esc(fmtDate(a.at)) + '</p></header>';

  /* Score hero */
  html += '<section class="card hero" aria-label="Score summary">' +
    '<span class="hero-ring">' + ring(a.score / 1000, 150, 12, color,
      '<span class="ring-pct" style="font-size:34px">' + a.score + '</span>' +
      '<span class="ring-sub caption">practice points</span>') + '</span>' +
    '<div class="hero-info">' +
      '<div class="result-verdict ' + (a.pass ? 'pass' : 'fail') + '">' + (a.pass ? 'TARGET MET' : 'REVIEW') + '</div>' +
      '<p class="callout text-secondary">' + (a.pass
        ? 'You met the 70% practice target. Use fresh official practice and lab evidence to assess readiness.'
        : 'Below the practice target. Check the domain breakdown and revisit the weak topics.') + '</p>' +
      '<div class="stat-chips">' +
        '<span class="stat-chip">' + A.icon('i-check') + '<strong>' + a.correct + '</strong>/' + a.total + '&nbsp;correct</span>' +
        '<span class="stat-chip">' + A.icon('i-clock') + '<strong>' + a.durationMin + '</strong>&nbsp;min</span>' +
      '</div>' +
    '</div>' +
  '</section>';

  /* Per-domain breakdown */
  html += '<section class="card" aria-label="Domain breakdown">' +
    '<h2 class="card-title">' + A.icon('i-target') + 'Domain breakdown</h2>';
  Object.keys(a.perDomain).forEach(function (d) {
    var pd = a.perDomain[d];
    var pct = pd[1] ? pd[0] / pd[1] : 0;
    html += '<div class="d-bar-row">' +
      '<span class="d-bar-label">' + esc(domainLabel(d)) + '</span>' +
      '<span class="d-bar" role="img" aria-label="' + esc(domainLabel(d)) + ': ' + pd[0] + ' of ' + pd[1] + ' correct">' +
        '<span class="d-bar-fill" style="width:' + (pct * 100).toFixed(1) + '%;background:' + domainColor(d) + '"></span>' +
      '</span>' +
      '<span class="d-bar-num">' + pd[0] + '/' + pd[1] + '</span>' +
    '</div>';
  });
  html += '</section>';

  /* Full review */
  html += '<section class="card" aria-label="Question review">' +
    '<h2 class="card-title">' + A.icon('i-book') + 'Review every question</h2>' +
    reviewList() +
  '</section>';

  /* Actions */
  html += '<div class="exam-actions">' +
    '<button type="button" class="btn btn-primary" data-action="px-retake" data-mode="' + a.mode + '">' +
      A.icon('i-doc-check') + 'Retake ' + (a.mode === 'full' ? 'exam' : 'drill') + '</button>' +
    '<button type="button" class="btn btn-secondary" data-action="px-landing">Back to Practice</button>' +
  '</div>';

  return html;
}

function render() {
  if (screen === 'results' && results) return renderResults();
  if (session) return renderSession();
  screen = 'landing';
  return renderLanding();
}

/* ------------------------------ events ------------------------------ */
function syncAnsweredUI() {
  var cell = document.getElementById('px-cell-' + session.idx);
  if (cell) cell.classList.add('answered');
  var cnt = document.getElementById('px-answered');
  if (cnt) cnt.textContent = answeredCount() + ' of ' + session.questions.length + ' answered';
}

view.addEventListener('click', function (e) {
  var t = e.target && e.target.closest ? e.target.closest('[data-action]') : null;
  if (!t) return;
  var a = t.getAttribute('data-action');
  if (a === 'px-start') startSession(t.getAttribute('data-mode'));
  else if (a === 'px-retake') startSession(t.getAttribute('data-mode'));
  else if (a === 'px-landing') { results = null; screen = 'landing'; A.requestRender(); }
  else if (!session) { /* actions below need an active session */ }
  else if (a === 'px-prev') {
    if (session.idx > 0) { session.idx--; session.revealed = false; A.requestRender(); }
  }
  else if (a === 'px-next') {
    if (session.idx < session.questions.length - 1) { session.idx++; session.revealed = false; A.requestRender(); }
  }
  else if (a === 'px-flag') {
    if (session.flagged[session.idx]) delete session.flagged[session.idx];
    else session.flagged[session.idx] = true;
    A.requestRender();
  }
  else if (a === 'px-grid') { gridOpen = !gridOpen; A.requestRender(); }
  else if (a === 'px-jump') {
    session.idx = +t.getAttribute('data-idx');
    gridOpen = false;
    A.requestRender();
  }
  else if (a === 'px-end') endExam();
  else if (a === 'px-finish') submitSession();
  else if (a === 'px-quit') quitSession();
});

/* Answer selection. Full mode: record silently (no feedback, no re-render).
   Quick drill: reveal feedback immediately. */
view.addEventListener('change', function (e) {
  if (!e.target || !e.target.matches || !e.target.matches('#px-choices input[type="radio"]')) return;
  if (!session) return;
  if (session.mode === 'quick' && session.revealed) return;
  session.answers[session.idx] = +e.target.value;
  if (session.mode === 'quick') {
    session.revealed = true;
    A.requestRender();
  } else {
    syncAnsweredUI();
  }
});

window.AI103Practice = {
  render: render,
  /* Exposed for scripts/smoke-practice.js */
  _test: {
    sampleFull: sampleFull,
    sampleQuick: sampleQuick,
    grade: grade,
    makeAttempt: makeAttempt,
    FULL_WEIGHTS: FULL_WEIGHTS,
    PASS_SCORE: PASS_SCORE
  }
};

})();
