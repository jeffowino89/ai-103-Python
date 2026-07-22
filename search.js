/* ==========================================================================
   AI-103 Journey — Spotlight search (⌘K / Ctrl+K / "/")
   Apple-Spotlight-style modal searching days, tutorial content, exam skills,
   your notes, and resource links. Case-insensitive substring matching over a
   pre-built index; title matches rank above content matches; max 8 per group.
   Full keyboard navigation (↑/↓/Enter/Esc). Depends on window.AI103.
   ========================================================================== */
(function () {
'use strict';

var A = window.AI103;

var PER_GROUP = 8;
var GROUPS = [
  { id: 'days',      label: 'Days',             iconId: 'i-calendar' },
  { id: 'tutorials', label: 'Tutorial content', iconId: 'i-book' },
  { id: 'skills',    label: 'Exam skills',      iconId: 'i-target' },
  { id: 'notes',     label: 'Your notes',       iconId: 'i-pencil' },
  { id: 'resources', label: 'Resources',        iconId: 'i-link' }
];

var root = null;        // modal root element (null while closed)
var activeIdx = -1;     // keyboard-highlighted result (flat list)
var flat = [];          // flattened results in display order
var lastFocus = null;   // element to restore focus to on close

function esc(s) { return A.esc(s); }

/* ------------------------------ index ------------------------------ */
/* Rebuilt on every open: cheap (90 days) and always reflects latest notes. */
function buildIndex() {
  var idx = [];
  var i, j;

  /* Days — title, description, and task text */
  (window.CURRICULUM || []).forEach(function (d) {
    idx.push({
      group: 'days',
      title: 'Day ' + d.day + ' — ' + d.title,
      sub: d.desc,
      hay: (d.title + ' ' + d.desc + ' ' + d.tasks.join(' ')).toLowerCase(),
      titleHay: d.title.toLowerCase(),
      href: '#/day/' + d.day
    });
  });

  /* Tutorial sections — heading + body, one entry per section */
  var T = window.TUTORIALS || {};
  Object.keys(T).forEach(function (w) {
    T[w].forEach(function (t) {
      var d = A.dayData(t.day);
      t.sections.forEach(function (s) {
        idx.push({
          group: 'tutorials',
          title: s.heading,
          sub: 'Day ' + t.day + (d ? ' · ' + d.title : ''),
          hay: (s.heading + ' ' + s.body + ' ' + (s.code || '')).toLowerCase(),
          titleHay: String(s.heading).toLowerCase(),
          href: '#/day/' + t.day
        });
      });
    });
  });

  /* Exam skills — one entry per domain section, skills joined */
  (window.EXAM_DOMAINS || []).forEach(function (dom) {
    dom.sections.forEach(function (sec) {
      idx.push({
        group: 'skills',
        title: sec.heading,
        sub: dom.name + ' · ' + sec.skills.length + ' skills',
        hay: (sec.heading + ' ' + sec.skills.join(' ') + ' ' + dom.name).toLowerCase(),
        titleHay: sec.heading.toLowerCase(),
        href: '#/exam'
      });
    });
  });

  /* Your notes */
  var notes = A.state.notes || {};
  Object.keys(notes).forEach(function (day) {
    var text = String(notes[day]);
    if (!text.trim()) return;
    var d = A.dayData(+day);
    idx.push({
      group: 'notes',
      title: 'Notes — Day ' + day,
      sub: text.replace(/\s+/g, ' ').slice(0, 90),
      hay: text.toLowerCase(),
      titleHay: ('notes day ' + day + ' ' + (d ? d.title : '')).toLowerCase(),
      href: '#/day/' + day
    });
  });

  /* Resources — deduplicated by URL, days listed in the subtitle */
  var byUrl = {};
  (window.CURRICULUM || []).forEach(function (d) {
    (d.resources || []).forEach(function (r) {
      var e = byUrl[r.url];
      if (!e) {
        e = byUrl[r.url] = {
          group: 'resources',
          title: r.label,
          url: r.url,
          days: [],
          hay: String(r.label).toLowerCase(),
          titleHay: String(r.label).toLowerCase()
        };
        idx.push(e);
      }
      e.days.push(d.day);
    });
  });
  Object.keys(byUrl).forEach(function (url) {
    var e = byUrl[url];
    var shown = e.days.slice(0, 6);
    e.sub = 'Used in Day ' + shown.join(', ') + (e.days.length > 6 ? ', …' : '');
    e.href = e.url;
    e.external = true;
  });

  return idx;
}

/* Returns { groupId: [entry, ...] } capped per group, rank-sorted. */
function query(index, q) {
  var needle = String(q || '').trim().toLowerCase();
  var out = {};
  if (!needle) return out;
  GROUPS.forEach(function (g) { out[g.id] = []; });
  index.forEach(function (e) {
    var rank = e.titleHay.indexOf(needle) >= 0 ? 2
      : e.hay.indexOf(needle) >= 0 ? 1 : 0;
    if (!rank) return;
    e._rank = rank;
    out[e.group].push(e);
  });
  GROUPS.forEach(function (g) {
    out[g.id].sort(function (a, b) {
      return b._rank - a._rank || (a.title < b.title ? -1 : 1);
    });
    out[g.id] = out[g.id].slice(0, PER_GROUP);
  });
  return out;
}

/* ------------------------------ modal ------------------------------ */
function resultRow(e, flatIdx) {
  return '<a class="spot-row" role="option" id="spot-opt-' + flatIdx + '" data-spot="' + flatIdx +
    '" aria-selected="' + (flatIdx === activeIdx) + '" href="' + esc(e.href) + '"' +
    (e.external ? ' target="_blank" rel="noopener noreferrer"' : '') + '>' +
    '<span class="spot-row-main">' + esc(e.title) + '</span>' +
    '<span class="spot-row-sub">' + esc(e.sub) + '</span>' +
    (e.external ? A.icon('i-link', 'icon spot-ext') : '') +
  '</a>';
}

function renderResults(q) {
  var list = document.getElementById('spot-results');
  if (!list) return;
  var grouped = query(buildIndex(), q);
  flat = [];
  var html = '';
  GROUPS.forEach(function (g) {
    var rows = grouped[g.id];
    if (!rows.length) return;
    html += '<div class="spot-group" role="group" aria-label="' + g.label + '">' +
      '<div class="spot-group-label">' + A.icon(g.iconId) + esc(g.label) + '</div>';
    rows.forEach(function (e) {
      html += resultRow(e, flat.length);
      flat.push(e);
    });
    html += '</div>';
  });
  if (!flat.length) {
    html = '<div class="spot-empty">' + A.icon('i-search') +
      '<span class="empty-title">No results</span>' +
      '<span class="empty-sub">Try a skill, a day title, or something from your notes.</span></div>';
  }
  list.innerHTML = html;
  if (activeIdx >= flat.length) activeIdx = flat.length - 1;
  markActive();
}

function markActive() {
  if (!root) return;
  var rows = root.querySelectorAll('.spot-row');
  for (var i = 0; i < rows.length; i++) {
    var on = i === activeIdx;
    rows[i].classList.toggle('active', on);
    rows[i].setAttribute('aria-selected', on);
  }
  var input = document.getElementById('spot-input');
  if (input) {
    input.setAttribute('aria-activedescendant', activeIdx >= 0 ? 'spot-opt-' + activeIdx : '');
  }
  if (activeIdx >= 0 && rows[activeIdx] && rows[activeIdx].scrollIntoView) {
    rows[activeIdx].scrollIntoView({ block: 'nearest' });
  }
}

function openResult(e) {
  if (!e) return;
  close();
  if (e.external) {
    window.open(e.href, '_blank', 'noopener');
  } else {
    location.hash = e.href;
  }
}

function open() {
  if (root) return;
  lastFocus = document.activeElement;
  activeIdx = -1;
  flat = [];
  root = document.createElement('div');
  root.id = 'spotlight-root';
  root.innerHTML =
    '<div class="spot-backdrop" data-spot-close></div>' +
    '<div class="spot-panel" role="dialog" aria-modal="true" aria-label="Search">' +
      '<div class="spot-field">' +
        A.icon('i-search') +
        '<input id="spot-input" type="text" role="combobox" aria-expanded="true" ' +
          'aria-controls="spot-results" aria-label="Search days, tutorials, skills, notes, and resources" ' +
          'placeholder="Search days, tutorials, skills, notes…" autocomplete="off" spellcheck="false">' +
        '<kbd class="spot-kbd">esc</kbd>' +
      '</div>' +
      '<div class="spot-results" id="spot-results" role="listbox" aria-label="Search results"></div>' +
    '</div>';
  document.body.appendChild(root);
  var input = document.getElementById('spot-input');
  input.focus();
  renderResults('');
}

function close() {
  if (!root) return;
  document.body.removeChild(root);
  root = null;
  flat = [];
  activeIdx = -1;
  if (lastFocus && lastFocus.focus) lastFocus.focus();
  lastFocus = null;
}

function isTypingTarget(el) {
  if (!el || !el.tagName) return false;
  var t = el.tagName;
  return t === 'INPUT' || t === 'TEXTAREA' || t === 'SELECT' || el.isContentEditable;
}

/* ------------------------------ events ------------------------------ */
document.addEventListener('keydown', function (e) {
  /* Open: ⌘K / Ctrl+K anywhere, "/" when not typing. */
  if (!root) {
    if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) {
      e.preventDefault();
      open();
    } else if (e.key === '/' && !isTypingTarget(e.target)) {
      e.preventDefault();
      open();
    }
    return;
  }
  /* Modal open: nav keys work from anywhere (focus lives in the input). */
  if (e.key === 'Escape') {
    e.preventDefault();
    close();
  } else if (e.key === 'ArrowDown') {
    e.preventDefault();
    if (flat.length) { activeIdx = (activeIdx + 1) % flat.length; markActive(); }
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    if (flat.length) { activeIdx = (activeIdx - 1 + flat.length) % flat.length; markActive(); }
  } else if (e.key === 'Enter') {
    e.preventDefault();
    if (activeIdx >= 0) openResult(flat[activeIdx]);
    else if (flat.length) openResult(flat[0]);
  }
});

document.addEventListener('input', function (e) {
  if (root && e.target && e.target.id === 'spot-input') {
    activeIdx = -1;
    renderResults(e.target.value);
  }
});

document.addEventListener('mouseover', function (e) {
  if (!root || !e.target || !e.target.closest) return;
  var row = e.target.closest('.spot-row');
  if (!row) return;
  activeIdx = +row.getAttribute('data-spot');
  markActive();
});

document.addEventListener('click', function (e) {
  if (!root || !e.target) return;
  if (e.target.closest && e.target.closest('[data-spot-close]')) { close(); return; }
  var row = e.target.closest ? e.target.closest('.spot-row') : null;
  if (row) {
    e.preventDefault();
    openResult(flat[+row.getAttribute('data-spot')]);
  }
});

/* ------------------------------ sidebar hint chip ------------------------------ */
function mountHint() {
  var sidebar = document.querySelector('.sidebar');
  var foot = document.getElementById('sidebar-progress');
  if (!sidebar || !foot || document.getElementById('spot-hint')) return;
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.id = 'spot-hint';
  btn.className = 'spot-hint';
  btn.setAttribute('aria-label', 'Open search (Command K)');
  btn.innerHTML = A.icon('i-search') + '<span>Search</span><kbd class="spot-kbd">⌘K</kbd>';
  btn.addEventListener('click', open);
  sidebar.insertBefore(btn, foot);
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mountHint);
} else {
  mountHint();
}

window.AI103Search = {
  open: open,
  close: close,
  /* Exposed for scripts/smoke-features.js */
  _test: { buildIndex: buildIndex, query: query, GROUPS: GROUPS, PER_GROUP: PER_GROUP }
};

})();
