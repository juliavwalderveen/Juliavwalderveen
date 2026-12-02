/* interactie.js: visuele speling voor het portfolio.
   Elk blok hieronder staat op zichzelf: verwijder een blok om dat effect uit te zetten. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* 1. Elementen schuiven zacht in beeld tijdens het scrollen */
  (function reveal() {
    if (reduce || !('IntersectionObserver' in window)) return;
    var els = document.querySelectorAll(
      '.project, #werk > h2, #werkwijze > h2, #over-mij > div, #contact > *, .notes, ' +
      '.case > h2, .case > .fig, .case > blockquote, .gallery-grid figure'
    );
    if (!els.length) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    els.forEach(function (el) {
      var i = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.classList.add('reveal');
      el.style.transitionDelay = (i % 4) * 70 + 'ms';
      io.observe(el);
    });
    document.documentElement.classList.add('js-reveal');
  })();

  /* 2. Zwevende blobs in de hero die een beetje met je muis meebewegen */
  (function hero() {
    var h = document.querySelector('.hero');
    if (!h) return;
    var blobs = ['b1', 'b2', 'b3'].map(function (c) {
      var s = document.createElement('span');
      s.className = 'hero-blob ' + c;
      s.setAttribute('aria-hidden', 'true');
      h.insertBefore(s, h.firstChild);
      return s;
    });
    if (reduce || !fine) return;
    var img = h.querySelector('.hero-visual img');
    var depth = [22, -34, 48];
    var mx = 0, my = 0, raf = null;
    function apply() {
      raf = null;
      blobs.forEach(function (b, i) { b.style.translate = mx * depth[i] + 'px ' + my * depth[i] + 'px'; });
      if (img) img.style.translate = mx * -8 + 'px ' + my * -8 + 'px';
    }
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var r = h.getBoundingClientRect();
      mx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
      my = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
      if (!raf) raf = requestAnimationFrame(apply);
    }, { passive: true });
  })();

  /* 3. Klik of tik op een blob, je illustratie of een bolletje: even een boing */
  (function squish() {
    if (reduce) return;
    document.addEventListener('click', function (e) {
      var t = e.target.closest('.note, .hero-visual img, .bullets li');
      if (!t) return;
      t.classList.remove('squish');
      void t.offsetWidth;
      t.classList.add('squish');
    });
    document.addEventListener('animationend', function (e) {
      if (e.animationName === 'squish') e.target.classList.remove('squish');
    });
  })();

  /* 4. Leesvoortgang bovenaan de projectpagina's */
  (function progress() {
    if (!document.querySelector('.case')) return;
    var bar = document.createElement('div');
    bar.className = 'progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    var busy = false;
    function update() {
      busy = false;
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, window.scrollY / h) : 0) + ')';
    }
    window.addEventListener('scroll', function () {
      if (!busy) { busy = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  })();
})();
