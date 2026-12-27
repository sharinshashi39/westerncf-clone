(function () {
  'use strict';

  /* sticky header + back to top */
  var header = document.getElementById('header');
  var toTop = document.querySelector('.to-top');
  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    if (header) header.classList.toggle('is-stuck', y > 40);
    document.body.classList.toggle('scrolled', y > 40);
    if (toTop) toTop.classList.toggle('show', y > 500);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

  /* mobile menu */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.querySelector('.main-nav');
  var closeBtn = document.querySelector('.nav-close');
  function setMenu(open) {
    if (!nav || !toggle) return;
    nav.classList.toggle('open', open);
    document.body.classList.toggle('nav-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? '\u2715' : '\u2630';
  }
  if (toggle && nav) {
    toggle.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
    if (closeBtn) closeBtn.addEventListener('click', function () { setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) setMenu(false);
    });
    /* tapping the dimmed page outside the panel closes it */
    document.addEventListener('click', function (e) {
      if (!nav.classList.contains('open')) return;
      if (nav.contains(e.target) || toggle.contains(e.target) || (closeBtn && closeBtn.contains(e.target))) return;
      setMenu(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1024 && nav.classList.contains('open')) setMenu(false);
    });
  }

  /* mobile expandable menu rows */
  document.querySelectorAll('.has-drop > span').forEach(function (el) {
    el.addEventListener('click', function () {
      if (window.innerWidth <= 1024) el.parentElement.classList.toggle('open');
    });
  });

  /* scroll reveal */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { ro.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* count-up stats */
  var nums = document.querySelectorAll('[data-count]');
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) {
    nums.forEach(function (el) { el.textContent = (parseFloat(el.getAttribute('data-count')) || 0) + (el.getAttribute('data-suffix') || ''); });
  }
  function countUp(el) {
    var target = parseFloat(el.getAttribute('data-count')) || 0;
    var suffix = el.getAttribute('data-suffix') || '';
    var start = performance.now(), dur = 1200;
    function tick(now) {
      var p = Math.min(1, (now - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      var v = target * eased;
      el.textContent = (target >= 100 ? Math.round(v) : v.toFixed(0)) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  if (!reduceMotion) {
    if ('IntersectionObserver' in window && nums.length) {
      var co = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { countUp(e.target); co.unobserve(e.target); }
        });
      }, { threshold: 0.5 });
      nums.forEach(function (el) { co.observe(el); });
    } else { nums.forEach(countUp); }
  }

  /* forms: visual only, no network */
  document.querySelectorAll('form').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var note = form.querySelector('.form-success');
      if (!note) {
        note = document.createElement('p');
        note.className = 'form-success';
        note.style.cssText = 'color:#1FA34C;font-weight:700;font-size:13px;margin-top:10px';
        form.appendChild(note);
      }
      note.textContent = 'Thank you. Our counselor will contact you shortly.';
      form.reset();
    });
  });

  /* certificate / picture lightbox: centred image, X button, closes on backdrop click or Esc */
  var lb = document.createElement('div');
  lb.className = 'lb-overlay';
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-modal', 'true');
  lb.innerHTML = '<button type="button" class="lb-close" aria-label="Close">Close</button><img alt="">';
  document.body.appendChild(lb);
  var lbImg = lb.querySelector('img');
  function closeLb() { lb.classList.remove('open'); document.body.style.overflow = ''; }
  lb.addEventListener('click', function (e) { if (e.target !== lbImg) closeLb(); });
  lb.querySelector('.lb-close').addEventListener('click', function (e) { e.stopPropagation(); closeLb(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLb(); });
  document.querySelectorAll('[data-lightbox]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var img = a.querySelector('img');
      if (img) { lbImg.src = img.src; lbImg.alt = img.alt || ''; lb.classList.add('open'); document.body.style.overflow = 'hidden'; }
    });
  });
})();

/* Study pages: play the YouTube video inside its box.
   When the page is opened directly from disk, YouTube refuses to embed, so the link opens normally. */
document.addEventListener('click', function (e) {
  var card = e.target.closest('.yt-card');
  if (!card || location.protocol === 'file:') return;
  e.preventDefault();
  var frame = document.createElement('iframe');
  frame.src = 'https://www.youtube.com/embed/' + card.dataset.yt + '?autoplay=1';
  frame.title = card.getAttribute('aria-label');
  frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  frame.allowFullscreen = true;
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  var box = document.createElement('div');
  box.className = 'video-card yt-card';
  box.appendChild(frame);
  card.replaceWith(box);
});
