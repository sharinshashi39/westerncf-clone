(function () {
  'use strict';
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[data-team-tab]'));
  var panels = Array.prototype.slice.call(document.querySelectorAll('[data-team-panel]'));
  if (!tabs.length) return;
  function activate(id) {
    tabs.forEach(function (t) {
      var on = t.getAttribute('data-team-tab') === id;
      t.classList.toggle('active', on);
      t.setAttribute('aria-selected', String(on));
    });
    panels.forEach(function (p) {
      p.classList.toggle('active', p.getAttribute('data-team-panel') === id);
    });
    document.querySelectorAll('.cms-team-panel.active .reveal').forEach(function (el) {
      el.classList.add('in');
    });
  }
  tabs.forEach(function (t) {
    t.addEventListener('click', function () { activate(t.getAttribute('data-team-tab')); });
  });
  document.querySelectorAll('.cms-team-panel.active .reveal').forEach(function (el) {
    el.classList.add('in');
  });
})();
