/* Sand & Stone — site behaviour (shared by every page). No dependencies. */
(function () {
  'use strict';

  /* ------------------------------------------------------------------
     FORM HANDLER — placeholder.
     Paste a form-service URL here (e.g. Formspree, Basin, Getform, or your
     CRM's web-to-lead endpoint) to start receiving submissions. A single
     form can override it with data-endpoint="https://…".
     While it is empty, forms only show their thank-you label (mockup behaviour).
  ------------------------------------------------------------------ */
  var FORM_ENDPOINT = '';

  var body = document.body;

  /* Header fades out + sticky Inquire appears after 80px of scroll */
  var onScroll = function () { body.classList.toggle('is-scrolled', window.scrollY > 80); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Mobile menu */
  var menu = document.getElementById('m-menu');
  var burger = document.querySelector('.m-burger');
  if (menu && burger) {
    var close = menu.querySelector('.m-close');
    var setMenu = function (open) {
      menu.hidden = !open;
      body.classList.toggle('menu-open', open);
      burger.setAttribute('aria-expanded', String(open));
      (open ? close : burger).focus();
    };
    burger.addEventListener('click', function () { setMenu(true); });
    close.addEventListener('click', function () { setMenu(false); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });
    window.matchMedia('(min-width: 901px)').addEventListener('change', function (m) { if (m.matches && !menu.hidden) setMenu(false); });
  }

  /* Bar-indicator sliders: [data-slider] holds [data-slide] items and a .dots container */
  document.querySelectorAll('[data-slider]').forEach(function (root) {
    var slides = root.querySelectorAll('[data-slide]');
    var dotsBox = root.querySelector('.dots');
    var label = root.getAttribute('data-slider') || 'slide';
    var idx = 0;
    var dots = [];
    slides.forEach(function (_, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', 'Show ' + label + ' ' + (i + 1));
      b.appendChild(document.createElement('span'));
      b.addEventListener('click', function () { go(i); });
      dotsBox.appendChild(b);
      dots.push(b);
    });
    function go(i) {
      idx = (i + slides.length) % slides.length;
      slides.forEach(function (s, j) {
        s.hidden = j !== idx;
        s.classList.toggle('is-in', j === idx);
      });
      dots.forEach(function (d, j) { d.setAttribute('aria-current', String(j === idx)); });
    }
    /* swipe on touch */
    var x0 = null;
    root.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    root.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) go(idx + (dx < 0 ? 1 : -1));
      x0 = null;
    });
    go(0);
  });

  /* Forms: [data-form] with data-success="Thank-you label" */
  document.querySelectorAll('form[data-form]').forEach(function (form) {
    var btn = form.querySelector('[type="submit"]');
    var status = form.querySelector('.form-status');
    var original = btn.textContent;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var url = form.getAttribute('data-endpoint') || FORM_ENDPOINT;
      var done = function () {
        btn.textContent = form.getAttribute('data-success') || 'Thank You';
        btn.disabled = true;
        form.reset();
      };
      if (!url) { done(); return; }
      btn.textContent = 'Sending…';
      var data = new FormData(form);
      data.append('form', form.getAttribute('data-form'));
      data.append('page', location.pathname);
      fetch(url, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
        .then(function (r) { if (!r.ok) throw new Error(r.status); done(); })
        .catch(function () {
          btn.textContent = original;
          if (status) status.textContent = 'Sorry, something went wrong. Please email info@sandandstonebelize.com.';
        });
    });
  });
})();
