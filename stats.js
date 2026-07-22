/* ==========================================================================
   AI-103 Journey — Stats & Insights (Today view sections)
   Contributes renderInsights() to the Today view via the app.js hook:
     · Weekly hours bar chart (last 8 journey weeks, pure SVG)
     · 90-day completion heatmap (13 weeks × 7 days)
     · Hours-by-domain donut (DOMAIN_COLORS segments)
     · Stat chips: best streak, quiz average, practice-exam best, total hours
   All numbers derive from the same state + helpers app.js uses.
   ========================================================================== */
(function () {
'use strict';

var A = window.AI103;

function esc(s) { return A.esc(s); }
function fmtH(h) { return String(Math.round(h * 10) / 10); }

/* ------------------------------ aggregations ------------------------------ */
/* Journey weeks are ceil(day/7). Returns the last 8 weeks ending at the
   current week: [{ week, hours, current }] */
function weeklyHours() {
  var curDay = A.journeyComplete() ? 90 : A.currentDay();
  var curWeek = Math.ceil(curDay / 7);
  var first = Math.max(1, curWeek - 7);
  var sums = {};
  for (var day in A.state.hoursLogged) {
    var w = Math.ceil(+day / 7);
    sums[w] = (sums[w] || 0) + (A.state.hoursLogged[day] || 0);
  }
  var out = [];
  for (var wk = first; wk <= curWeek; wk++) {
    out.push({ week: wk, hours: Math.round((sums[wk] || 0) * 100) / 100, current: wk === curWeek });
  }
  return out;
}

function hoursByDomain() {
  var out = {};
  for (var day in A.state.hoursLogged) {
    var d = A.dayData(+day);
    if (!d) continue;
    out[d.domain] = (out[d.domain] || 0) + (A.state.hoursLogged[day] || 0);
  }
  return out;
}

function bestStreak() {
  var best = 0, run = 0;
  for (var n = 1; n <= 90; n++) {
    if (A.doneIdxForDay(n).length > 0) { run++; if (run > best) best = run; }
    else run = 0;
  }
  return best;
}

function quizAverage() {
  var sum = 0, count = 0;
  for (var day in A.state.quizResults) {
    var r = A.state.quizResults[day];
    if (r && r.total) { sum += r.score / r.total; count++; }
  }
  return count ? Math.round(sum / count * 100) : null;
}

function practiceBest() {
  var best = null;
  (A.state.examAttempts || []).forEach(function (a) {
    if (a.mode === 'full' && (best === null || a.score > best)) best = a.score;
  });
  return best;
}

/* ------------------------------ charts ------------------------------ */
function barChart(weeks) {
  var W = 560, H = 170, padT = 22, padB = 24, padX = 8;
  var max = 0;
  weeks.forEach(function (w) { if (w.hours > max) max = w.hours; });
  if (max <= 0) max = 1;
  var n = weeks.length;
  var slot = (W - padX * 2) / n;
  var bw = Math.min(44, slot * 0.6);
  var html = '<svg class="stats-bars" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Hours logged per week, last ' + n + ' weeks">';
  weeks.forEach(function (w, i) {
    var bh = Math.max(2, (w.hours / max) * (H - padT - padB));
    var x = padX + slot * i + (slot - bw) / 2;
    var y = H - padB - bh;
    html += '<g class="stats-bar' + (w.current ? ' current' : '') + '">' +
      '<title>Week ' + w.week + ': ' + fmtH(w.hours) + 'h logged</title>' +
      '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bw.toFixed(1) +
        '" height="' + bh.toFixed(1) + '" rx="6"/>' +
      '<text class="stats-bar-val" x="' + (x + bw / 2).toFixed(1) + '" y="' + (y - 6).toFixed(1) +
        '" text-anchor="middle">' + (w.hours ? fmtH(w.hours) : '0') + '</text>' +
      '<text class="stats-bar-lab" x="' + (x + bw / 2).toFixed(1) + '" y="' + (H - 8) +
        '" text-anchor="middle">W' + w.week + '</text>' +
    '</g>';
  });
  return html + '</svg>';
}

function heatmap() {
  var curDay = A.journeyComplete() ? 0 : A.currentDay();
  var cells = '';
  for (var w = 1; w <= 13; w++) {
    cells += '<div class="heat-col" role="row">';
    for (var d = 0; d < 7; d++) {
      var n = (w - 1) * 7 + d + 1;
      if (n > 90) { cells += '<span class="heat-cell heat-pad" aria-hidden="true"></span>'; continue; }
      var day = A.dayData(n);
      var done = Math.min(A.doneIdxForDay(n).length, day.tasks.length);
      var ratio = day.tasks.length ? done / day.tasks.length : 0;
      var cls = 'heat-cell';
      if (ratio <= 0) cls += ' heat-0';
      else if (ratio >= 1) cls += ' heat-full';
      else if (ratio < 0.5) cls += ' heat-lo';
      else cls += ' heat-hi';
      if (n === curDay) cls += ' heat-today';
      cells += '<span class="' + cls + '" role="img" title="Day ' + n + ' · ' + esc(day.title) +
        ' — ' + done + '/' + day.tasks.length + ' tasks" aria-label="Day ' + n + ': ' + done +
        ' of ' + day.tasks.length + ' tasks done"></span>';
    }
    cells += '</div>';
  }
  return '<div class="heat-grid" role="grid" aria-label="90-day completion heatmap">' + cells + '</div>' +
    '<div class="heat-legend caption text-tertiary">' +
      '<span class="heat-cell heat-0"></span>none' +
      '<span class="heat-cell heat-lo"></span>some' +
      '<span class="heat-cell heat-hi"></span>most' +
      '<span class="heat-cell heat-full"></span>all tasks' +
    '</div>';
}

function donut() {
  var byDom = hoursByDomain();
  var total = A.totalHours();
  var R = 52, SW = 16;
  var C = 2 * Math.PI * R;
  var offset = 0;
  var segs = '';
  var legend = '';
  var doms = Object.keys(window.DOMAIN_LABELS || {});
  doms.forEach(function (dom) {
    var h = byDom[dom] || 0;
    if (h <= 0 || total <= 0) return;
    var frac = h / total;
    var len = Math.max(frac * C - 2, 1.5); /* small gap between segments */
    var color = (window.DOMAIN_COLORS || {})[dom] || 'var(--blue)';
    segs += '<circle cx="70" cy="70" r="' + R + '" fill="none" stroke="' + color +
      '" stroke-width="' + SW + '" stroke-dasharray="' + len.toFixed(2) + ' ' + (C - len).toFixed(2) +
      '" stroke-dashoffset="' + (-offset).toFixed(2) + '"><title>' + esc(window.DOMAIN_LABELS[dom]) +
      ': ' + fmtH(h) + 'h</title></circle>';
    legend += '<span class="donut-legend-item" style="--chip-color:' + color + '">' +
      '<span class="donut-dot"></span>' + esc(window.DOMAIN_LABELS[dom]) +
      ' · ' + fmtH(h) + 'h</span>';
    offset += frac * C;
  });
  var svg = '<svg class="stats-donut" viewBox="0 0 140 140" role="img" aria-label="Hours by domain, ' +
    fmtH(total) + ' hours total">' +
    '<circle cx="70" cy="70" r="' + R + '" fill="none" stroke="var(--ring-track)" stroke-width="' + SW + '"/>' +
    segs +
    '<text class="donut-total" x="70" y="66" text-anchor="middle">' + fmtH(total) + 'h</text>' +
    '<text class="donut-sub" x="70" y="84" text-anchor="middle">total</text>' +
  '</svg>';
  return '<div class="donut-wrap">' + svg + '<div class="donut-legend">' + legend + '</div></div>';
}

/* ------------------------------ view ------------------------------ */
function renderInsights() {
  var weeks = weeklyHours();
  var qa = quizAverage();
  var pb = practiceBest();
  var chips = '<div class="stat-chips">' +
    '<span class="stat-chip">' + A.icon('i-flame') + '<strong>' + bestStreak() + '</strong>&nbsp;best streak</span>' +
    '<span class="stat-chip">' + A.icon('i-target') + '<strong>' + (qa === null ? '—' : qa + '%') + '</strong>&nbsp;quiz average</span>' +
    '<span class="stat-chip">' + A.icon('i-doc-check') + '<strong>' + (pb === null ? '—' : pb) + '</strong>&nbsp;practice best</span>' +
    '<span class="stat-chip">' + A.icon('i-clock') + '<strong>' + fmtH(A.totalHours()) + 'h</strong>&nbsp;total logged</span>' +
  '</div>';

  return '<section class="card" aria-label="Stats and insights">' +
    '<h2 class="card-title">' + A.icon('i-sparkle') + 'Stats &amp; insights</h2>' +
    chips +
    '<h3 class="stats-sub">Weekly hours</h3>' +
    barChart(weeks) +
    '<h3 class="stats-sub">90-day completion</h3>' +
    heatmap() +
    '<h3 class="stats-sub">Hours by domain</h3>' +
    donut() +
  '</section>';
}

window.AI103Stats = {
  renderInsights: renderInsights,
  /* Exposed for scripts/smoke-features.js */
  _test: {
    weeklyHours: weeklyHours,
    hoursByDomain: hoursByDomain,
    bestStreak: bestStreak,
    quizAverage: quizAverage,
    practiceBest: practiceBest
  }
};

})();
