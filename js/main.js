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
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var mod = function (i, n) { return ((i % n) + n) % n; };
  var isPhone = function () { return window.matchMedia('(max-width: 900px)').matches; };

  /* Bar indicators: fills a .dots container with one button per item */
  function makeDots(box, count, label, onGo) {
    if (!box) return [];
    box.innerHTML = '';
    var out = [];
    for (var i = 0; i < count; i++) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', label + ' ' + (i + 1));
      b.appendChild(document.createElement('span'));
      b.addEventListener('click', onGo.bind(null, i));
      box.appendChild(b);
      out.push(b);
    }
    return out;
  }
  function setDots(dots, idx) { dots.forEach(function (d, j) { d.setAttribute('aria-current', String(j === idx)); }); }

  /* Horizontal swipe / drag on an element */
  function onSwipe(el, cb) {
    var x0 = null;
    el.addEventListener('pointerdown', function (e) { x0 = e.clientX; });
    el.addEventListener('pointerup', function (e) {
      if (x0 === null) return;
      var dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 50) { el.dataset.swiped = '1'; cb(dx < 0 ? 1 : -1); setTimeout(function () { delete el.dataset.swiped; }, 0); }
    });
    el.addEventListener('pointercancel', function () { x0 = null; });
  }

  /* ---------- Header: fades out + sticky Inquire appears after 80px; comes back as a white bar on scroll up ----------
     Shown on scroll up (once past 80px), hidden on scroll down or after 1s without scrolling
     (kept open while the mouse or keyboard focus is in it, e.g. a dropdown), and back to the
     default header at the top of the page. */
  var nav = $('.site-nav');
  var lastY = window.scrollY, idle = null, unsolid = null;
  var navBusy = function () { return nav && (nav.matches(':hover') || nav.contains(document.activeElement)); };
  var showNav = function () {
    clearTimeout(unsolid);
    if (!body.classList.contains('nav-solid')) {
      body.classList.add('nav-solid');
      void nav.offsetWidth; // start the fade-in from the hidden position
    }
    body.classList.add('nav-shown');
  };
  var hideNav = function () {
    clearTimeout(idle);
    if (!body.classList.contains('nav-shown')) return;
    body.classList.remove('nav-shown');
    clearTimeout(unsolid);
    unsolid = setTimeout(function () { // after the fade-out
      body.classList.remove('nav-solid');
      body.classList.toggle('is-scrolled', window.scrollY > 80);
    }, 400);
  };
  var armIdle = function () {
    clearTimeout(idle);
    idle = setTimeout(function () { if (navBusy()) armIdle(); else hideNav(); }, 1000);
  };
  var onScroll = function () {
    var y = window.scrollY, dy = y - lastY;
    lastY = y;
    if (y <= 0) { // top of the page: default header
      clearTimeout(idle); clearTimeout(unsolid);
      body.classList.remove('nav-shown', 'nav-solid', 'is-scrolled');
      return;
    }
    var shown = body.classList.contains('nav-shown');
    body.classList.toggle('is-scrolled', y > 80 || shown);
    if (!nav || body.classList.contains('menu-open')) return;
    if (dy < -3 && (y > 80 || shown)) { showNav(); armIdle(); }
    else if (dy > 0 && shown && !navBusy()) hideNav();
    else if (shown) armIdle();
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  var menu = $('#m-menu');
  var burger = $('.m-burger');
  if (menu && burger) {
    var close = $('.m-close', menu);
    var setMenu = function (open) {
      menu.hidden = !open;
      body.classList.toggle('menu-open', open);
      burger.setAttribute('aria-expanded', String(open));
      (open ? close : burger).focus();
    };
    /* accordion groups: one open at a time, all closed when the menu opens */
    var accs = $$('.m-acc', menu);
    var setGroup = function (open) {
      accs.forEach(function (b) {
        var on = b === open;
        b.setAttribute('aria-expanded', String(on));
        $('.m-ic', b).textContent = on ? '−' : '+';
        document.getElementById(b.getAttribute('aria-controls')).hidden = !on;
      });
    };
    accs.forEach(function (b) {
      b.addEventListener('click', function () { setGroup(b.getAttribute('aria-expanded') === 'true' ? null : b); });
    });
    /* nested groups inside an accordion (Real Estate → Beach / Jungle): one open at a time */
    var subs = $$('.m-sacc', menu);
    var setSub = function (open) {
      subs.forEach(function (b) {
        var on = b === open;
        b.setAttribute('aria-expanded', String(on));
        $('.m-ic', b).textContent = on ? '−' : '+';
        document.getElementById(b.getAttribute('aria-controls')).hidden = !on;
      });
    };
    subs.forEach(function (b) {
      b.addEventListener('click', function () { setSub(b.getAttribute('aria-expanded') === 'true' ? null : b); });
    });
    accs.forEach(function (b) { b.addEventListener('click', function () { setSub(null); }); });
    burger.addEventListener('click', function () { setSub(null); setGroup(null); setMenu(true); });
    close.addEventListener('click', function () { setMenu(false); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });
    window.matchMedia('(min-width: 901px)').addEventListener('change', function (m) { if (m.matches && !menu.hidden) setMenu(false); });
  }

  /* ---------- Bar-indicator sliders: [data-slider] with [data-slide] items ---------- */
  $$('[data-slider]').forEach(function (root) {
    var slides = $$('[data-slide]', root);
    var label = 'Show ' + (root.getAttribute('data-slider') || 'slide');
    var idx = 0;
    var dots = makeDots($('.dots', root), slides.length, label, function (i) { go(i); });
    function go(i) {
      idx = mod(i, slides.length);
      slides.forEach(function (s, j) { s.hidden = j !== idx; s.classList.toggle('is-in', j === idx); });
      setDots(dots, idx);
      var label = $('[data-slide-img]', root);
      if (label && slides[idx].getAttribute('data-img')) label.textContent = slides[idx].getAttribute('data-img');
    }
    onSwipe(root, function (d) { go(idx + d); });
    go(0);
  });

  /* ---------- Centre-focus carousel: [data-c3] ---------- */
  $$('[data-c3]').forEach(function (root) {
    var stage = $('.c3-stage', root);
    var slides = $$('.c3-slide', stage);
    var n = slides.length, idx = 0;
    var dots = makeDots($('.dots', root), n, 'Show image', function (i) { go(i); });
    slides.forEach(function (s, i) {
      var wash = document.createElement('span');
      wash.className = 'c3-wash';
      s.appendChild(wash);
      s.addEventListener('click', function () { if (!stage.dataset.swiped) go(i); });
    });
    function go(i) {
      idx = mod(i, n);
      var step = isPhone() ? 92 : 98;
      slides.forEach(function (s, i2) {
        var off = mod(i2 - idx, n);
        if (off > n / 2) off -= n;
        var centre = off === 0, far = Math.abs(off) > 1;
        s.style.transform = 'translateX(calc(-50% + ' + (off * step) + '%)) scale(' + (centre ? 1 : 0.66) + ')';
        s.style.filter = centre ? 'none' : 'blur(3px)';
        s.style.opacity = far ? 0 : 1;
        s.style.zIndex = centre ? 3 : far ? 1 : 2;
        s.style.pointerEvents = far ? 'none' : '';
        s.tabIndex = far ? -1 : 0;
        s.setAttribute('aria-label', (centre ? '' : 'Show ') + s.getAttribute('data-alt') + (centre ? ' (current)' : ''));
        s.firstElementChild.style.opacity = centre ? 0 : 0.45;
      });
      setDots(dots, idx);
    }
    $('[data-prev]', root).addEventListener('click', function () { go(idx - 1); });
    $('[data-next]', root).addEventListener('click', function () { go(idx + 1); });
    onSwipe(stage, function (d) { go(idx + d); });
    window.addEventListener('resize', function () { go(idx); });
    go(0);
  });

  /* ---------- Team carousel: [data-team] (5 visible desktop / 2 phone) ---------- */
  $$('[data-team]').forEach(function (root) {
    var track = $('.tm-track', root);
    var n = track.children.length, idx = 0, dots = [];
    function vis() { return isPhone() ? 2 : 5; }
    function build() {
      dots = makeDots($('.dots', root), n - vis() + 1, 'Show team members from', function (i) { go(i); });
      go(Math.min(idx, n - vis()));
    }
    function go(i) {
      var v = vis(), max = n - v;
      idx = mod(i, max + 1);
      track.style.transform = 'translateX(calc(' + (-idx) + ' * ((100% - ' + ((v - 1) * 8) + 'px) / ' + v + ' + 8px)))';
      setDots(dots, idx);
    }
    $('[data-prev]', root).addEventListener('click', function () { go(idx - 1); });
    $('[data-next]', root).addEventListener('click', function () { go(idx + 1); });
    onSwipe(track, function (d) { go(idx + d); });
    window.matchMedia('(max-width: 900px)').addEventListener('change', build);
    build();
  });

  /* ---------- Availability maps: [data-map] + <script type="application/json"> ----------
     Data format: { "image": {w, h}, "open": "10A", "card": {...defaults},
                    "units": [["10A", x, y, "available", {price, kind, specs, href}], ...] }
     x / y are pixel positions on the site-plan image, or percentages when image is omitted. */
  $$('[data-map]').forEach(function (map) {
    var data = JSON.parse($('script[type="application/json"]', map.parentNode).textContent);
    var words = { sold: 'Sold', available: 'Available', contract: 'Under Contract' };
    var tpl = $('template', map.parentNode);
    var spots = [];
    var openId = null;
    var sheet = document.createElement('div');
    sheet.className = 'map-sheet';
    sheet.setAttribute('aria-live', 'polite');
    map.insertAdjacentElement('afterend', sheet);

    data.units.forEach(function (u) {
      var id = u[0], status = u[3], info = Object.assign({}, data.card, u[4] || {});
      var x = data.image ? (u[1] / data.image.w) * 100 : u[1];
      var y = data.image ? (u[2] / data.image.h) * 100 : u[2];
      var name = (data.prefix || '') + id;
      var spot = document.createElement('div');
      spot.className = 'spot';
      spot.style.left = x.toFixed(2) + '%';
      spot.style.top = y.toFixed(2) + '%';
      var dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'dot dot--' + status;
      dot.setAttribute('aria-label', name + ' — ' + words[status]);
      dot.setAttribute('aria-expanded', 'false');
      spot.appendChild(dot);

      var pop;
      if (status === 'sold') {
        pop = document.createElement('div');
        pop.className = 'pop pop-sold';
        pop.setAttribute('role', 'tooltip');
        pop.innerHTML = '<div>' + (data.soldLabel || 'Sold') + '</div>';
      } else {
        pop = tpl.content.firstElementChild.cloneNode(true);
        pop.classList.add(x > 65 ? 'pop-left' : 'pop-right');
        var a = $('a', pop);
        a.href = info.href || 'listing.html';
        a.setAttribute('aria-label', 'View listing for ' + name + (status === 'contract' ? ' (Under Contract)' : ''));
        $('[data-f="name"]', pop).textContent = name;
        ['kind', 'price', 'specs'].forEach(function (k) { var el = $('[data-f="' + k + '"]', pop); if (el && info[k]) el.textContent = info[k]; });
        if (status !== 'contract') { var rib = $('.ribbon', pop); if (rib) rib.remove(); }
      }
      pop.hidden = true;
      spot.appendChild(pop);
      map.appendChild(spot);
      spots.push({ id: id, spot: spot, dot: dot, pop: pop });

      spot.addEventListener('mouseenter', function () { open(id); });
      spot.addEventListener('mouseleave', function () { if (openId === id) open(null); });
      dot.addEventListener('focus', function () { open(id); });
      dot.addEventListener('click', function () { open(openId === id ? null : id); });
    });

    function open(id) {
      openId = id;
      spots.forEach(function (s) {
        var on = s.id === id;
        s.pop.hidden = !on;
        var card = !s.pop.classList.contains('pop-sold');
        if (card && on && isPhone()) sheet.appendChild(s.pop);
        else if (s.pop.parentNode !== s.spot) s.spot.appendChild(s.pop);
        s.spot.classList.toggle('is-open', on);
        s.dot.setAttribute('aria-expanded', String(on));
      });
    }
    document.addEventListener('click', function (e) { if (!map.contains(e.target) && !sheet.contains(e.target)) open(null); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') open(null); });
    open(isPhone() ? null : (data.open || null));
  });

  /* ---------- Live / Invest panels: tap to reveal on touch screens ---------- */
  $$('.li').forEach(function (li) {
    li.addEventListener('click', function (e) {
      if (window.matchMedia('(hover: hover)').matches || e.target.closest('a')) return;
      var was = li.classList.contains('is-open');
      $$('.li.is-open').forEach(function (o) { o.classList.remove('is-open'); });
      li.classList.toggle('is-open', !was);
    });
  });

  /* ---------- Background YouTube video: [data-yt-bg] ----------
     Keeps the iframe hidden until the player reports it is playing, so visitors see the
     tinted thumbnail (not a black box or spinner) while it loads or if autoplay is blocked. */
  $$('[data-yt-bg]').forEach(function (box) {
    var frame = $('iframe', box);
    if (!frame) return;
    var listen = function () { try { frame.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 1 }), '*'); } catch (e) {} };
    /* keep announcing until the player answers (it ignores messages sent before it is ready) */
    var tries = 0, ready = false;
    var ping = setInterval(function () { if (ready || ++tries > 60) return clearInterval(ping); listen(); }, 500);
    listen();
    window.addEventListener('message', function (e) {
      if (e.source !== frame.contentWindow || typeof e.data !== 'string') return;
      var d; try { d = JSON.parse(e.data); } catch (err) { return; }
      ready = true;
      var state = d && d.info && (typeof d.info.playerState === 'number' ? d.info.playerState : d.info);
      if (d.event === 'onStateChange' ? d.info === 1 : state === 1) box.classList.add('is-playing');
    });
  });

  /* ---------- Pinned chapters: [data-pin] (VIP Stay "Come as a guest") ----------
     The active step is the last .vs-step whose top has passed 55% of the viewport height.
     An IntersectionObserver with its bottom edge at 55% fires whenever a step's top crosses
     that line; the callback then picks the last step above it. Images cross-fade via CSS. */
  $$('[data-pin]').forEach(function (pin) {
    var steps = $$('.vs-step', pin);
    var imgs = $$('.vs-pin-img', pin);
    var dots = $$('.vs-pin-dots span', pin);
    var current = -1;
    function update() {
      var line = window.innerHeight * 0.55, k = 0;
      steps.forEach(function (st, n) { if (st.getBoundingClientRect().top < line) k = n; });
      if (k === current) return;
      current = k;
      imgs.forEach(function (im, n) { im.classList.toggle('is-active', n === k); });
      dots.forEach(function (d, n) { d.classList.toggle('is-active', n === k); });
    }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(update, { rootMargin: '0px 0px -45% 0px', threshold: 0 });
      steps.forEach(function (st) { io.observe(st); });
    } else {
      window.addEventListener('scroll', update, { passive: true });
    }
    window.addEventListener('resize', update);
    update();
  });

  /* ---------- Accordion: [data-accordion] > .faq > .q + .a (one open at a time) ---------- */
  $$('[data-accordion]').forEach(function (acc) {
    var items = $$('.faq', acc);
    function set(openIdx) {
      items.forEach(function (it, i) {
        var on = i === openIdx;
        $('.q', it).setAttribute('aria-expanded', String(on));
        $('.q .mk', it).textContent = on ? '−' : '+';
        $('.a', it).hidden = !on;
      });
    }
    items.forEach(function (it, i) {
      $('.q', it).addEventListener('click', function () {
        set(this.getAttribute('aria-expanded') === 'true' ? -1 : i);
      });
    });
    set(0);
  });

  /* ---------- Lightbox: [data-lightbox] buttons with data-index; photos listed in JSON ---------- */
  var lb = $('#lightbox');
  if (lb) {
    var photos = JSON.parse($('#lightbox-photos').textContent);
    var lbImg = $('.lb-img', lb), lbCount = $('.lb-count', lb), lbIdx = 0, lastFocus = null;
    function show(i) {
      lbIdx = mod(i, photos.length);
      lbImg.style.backgroundImage = 'url("' + photos[lbIdx][0] + '")';
      lbImg.setAttribute('aria-label', photos[lbIdx][1]);
      lbCount.textContent = (lbIdx + 1) + ' / ' + photos.length;
    }
    function openLb(i) { lastFocus = document.activeElement; show(i); lb.hidden = false; body.classList.add('menu-open'); $('.lb-x', lb).focus(); }
    function closeLb() { lb.hidden = true; body.classList.remove('menu-open'); if (lastFocus) lastFocus.focus(); }
    $$('[data-lightbox]').forEach(function (b) { b.addEventListener('click', function () { openLb(+b.getAttribute('data-lightbox')); }); });
    $('.lb-x', lb).addEventListener('click', closeLb);
    $('.lb-a.p', lb).addEventListener('click', function () { show(lbIdx - 1); });
    $('.lb-a.n', lb).addEventListener('click', function () { show(lbIdx + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
    onSwipe(lbImg, function (d) { show(lbIdx + d); });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') closeLb();
      else if (e.key === 'ArrowLeft') show(lbIdx - 1);
      else if (e.key === 'ArrowRight') show(lbIdx + 1);
    });
  }

  /* ---------- Gallery page: filter tabs + full-screen viewer ([data-gallery] grid, #gx-lb) ----------
     Filtering removes the hidden photos from the grid (instead of hiding them) so the CSS
     nth-child layout pattern restarts on whatever is showing. The viewer only steps through
     the photos in the current filter, and loops. */
  var gx = $('[data-gallery]');
  if (gx) {
    var gxAll = $$('.gx-i', gx);
    var gxShown = gxAll.slice();
    var gxTabs = $$('.gx-tab');
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function gxFilter(cat) {
      gxTabs.forEach(function (t) { t.setAttribute('aria-selected', String(t.getAttribute('data-filter') === cat)); });
      gxShown = gxAll.filter(function (f) { return cat === 'all' || f.getAttribute('data-cat') === cat; });
      var swap = function () {
        while (gx.firstChild) gx.removeChild(gx.firstChild);
        gxShown.forEach(function (f) { gx.appendChild(f); });
        gx.classList.remove('is-fading');
      };
      if (reduceMotion) return swap();
      gx.classList.add('is-fading');
      setTimeout(swap, 250);
    }
    gxTabs.forEach(function (t, i) {
      t.addEventListener('click', function () { gxFilter(t.getAttribute('data-filter')); });
      t.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return;
        var next = gxTabs[mod(i + d, gxTabs.length)];
        next.focus(); next.click();
      });
    });

    var gxLb = $('#gx-lb');
    var gxImg = $('.gx-lb-img', gxLb), gxCount = $('.gx-lb-c', gxLb), gxIdx = 0, gxFrom = null;
    function gxShow(i) {
      gxIdx = mod(i, gxShown.length);
      var im = $('img', gxShown[gxIdx]);
      gxImg.style.backgroundImage = 'url("' + im.getAttribute('src') + '")';
      gxImg.setAttribute('aria-label', im.getAttribute('alt'));
      gxCount.textContent = (gxIdx + 1) + ' / ' + gxShown.length;
    }
    function gxOpen(fig) { gxFrom = $('.gx-b', fig); gxShow(gxShown.indexOf(fig)); gxLb.hidden = false; body.classList.add('menu-open'); $('.gx-lb-x', gxLb).focus(); }
    function gxClose() { gxLb.hidden = true; body.classList.remove('menu-open'); if (gxFrom && gxFrom.isConnected) gxFrom.focus(); }
    gxAll.forEach(function (f) { $('.gx-b', f).addEventListener('click', function () { gxOpen(f); }); });
    $('.gx-lb-x', gxLb).addEventListener('click', gxClose);
    $('.gx-lb-a.p', gxLb).addEventListener('click', function () { gxShow(gxIdx - 1); });
    $('.gx-lb-a.n', gxLb).addEventListener('click', function () { gxShow(gxIdx + 1); });
    gxLb.addEventListener('click', function (e) { if (e.target === gxLb) gxClose(); });
    onSwipe(gxImg, function (d) { gxShow(gxIdx + d); });
    document.addEventListener('keydown', function (e) {
      if (gxLb.hidden) return;
      if (e.key === 'Escape') gxClose();
      else if (e.key === 'ArrowLeft') gxShow(gxIdx - 1);
      else if (e.key === 'ArrowRight') gxShow(gxIdx + 1);
      else if (e.key === 'Tab') { // keep focus inside the viewer
        var f = $$('button', gxLb), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        else if (!gxLb.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* ---------- Journal: show the first data-first posts; "Load More" reveals data-step more per click ----------
     Without JS every post shows. Focus moves to the first newly shown post so keyboard users keep their place. */
  $$('[data-journal]').forEach(function (grid) {
    var cards = $$('.jr-card', grid);
    var first = +grid.getAttribute('data-first') || 15, step = +grid.getAttribute('data-step') || 9;
    var more = grid.parentNode.querySelector('.jr-more'), btn = more && $('button', more);
    var shown = Math.min(first, cards.length);
    function render() {
      cards.forEach(function (c, i) { c.hidden = i >= shown; });
      if (more) more.hidden = shown >= cards.length;
    }
    if (btn) btn.addEventListener('click', function () {
      var from = shown;
      shown = Math.min(shown + step, cards.length);
      render();
      if (cards[from]) cards[from].focus({ preventScroll: true });
    });
    render();
  });

  /* ---------- Forms: [data-form] with data-success="Thank-you label" ---------- */
  $$('form[data-form]').forEach(function (form) {
    var btn = $('[type="submit"]', form);
    var status = $('.form-status', form);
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
