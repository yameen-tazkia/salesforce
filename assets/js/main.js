/* Tazkia Intelligence: site interactions.
   Vanilla JS, no dependencies. Scroll-linked motion lives in CSS and runs only
   when the head script has set <html data-live>; this file adds the parts CSS
   cannot do on its own (measuring, observing, the form). */
(function () {
  'use strict';
  window.__tazkiaReady = true;

  var root = document.documentElement;
  var live = root.hasAttribute('data-live');
  var motionOK = root.classList.contains('js-motion');
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- Google Analytics 4 events (the gtag snippet in each page's head loads GA) ----------
     Page views, scrolls and outbound clicks (such as LinkedIn) come from GA's enhanced measurement.
     These add the actions that matter for enquiries. No names, emails or message text are sent. */
  var track = function (name, params) {
    if (typeof window.gtag === 'function') window.gtag('event', name, params || {});
  };
  var where = function (el) {
    if (el.closest('.footer')) return 'footer';
    if (el.closest('.site-nav, .nav__overlay')) return 'header';
    var sec = el.closest('section');
    return (sec && (sec.getAttribute('aria-labelledby') || sec.getAttribute('aria-label') || sec.id)) || 'page';
  };
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href');
    if (/^mailto:/i.test(href)) track('contact_email_click', { link_location: where(a) });
    else if (/^contact\.html/.test(href)) track('lets_talk_click', { link_location: where(a), link_text: a.textContent.trim().slice(0, 60) });
  });
  document.querySelectorAll('details.faq__item').forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (d.open) track('faq_open', { question: d.querySelector('.faq__q').textContent.trim().slice(0, 100) });
    });
  });

  /* ---------- Navigation: solid after the hero, hides on scroll down ---------- */
  var nav = document.querySelector('.site-nav');
  var menuOpen = false;
  if (nav) {
    var last = window.scrollY, travel = 0;
    var onScroll = function () {
      var y = window.scrollY, delta = y - last;
      last = y;
      nav.classList.toggle('is-solid', y > 40);
      if (menuOpen) return;
      if (delta && Math.sign(delta) !== Math.sign(travel)) travel = 0;
      travel += delta;
      if (y < 160 || travel < -16) nav.classList.remove('is-hidden');
      else if (travel > 16) nav.classList.add('is-hidden');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    nav.addEventListener('focusin', function () { nav.classList.remove('is-hidden'); });
  }

  /* ---------- Mobile menu overlay ---------- */
  var menuBtn = document.querySelector('.nav__menu');
  var overlay = document.getElementById('menu');
  if (menuBtn && overlay) {
    var closeBtn = overlay.querySelector('.nav__close');
    var outside = document.querySelectorAll('main, footer, .skip-link');
    var setOpen = function (open, returnFocus) {
      menuOpen = open;
      overlay.hidden = !open;
      menuBtn.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
      outside.forEach(function (el) { if (open) el.setAttribute('inert', ''); else el.removeAttribute('inert'); });
      if (open) closeBtn.focus();
      else if (returnFocus !== false) menuBtn.focus();
    };
    menuBtn.addEventListener('click', function () { setOpen(overlay.hidden); });
    closeBtn.addEventListener('click', function () { setOpen(false); });
    overlay.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false, false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !overlay.hidden) setOpen(false); });
    window.addEventListener('resize', function () { if (!overlay.hidden && window.innerWidth > 960) setOpen(false, false); });
  }


  /* ---------- Hero: a field of lines that converges on the visitor's cursor ----------
     Origins sit along the left edge; every line aims at one focal point. The point eases
     toward the pointer (or drifts slowly when idle), lines near the pointer brighten, data
     runners travel along them. The pointer is kept in viewport coordinates and mapped onto
     the canvas every frame, so the lines stay on the cursor while the page scrolls. */
  var hero = document.querySelector('.hero');
  var canvas = hero && hero.querySelector('.hero__canvas');
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext('2d');
    var W = 0, H = 0, dpr = 1, N = 24, origins = [], runners = [];
    var focal = { x: 0, y: 0 }, target = { x: 0, y: 0 }, pointer = { x: -9999, y: -9999, cx: 0, cy: 0, at: 0, mouse: false };
    var running = false, visible = true, start = performance.now(), lastT = start;
    var COLORS = ['46,161,255', '46,161,255', '24,224,200'];
    // The focal point is the Tazkia brain mark, taken from the hero headline's own image.
    var heroMark = hero.querySelector('.hero__glyph'), brain = new Image();
    brain.decoding = 'async';
    brain.onload = function () { if (!motionOK) draw(0, 0); };
    if (heroMark) brain.src = heroMark.currentSrc || heroMark.src;
    // On small screens the mark rests in the clear band between the header and the eyebrow, away from the headline
    var home = function () { return W < 860 ? { x: W * 0.86, y: Math.min(H * 0.12, 98) } : { x: W * 0.8, y: H * 0.45 }; };
    var resize = function () {
      var r = hero.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      origins = [];
      for (var i = 0; i < N; i++) origins.push({ x: -W * 0.04, y: H * (0.04 + 0.92 * i / (N - 1)) });
      var h = home();
      if (!pointer.at) { focal.x = target.x = h.x; focal.y = target.y = h.y; }
      if (!motionOK) draw(0, 0);
    };
    var spawn = function (r) {
      r.line = Math.floor(Math.random() * N); r.t = -Math.random() * 0.6;
      r.speed = 0.00018 + Math.random() * 0.00022; r.gold = Math.random() < 0.45;
      return r;
    };
    for (var k = 0; k < 10; k++) runners.push(spawn({}));
    var segDist = function (px, py, ax, ay, bx, by) {
      var dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? ((px - ax) * dx + (py - ay) * dy) / l : 0;
      t = Math.max(0, Math.min(1, t));
      var cx = ax + t * dx - px, cy = ay + t * dy - py;
      return Math.sqrt(cx * cx + cy * cy);
    };
    var draw = function (now, dt) {
      ctx.clearRect(0, 0, W, H);
      var active = isActive(now);
      for (var i = 0; i < N; i++) {
        var o = origins[i];
        var ex = focal.x, ey = focal.y;
        var near = active ? Math.max(0, 1 - segDist(pointer.x, pointer.y, o.x, o.y, ex, ey) / 90) : 0;
        var col = near > 0.25 ? '230,200,122' : COLORS[i % 3];
        var a = 0.34 + 0.5 * near;
        var g = ctx.createLinearGradient(o.x, o.y, ex, ey);
        g.addColorStop(0, 'rgba(' + col + ',0)');
        g.addColorStop(0.55, 'rgba(' + col + ',' + (a * 0.55).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(231,236,255,' + (a * 1.2).toFixed(3) + ')');
        ctx.strokeStyle = g; ctx.lineWidth = 1 + near * 0.8;
        ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(ex, ey); ctx.stroke();
        o.ex = ex; o.ey = ey;
      }
      if (motionOK) {
        runners.forEach(function (r) {
          r.t += r.speed * dt;
          if (r.t > 1) spawn(r);
          if (r.t <= 0) return;
          var o = origins[r.line], t1 = r.t, t0 = Math.max(0, r.t - 0.06);
          var x0 = o.x + (o.ex - o.x) * t0, y0 = o.y + (o.ey - o.y) * t0, x1 = o.x + (o.ex - o.x) * t1, y1 = o.y + (o.ey - o.y) * t1;
          var rg = ctx.createLinearGradient(x0, y0, x1, y1), c = r.gold ? '230,200,122' : '46,161,255';
          rg.addColorStop(0, 'rgba(' + c + ',0)'); rg.addColorStop(1, 'rgba(' + c + ',0.95)');
          ctx.strokeStyle = rg; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        });
      }
      var phase = motionOK ? ((now - start) % 2600) / 2600 : 0;
      var markReady = brain.complete && brain.naturalWidth > 0, markW = W < 860 ? 32 : 46, markH = markW * 445 / 500;
      var r0 = markReady ? markW * 0.65 : 8, haloR = markW * 0.7;
      if (motionOK) {
        ctx.strokeStyle = 'rgba(230,200,122,' + ((1 - phase) * 0.45).toFixed(3) + ')'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(focal.x, focal.y, r0 + phase * 26, 0, Math.PI * 2); ctx.stroke();
      }
      if (markReady) {
        // A soft midnight halo so the converging lines meet the mark cleanly instead of showing through it
        var halo = ctx.createRadialGradient(focal.x, focal.y, 0, focal.x, focal.y, haloR);
        halo.addColorStop(0, 'rgba(6,10,31,0.95)'); halo.addColorStop(0.7, 'rgba(6,10,31,0.85)'); halo.addColorStop(1, 'rgba(6,10,31,0)');
        ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(focal.x, focal.y, haloR, 0, Math.PI * 2); ctx.fill();
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(brain, focal.x - markW / 2, focal.y - markH / 2, markW, markH);
      } else {
        ctx.strokeStyle = 'rgb(230,200,122)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(focal.x, focal.y, 7, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = 'rgb(230,200,122)';
        ctx.beginPath(); ctx.arc(focal.x, focal.y, 3.2, 0, Math.PI * 2); ctx.fill();
      }
    };
    /* A mouse stays live for as long as it is over the hero (checked against the current
       canvas position, so scrolling keeps it accurate); a touch stays live briefly after a tap. */
    var isActive = function (now) {
      if (!pointer.at) return false;
      var inside = pointer.x >= 0 && pointer.x <= W && pointer.y >= 0 && pointer.y <= H;
      return inside && (pointer.mouse || now - pointer.at < 2600);
    };
    var frame = function (now) {
      var dt = Math.min(64, now - lastT); lastT = now;
      var cr = canvas.getBoundingClientRect();
      pointer.x = pointer.cx - cr.left; pointer.y = pointer.cy - cr.top;
      if (isActive(now)) { focal.x = target.x = pointer.x; focal.y = target.y = pointer.y; }
      else {
        var h = home(), s2 = (now - start) / 1000;
        target.x = h.x + Math.sin(s2 * 0.35) * W * 0.035; target.y = h.y + Math.cos(s2 * 0.27) * H * 0.06;
        var ease = 1 - Math.pow(0.02, dt / 1000);
        focal.x += (target.x - focal.x) * ease; focal.y += (target.y - focal.y) * ease;
      }
      draw(now, dt);
      if (running) requestAnimationFrame(frame);
    };
    var play = function () {
      var should = motionOK && visible && !document.hidden;
      if (should && !running) { running = true; lastT = performance.now(); requestAnimationFrame(frame); }
      else if (!should) running = false;
    };
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(hero);
    else window.addEventListener('resize', resize);
    resize();
    if (motionOK) {
      var glyph = hero.querySelector('.hero__glyph');
      var magnets = hero.querySelectorAll('[data-magnetic]');
      hero.addEventListener('pointermove', function (e) {
        var r = canvas.getBoundingClientRect();
        pointer.cx = e.clientX; pointer.cy = e.clientY; pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top;
        pointer.at = performance.now(); pointer.mouse = e.pointerType === 'mouse';
        if (!running) play();
        if (e.pointerType !== 'mouse') return;
        if (glyph) {
          var g = glyph.getBoundingClientRect(), dx = (e.clientX - (g.left + g.width / 2)) / r.width, dy = (e.clientY - (g.top + g.height / 2)) / r.height;
          glyph.style.setProperty('--glyph-r', (dx * 14).toFixed(2) + 'deg');
          glyph.style.setProperty('--glyph-x', (dx * 10).toFixed(1) + 'px');
          glyph.style.setProperty('--glyph-y', (dy * 8).toFixed(1) + 'px');
        }
        magnets.forEach(function (m) {
          var b = m.getBoundingClientRect(), mx = e.clientX - (b.left + b.width / 2), my = e.clientY - (b.top + b.height / 2);
          var pull = Math.hypot(mx, my) < 140 ? 0.22 : 0;
          m.style.setProperty('--mx', (mx * pull).toFixed(1) + 'px');
          m.style.setProperty('--my', (my * pull).toFixed(1) + 'px');
        });
      }, { passive: true });
      // A touch that turns into a scroll is cancelled; let the point drift home rather than stick.
      hero.addEventListener('pointercancel', function () { pointer.at = 0; });
      document.documentElement.addEventListener('mouseleave', function () { pointer.at = 0; });
      hero.addEventListener('pointerleave', function () {
        pointer.at = 0;
        if (glyph) ['--glyph-r', '--glyph-x', '--glyph-y'].forEach(function (v) { glyph.style.removeProperty(v); });
        magnets.forEach(function (m) { m.style.removeProperty('--mx'); m.style.removeProperty('--my'); });
      });
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (en) { visible = en[0].isIntersecting; play(); }).observe(hero);
      }
      document.addEventListener('visibilitychange', play);
      play();
    }
  }

  /* ---------- Reveal on scroll (works in every browser) ---------- */
  var revealables = document.querySelectorAll('[data-reveal], [data-brake]');
  if (motionOK && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    revealables.forEach(function (el) { io.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- Animated counters (final value is already in the HTML) ---------- */
  var counters = document.querySelectorAll('[data-count]');
  if (motionOK && 'IntersectionObserver' in window && counters.length) {
    var countIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        countIO.unobserve(entry.target);
        var el = entry.target, target = parseInt(el.getAttribute('data-count'), 10), start = null, dur = 1400;
        var step = function (t) {
          if (start === null) start = t;
          var p = Math.min(1, (t - start) / dur), eased = 1 - Math.pow(1 - p, 4);
          el.textContent = String(Math.round(target * eased));
          if (p < 1) requestAnimationFrame(step);
        };
        el.textContent = '0';
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { countIO.observe(el); });
  }

  /* ---------- Platform lanes: pause the loops while off screen ---------- */
  document.querySelectorAll('.lanes').forEach(function (lanes) {
    if (!('IntersectionObserver' in window)) return;
    new IntersectionObserver(function (entries) {
      lanes.classList.toggle('is-idle', !entries[0].isIntersecting);
    }).observe(lanes);
  });

  /* ---------- Services index: sliding highlight (adapted from 21st.dev "Interactive List Preview") ---------- */
  document.querySelectorAll('.svc-list').forEach(function (list) {
    var bar = list.querySelector('.svc-list__highlight');
    var rows = Array.prototype.slice.call(list.querySelectorAll('.svc-row'));
    if (!bar) return;
    var activate = function (row) {
      rows.forEach(function (r) { r.classList.toggle('is-active', r === row); });
      bar.style.height = row.offsetHeight + 'px';
      bar.style.transform = 'translateY(' + row.offsetTop + 'px)';
      list.classList.add('is-hovering');
    };
    var clear = function () {
      list.classList.remove('is-hovering');
      rows.forEach(function (r) { r.classList.remove('is-active'); });
    };
    rows.forEach(function (row) {
      if (finePointer) row.addEventListener('mouseenter', function () { activate(row); });
      row.addEventListener('focusin', function () { activate(row); });
    });
    if (finePointer) list.addEventListener('mouseleave', clear);
    list.addEventListener('focusout', function (e) { if (!list.contains(e.relatedTarget)) clear(); });
  });

  /* ---------- Method timeline: measure the run and mark the live step ---------- */
  if (live) {
    document.querySelectorAll('.method').forEach(function (section) {
      var track = section.querySelector('.mt-track');
      var steps = Array.prototype.slice.call(section.querySelectorAll('.mt-step'));
      if (!track || !steps.length) return;
      var centres = [], run = 0, current = -1;
      var measure = function () {
        centres = steps.map(function (s) { return s.offsetLeft + s.offsetWidth / 2; });
        run = Math.max(0, centres[centres.length - 1] - centres[0]);
        section.style.setProperty('--mt-run', run + 'px');
        update();
      };
      var update = function () {
        var rect = section.getBoundingClientRect();
        var span = section.offsetHeight - window.innerHeight;
        var p = span > 0 ? Math.min(1, Math.max(0, -rect.top / span)) : 0;
        var x = centres[0] + p * run, best = 0;
        centres.forEach(function (c, i) { if (Math.abs(c - x) < Math.abs(centres[best] - x)) best = i; });
        if (best === current) return;
        current = best;
        steps.forEach(function (s, i) { s.classList.toggle('is-live', i === best); });
      };
      var queued = false;
      window.addEventListener('scroll', function () {
        if (queued) return;
        queued = true;
        requestAnimationFrame(function () { queued = false; update(); });
      }, { passive: true });
      window.addEventListener('resize', measure);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
      measure();
    });
  }


  /* ---------- Area of interest: accessible custom listbox enhancing the native <select> ----------
     Select-only combobox pattern (WAI-ARIA APG): arrows, Home/End, Enter/Space, Escape, Tab and
     type-ahead. The native select keeps the value, so validation and submission are unchanged. */
  var enhanceSelect = function (select) {
    var wrap = document.createElement('div');
    wrap.className = 'listbox';
    select.parentNode.insertBefore(wrap, select);
    wrap.appendChild(select);
    select.setAttribute('tabindex', '-1');
    select.setAttribute('aria-hidden', 'true');
    var labelEl = document.getElementById(select.id + '-label');
    var chev = '<svg class="listbox__chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
    var tick = '<svg class="listbox__check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>';
    var button = document.createElement('div');
    button.className = 'listbox__button';
    button.id = select.id + '-combo';
    button.tabIndex = 0;
    button.setAttribute('role', 'combobox');
    button.setAttribute('aria-haspopup', 'listbox');
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-controls', select.id + '-listbox');
    button.setAttribute('aria-labelledby', (labelEl ? labelEl.id + ' ' : '') + button.id);
    if (select.getAttribute('aria-describedby')) button.setAttribute('aria-describedby', select.getAttribute('aria-describedby'));
    var panel = document.createElement('ul');
    panel.className = 'listbox__panel';
    panel.id = select.id + '-listbox';
    panel.setAttribute('role', 'listbox');
    if (labelEl) panel.setAttribute('aria-labelledby', labelEl.id);
    var opts = Array.prototype.slice.call(select.options).filter(function (o) { return o.value; });
    var items = opts.map(function (o, i) {
      var li = document.createElement('li');
      li.className = 'listbox__option';
      li.id = select.id + '-opt-' + o.value;
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', 'false');
      li.dataset.value = o.value;
      li.innerHTML = '<span class="listbox__num" aria-hidden="true">0' + (i + 1) + '</span><strong></strong>' + tick;
      li.querySelector('strong').textContent = o.text;
      panel.appendChild(li);
      return li;
    });
    wrap.appendChild(button);
    wrap.appendChild(panel);
    var active = -1, typed = '', typedAt = 0;
    var render = function () {
      var idx = opts.findIndex(function (o) { return o.value === select.value; });
      items.forEach(function (li, i) { li.setAttribute('aria-selected', String(i === idx)); });
      if (idx < 0) {
        button.innerHTML = '<span class="listbox__value is-empty"><strong>Select an area</strong></span>' + chev;
      } else {
        var o = opts[idx];
        button.innerHTML = '<span class="listbox__num" aria-hidden="true">0' + (idx + 1) + '</span><span class="listbox__value"><strong></strong></span>' + chev;
        button.querySelector('strong').textContent = o.text;
      }
    };
    var setActive = function (i) {
      active = Math.max(0, Math.min(items.length - 1, i));
      items.forEach(function (li, j) { li.classList.toggle('is-active', j === active); });
      button.setAttribute('aria-activedescendant', items[active].id);
      var li = items[active], top = li.offsetTop, bottom = top + li.offsetHeight;
      if (top < panel.scrollTop) panel.scrollTop = top - 8;
      else if (bottom > panel.scrollTop + panel.clientHeight) panel.scrollTop = bottom - panel.clientHeight + 8;
    };
    var isOpen = function () { return wrap.classList.contains('is-open'); };
    var open = function () {
      if (isOpen()) return;
      wrap.classList.add('is-open');
      button.setAttribute('aria-expanded', 'true');
      var idx = opts.findIndex(function (o) { return o.value === select.value; });
      setActive(idx < 0 ? 0 : idx);
      // bring the whole list into view (small screens) without pushing the field off the top
      requestAnimationFrame(function () {
        var overflow = panel.getBoundingClientRect().bottom - window.innerHeight + 16;
        var room = button.getBoundingClientRect().top - 96;
        if (overflow > 0) window.scrollBy({ top: Math.min(overflow, room), behavior: motionOK ? 'smooth' : 'auto' });
      });
    };
    var close = function () {
      wrap.classList.remove('is-open');
      button.setAttribute('aria-expanded', 'false');
      button.removeAttribute('aria-activedescendant');
      items.forEach(function (li) { li.classList.remove('is-active'); });
    };
    var choose = function (i) {
      select.value = opts[i].value;
      select.dispatchEvent(new Event('change', { bubbles: true }));
      render();
      close();
      button.focus();
    };
    button.addEventListener('click', function () { if (isOpen()) close(); else open(); });
    button.addEventListener('blur', function (e) { if (!wrap.contains(e.relatedTarget)) { close(); select.dispatchEvent(new Event('blur')); } });
    panel.addEventListener('mousedown', function (e) { e.preventDefault(); });
    panel.addEventListener('click', function (e) { var li = e.target.closest('.listbox__option'); if (li) choose(items.indexOf(li)); });
    panel.addEventListener('mousemove', function (e) { var li = e.target.closest('.listbox__option'); if (li && items.indexOf(li) !== active) setActive(items.indexOf(li)); });
    button.addEventListener('keydown', function (e) {
      var k = e.key;
      if (!isOpen()) {
        if (['ArrowDown', 'ArrowUp', 'Enter', ' ', 'Home', 'End'].indexOf(k) > -1) {
          e.preventDefault(); open();
          if (k === 'ArrowUp' && select.value === '') setActive(items.length - 1);
          if (k === 'Home') setActive(0);
          if (k === 'End') setActive(items.length - 1);
        }
        return;
      }
      if (k === 'ArrowDown') { e.preventDefault(); setActive(active + 1); }
      else if (k === 'ArrowUp') { e.preventDefault(); if (e.altKey) choose(active); else setActive(active - 1); }
      else if (k === 'Home' || k === 'PageUp') { e.preventDefault(); setActive(0); }
      else if (k === 'End' || k === 'PageDown') { e.preventDefault(); setActive(items.length - 1); }
      else if (k === 'Enter' || k === ' ') { e.preventDefault(); choose(active); }
      else if (k === 'Escape') { e.preventDefault(); close(); }
      else if (k === 'Tab') { choose(active); }
      else if (k.length === 1 && /\S/.test(k)) {
        var now = Date.now();
        typed = (now - typedAt > 700 ? '' : typed) + k.toLowerCase(); typedAt = now;
        var hit = opts.findIndex(function (o) { return o.text.toLowerCase().indexOf(typed) === 0; });
        if (hit > -1) setActive(hit);
      }
    });
    document.addEventListener('pointerdown', function (e) { if (isOpen() && !wrap.contains(e.target)) close(); });
    if (labelEl) labelEl.addEventListener('click', function (e) { e.preventDefault(); button.focus(); });
    select.addEventListener('change', render);
    if (select.form) select.form.addEventListener('reset', function () { setTimeout(render, 0); });
    render();
    return button;
  };

  /* ---------- Contact form: real submission via Web3Forms, with validation ---------- */
  var form = document.getElementById('contact-form');
  if (form) {
    var params = new URLSearchParams(window.location.search);
    var interestParam = params.get('interest');
    var select = form.querySelector('#interest');
    if (interestParam && select && select.querySelector('option[value="' + interestParam.replace(/[^a-z-]/g, '') + '"]')) {
      select.value = interestParam;
    }

    var combo = select && select.hasAttribute('data-enhance') ? enhanceSelect(select) : null;
    var focusTarget = function (name) { return name === 'interest' && combo ? combo : form.elements[name]; };

    var status = document.getElementById('form-status');
    var summary = document.getElementById('form-summary');
    var submitBtn = form.querySelector('button[type="submit"]');
    var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    var rules = {
      name: function (v) { return v ? '' : 'Enter your name'; },
      company: function (v) { return v ? '' : 'Enter your company name'; },
      email: function (v) {
        if (!v) return 'Enter your business email address';
        return EMAIL.test(v) ? '' : 'Enter an email address in the correct format, like name@company.com';
      },
      interest: function (v) { return v ? '' : 'Select an area of interest'; },
      message: function (v) { return v.length >= 10 ? '' : (v ? 'Add a little more detail so we can prepare (at least 10 characters)' : 'Tell us what you would like to discuss'); }
    };
    var touched = {};

    var check = function (name) {
      var input = form.elements[name];
      var msg = rules[name]((input.value || '').trim());
      var err = document.getElementById(name + '-error');
      input.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (name === 'interest' && combo) combo.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (err) {
        err.textContent = msg;
        err.classList.toggle('is-shown', !!msg);
      }
      return msg;
    };

    Object.keys(rules).forEach(function (name) {
      var input = form.elements[name];
      input.addEventListener('blur', function () { if (touched[name] || input.value) { touched[name] = true; check(name); } });
      input.addEventListener('input', function () { if (input.getAttribute('aria-invalid') === 'true') check(name); });
      input.addEventListener('change', function () { if (touched[name]) check(name); });
    });

    var showStatus = function (kind, html) {
      status.hidden = false;
      status.className = 'form-status is-' + kind;
      status.innerHTML = html;
      status.focus();
    };
    var escapeHtml = function (s) { return s.replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      status.hidden = true;
      var errors = [];
      Object.keys(rules).forEach(function (name) {
        touched[name] = true;
        var msg = check(name);
        if (msg) errors.push({ name: name, msg: msg });
      });
      if (errors.length) {
        summary.hidden = false;
        summary.querySelector('ul').innerHTML = errors.map(function (er) {
          return '<li><a href="#' + er.name + '">' + escapeHtml(er.msg) + '</a></li>';
        }).join('');
        summary.querySelectorAll('a').forEach(function (a) {
          a.addEventListener('click', function (ev) {
            ev.preventDefault();
            var t = focusTarget(a.getAttribute('href').slice(1));
            t.focus(); t.scrollIntoView({ block: 'center' });
          });
        });
        summary.focus();
        return;
      }
      summary.hidden = true;

      var data = new FormData(form);
      if (data.get('botcheck')) return; // automated submission: send nothing, show nothing

      var payload = {};
      data.forEach(function (value, key) { payload[key] = typeof value === 'string' ? value.trim() : value; });
      var interestLabel = select && select.selectedIndex > -1 ? select.options[select.selectedIndex].text : '';
      payload.interest = interestLabel;
      payload.subject = 'Website enquiry: ' + interestLabel + ' (' + payload.company + ')';

      submitBtn.disabled = true;
      var label = submitBtn.querySelector('.btn__label');
      var original = label.textContent;
      label.textContent = 'Sending…';

      var controller = 'AbortController' in window ? new AbortController() : null;
      var timer = controller ? setTimeout(function () { controller.abort(); }, 20000) : null;

      fetch(form.getAttribute('action'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
        signal: controller ? controller.signal : undefined
      })
        .then(function (res) {
          return res.json().catch(function () { return {}; }).then(function (body) { return { ok: res.ok, body: body }; });
        })
        .then(function (r) {
          if (r.ok && r.body && r.body.success === true) {
            showStatus('success', '<strong>Thank you, ' + escapeHtml(payload.name) + '.</strong> Your enquiry has been sent and we will reply within one business day.');
            track('generate_lead', { form_name: 'contact', interest: payload.interest || 'not set' });
            form.reset();
            Object.keys(rules).forEach(function (n) { form.elements[n].removeAttribute('aria-invalid'); touched[n] = false; });
            if (combo) combo.removeAttribute('aria-invalid');
          } else {
            var reason = r.body && r.body.message ? ' (' + escapeHtml(String(r.body.message)) + ')' : '';
            showStatus('error', '<strong>Your enquiry was not sent.</strong> Something went wrong on our side' + reason + '. Your details are still in the form, so please try again, or email <a href="mailto:info@tazkiaintelligence.com">info@tazkiaintelligence.com</a>.');
          }
        })
        .catch(function () {
          showStatus('error', '<strong>Your enquiry was not sent.</strong> We could not reach our form service. Please check your connection and try again, or email <a href="mailto:info@tazkiaintelligence.com">info@tazkiaintelligence.com</a>.');
        })
        .then(function () {
          if (timer) clearTimeout(timer);
          submitBtn.disabled = false;
          label.textContent = original;
        });
    });
  }

  /* ---------- Footer year ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
