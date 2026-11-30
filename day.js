/* ==========================================================================
   AI-103 Journey — Day Detail view (#/day/N)
   Renders a day's tutorial: objectives, sections with syntax-highlighted
   code, pitfalls, exam tie-in, definition of done, quiz, and notes.
   Depends on the helpers app.js exposes as window.AI103 and on the
   window.TUTORIALS content loaded from content/week-*.js.
   ========================================================================== */
(function () {
'use strict';

var A = window.AI103;
var view = document.getElementById('view');

/* app.js exposes inlineCode (esc + `code` spans); fall back to plain
   escaping when the namespace is stubbed (scripts/smoke-day.js). */
var inlineCode = A.inlineCode || function (s) { return A.esc(s); };

/* ------------------------------ content lookup ------------------------------ */
function tutorialForDay(n) {
  var T = window.TUTORIALS || {};
  for (var w in T) {
    var arr = T[w];
    for (var i = 0; i < arr.length; i++) {
      if (arr[i].day === n) return arr[i];
    }
  }
  return null;
}

/* ------------------------------ tiny syntax highlighter ------------------------------ */
/* Token classes: tok-k (keyword/key), tok-s (string), tok-c (comment),
   tok-n (number/literal), tok-f (shell flag). HTML is escaped per token,
   so markup in code can never break out of the block. */
var GRAMMARS = {
  python: [
    ['c', '#[^\\n]*'],
    ['s', '[fFrRbBuU]{0,2}(?:"""[\\s\\S]*?"""|\'\'\'[\\s\\S]*?\'\'\'|"(?:[^"\\\\\\n]|\\\\.)*"|\'(?:[^\'\\\\\\n]|\\\\.)*\')'],
    ['k', '\\b(?:False|None|True|and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield|print|len|str|int|float|bool|list|dict|set|tuple|range|enumerate|zip|open|type|isinstance|Exception)\\b'],
    ['n', '\\b\\d+(?:\\.\\d+)?\\b']
  ],
  bash: [
    ['c', '#[^\\n]*'],
    ['s', '"(?:[^"\\\\]|\\\\.)*"|\'[^\']*\''],
    ['k', '\\b(?:python3?|pip3?|az|cd|echo|export|source|mkdir|touch|cat|grep|curl|code|brew|git|chmod|chown|set|unset|if|then|else|fi|for|do|done|while|sudo|rm|cp|mv|ls|pwd|which|open|jq|tail|head|sort|xargs|npm|node)\\b'],
    ['f', '-{1,2}[A-Za-z][\\w-]*'],
    ['n', '\\b\\d+(?:\\.\\d+)?\\b']
  ],
  json: [
    ['k', '"(?:[^"\\\\]|\\\\.)*"(?=\\s*:)'],
    ['s', '"(?:[^"\\\\]|\\\\.)*"'],
    ['n', '-?\\b\\d+(?:\\.\\d+)?(?:[eE][+-]?\\d+)?\\b|\\b(?:true|false|null)\\b']
  ]
};
var grammarCache = {};
function highlight(code, lang) {
  var defs = GRAMMARS[lang] || null;
  if (!defs) return A.esc(code);
  var re = grammarCache[lang];
  if (!re) {
    re = grammarCache[lang] = new RegExp(defs.map(function (d) {
      return '(' + d[1] + ')';
    }).join('|'), 'g');
  }
  re.lastIndex = 0;
  var out = '';
  var last = 0;
  var m;
  while ((m = re.exec(code))) {
    out += A.esc(code.slice(last, m.index));
    for (var i = 0; i < defs.length; i++) {
      if (m[i + 1] !== undefined) {
        out += '<span class="tok-' + defs[i][0] + '">' + A.esc(m[0]) + '</span>';
        break;
      }
    }
    last = m.index + m[0].length;
    if (m[0] === '') re.lastIndex++; /* safety: never loop on empty match */
  }
  out += A.esc(code.slice(last));
  return out;
}

var LANG_LABELS = { python: 'Python', bash: 'Terminal', json: 'JSON' };
function codeBlock(s) {
  var lang = s.codeLang || 'bash';
  var html = '<div class="code-block">' +
    '<div class="code-head">' +
      '<span class="code-lang">' + (LANG_LABELS[lang] || lang) + '</span>' +
      '<button type="button" class="copy-btn" data-action="copy" aria-label="Copy code to clipboard">' +
        A.icon('i-copy') + '<span>Copy</span></button>' +
    '</div>' +
    '<pre><code>' + highlight(s.code, lang) + '</code></pre>' +
  '</div>';
  if (s.output) {
    html += '<div class="code-block output-block">' +
      '<div class="code-head"><span class="code-lang">Output</span></div>' +
      '<pre><code>' + A.esc(s.output) + '</code></pre>' +
    '</div>';
  }
  return html;
}

/* ------------------------------ quiz ------------------------------ */
function scoreHeaderHTML(n, res) {
  var perfect = res.score === res.total;
  var when = '';
  try {
    when = new Date(res.at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  } catch (e) { when = ''; }
  return '<div class="quiz-score' + (perfect ? ' perfect' : '') + '" role="status">' +
    A.icon(perfect ? 'i-sparkle' : 'i-check') +
    '<span class="quiz-score-num">' + res.score + '/' + res.total + '</span>' +
    '<span class="quiz-score-sub">' + (perfect ? 'Perfect score!' : 'Completed' + (when ? ' · ' + when : '')) + '</span>' +
    '<button type="button" class="btn btn-secondary quiz-retake" data-action="quiz-retake" data-day="' + n + '">Retake</button>' +
  '</div>';
}
function quizCard(n, t) {
  var res = A.state.quizResults[n];
  var html = '<section class="card" id="quiz-card" aria-label="Quiz">' +
    '<h2 class="card-title">' + A.icon('i-target') + 'Quiz</h2>';
  if (res) html += scoreHeaderHTML(n, res);
  html += '<div id="quiz-body">';
  t.quiz.forEach(function (q, qi) {
    html += '<div class="quiz-q">' +
      '<p class="quiz-q-text" id="quiz-q-' + qi + '">' + (qi + 1) + '. ' + inlineCode(q.q) + '</p>' +
      '<div class="quiz-choices" role="radiogroup" aria-labelledby="quiz-q-' + qi + '">';
    q.choices.forEach(function (c, ci) {
      var cls = res && ci === q.answer ? ' correct' : '';
      html += '<label class="choice-row' + cls + '">' +
        '<input type="radio" name="q' + qi + '" value="' + ci + '"' + (res ? ' disabled' : '') + '>' +
        '<span class="choice-text">' + A.esc(c) + '</span>' +
        A.icon('i-check', 'icon choice-mark') +
      '</label>';
    });
    html += '</div>' +
      '<div class="quiz-explain"' + (res ? '' : ' hidden') + '>' + A.esc(q.explain) + '</div>' +
    '</div>';
  });
  html += '</div>';
  if (!res) {
    html += '<div class="quiz-actions">' +
      '<button type="button" class="btn btn-primary quiz-check-btn" data-action="quiz-check" data-day="' + n + '" disabled>Check answers</button>' +
    '</div>';
  }
  return html + '</section>';
}
function checkQuiz(n) {
  var t = tutorialForDay(n);
  var card = document.getElementById('quiz-card');
  if (!t || !card) return;
  var score = 0;
  var qEls = card.querySelectorAll('.quiz-q');
  t.quiz.forEach(function (q, qi) {
    var qEl = qEls[qi];
    if (!qEl) return;
    var sel = qEl.querySelector('input:checked');
    var rows = qEl.querySelectorAll('.choice-row');
    for (var ci = 0; ci < rows.length; ci++) {
      if (ci === q.answer) rows[ci].classList.add('correct');
      else if (sel && +sel.value === ci) rows[ci].classList.add('wrong');
    }
    if (sel && +sel.value === q.answer) score++;
    var exp = qEl.querySelector('.quiz-explain');
    if (exp) exp.hidden = false;
    var inputs = qEl.querySelectorAll('input');
    for (var i = 0; i < inputs.length; i++) inputs[i].disabled = true;
  });
  var res = { score: score, total: t.quiz.length, at: new Date().toISOString() };
  A.state.quizResults[n] = res;
  A.save();
  var actions = card.querySelector('.quiz-actions');
  if (actions) actions.remove();
  var body = document.getElementById('quiz-body');
  if (body) body.insertAdjacentHTML('beforebegin', scoreHeaderHTML(n, res));
}
function retakeQuiz(n) {
  delete A.state.quizResults[n];
  A.save();
  A.requestRender();
}

/* ------------------------------ day actions ------------------------------ */
function toggleDayComplete(n) {
  var d = A.dayData(n);
  if (!d) return;
  if (A.isDayComplete(n)) {
    delete A.state.doneTasks[n];
  } else {
    var arr = [];
    for (var i = 0; i < d.tasks.length; i++) arr.push(i);
    A.state.doneTasks[n] = arr;
  }
  A.save();
  A.requestRender();
}
function goBack() {
  if (window.history.length > 1) window.history.back();
  else location.hash = '#/today';
}

/* ------------------------------ copy ------------------------------ */
function legacyCopy(text) {
  var ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); } catch (e) { /* no clipboard access */ }
  document.body.removeChild(ta);
}
function copyCode(btn) {
  var block = btn.closest('.code-block');
  var code = block && block.querySelector('pre code');
  if (!code) return;
  var text = code.textContent;
  function done() {
    if (btn.classList.contains('copied')) return;
    var original = btn.innerHTML;
    btn.classList.add('copied');
    btn.innerHTML = A.icon('i-check') + '<span>Copied</span>';
    setTimeout(function () {
      btn.classList.remove('copied');
      btn.innerHTML = original;
    }, 1400);
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done, function () { legacyCopy(text); done(); });
  } else {
    legacyCopy(text);
    done();
  }
}

/* ------------------------------ view: Day Detail ------------------------------ */
function renderDay(n) {
  var d = A.dayData(n);
  if (!d) {
    return '<header class="view-header"><h1 class="large-title">Day ' + n + '</h1></header>' +
      '<section class="card"><p class="callout text-secondary">No curriculum entry for this day.</p></section>';
  }
  var t = tutorialForDay(n);
  var complete = A.isDayComplete(n);

  /* Header: back link, pager, badge + title + meta */
  var prev = n > 1
    ? '<a class="pager-btn" href="#/day/' + (n - 1) + '" aria-label="Go to day ' + (n - 1) + '">' +
        A.icon('i-chevron-left') + '<span>Day ' + (n - 1) + '</span></a>'
    : '<span class="pager-btn disabled" aria-disabled="true" aria-label="No previous day">' +
        A.icon('i-chevron-left') + '</span>';
  var next = n < 90
    ? '<a class="pager-btn" href="#/day/' + (n + 1) + '" aria-label="Go to day ' + (n + 1) + '">' +
        '<span>Day ' + (n + 1) + '</span>' + A.icon('i-chevron') + '</a>'
    : '<span class="pager-btn disabled" aria-disabled="true" aria-label="No next day">' +
        A.icon('i-chevron') + '</span>';

  var html = '<header class="view-header">' +
    '<div class="day-topbar">' +
      '<a class="back-link" href="#/today" data-action="back">' + A.icon('i-arrow-left') + 'Back</a>' +
      '<nav class="day-pager" aria-label="Day navigation">' + prev + next + '</nav>' +
    '</div>' +
    '<div class="day-head">' +
      '<span class="day-badge" aria-hidden="true">' + n + '</span>' +
      '<div class="day-head-main">' +
        '<h1 class="title">' + A.esc(d.title) + '</h1>' +
        '<div class="day-meta">' +
          A.domainChip(d.domain) +
          '<span class="footnote text-secondary">' + A.icon('i-clock') + ' ~' + d.hours + 'h planned</span>' +
          '<span class="footnote text-secondary">Week ' + d.week + ' · Phase ' + d.phase + '</span>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<p class="callout text-secondary day-lede">' + A.esc(d.desc) + '</p>' +
  '</header>';

  if (n >= 31 && n <= 60) {
    html += '<section class="card" aria-label="Current implementation guidance">' +
      '<h2 class="card-title">Foundry implementation note · November 30, 2026</h2>' +
      '<p class="callout text-secondary">This original tutorial is preserved. Portal paths, SDK APIs and role names may describe an older or classic workflow. Before running snippets, select a matching current quickstart and verify the SDK version, endpoint and scoped roles. ' +
      '<a href="https://learn.microsoft.com/en-us/azure/foundry/how-to/develop/sdk-overview" target="_blank" rel="noopener noreferrer">Current SDK guide</a> · ' +
      '<a href="https://learn.microsoft.com/en-us/azure/foundry/concepts/rbac-foundry" target="_blank" rel="noopener noreferrer">Current Foundry RBAC</a> · ' +
      '<a href="#/december">Return to December studio</a></p></section>';
  }

  if (!t) {
    return html +
      '<section class="card"><div class="empty-state">' + A.icon('i-book') +
        '<span class="empty-title">Tutorial coming soon</span>' +
        '<span class="empty-sub">The written tutorial for this day is not available yet — the plan below still applies.</span>' +
      '</div></section>' +
      doneCard(n, d, complete);
  }

  /* Learning objectives */
  html += '<section class="card" aria-label="Learning objectives">' +
    '<h2 class="card-title">' + A.icon('i-check') + 'Learning objectives</h2>' +
    '<div class="bullet-list">';
  t.objectives.forEach(function (o) {
    html += '<div class="bullet-item" style="--item-color:var(--green)">' + A.icon('i-check') +
      '<span class="b-desc objective-text">' + A.esc(o) + '</span></div>';
  });
  html += '</div></section>';

  /* Tutorial sections */
  html += '<section class="card" aria-label="Tutorial">' +
    '<h2 class="card-title">' + A.icon('i-book') + 'Tutorial</h2>' +
    '<div class="tut-sections">';
  t.sections.forEach(function (s, i) {
    html += '<div class="tut-section">' +
      '<h3 class="tut-heading"><span class="tut-num" aria-hidden="true">' + (i + 1) + '</span>' + A.esc(s.heading) + '</h3>';
    String(s.body).split(/\n{2,}/).forEach(function (para) {
      html += '<p class="tut-body">' + A.esc(para) + '</p>';
    });
    if (s.code) html += codeBlock(s);
    html += '</div>';
  });
  html += '</div></section>';

  /* Pitfalls */
  html += '<section class="card callout-card callout-warn" aria-label="Common pitfalls">' +
    '<h2 class="card-title">' + A.icon('i-warn') + 'Common pitfalls</h2>' +
    '<div class="bullet-list">';
  t.pitfalls.forEach(function (p) {
    html += '<div class="bullet-item" style="--item-color:var(--orange)">' + A.icon('i-warn') +
      '<span class="b-desc">' + A.esc(p) + '</span></div>';
  });
  html += '</div></section>';

  /* Exam connection */
  html += '<section class="card callout-card callout-info" aria-label="Exam connection">' +
    '<h2 class="card-title">' + A.icon('i-target') + 'Exam connection</h2>' +
    '<p class="callout">' + A.esc(t.examTie) + '</p>' +
  '</section>';

  /* Definition of done */
  html += doneCard(n, d, complete);

  /* Quiz */
  html += quizCard(n, t);

  /* Notes */
  var note = A.state.notes[n] || '';
  html += '<section class="card" aria-label="Notes">' +
    '<h2 class="card-title">' + A.icon('i-pencil') + 'Notes</h2>' +
    '<textarea class="notes-area" id="day-notes" data-day="' + n + '" rows="5" ' +
      'placeholder="Jot down commands, gotchas, or ideas to revisit…" ' +
      'aria-label="Notes for day ' + n + '">' + A.esc(note) + '</textarea>' +
    '<div class="notes-status caption text-tertiary" id="notes-status" aria-live="polite"></div>' +
  '</section>';

  return html;
}

function doneCard(n, d, complete) {
  return '<section class="card" aria-label="Definition of done">' +
    '<div class="card-title-row">' +
      '<h2 class="card-title" style="margin-bottom:0">' + A.icon('i-check') + 'Definition of done</h2>' +
      '<button type="button" class="btn ' + (complete ? 'btn-secondary' : 'btn-primary') + ' btn-small" ' +
        'data-action="day-complete" data-day="' + n + '" aria-pressed="' + complete + '">' +
        (complete ? 'Day complete — reset' : 'Mark day complete') + '</button>' +
    '</div>' +
    '<div style="margin-top:12px">' + A.taskList(d) + '</div>' +
    A.pills(d.resources) +
  '</section>';
}

/* ------------------------------ events ------------------------------ */
view.addEventListener('click', function (e) {
  var t = e.target && e.target.closest ? e.target.closest('[data-action]') : null;
  if (!t) return;
  var a = t.getAttribute('data-action');
  if (a === 'copy') copyCode(t);
  else if (a === 'quiz-check') checkQuiz(+t.getAttribute('data-day'));
  else if (a === 'quiz-retake') retakeQuiz(+t.getAttribute('data-day'));
  else if (a === 'day-complete') toggleDayComplete(+t.getAttribute('data-day'));
  else if (a === 'back') { e.preventDefault(); goBack(); }
});

/* Enable "Check answers" once every question has a selection. */
view.addEventListener('change', function (e) {
  if (!e.target || !e.target.matches || !e.target.matches('#quiz-card input[type="radio"]')) return;
  var card = document.getElementById('quiz-card');
  var btn = card && card.querySelector('[data-action="quiz-check"]');
  if (!btn) return;
  var total = card.querySelectorAll('.quiz-q').length;
  var answered = card.querySelectorAll('input[type="radio"]:checked').length;
  btn.disabled = answered < total;
});

/* Notes: debounced auto-save with a transient "Saved" indicator. */
var notesTimer = null;
view.addEventListener('input', function (e) {
  if (!e.target || e.target.id !== 'day-notes') return;
  var day = +e.target.getAttribute('data-day');
  var val = e.target.value;
  clearTimeout(notesTimer);
  notesTimer = setTimeout(function () {
    if (val.trim()) A.state.notes[day] = val;
    else delete A.state.notes[day];
    A.save();
    var status = document.getElementById('notes-status');
    if (status) {
      status.textContent = 'Saved';
      status.classList.add('show');
      setTimeout(function () { status.classList.remove('show'); }, 1400);
    }
  }, 400);
});

window.AI103Day = { render: renderDay };

})();
