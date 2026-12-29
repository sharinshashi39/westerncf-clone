/* Captures public form submissions into MongoDB without changing the existing form UI. */
(function () {
  'use strict';
  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form || form.tagName !== 'FORM' || form.dataset.cmsSent === '1') return;
    form.dataset.cmsSent = '1';
    var data = {};
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name || el.type === 'submit' || el.type === 'button') return;
      if (el.type === 'checkbox') data[el.name] = el.checked ? (el.value || 'Yes') : 'No';
      else data[el.name] = el.value || '';
    });
    fetch('/api/forms/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        formType: form.getAttribute('data-form-type') || form.id || form.className || 'Contact form',
        page: location.pathname,
        fields: data,
      }),
    }).catch(function () {});
    setTimeout(function () { delete form.dataset.cmsSent; }, 2000);
  }, true);
})();
