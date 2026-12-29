(function () {
  'use strict';
  var slides = document.querySelectorAll('.hero-slide');
  var copy = document.querySelectorAll('.hero-copy-content');
  var arrows = document.querySelectorAll('.hero-arrows button');
  if (slides.length < 2) return;
  var i = 0, timer;

  function show(n) {
    i = (n + slides.length) % slides.length;
    slides.forEach(function (s, k) { s.classList.toggle('active', k === i); });
    copy.forEach(function (c, k) {
      c.classList.toggle('active', k === i);
      c.style.display = k === i ? '' : 'none';
    });
  }
  function play() { clearInterval(timer); timer = setInterval(function () { show(i + 1); }, 5200); }
  function stop() { clearInterval(timer); }

  slides.forEach(function (s, k) { s.classList.toggle('active', k === 0); });
  copy.forEach(function (c, k) { c.style.display = k === 0 ? '' : 'none'; });
  arrows.forEach(function (btn, k) {
    btn.addEventListener('click', function () { show(i + (k === 0 ? -1 : 1)); play(); });
  });
  var hero = document.querySelector('.hero');
  if (hero) { hero.addEventListener('mouseenter', stop); hero.addEventListener('mouseleave', play); }
  play();
})();
