(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Scroll progress bar
  var bar = document.createElement('div');
  bar.className = 'bs-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  var ticking = false;
  function update() {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, window.scrollY / h) : 0) + ')';
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();

  // Staggered reveal: siblings entering together cascade
  var groups = new Map();
  document.querySelectorAll('.reveal').forEach(function (el) {
    var p = el.parentElement;
    var i = groups.get(p) || 0;
    el.style.setProperty('--bs-delay', Math.min(i, 4) * 0.12 + 's');
    groups.set(p, i + 1);
  });

  // Count-up for numeric stats ("10+", "10,000+")
  if (reduce || !('IntersectionObserver' in window)) return;
  document.querySelectorAll('.stat .num').forEach(function (el) {
    var first = el.firstChild;
    if (!first || first.nodeType !== 3) return;
    var m = first.nodeValue.trim().match(/^([\d,]+)$/);
    if (!m) return;
    var target = parseInt(m[1].replace(/,/g, ''), 10);
    var withComma = m[1].indexOf(',') > -1;
    first.nodeValue = '0';
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.disconnect();
        var start = null, dur = 1600;
        function step(ts) {
          if (start === null) start = ts;
          var t = Math.min(1, (ts - start) / dur);
          var eased = 1 - Math.pow(1 - t, 3);
          var v = Math.round(target * eased);
          first.nodeValue = withComma ? v.toLocaleString('en-US') : String(v);
          if (t < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    io.observe(el);
  });
})();
