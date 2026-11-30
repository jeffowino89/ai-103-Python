/* ==========================================================================
   AI-103 Journey — app logic
   State store (localStorage), hash router, view renderers, interactions.
   Zero dependencies. Expects data.js to have populated window.CURRICULUM,
   window.EXAM_DOMAINS, window.AZURE_SETUP, window.PHASES,
   window.DOMAIN_COLORS and window.DOMAIN_LABELS.
   ========================================================================== */
(function () {
'use strict';

var LS_KEY = 'ai103journey.v1';
var view = document.getElementById('view');
var sidebarFoot = document.getElementById('sidebar-progress');

/* ------------------------------ utilities ------------------------------ */
function esc(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
/* Escape first, then wrap `backtick` fragments in <code> (curriculum task
   strings and quiz questions quote commands this way, e.g. `python3 -V`). */
function inlineCode(text) {
  return esc(text).replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>');
}
function icon(id, cls) {
  return '<svg class="' + (cls || 'icon') + '" aria-hidden="true"><use href="#' + id + '"/></svg>';
}
function pad2(n) { return (n < 10 ? '0' : '') + n; }
function todayISO() {
  var d = new Date();
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
}
function parseISO(s) {
  var p = String(s).split('-');
  return new Date(+p[0], +p[1] - 1, +p[2]);
}
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}
function fmtHours(h) {
  return String(Math.round(h * 10) / 10);
}
function fmtMoney(n) {
  return '$' + (Math.round(n * 100) / 100).toFixed(2);
}

/* ------------------------------ state store ------------------------------ */
function defaults() {
  return {
    startDate: todayISO(),
    theme: document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark',
    doneTasks: {},      // { [day]: [taskIndex, ...] }
    doneSkills: {},     // { [skillId]: true }
    spendEntries: [],   // [{ id, date, label, amount }]
    hoursLogged: {},    // { [day]: number }
    notes: {},          // { [day]: string }
    quizResults: {},    // { [day]: { score, total, at } }
    examAttempts: [],   // [{ at, mode, score, correct, total, perDomain, durationMin }]
    achievements: {},   // { [badgeId]: ISO date unlocked }
    december: { version: 1, checks: {}, notes: {}, answers: {}, proofs: {}, evidence: {}, focusMinutes: {}, selected: 1, capacity: 90 }
  };
}
function load() {
  var d = defaults();
  try {
    var s = JSON.parse(localStorage.getItem(LS_KEY));
    if (s && typeof s === 'object') {
      for (var k in d) {
        if (s[k] !== undefined) d[k] = s[k];
      }
    }
  } catch (e) { /* corrupt state -> start fresh */ }
  return d;
}
var state = load();
function save() {
  try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) { /* storage full/blocked */ }
}
function applyTheme() {
  document.documentElement.setAttribute('data-theme', state.theme);
}

/* ------------------------------ derived data ------------------------------ */
var TOTAL_TASKS = window.CURRICULUM.reduce(function (sum, d) { return sum + d.tasks.length; }, 0);

function rawDay() {
  var diff = parseISO(todayISO()) - parseISO(state.startDate);
  return Math.floor(diff / 86400000) + 1;
}
function currentDay() {
  return Math.min(Math.max(rawDay(), 1), 90);
}
function journeyComplete() {
  return rawDay() > 90;
}
function dayData(n) {
  return window.CURRICULUM[n - 1];
}
function doneIdxForDay(n) {
  return state.doneTasks[n] || [];
}
function isDayComplete(n) {
  var d = dayData(n);
  return d && doneIdxForDay(n).length >= d.tasks.length;
}
function totalTasksDone() {
  var total = 0;
  for (var day in state.doneTasks) {
    var d = dayData(+day);
    if (!d) continue;
    total += Math.min(state.doneTasks[day].length, d.tasks.length);
  }
  return total;
}
function overallPct() {
  return TOTAL_TASKS ? totalTasksDone() / TOTAL_TASKS : 0;
}
function totalHours() {
  var h = 0;
  for (var day in state.hoursLogged) h += state.hoursLogged[day] || 0;
  return h;
}
function streak() {
  var n = Math.min(currentDay(), 90);
  if (journeyComplete()) n = 90;
  var s = 0;
  var d = n;
  // Today only breaks the streak once it has a completed task; otherwise count back from yesterday.
  if (doneIdxForDay(d).length === 0) d--;
  while (d >= 1 && doneIdxForDay(d).length > 0) { s++; d--; }
  return s;
}
function phaseTaskStats(phase) {
  var done = 0, total = 0;
  window.CURRICULUM.forEach(function (d) {
    if (d.phase !== phase.id) return;
    total += d.tasks.length;
    done += doneIdxForDay(d.day).length;
  });
  return { done: done, total: total };
}
function weekTaskStats(phaseId, week) {
  var done = 0, total = 0;
  window.CURRICULUM.forEach(function (d) {
    if (d.week !== week || d.phase !== phaseId) return;
    total += d.tasks.length;
    done += doneIdxForDay(d.day).length;
  });
  return { done: done, total: total };
}

/* Exam readiness */
function skillId(domainId, si, i) { return domainId + '-' + si + '-' + i; }
function domainSkillStats(domain) {
  var done = 0, total = 0;
  domain.sections.forEach(function (sec, si) {
    sec.skills.forEach(function (_, i) {
      total++;
      if (state.doneSkills[skillId(domain.id, si, i)]) done++;
    });
  });
  return { done: done, total: total };
}
function overallReadiness() {
  var weighted = 0, weightSum = 0;
  window.EXAM_DOMAINS.forEach(function (dom) {
    var st = domainSkillStats(dom);
    var readiness = st.total ? st.done / st.total : 0;
    weighted += dom.weightMid * readiness;
    weightSum += dom.weightMid;
  });
  return weightSum ? weighted / weightSum : 0;
}

/* Budget */
function monthKey() { return todayISO().slice(0, 7); }
function monthEntries() {
  return state.spendEntries.filter(function (e) {
    return String(e.date).slice(0, 7) === monthKey();
  });
}
function monthSpend() {
  return monthEntries().reduce(function (sum, e) { return sum + (+e.amount || 0); }, 0);
}
function budgetColor(pct) {
  if (pct >= 0.85) return 'var(--red)';
  if (pct >= 0.60) return 'var(--orange)';
  return 'var(--green)';
}

/* ------------------------------ components ------------------------------ */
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
function animateRings() {
  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      var fills = view.querySelectorAll('.ring-fill');
      for (var i = 0; i < fills.length; i++) {
        fills[i].style.strokeDashoffset = fills[i].getAttribute('data-target') + 'px';
      }
      var sf = sidebarFoot.querySelectorAll('.ring-fill');
      for (var j = 0; j < sf.length; j++) {
        sf[j].style.strokeDashoffset = sf[j].getAttribute('data-target') + 'px';
      }
    });
  });
}
function domainChip(domain) {
  return '<span class="chip" style="--chip-color:' + window.DOMAIN_COLORS[domain] + '">' +
    esc(window.DOMAIN_LABELS[domain]) + '</span>';
}
function pills(resources) {
  if (!resources || !resources.length) return '';
  var html = '<div class="pills" aria-label="Resources">';
  resources.forEach(function (res) {
    html += '<a class="pill" href="' + esc(res.url) + '" target="_blank" rel="noopener noreferrer">' +
      icon('i-link') + esc(res.label) + '</a>';
  });
  return html + '</div>';
}
function taskRow(day, idx, text) {
  var done = doneIdxForDay(day).indexOf(idx) >= 0;
  return '<div class="task-row' + (done ? ' done' : '') + '">' +
    '<button type="button" class="check' + (done ? ' done' : '') + '" role="checkbox" aria-checked="' + done +
      '" data-action="toggle-task" data-day="' + day + '" data-idx="' + idx +
      '" aria-label="' + esc(text) + '">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="check-path" d="M5 12.5l4.5 4.5L19 7"/></svg>' +
    '</button>' +
    '<span class="task-text">' + inlineCode(text) + '</span>' +
  '</div>';
}
function taskList(d) {
  var html = '<div class="task-list">';
  d.tasks.forEach(function (t, i) { html += taskRow(d.day, i, t); });
  return html + '</div>';
}

/* Collapsible <details> state is kept across re-renders. */
var detailState = {};
function detailOpenAttr(key, defaultOpen) {
  var open = key in detailState ? detailState[key] : defaultOpen;
  return open ? ' open' : '';
}

/* ------------------------------ view: Today ------------------------------ */
function renderToday() {
  var pct = overallPct();
  var readiness = overallReadiness();
  var st = streak();
  var header = '<header class="view-header"><h1 class="large-title">Today</h1>' +
    '<p class="subtitle">' + esc(new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })) + '</p></header>';

  if (journeyComplete()) {
    return header +
      '<section class="card hero" aria-label="Journey complete">' +
        '<span class="hero-ring">' + ring(1, 150, 12, 'var(--green)',
          '<span class="ring-pct" style="font-size:30px">100%</span>') + '</span>' +
        '<div class="hero-info">' +
          '<div class="hero-day">Journey complete</div>' +
          '<span class="phase-badge" style="--badge-color:var(--green)">' + icon('i-check') + 'All 90 days finished</span>' +
          '<p class="callout text-secondary">You made it through the full AI-103 journey. Keep the credential current with the free yearly renewal assessment on Microsoft Learn — and keep building.</p>' +
          '<div class="stat-chips">' +
            '<span class="stat-chip">' + icon('i-clock') + '<strong>' + fmtHours(totalHours()) + 'h</strong>&nbsp;logged</span>' +
            '<span class="stat-chip">' + icon('i-check') + '<strong>' + totalTasksDone() + '</strong>&nbsp;tasks done</span>' +
            '<span class="stat-chip">' + icon('i-target') + '<strong>' + Math.round(readiness * 100) + '%</strong>&nbsp;self-rated coverage</span>' +
          '</div>' +
        '</div>' +
      '</section>';
  }

  var n = currentDay();
  var d = dayData(n);
  var phase = window.PHASES[d.phase - 1];
  var tomorrow = n < 90 ? dayData(n + 1) : null;

  var html = header;

  /* Hero */
  html += '<section class="card hero" aria-label="Progress summary">' +
    '<span class="hero-ring">' + ring(pct, 150, 12, 'var(--green)',
      '<span class="ring-pct" style="font-size:30px">' + Math.round(pct * 100) + '%</span>' +
      '<span class="ring-sub caption">of all tasks</span>') + '</span>' +
    '<div class="hero-info">' +
      '<div class="hero-day">Day ' + n + ' <small>of 90</small></div>' +
      '<span class="phase-badge" style="--badge-color:' + phase.color + '">' + icon('i-sparkle') +
        'Phase ' + phase.id + ' · ' + esc(phase.name) + '</span>' +
      '<div class="stat-chips">' +
        '<span class="stat-chip">' + icon('i-flame') + '<strong>' + st + '</strong>&nbsp;day streak</span>' +
        '<span class="stat-chip">' + icon('i-clock') + '<strong>' + fmtHours(totalHours()) + 'h</strong>&nbsp;logged</span>' +
        '<span class="stat-chip">' + icon('i-check') + '<strong>' + totalTasksDone() + '</strong>/' + TOTAL_TASKS + '&nbsp;tasks</span>' +
        '<span class="stat-chip">' + icon('i-target') + '<strong>' + Math.round(readiness * 100) + '%</strong>&nbsp;self-rated coverage</span>' +
      '</div>' +
    '</div>' +
  '</section>';

  /* Tutorial call-to-action */
  html += '<a class="btn btn-primary tutorial-cta" href="#/day/' + n + '">' +
    icon('i-book') + 'Open today&rsquo;s tutorial</a>';

  /* Today's plan */
  var logged = state.hoursLogged[n] || 0;
  html += '<section class="card" aria-label="Today\'s plan">' +
    '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px">' +
      '<h2 class="title2" style="flex:1;min-width:200px">' + esc(d.title) + '</h2>' +
      domainChip(d.domain) +
      '<span class="footnote text-secondary">' + icon('i-clock') + ' ~' + d.hours + 'h planned</span>' +
    '</div>' +
    '<p class="callout text-secondary" style="margin-bottom:12px">' + esc(d.desc) + '</p>' +
    taskList(d) +
    pills(d.resources) +
    '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:16px;padding-top:12px;border-top:0.5px solid var(--separator)">' +
      '<span class="headline">Log hours</span>' +
      '<span class="stepper">' +
        '<button type="button" class="stepper-btn" data-action="hours-dec" data-day="' + n + '" aria-label="Subtract half an hour">&minus;</button>' +
        '<span class="stepper-val" aria-live="polite">' + fmtHours(logged) + 'h</span>' +
        '<button type="button" class="stepper-btn" data-action="hours-inc" data-day="' + n + '" aria-label="Add half an hour">+</button>' +
      '</span>' +
    '</div>' +
  '</section>';

  /* Next up */
  if (tomorrow) {
    html += '<section class="card" aria-label="Next up">' +
      '<h2 class="card-title">' + icon('i-calendar') + 'Next up — Day ' + tomorrow.day + '</h2>' +
      '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
        '<span class="headline" style="flex:1;min-width:180px">' + esc(tomorrow.title) + '</span>' +
        domainChip(tomorrow.domain) +
        '<span class="footnote text-secondary">~' + tomorrow.hours + 'h</span>' +
      '</div>' +
      '<p class="footnote text-secondary" style="margin-top:6px">' + esc(tomorrow.desc) + '</p>' +
    '</section>';
  }

  /* Feature modules (stats.js, achievements.js) contribute Today sections. */
  if (window.AI103Stats) html += window.AI103Stats.renderInsights();
  if (window.AI103Achievements) html += window.AI103Achievements.renderGallery();

  return html;
}

/* ------------------------------ view: Roadmap ------------------------------ */
function renderRoadmap() {
  var html = '<header class="view-header"><h1 class="large-title">90-Day Roadmap</h1>' +
    '<p class="subtitle">Three phases, thirteen weeks, one exam.</p></header>';
  var cur = currentDay();
  var curWeek = dayData(cur).week;

  window.PHASES.forEach(function (phase) {
    var ps = phaseTaskStats(phase);
    var pct = ps.total ? ps.done / ps.total : 0;
    html += '<section class="phase-block" aria-label="Phase ' + phase.id + '">' +
      '<div class="phase-header">' +
        '<div class="phase-header-row">' +
          '<h2 class="title2">Phase ' + phase.id + ' · ' + esc(phase.name) + '</h2>' +
          '<span class="footnote text-secondary">' + esc(phase.range) + ' · ' + ps.done + '/' + ps.total + ' tasks</span>' +
        '</div>' +
        '<div class="phase-bar" role="img" aria-label="' + Math.round(pct * 100) + ' percent complete">' +
          '<div class="phase-bar-fill" style="width:' + (pct * 100).toFixed(1) + '%;background:' + phase.color + '"></div>' +
        '</div>' +
      '</div>';

    var weeks = {};
    window.CURRICULUM.forEach(function (d) {
      if (d.phase !== phase.id) return;
      (weeks[d.week] = weeks[d.week] || []).push(d);
    });

    Object.keys(weeks).map(Number).sort(function (a, b) { return a - b; }).forEach(function (wk) {
      var days = weeks[wk];
      var ws = weekTaskStats(phase.id, wk);
      /* Week numbers can straddle phase boundaries (e.g. week 5 = days 29–35),
         so the collapsible key is namespaced by phase to avoid collisions. */
      var wkey = 'w' + phase.id + '-' + wk;
      var defaultOpen = (wk === 1 || wk === curWeek);
      html += '<details class="week" data-key="' + wkey + '"' + detailOpenAttr(wkey, defaultOpen) + '>' +
        '<summary>' +
          icon('i-chevron', 'chev') +
          '<span class="week-title">Week ' + wk + '</span>' +
          '<span class="week-meta">Days ' + days[0].day + '–' + days[days.length - 1].day +
            ' · ' + ws.done + '/' + ws.total + ' tasks</span>' +
        '</summary>' +
        '<div class="week-body">';

      days.forEach(function (d) {
        var complete = isDayComplete(d.day);
        var isCurrent = d.day === cur && !journeyComplete();
        var doneCount = doneIdxForDay(d.day).length;
        var qr = state.quizResults[d.day];
        html += '<details class="day' + (complete ? ' complete' : '') + '" data-key="d' + d.day + '"' +
          detailOpenAttr('d' + d.day, isCurrent) + '>' +
          '<summary>' +
            '<span class="day-num">' + (complete ? '&#10003;' : d.day) + '</span>' +
            '<span class="day-summary-main">' +
              '<span class="day-title"><a class="day-title-link" href="#/day/' + d.day + '">' + esc(d.title) + '</a></span>' +
              '<span class="day-sub">' +
                (isCurrent ? '<span class="current-day-marker">Today · </span>' : '') +
                doneCount + '/' + d.tasks.length + ' tasks' +
              '</span>' +
            '</span>' +
            '<span class="day-summary-side">' +
              (qr ? '<span class="quiz-chip" aria-label="Quiz score ' + qr.score + ' of ' + qr.total + '">' +
                icon('i-target') + qr.score + '/' + qr.total + '</span>' : '') +
              domainChip(d.domain) +
              '<span class="day-hours">~' + d.hours + 'h</span>' +
              icon('i-chevron', 'chev') +
            '</span>' +
          '</summary>' +
          '<div class="day-body">' +
            '<p class="day-desc">' + esc(d.desc) + '</p>' +
            taskList(d) +
            pills(d.resources) +
          '</div>' +
        '</details>';
      });

      html += '</div></details>';
    });

    html += '</section>';
  });

  return html;
}

/* ------------------------------ view: Exam Tracker ------------------------------ */
function renderExam() {
  var readiness = overallReadiness();
  var html = '<header class="view-header"><h1 class="large-title">AI-103 Exam Tracker</h1>' +
    '<p class="subtitle">Developing AI Apps and Agents on Azure · Passing score: 700 / 1000</p></header>';

  html += '<section class="card hero" aria-label="Self-rated objective coverage">' +
    '<span class="hero-ring">' + ring(readiness, 130, 11, 'var(--blue)',
      '<span class="ring-pct" style="font-size:26px">' + Math.round(readiness * 100) + '%</span>' +
      '<span class="ring-sub caption">self-rated</span>') + '</span>' +
    '<div class="hero-info">' +
      '<div class="hero-day" style="font-size:28px">Self-rated objective coverage</div>' +
      '<p class="callout text-secondary">Weighted checklist coverage across the five domains. This self-rating is not an exam-score prediction. Check a skill only when you can apply it hands-on.</p>' +
    '</div>' +
  '</section>';

  window.EXAM_DOMAINS.forEach(function (dom) {
    var st = domainSkillStats(dom);
    var pct = st.total ? st.done / st.total : 0;
    html += '<section class="card domain-card" style="--domain-color:' + dom.tint + '" aria-label="' + esc(dom.name) + '">' +
      '<details data-key="ex-' + dom.id + '"' + detailOpenAttr('ex-' + dom.id, false) + '>' +
        '<summary style="cursor:pointer;list-style:none">' +
          '<span class="domain-head">' +
            ring(pct, 72, 7, dom.tint,
              '<span class="ring-pct" style="font-size:15px">' + Math.round(pct * 100) + '%</span>') +
            '<span class="domain-head-main">' +
              '<span class="domain-name">' + esc(dom.name) + '</span><br>' +
              '<span class="footnote text-secondary">' + st.done + ' of ' + st.total + ' skills confident</span>' +
            '</span>' +
            '<span class="domain-weight">' + esc(dom.weight) + '</span>' +
            icon('i-chevron', 'chev') +
          '</span>' +
        '</summary>' +
        '<div style="margin-top:8px">';

    dom.sections.forEach(function (sec, si) {
      html += '<h3 class="skill-group-heading">' + esc(sec.heading) + '</h3><div class="task-list">';
      sec.skills.forEach(function (skill, i) {
        var id = skillId(dom.id, si, i);
        var done = !!state.doneSkills[id];
        html += '<div class="task-row' + (done ? ' done' : '') + '">' +
          '<button type="button" class="check' + (done ? ' done' : '') + '" role="checkbox" aria-checked="' + done +
            '" data-action="toggle-skill" data-skill="' + id + '" aria-label="' + esc(skill) + '">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="check-path" d="M5 12.5l4.5 4.5L19 7"/></svg>' +
          '</button>' +
          '<span class="task-text">' + esc(skill) + '</span>' +
        '</div>';
      });
      html += '</div>';
    });

    html += '</div></details></section>';
  });

  return html;
}

/* ------------------------------ view: Azure Lab & Budget ------------------------------ */
function renderAzure() {
  var budget = window.AZURE_SETUP.monthlyBudget;
  var spent = monthSpend();
  var pct = budget ? spent / budget : 0;
  var color = budgetColor(pct);
  var entries = monthEntries().slice().sort(function (a, b) {
    return String(b.date).localeCompare(String(a.date));
  });

  var html = '<header class="view-header"><h1 class="large-title">Azure Lab &amp; Budget</h1>' +
    '<p class="subtitle">A real tenant, a real budget — ' + fmtMoney(budget) + '/month.</p></header>';

  /* Budget ring */
  html += '<section class="card hero" aria-label="Budget this month">' +
    '<span class="hero-ring">' + ring(Math.min(pct, 1), 150, 12, color,
      '<span class="ring-pct" style="font-size:26px">' + Math.round(pct * 100) + '%</span>' +
      '<span class="ring-sub caption">of budget</span>') + '</span>' +
    '<div class="hero-info">' +
      '<div class="hero-day" style="font-size:28px">' + fmtMoney(spent) + ' <small>spent of ' + fmtMoney(budget) + '</small></div>' +
      '<p class="callout text-secondary">This calendar month (' + esc(monthKey()) + '). ' +
        (spent < budget
          ? fmtMoney(budget - spent) + ' remaining.'
          : 'Budget exceeded — check the guardrails below.') + '</p>' +
      '<div class="stat-chips">' +
        '<span class="stat-chip">' + icon('i-cloud') + '<strong>' + entries.length + '</strong>&nbsp;entries this month</span>' +
      '</div>' +
    '</div>' +
  '</section>';

  /* Add spend */
  html += '<section class="card" aria-label="Add a spend entry">' +
    '<h2 class="card-title">' + icon('i-plus') + 'Add spend</h2>' +
    '<form id="spend-form" class="form-row">' +
      '<div class="field"><label for="spend-label">Label</label>' +
        '<input class="input" id="spend-label" type="text" placeholder="e.g. Azure OpenAI tokens" required maxlength="80"></div>' +
      '<div class="field"><label for="spend-amount">Amount (USD)</label>' +
        '<input class="input" id="spend-amount" type="number" min="0.01" step="0.01" placeholder="0.00" required></div>' +
      '<div class="field"><label for="spend-date">Date</label>' +
        '<input class="input" id="spend-date" type="date" value="' + todayISO() + '" required></div>' +
      '<button class="btn btn-secondary" type="submit">' + icon('i-plus') + 'Add</button>' +
    '</form>' +
  '</section>';

  /* Itemized list */
  html += '<section class="card" aria-label="Spending this month">' +
    '<h2 class="card-title">' + icon('i-book') + 'This month, itemized</h2>';
  if (!entries.length) {
    html += '<div class="empty-state">' + icon('i-cloud') +
      '<span class="empty-title">No spend logged yet</span>' +
      '<span class="empty-sub">Add entries from the Azure portal\'s Cost Analysis to keep the ring honest.</span></div>';
  } else {
    entries.forEach(function (e) {
      html += '<div class="spend-row">' +
        '<span class="spend-label">' + esc(e.label) + '<br><span class="spend-date">' + esc(e.date) + '</span></span>' +
        '<span class="spend-amount">' + fmtMoney(+e.amount || 0) + '</span>' +
        '<button type="button" class="icon-btn danger" data-action="spend-del" data-id="' + esc(e.id) +
          '" aria-label="Delete entry: ' + esc(e.label) + '">' + icon('i-trash') + '</button>' +
      '</div>';
    });
  }
  html += '</section>';

  /* Recommended setup */
  html += '<section class="card" aria-label="Recommended setup">' +
    '<h2 class="card-title">' + icon('i-sparkle') + 'Recommended ' + fmtMoney(budget) + '/mo setup</h2>' +
    '<div class="bullet-list">';
  window.AZURE_SETUP.recommended.forEach(function (item) {
    html += '<div class="bullet-item" style="--item-color:' + item.color + '">' + icon('i-check') +
      '<span><span class="b-title">' + esc(item.title) + '</span><br>' +
      '<span class="b-desc">' + esc(item.desc) + '</span></span></div>';
  });
  html += '</div></section>';

  /* Guardrails */
  html += '<section class="card" aria-label="Cost guardrails">' +
    '<h2 class="card-title" style="color:var(--orange)">' + icon('i-target') + 'Cost guardrails</h2>' +
    '<div class="bullet-list">';
  window.AZURE_SETUP.guardrails.forEach(function (g) {
    html += '<div class="bullet-item" style="--item-color:var(--orange)">' + icon('i-check') +
      '<span class="b-desc">' + esc(g) + '</span></div>';
  });
  html += '</div></section>';

  return html;
}

/* ------------------------------ view: Settings ------------------------------ */
function renderSettings() {
  var html = '<header class="view-header"><h1 class="large-title">Settings</h1></header>';

  html += '<section class="card" aria-label="Journey settings">' +
    '<div class="settings-row">' +
      '<div><div class="settings-label">Start date</div>' +
        '<div class="settings-hint">Day 1 of your journey. Changing it recomputes Day N everywhere.</div></div>' +
      '<input class="input" id="start-date" type="date" value="' + esc(state.startDate) +
        '" aria-label="Journey start date">' +
    '</div>' +
    '<div class="settings-row">' +
      '<div><div class="settings-label">Theme</div>' +
        '<div class="settings-hint">Dark is the default — easy on the eyes for late-night labs.</div></div>' +
      '<div class="segmented" role="group" aria-label="Theme">' +
        '<button type="button" data-action="theme" data-val="dark" aria-pressed="' + (state.theme === 'dark') + '">Dark</button>' +
        '<button type="button" data-action="theme" data-val="light" aria-pressed="' + (state.theme === 'light') + '">Light</button>' +
      '</div>' +
    '</div>' +
    '<div class="settings-row">' +
      '<div><div class="settings-label">Export progress</div>' +
        '<div class="settings-hint">Download all tasks, skills, hours, and spend as JSON.</div></div>' +
      '<button type="button" class="btn btn-secondary" data-action="export">' + icon('i-download') + 'Export JSON</button>' +
    '</div>' +
  '</section>';

  html += '<section class="card" aria-label="Danger zone" style="border-color:var(--red)">' +
    '<div class="settings-row">' +
      '<div><div class="settings-label" style="color:var(--red)">Reset everything</div>' +
        '<div class="settings-hint">Clears all local progress from this browser. This cannot be undone.</div></div>' +
      '<button type="button" class="btn btn-danger" data-action="reset">' + icon('i-trash') + 'Reset all data</button>' +
    '</div>' +
  '</section>';

  html += '<footer class="about-footer">Built for Exam AI-103 · Skills measured as of April 16, 2026</footer>';

  return html;
}

/* ------------------------------ sidebar footer ------------------------------ */
function renderSidebarFoot() {
  var n = journeyComplete() ? 90 : currentDay();
  var pct = overallPct();
  sidebarFoot.innerHTML = ring(pct, 44, 5, 'var(--green)', '') +
    '<span><span class="foot-num">' + (currentRoute() === 'december' ? 'Original journey' : 'Day ' + n + ' of 90') + '</span><br>' +
    '<span class="foot-sub">' + Math.round(pct * 100) + '% of tasks done</span></span>';
}

/* ------------------------------ actions ------------------------------ */
function toggleTask(day, idx) {
  var arr = state.doneTasks[day] || (state.doneTasks[day] = []);
  var i = arr.indexOf(idx);
  if (i >= 0) arr.splice(i, 1); else arr.push(idx);
  if (!arr.length) delete state.doneTasks[day];
  save();
  render();
}
function toggleSkill(id) {
  if (state.doneSkills[id]) delete state.doneSkills[id];
  else state.doneSkills[id] = true;
  save();
  render();
}
function bumpHours(day, delta) {
  var cur = state.hoursLogged[day] || 0;
  var next = Math.round((cur + delta) * 2) / 2;
  if (next < 0) next = 0;
  if (next > 12) next = 12;
  state.hoursLogged[day] = next;
  save();
  render();
}
/* Fractional-hour logging (used by the focus timer in timer.js): same
   state.hoursLogged mechanism as the stepper, but without 0.5h snapping. */
function logHours(day, hours) {
  var cur = state.hoursLogged[day] || 0;
  var next = Math.round((cur + hours) * 100) / 100;
  if (next > 12) next = 12;
  state.hoursLogged[day] = next;
  save();
  render();
}
function addSpend() {
  var label = document.getElementById('spend-label').value.trim();
  var amount = parseFloat(document.getElementById('spend-amount').value);
  var date = document.getElementById('spend-date').value || todayISO();
  if (!label || !(amount > 0)) return;
  state.spendEntries.push({ id: uid(), date: date, label: label, amount: Math.round(amount * 100) / 100 });
  save();
  render();
}
function delSpend(id) {
  state.spendEntries = state.spendEntries.filter(function (e) { return e.id !== id; });
  save();
  render();
}
function exportState() {
  var blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url;
  a.download = 'ai103-journey-export.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
}
function resetAll() {
  if (window.confirm('Reset all progress? This clears every task, skill, hour, and spend entry stored in this browser.')) {
    localStorage.removeItem(LS_KEY);
    location.reload();
  }
}
function setTheme(val) {
  if (val !== 'dark' && val !== 'light') return;
  state.theme = val;
  save();
  applyTheme();
  render();
}
function setStartDate(val) {
  if (!val || !/^\d{4}-\d{2}-\d{2}$/.test(val)) return;
  state.startDate = val;
  save();
  render();
}

/* ------------------------------ router ------------------------------ */
var routes = {
  december: function () { return window.AI103December ? window.AI103December.render() : ''; },
  today: renderToday,
  roadmap: renderRoadmap,
  exam: renderExam,
  azure: renderAzure,
  settings: renderSettings,
  /* Day detail lives in day.js (loaded after this file) as window.AI103Day. */
  day: function () {
    return window.AI103Day ? window.AI103Day.render(dayParam) : '';
  },
  /* Practice exam lives in practice.js (loaded after this file) as window.AI103Practice. */
  practice: function () {
    return window.AI103Practice ? window.AI103Practice.render() : '';
  },
  /* Resource library lives in library.js (loaded after this file) as window.AI103Library. */
  library: function () {
    return window.AI103Library ? window.AI103Library.render() : '';
  }
};
var dayParam = null;
function currentRoute() {
  var h = location.hash.replace(/^#\/?/, '');
  var m = /^day\/(\d{1,3})$/.exec(h);
  if (m) {
    var dn = +m[1];
    if (dn >= 1 && dn <= 90) { dayParam = dn; return 'day'; }
  }
  dayParam = null;
  return routes[h] ? h : 'december';
}
function updateNav(route) {
  var items = document.querySelectorAll('.nav-item');
  for (var i = 0; i < items.length; i++) {
    var active = items[i].getAttribute('data-route') === route;
    items[i].classList.toggle('active', active);
    if (active) items[i].setAttribute('aria-current', 'page');
    else items[i].removeAttribute('aria-current');
  }
}
var lastRoute = null;
function render() {
  var route = currentRoute();
  document.body.classList.toggle('december-mode', route === 'december');
  var routeKey = route === 'day' ? 'day/' + dayParam : route;
  var animate = routeKey !== lastRoute;
  lastRoute = routeKey;
  if (animate) view.classList.remove('view-enter');
  view.innerHTML = routes[route]();
  if (animate) {
    void view.offsetWidth; /* restart the enter animation */
    view.classList.add('view-enter');
  }
  updateNav(route);
  renderSidebarFoot();
  animateRings();
  /* Achievement badges re-evaluate after every render (achievements.js). */
  if (window.AI103Achievements) window.AI103Achievements.evaluate();
}

/* ------------------------------ events ------------------------------ */
/* Day-title links live inside a <summary>; stop the click from also
   toggling the parent <details> (navigation still proceeds normally). */
view.addEventListener('click', function (e) {
  var link = e.target && e.target.closest ? e.target.closest('a.day-title-link') : null;
  if (link) e.stopPropagation();
});
view.addEventListener('click', function (e) {
  var t = e.target && e.target.closest ? e.target.closest('[data-action]') : null;
  if (!t) return;
  var a = t.getAttribute('data-action');
  if (a === 'toggle-task') toggleTask(+t.getAttribute('data-day'), +t.getAttribute('data-idx'));
  else if (a === 'toggle-skill') toggleSkill(t.getAttribute('data-skill'));
  else if (a === 'hours-inc') bumpHours(+t.getAttribute('data-day'), 0.5);
  else if (a === 'hours-dec') bumpHours(+t.getAttribute('data-day'), -0.5);
  else if (a === 'spend-del') delSpend(t.getAttribute('data-id'));
  else if (a === 'export') exportState();
  else if (a === 'reset') resetAll();
  else if (a === 'theme') setTheme(t.getAttribute('data-val'));
});
view.addEventListener('submit', function (e) {
  if (e.target && e.target.id === 'spend-form') {
    e.preventDefault();
    addSpend();
  }
});
view.addEventListener('change', function (e) {
  if (e.target && e.target.id === 'start-date') setStartDate(e.target.value);
});
/* <details> toggle events don't bubble, but they do capture. */
view.addEventListener('toggle', function (e) {
  var t = e.target;
  if (t && t.tagName === 'DETAILS' && t.hasAttribute('data-key')) {
    detailState[t.getAttribute('data-key')] = t.open;
  }
}, true);

window.addEventListener('hashchange', function () {
  render();
  window.scrollTo(0, 0);
});

/* ------------------------------ boot ------------------------------ */
/* Helpers shared with day.js (the Day Detail view, loaded after this file). */
window.AI103 = {
  esc: esc,
  inlineCode: inlineCode,
  icon: icon,
  state: state,
  save: save,
  dayData: dayData,
  doneIdxForDay: doneIdxForDay,
  isDayComplete: isDayComplete,
  domainChip: domainChip,
  pills: pills,
  taskList: taskList,
  requestRender: render,
  /* Derived-data helpers shared with stats.js / achievements.js / timer.js. */
  streak: streak,
  totalHours: totalHours,
  totalTasksDone: totalTasksDone,
  overallPct: overallPct,
  currentDay: currentDay,
  journeyComplete: journeyComplete,
  phaseTaskStats: phaseTaskStats,
  monthSpend: monthSpend,
  logHours: logHours,
  TOTAL_TASKS: TOTAL_TASKS
};

applyTheme();
/* Defer the first paint until all scripts (including day.js) have loaded,
   so a direct landing on #/day/N renders correctly. */
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', render);
} else {
  render();
}

})();
