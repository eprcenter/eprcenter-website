(function () {
  'use strict';

  // ====== PASTE YOUR GOOGLE APPS SCRIPT WEB APP URL HERE (ends with /exec) ======
  var SHEET_URL = 'https://script.google.com/macros/s/AKfycbxi-63MldtlrZ_htYnjFjdv2gWWrjtDsyZl-Hu3H-TAWtDsPox8GK0ECWyHCej6796g/exec';
  // ===============================================================================

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- menu ---------- */
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  var year = document.getElementById('year');
  if (year) { year.textContent = new Date().getFullYear(); }

  /* ---------- header shadow on scroll ---------- */
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () { header.classList.toggle('scrolled', window.scrollY > 10); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- scroll reveal ---------- */
  if (!reduce && 'IntersectionObserver' in window) {
    var targets = document.querySelectorAll('main section:not(.hero):not(.slider) h2, main .lead, .card, .panel, ol.steps li, details, .table-scroll, .c-card, .form-card, .map, .strip-grid > div');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    targets.forEach(function (el) {
      var idx = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.style.transitionDelay = Math.min(idx, 6) * 70 + 'ms';
      el.classList.add('reveal');
      io.observe(el);
    });
  }

  /* ---------- hero slider (10 second timer) ---------- */
  var slider = document.getElementById('hero-slider');
  if (slider) {
    var DURATION = 10000;
    var slides = slider.querySelectorAll('.slide');
    var dots = slider.querySelectorAll('.dot');
    var progress = slider.querySelector('.progress');
    var pauseBtn = slider.querySelector('.pause');
    var current = 0, timer = null, paused = reduce, startedAt = 0, remaining = DURATION;
    progress.style.setProperty('--dur', DURATION + 'ms');

    function restartBar() {
      progress.classList.remove('run', 'paused');
      void progress.offsetWidth;
      progress.classList.add('run');
      if (paused) { progress.classList.add('paused'); }
    }
    function schedule(ms) {
      clearTimeout(timer);
      if (paused) { return; }
      startedAt = Date.now(); remaining = ms;
      timer = setTimeout(function () { go(current + 1); }, ms);
    }
    function go(n) {
      current = (n + slides.length) % slides.length;
      slides.forEach(function (s, i) {
        var on = i === current;
        s.classList.toggle('active', on);
        if (on) { s.removeAttribute('inert'); } else { s.setAttribute('inert', ''); }
      });
      dots.forEach(function (d, i) { d.classList.toggle('on', i === current); });
      restartBar();
      schedule(DURATION);
    }
    function pause() {
      if (paused) { return; }
      paused = true; clearTimeout(timer);
      remaining = Math.max(500, remaining - (Date.now() - startedAt));
      progress.classList.add('paused');
    }
    function resume() {
      if (!paused || userPaused) { return; }
      paused = false; progress.classList.remove('paused'); schedule(remaining);
    }
    var userPaused = reduce;

    slider.querySelector('.next').addEventListener('click', function () { go(current + 1); });
    slider.querySelector('.prev').addEventListener('click', function () { go(current - 1); });
    dots.forEach(function (d, i) { d.addEventListener('click', function () { go(i); }); });
    pauseBtn.addEventListener('click', function () {
      if (userPaused) {
        userPaused = false; paused = true; resume();
        pauseBtn.innerHTML = '&#10074;&#10074;'; pauseBtn.setAttribute('aria-label', 'Pause slideshow');
      } else {
        userPaused = true; pause();
        pauseBtn.innerHTML = '&#9654;'; pauseBtn.setAttribute('aria-label', 'Play slideshow');
      }
    });
    slider.addEventListener('mouseenter', pause);
    slider.addEventListener('mouseleave', resume);
    slider.addEventListener('focusin', pause);
    slider.addEventListener('focusout', resume);
    document.addEventListener('visibilitychange', function () { if (document.hidden) { pause(); } else { resume(); } });
    slider.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { go(current + 1); } else if (e.key === 'ArrowLeft') { go(current - 1); }
    });
    var tx = null;
    slider.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
    slider.addEventListener('touchend', function (e) {
      if (tx === null) { return; }
      var dx = e.changedTouches[0].clientX - tx;
      if (Math.abs(dx) > 50) { go(current + (dx < 0 ? 1 : -1)); }
      tx = null;
    });
    if (reduce) { pauseBtn.innerHTML = '&#9654;'; pauseBtn.setAttribute('aria-label', 'Play slideshow'); progress.style.display = 'none'; }
    else { restartBar(); schedule(DURATION); }
  }

  /* ---------- enquiry form ---------- */
  var form = document.getElementById('enquiry-form');
  if (!form) { return; }

  var catSelect = document.getElementById('f-cat');
  var otherWrap = document.getElementById('other-wrap');
  var otherInput = document.getElementById('f-other');
  function toggleOther() {
    if (!catSelect || !otherWrap || !otherInput) { return; }
    var isOther = catSelect.value === 'Other';
    otherWrap.hidden = !isOther;
    otherInput.required = isOther;
    if (!isOther) { otherInput.value = ''; }
  }
  if (catSelect) { catSelect.addEventListener('change', toggleOther); }
  toggleOther();

  var pre = new URLSearchParams(window.location.search).get('action');
  if (pre && form.elements['action']) { form.elements['action'].value = pre; }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var msg = document.getElementById('form-msg');
    var btn = form.querySelector('button[type="submit"]');
    if (!form.checkValidity()) { form.reportValidity(); return; }

    var d = new FormData(form);
    var category = d.get('category') === 'Other'
      ? 'Other: ' + (d.get('other_category') || 'not specified')
      : d.get('category');

    // Fallback: if the Sheet URL is not set yet, open the visitor's email app instead.
    if (SHEET_URL.indexOf('PASTE_') === 0) {
      var lines = ['Name: ' + d.get('name'), 'Company: ' + d.get('company'), 'Phone: ' + d.get('phone'),
        'Email: ' + d.get('email'), 'Action: ' + d.get('action'), 'Category: ' + category,
        'Quantity: ' + d.get('quantity'), 'Financial year: ' + d.get('fy'), '', d.get('message')];
      window.location.href = 'mailto:' + form.dataset.email + '?subject=' +
        encodeURIComponent('EPR Enquiry - ' + d.get('action') + ' - ' + category) +
        '&body=' + encodeURIComponent(lines.join('\n'));
      return;
    }

    var data = new URLSearchParams();
    ['name', 'company', 'email', 'phone', 'action', 'quantity', 'fy', 'message'].forEach(function (k) {
      data.append(k, d.get(k) || '');
    });
    data.append('category', category);
    data.append('website', d.get('website') || '');
    data.append('page', window.location.href);

    if (btn) { btn.disabled = true; }
    if (msg) { msg.textContent = 'Sending...'; }

    fetch(SHEET_URL, { method: 'POST', mode: 'no-cors', body: data })
      .then(function () {
        form.reset();
        toggleOther();
        if (msg) { msg.textContent = 'Thank you. We have received your enquiry and will contact you shortly.'; }
      })
      .catch(function () {
        if (msg) { msg.textContent = 'Could not send. Please email us at ' + form.dataset.email + '.'; }
      })
      .then(function () { if (btn) { btn.disabled = false; } });
  });
})();
