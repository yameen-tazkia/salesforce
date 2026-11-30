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

  /* ---------- Contact form: real submission via Web3Forms, with validation ---------- */
  var form = document.getElementById('contact-form');
  if (form) {
    var params = new URLSearchParams(window.location.search);
    var interestParam = params.get('interest');
    var select = form.querySelector('#interest');
    if (interestParam && select && select.querySelector('option[value="' + interestParam.replace(/[^a-z-]/g, '') + '"]')) {
      select.value = interestParam;
    }

    var status = document.getElementById('form-status');
    var summary = document.getElementById('form-summary');
    var submitBtn = form.querySelector('button[type="submit"]');
    var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    var rules = {
      name: function (v) { return v ? '' : 'Enter your name'; },
      email: function (v) {
        if (!v) return 'Enter your business email address';
        return EMAIL.test(v) ? '' : 'Enter an email address in the correct format, like name@company.com';
      },
      company: function (v) { return v ? '' : 'Enter your company name'; },
      interest: function (v) { return v ? '' : 'Select an area of interest'; },
      message: function (v) { return v.length >= 10 ? '' : (v ? 'Add a little more detail so we can prepare (at least 10 characters)' : 'Tell us what you would like to discuss'); }
    };
    var touched = {};

    var check = function (name) {
      var input = form.elements[name];
      var msg = rules[name]((input.value || '').trim());
      var err = document.getElementById(name + '-error');
      input.setAttribute('aria-invalid', msg ? 'true' : 'false');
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
            form.reset();
            Object.keys(rules).forEach(function (n) { form.elements[n].removeAttribute('aria-invalid'); touched[n] = false; });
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
