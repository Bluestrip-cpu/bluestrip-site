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

// ---- Layer 2: back-to-top, cursor halo, parallax ----
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var top = document.createElement('button');
  top.className = 'bs-top';
  top.setAttribute('aria-label', 'Back to top');
  top.innerHTML = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 13V3M3 7.5L8 2.5l5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  document.body.appendChild(top);
  window.addEventListener('scroll', function () { top.classList.toggle('show', window.scrollY > 900); }, { passive: true });

  if (reduce) return;

  // Cursor halo (desktop pointers only)
  if (window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
    var halo = document.createElement('div');
    halo.className = 'bs-halo';
    document.body.appendChild(halo);
    var x = 0, y = 0, hx = 0, hy = 0, running = false;
    function loop() {
      hx += (x - hx) * 0.18; hy += (y - hy) * 0.18;
      halo.style.transform = 'translate3d(' + hx + 'px,' + hy + 'px,0)';
      if (Math.abs(x - hx) > 0.1 || Math.abs(y - hy) > 0.1) requestAnimationFrame(loop); else running = false;
    }
    window.addEventListener('mousemove', function (e) {
      x = e.clientX; y = e.clientY; halo.classList.add('on');
      if (!running) { running = true; requestAnimationFrame(loop); }
      halo.classList.toggle('big', !!e.target.closest('a,button,.coll-card,.prod-card,.make-card,input,select,textarea'));
    }, { passive: true });
    document.addEventListener('mouseleave', function () { halo.classList.remove('on'); });
  }

  // Gentle hero parallax
  var heroBg = document.querySelector('.hero .ph, .hero .hero-bg');
  if (heroBg) {
    window.addEventListener('scroll', function () {
      if (window.scrollY < 900) heroBg.style.translate = '0 ' + (window.scrollY * 0.12) + 'px';
    }, { passive: true });
  }
})();
