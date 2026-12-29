/* WesternCF form capture: every website form posts to /api/forms/submit.
   No visual change: same fields, same button; only the submit is wired.
   Field labels are derived from name / placeholder / aria-label / nearby label. */
(function () {
  function formType(form) {
    var cls = (form.className || '') + ' ' + (form.id || '');
    var path = location.pathname;
    if (/apnForm/.test(cls) || /apply/.test(path)) return 'apply-now';
    if (/inquiry-form/.test(cls) || /student-inquiries/.test(path)) return 'student-inquiry';
    if (/contact-form/.test(cls) || /contact/.test(path)) return 'contact';
    if (/b2b|partnership/.test(path)) return 'b2b-partnership';
    if (/au-form-card/.test(cls)) return 'country-inquiry';
    if (/newsletter|subscribe/i.test(cls)) return 'newsletter';
    return 'general';
  }
  function labelFor(el, i) {
    if (el.name) return el.name;
    var ph = el.getAttribute('placeholder');
    if (ph) return ph.replace(/[^\w\s/-]/g, '').trim() || 'field-' + i;
    var wrap = el.closest('label');
    if (wrap && wrap.textContent.trim()) return wrap.textContent.trim().slice(0, 60);
    if (el.getAttribute('aria-label')) return el.getAttribute('aria-label');
    return 'field-' + i;
  }
  function collect(form) {
    var fields = {};
    var els = form.querySelectorAll('input, select, textarea');
    els.forEach(function (el, i) {
      var type = (el.type || '').toLowerCase();
      if (['submit', 'button', 'hidden', 'file'].indexOf(type) >= 0) return;
      if ((type === 'checkbox' || type === 'radio') && !el.checked) return;
      var key = labelFor(el, i);
      var val = el.value;
      if (el.tagName === 'SELECT' && el.selectedOptions && el.selectedOptions[0]) val = el.selectedOptions[0].textContent.trim();
      if (fields[key] !== undefined) {
        if (!Array.isArray(fields[key])) fields[key] = [fields[key]];
        fields[key].push(val);
      } else fields[key] = val;
    });
    return fields;
  }
  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form || form.tagName !== 'FORM') return;
    if (form.classList.contains('blog-search')) return; // search stays search
    e.preventDefault();
    var btn = form.querySelector('button[type="submit"], button:not([type]), input[type="submit"]');
    var original = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }
    var consent = !!form.querySelector('input[type="checkbox"]:checked');
    var utm = {};
    new URLSearchParams(location.search).forEach(function (v, k) { if (k.indexOf('utm_') === 0) utm[k] = v; });
    fetch('/api/forms/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        formType: formType(form),
        sourcePage: location.pathname,
        fields: collect(form),
        consent: consent,
        utm: utm,
        _hp: '',
      }),
    })
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (r) {
        if (btn) { btn.disabled = false; btn.textContent = original; }
        if (r.ok) {
          form.reset();
          var msg = document.createElement('div');
          msg.textContent = 'Thank you! We have received your request and will contact you shortly.';
          msg.style.cssText = 'margin-top:12px;padding:12px;border-radius:8px;background:#e8f7ee;color:#137333;font-weight:600;font-size:14px';
          form.appendChild(msg);
          setTimeout(function () { msg.remove(); }, 8000);
        } else {
          alert((r.d && r.d.error) || 'Something went wrong. Please try again.');
        }
      })
      .catch(function () {
        if (btn) { btn.disabled = false; btn.textContent = original; }
        alert('Network error. Please try again, or contact us on WhatsApp.');
      });
  }, true);
})();
