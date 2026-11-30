/* ==========================================================================
   AI-103 Journey — Focus timer (floating capsule, bottom-right)
   Pomodoro-style work/break timer. Collapsed capsule expands to a small card
   with 25/5 and 50/10 presets plus a custom-minutes input. The countdown
   survives route changes (module-scope interval; only its own DOM repaints).
   On work completion the session hours are logged to the current day through
   the same state.hoursLogged mechanism as the Today stepper (A.logHours),
   with a toast confirmation. Break counts down separately, then idle.
   ========================================================================== */
(function () {
'use strict';

var A = window.AI103;

var PHASE_IDLE = 'idle';
var PHASE_WORK = 'work';
var PHASE_BREAK = 'break';

var phase = PHASE_IDLE;
var workMin = 25;
var breakMin = 5;
var deadline = 0;          // Date.now() target while running
var remainingMs = 0;       // frozen value while paused
var paused = false;
var expanded = false;
var justFinished = false;  // show completion glow until next interaction
var timerId = null;
var rootEl = null;
var toastEl = null;
var toastTimer = null;
var focusTarget = null;    // December session captured when a work block starts

function pad2(n) { return (n < 10 ? '0' : '') + n; }
function fmt(ms) {
  if (ms < 0) ms = 0;
  var s = Math.ceil(ms / 1000);
  return Math.floor(s / 60) + ':' + pad2(s % 60);
}
function left() {
  return paused ? remainingMs : deadline - Date.now();
}

/* ------------------------------ toast ------------------------------ */
function toast(msg) {
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.className = 'toast-pill';
    toastEl.setAttribute('role', 'status');
    toastEl.setAttribute('aria-live', 'polite');
    document.body.appendChild(toastEl);
  }
  toastEl.innerHTML = A.icon('i-check') + '<span></span>';
  toastEl.querySelector('span').textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 3000);
}

/* ------------------------------ session control ------------------------------ */
function startInterval() {
  stopInterval();
  timerId = setInterval(tick, 500);
}
function stopInterval() {
  if (timerId) { clearInterval(timerId); timerId = null; }
}

function start() {
  if (phase === PHASE_IDLE) {
    focusTarget = window.AI103December ? window.AI103December.focusTarget() : null;
    phase = PHASE_WORK;
    deadline = Date.now() + workMin * 60000;
  } else if (paused) {
    deadline = Date.now() + remainingMs;
  }
  paused = false;
  justFinished = false;
  expanded = false;
  startInterval();
  paint();
}

function pause() {
  if (phase === PHASE_IDLE || paused) return;
  remainingMs = deadline - Date.now();
  paused = true;
  expanded = true;
  paint();
}

function reset() {
  stopInterval();
  phase = PHASE_IDLE;
  paused = false;
  justFinished = false;
  paint();
}

function setPreset(w, b) {
  if (phase !== PHASE_IDLE) return; /* switching presets requires reset first */
  workMin = w;
  breakMin = b;
  paint();
}

function setCustom(mins) {
  if (phase !== PHASE_IDLE) return;
  mins = Math.round(mins);
  if (!(mins >= 1 && mins <= 180)) return;
  workMin = mins;
  paint();
}

function finishWork() {
  stopInterval();
  var day = A.journeyComplete() ? 90 : A.currentDay();
  var hours = Math.round(workMin / 60 * 10) / 10;
  if (focusTarget && window.AI103December) window.AI103December.logFocus(focusTarget.day, workMin);
  else A.logHours(day, hours);
  phase = PHASE_BREAK;
  paused = false;
  justFinished = true;
  deadline = Date.now() + breakMin * 60000;
  startInterval();
  paint();
  toast(focusTarget ? 'Logged ' + workMin + ' min to December ' + focusTarget.day : 'Logged ' + hours + 'h to Day ' + day);
}

function finishBreak() {
  stopInterval();
  reset();
}

function tick() {
  if (phase === PHASE_IDLE || paused) return;
  if (left() <= 0) {
    if (phase === PHASE_WORK) finishWork();
    else finishBreak();
    return;
  }
  var el = rootEl && rootEl.querySelector('.focus-time');
  if (el) el.textContent = fmt(left());
}

/* ------------------------------ view ------------------------------ */
function capsuleLabel() {
  if (phase === PHASE_IDLE) return 'Focus';
  return fmt(left());
}

function paint() {
  if (!rootEl) return;
  var running = phase !== PHASE_IDLE;
  var iconId = paused || phase === PHASE_IDLE ? 'i-play' : 'i-pause';

  var html = '<button type="button" class="focus-pill' + (justFinished ? ' done' : '') +
    '" data-focus="toggle" aria-expanded="' + expanded + '" ' +
    'aria-label="' + (running
      ? 'Focus timer, ' + fmt(left()) + ' remaining in ' + phase
      : 'Open focus timer settings') + '">' +
    A.icon(phase === PHASE_IDLE ? 'i-play' : iconId) +
    '<span class="focus-time">' + capsuleLabel() + '</span>' +
  '</button>';

  if (expanded) {
    html += '<div class="focus-card" role="group" aria-label="Focus timer settings">';
    if (phase === PHASE_IDLE) {
      html += '<div class="focus-presets">' +
        presetBtn(25, 5) + presetBtn(50, 10) + '</div>' +
        '<div class="focus-custom">' +
          '<label class="caption text-secondary" for="focus-custom-min">Custom work minutes</label>' +
          '<input class="input" id="focus-custom-min" type="number" min="1" max="180" step="1" ' +
            'value="' + workMin + '" aria-label="Custom work minutes">' +
        '</div>' +
        '<button type="button" class="btn btn-primary btn-small focus-start" data-focus="start">' +
          A.icon('i-play') + 'Start ' + workMin + ' min</button>';
    } else {
      html += '<div class="focus-status">' +
        '<span class="focus-status-label">' + (phase === PHASE_WORK ? 'Work session' : 'Break') + '</span>' +
        '<span class="focus-big-time">' + fmt(left()) + '</span>' +
        '<span class="caption text-secondary">' + (paused
          ? 'Paused'
          : (phase === PHASE_WORK ? workMin + ' min work · then ' + breakMin + ' min break' : 'Stretch — back soon')) + '</span>' +
      '</div>' +
      '<div class="focus-controls">' +
        '<button type="button" class="btn btn-secondary btn-small" data-focus="' + (paused ? 'start' : 'pause') + '">' +
          A.icon(paused ? 'i-play' : 'i-pause') + (paused ? 'Resume' : 'Pause') + '</button>' +
        '<button type="button" class="btn btn-secondary btn-small" data-focus="reset">Reset</button>' +
      '</div>';
    }
    html += '</div>';
  }

  rootEl.innerHTML = html;
  rootEl.classList.toggle('focus-running', running);
}

function presetBtn(w, b) {
  var on = workMin === w && breakMin === b;
  return '<button type="button" class="focus-preset" data-focus="preset" data-work="' + w +
    '" data-break="' + b + '" aria-pressed="' + on + '">' + w + '<small>/' + b + '</small></button>';
}

function mount() {
  if (rootEl || !document.body) return;
  rootEl = document.createElement('div');
  rootEl.className = 'focus-root';
  document.body.appendChild(rootEl);
  paint();
}

/* Events on the widget only — it lives outside #view. */
function onClick(e) {
  var t = e.target && e.target.closest ? e.target.closest('[data-focus]') : null;
  if (!t || !rootEl.contains(t)) return;
  var a = t.getAttribute('data-focus');
  if (a === 'toggle') {
    /* The pill never starts a session directly — it only expands/collapses
       the panel; the Start button inside the panel starts the session. */
    expanded = !expanded;
    justFinished = false;
    paint();
  }
  else if (a === 'start') start();
  else if (a === 'pause') pause();
  else if (a === 'reset') reset();
  else if (a === 'preset') setPreset(+t.getAttribute('data-work'), +t.getAttribute('data-break'));
}
function onChange(e) {
  if (!rootEl || !e.target || e.target.id !== 'focus-custom-min') return;
  setCustom(parseFloat(e.target.value));
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', function () {
    mount();
    document.addEventListener('click', onClick);
    document.addEventListener('change', onChange);
  });
} else {
  mount();
  document.addEventListener('click', onClick);
  document.addEventListener('change', onChange);
}

window.AI103Timer = {
  /* Exposed for scripts/smoke-features.js */
  _test: {
    fmt: fmt,
    get phase() { return phase; }
  }
};

})();
