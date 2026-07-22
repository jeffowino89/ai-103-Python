/* ==========================================================================
   AI-103 Journey — Resource Library (#/library)
   Every resource link from all 90 days, deduplicated by URL and grouped by
   domain with domain-colored headers. Live search filter, per-resource
   "used in Day N, M…" subtitle, external links open in a new tab.
   ========================================================================== */
(function () {
'use strict';

var A = window.AI103;

function esc(s) { return A.esc(s); }

/* ------------------------------ data ------------------------------ */
/* [{ url, label, domain, days: [n, ...] }] in first-seen order. */
function collect() {
  var byUrl = {};
  var list = [];
  (window.CURRICULUM || []).forEach(function (d) {
    (d.resources || []).forEach(function (r) {
      var e = byUrl[r.url];
      if (!e) {
        e = byUrl[r.url] = { url: r.url, label: r.label, domain: d.domain, days: [] };
        list.push(e);
      }
      e.days.push(d.day);
    });
  });
  return list;
}

function rawCount() {
  var n = 0;
  (window.CURRICULUM || []).forEach(function (d) { n += (d.resources || []).length; });
  return n;
}

function domainOrder() {
  var seen = {};
  var order = [];
  (window.CURRICULUM || []).forEach(function (d) {
    if (!seen[d.domain]) { seen[d.domain] = true; order.push(d.domain); }
  });
  return order;
}

/* ------------------------------ view ------------------------------ */
var filterText = ''; /* survives re-renders while staying on the page */

function rowHTML(e) {
  var shown = e.days.slice(0, 8);
  var sub = 'Used in Day ' + shown.join(', ') + (e.days.length > 8 ? ', …' : '');
  /* No per-row domain chip — it duplicates the group header above the list. */
  return '<a class="lib-row" href="' + esc(e.url) + '" target="_blank" rel="noopener noreferrer">' +
    '<span class="lib-row-main">' +
      '<span class="lib-label">' + A.icon('i-link') + esc(e.label) + '</span>' +
      '<span class="lib-sub">' + esc(sub) + '</span>' +
    '</span>' +
  '</a>';
}

function render() {
  var all = collect();
  var needle = filterText.trim().toLowerCase();
  var filtered = needle
    ? all.filter(function (e) {
        return e.label.toLowerCase().indexOf(needle) >= 0 || e.url.toLowerCase().indexOf(needle) >= 0;
      })
    : all;

  var html = '<header class="view-header"><h1 class="large-title">Resource Library</h1>' +
    '<p class="subtitle">' + filtered.length + (needle ? ' of ' + all.length : '') +
    ' resources · ' + domainOrder().length + ' domains · opens in a new tab</p></header>';

  html += '<section class="card" aria-label="Filter resources">' +
    '<div class="spot-field lib-filter">' +
      A.icon('i-search') +
      '<input id="lib-filter" type="text" aria-label="Filter resources" ' +
        'placeholder="Filter by label or URL…" autocomplete="off" spellcheck="false" ' +
        'value="' + esc(filterText) + '">' +
    '</div>' +
  '</section>';

  if (!filtered.length) {
    html += '<section class="card"><div class="empty-state">' + A.icon('i-books') +
      '<span class="empty-title">No matches</span>' +
      '<span class="empty-sub">No resource label or URL contains &ldquo;' + esc(filterText) + '&rdquo;.</span>' +
    '</div></section>';
    return html;
  }

  domainOrder().forEach(function (dom) {
    var rows = filtered.filter(function (e) { return e.domain === dom; });
    if (!rows.length) return;
    var color = (window.DOMAIN_COLORS || {})[dom] || 'var(--blue)';
    var label = (window.DOMAIN_LABELS || {})[dom] || dom;
    html += '<section class="card" aria-label="' + esc(label) + ' resources">' +
      '<h2 class="card-title lib-domain-head" style="--domain-color:' + color + '">' +
        '<span class="donut-dot" style="--chip-color:' + color + '"></span>' + esc(label) +
        '<span class="footnote text-secondary" style="margin-left:auto">' + rows.length + '</span>' +
      '</h2>' +
      '<div class="lib-list">' + rows.map(rowHTML).join('') + '</div>' +
    '</section>';
  });

  return html;
}

/* Filter-as-you-type: keep focus + caret, only re-render the page. */
var view = document.getElementById('view');
var refilterTimer = null;
view.addEventListener('input', function (e) {
  if (!e.target || e.target.id !== 'lib-filter') return;
  var caret = e.target.selectionStart;
  filterText = e.target.value;
  clearTimeout(refilterTimer);
  refilterTimer = setTimeout(function () {
    A.requestRender();
    var el = document.getElementById('lib-filter');
    if (el) {
      el.focus();
      try { el.setSelectionRange(caret, caret); } catch (err) { /* not focusable */ }
    }
  }, 120);
});

window.AI103Library = {
  render: render,
  /* Exposed for scripts/smoke-features.js */
  _test: { collect: collect, rawCount: rawCount, domainOrder: domainOrder }
};

})();
