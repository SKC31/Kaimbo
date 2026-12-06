(function () {
  'use strict';

  /* ---------- Mobile navigation ---------- */
  var btn = document.getElementById('menu-btn');
  var drawer = document.getElementById('mobile-drawer');

  function setMenu(open) {
    if (!btn || !drawer) return;
    drawer.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (btn && drawer) {
    btn.addEventListener('click', function () {
      setMenu(btn.getAttribute('aria-expanded') !== 'true');
    });
    drawer.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        btn.focus();
      }
    });
    window.matchMedia('(min-width: 1024px)').addEventListener('change', function (e) {
      if (e.matches) setMenu(false);
    });
  }

  /* ---------- Project filter ---------- */
  var tabs = document.querySelectorAll('.tab');
  var items = document.querySelectorAll('.project-item');
  var groups = document.querySelectorAll('[data-group]');

  function applyFilter(selected) {
    items.forEach(function (item) {
      var cats = (item.getAttribute('data-category') || '').split(/\s+/);
      item.hidden = !(selected === 'all' || cats.indexOf(selected) !== -1);
    });
    groups.forEach(function (g) {
      var anyVisible = Array.prototype.some.call(g.querySelectorAll('.project-item'), function (i) { return !i.hidden; });
      g.hidden = !anyVisible;
    });
    /* keep the last visible row's bottom rule consistent */
    var rows = Array.prototype.filter.call(document.querySelectorAll('.row-item'), function (r) { return !r.hidden; });
    document.querySelectorAll('.row-item').forEach(function (r) { r.style.borderBottom = ''; });
    if (rows.length) rows[rows.length - 1].style.borderBottom = '1px solid var(--outline-variant)';
  }

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var selected = tab.getAttribute('data-filter');
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      applyFilter(selected);
    });
  });

  /* ---------- Copy email ---------- */
  var copyBtn = document.getElementById('copy-email-btn');
  var copyLabel = document.getElementById('copy-email-label');
  var status = document.getElementById('copy-status');
  var timer;

  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function feedback(ok) {
    var msg = ok ? 'Copied to Clipboard' : 'Press Ctrl+C to copy';
    copyLabel.textContent = msg;
    if (status) status.textContent = ok ? 'Email address copied to clipboard' : 'Copy failed';
    clearTimeout(timer);
    timer = setTimeout(function () { copyLabel.textContent = 'Copy Email'; }, 2000);
  }

  if (copyBtn && copyLabel) {
    copyBtn.addEventListener('click', function () {
      var email = copyBtn.getAttribute('data-email');
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(email).then(function () { feedback(true); }, function () { feedback(legacyCopy(email)); });
      } else {
        feedback(legacyCopy(email));
      }
    });
  }
})();
