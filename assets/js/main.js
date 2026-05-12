(function () {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchLike = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  const header = document.querySelector('[data-header]');
  const progress = document.querySelector('.progress-line');
  const cursor = document.querySelector('.cursor-dot');

  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  ready(function () {
    document.body.classList.add('loaded');
    prepareTextReveal();
    setupReveal();
    setupScrollState();
    setupCursor();
    setupParallax();
    setupMagneticButtons();
    setupMapDemo();
    setupForm();
    setupYear();
    setupMobileNav();
  });

  function prepareTextReveal() {
    const selectors = [
      '[data-split]',
      'main p',
      'main li',
      'main .section-copy',
      'main .hero-copy',
      'form label',
      '.site-footer p',
      '.site-footer a'
    ].join(',');

    document.querySelectorAll(selectors).forEach(function (el) {
      if (shouldSkipSplit(el)) return;
      el.classList.add('reveal-text');
      el.setAttribute('data-split', '');
    });

    splitText();
  }

  function shouldSkipSplit(el) {
    if (!el || el.dataset.noSplit !== undefined) return true;
    if (el.dataset.count !== undefined || el.querySelector('[data-count]')) return true;
    if (el.closest('.no-split, .site-loader, svg, select, textarea, .product-row, .kpi-card')) return true;
    if (el.matches('input, select, textarea, option, button')) return true;
    if (!el.textContent || !el.textContent.trim()) return true;
    const text = el.textContent.trim();
    if (text.length <= 1) return true;
    return false;
  }

  function splitText() {
    document.querySelectorAll('[data-split]').forEach(function (el) {
      if (el.dataset.splitDone || shouldSkipSplit(el)) return;
      const text = el.textContent.trim().replace(/\s+/g, ' ');
      el.setAttribute('aria-label', text);
      el.innerHTML = text.split(' ').map(function (word, index) {
        const safeIndex = Math.min(index, 28);
        return '<span class="word" style="--i:' + safeIndex + '">' + escapeHtml(word) + '</span>';
      }).join(' ');
      el.dataset.splitDone = 'true';
    });
  }

  function setupReveal() {
    const revealTargets = Array.from(document.querySelectorAll([
      '[data-section]', '.reveal-up', '.reveal-left', '.reveal-device', '.reveal-text',
      '.dashboard-card', '.map-app', '.analytics-board', '.info-card', '.stage-card',
      '.flow-card', '.step-card', '.small-feature', '.use-card', '.kpi-card', '.zone'
    ].join(',')));

    if (prefersReduced || !('IntersectionObserver' in window)) {
      revealTargets.forEach(function (el) { el.classList.add('is-visible'); });
      document.querySelectorAll('[data-count]').forEach(countUp);
      return;
    }

    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        entry.target.querySelectorAll('[data-count]').forEach(countUp);
        if (entry.target.matches('[data-count]')) countUp(entry.target);
        if (entry.target.matches('[data-animate-group]')) animateGroup(entry.target);
      });
    }, { threshold: .14, rootMargin: '0px 0px -7% 0px' });

    revealTargets.forEach(function (el) { observer.observe(el); });
    document.querySelectorAll('[data-animate-group]').forEach(function (el) { observer.observe(el); });
  }

  function animateGroup(group) {
    Array.from(group.children).forEach(function (child, index) {
      child.style.setProperty('--delay', (index * 0.12) + 's');
      child.classList.add('is-visible');
    });
  }

  function setupScrollState() {
    let ticking = false;

    function update() {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = (window.scrollY / max) * 100;
      if (progress) progress.style.width = ratio + '%';
      if (header) header.classList.toggle('is-scrolled', window.scrollY > 18);
      ticking = false;
    }

    function onScroll() {
      if (!ticking) {
        requestAnimationFrame(update);
        ticking = true;
      }
    }

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  function setupCursor() {
    if (prefersReduced || isTouchLike || !cursor) return;
    let raf = null;
    let x = -100;
    let y = -100;

    window.addEventListener('pointermove', function (event) {
      x = event.clientX;
      y = event.clientY;
      if (!raf) {
        raf = requestAnimationFrame(function () {
          cursor.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) translate(-50%,-50%)';
          raf = null;
        });
      }
    }, { passive: true });

    document.querySelectorAll('a, button, input, select, textarea').forEach(function (el) {
      el.addEventListener('pointerenter', function () { cursor.classList.add('is-hovering'); });
      el.addEventListener('pointerleave', function () { cursor.classList.remove('is-hovering'); });
    });
  }

  function setupParallax() {
    if (prefersReduced || isTouchLike) return;

    document.querySelectorAll('[data-parallax-wrap]').forEach(function (wrap) {
      wrap.addEventListener('pointermove', function (event) {
        const rect = wrap.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - .5;
        const y = (event.clientY - rect.top) / rect.height - .5;

        wrap.querySelectorAll('[data-parallax]').forEach(function (el) {
          const depth = Number(el.dataset.parallax || 8);
          el.style.transform = 'translate3d(' + (x * depth) + 'px,' + (y * depth) + 'px,0) rotateX(' + (-y * 4) + 'deg) rotateY(' + (x * 4) + 'deg)';
        });
      });

      wrap.addEventListener('pointerleave', function () {
        wrap.querySelectorAll('[data-parallax]').forEach(function (el) { el.style.transform = ''; });
      });
    });
  }

  function setupMagneticButtons() {
    if (prefersReduced || isTouchLike) return;

    document.querySelectorAll('.magnetic').forEach(function (button) {
      button.addEventListener('pointermove', function (event) {
        const rect = button.getBoundingClientRect();
        const x = (event.clientX - rect.left - rect.width / 2) * .14;
        const y = (event.clientY - rect.top - rect.height / 2) * .14;
        button.style.transform = 'translate(' + x + 'px,' + y + 'px)';
      });

      button.addEventListener('pointerleave', function () {
        button.style.transform = '';
      });
    });
  }

  function setupMapDemo() {
    const canvas = document.querySelector('.zones-section .map-canvas');
    const label = document.querySelector('[data-zoom-label]');
    const buttons = Array.from(document.querySelectorAll('.zones-section [data-zone]'));
    const zoomButtons = Array.from(document.querySelectorAll('.zones-section .zoom-ui button'));
    const zones = ['food', 'vip', 'bar', 'pickup'];

    if (!canvas) return;

    function lockMapPosition() {
      canvas.style.setProperty('--map-zoom', '1');
      canvas.style.removeProperty('transform');
      canvas.style.removeProperty('translate');
      canvas.style.removeProperty('rotate');
      canvas.style.removeProperty('scale');
      const layer = canvas.querySelector('.map-zoom-layer');
      if (layer) {
        layer.style.removeProperty('transform');
        layer.style.removeProperty('translate');
        layer.style.removeProperty('rotate');
        layer.style.removeProperty('scale');
      }
      if (label) label.textContent = '86%';
    }

    function clearPop() {
      canvas.querySelectorAll('.zone').forEach(function (zoneEl) {
        zoneEl.classList.remove('zone-focus-pop');
        zoneEl.style.removeProperty('transform');
        zoneEl.style.removeProperty('transform-origin');
        zoneEl.style.removeProperty('z-index');
        zoneEl.style.removeProperty('filter');
      });
    }

    function activate(zone, source) {
      if (zones.indexOf(zone) === -1) return;

      lockMapPosition();

      zones.forEach(function (item) {
        canvas.classList.remove('zone-' + item);
      });
      canvas.classList.add('zone-' + zone);

      buttons.forEach(function (button) {
        const isActive = button.dataset.zone === zone;
        button.classList.toggle('active', isActive);
        if (isActive && source === 'click') {
          button.classList.remove('btn-zone-pop');
          void button.offsetWidth;
          button.classList.add('btn-zone-pop');
          window.setTimeout(function () { button.classList.remove('btn-zone-pop'); }, 650);
        }
      });

      clearPop();

      const zoneEl = canvas.querySelector('.zone.zone-' + zone);
      if (zoneEl && source === 'click') {
        zoneEl.classList.add('zone-focus-pop');
        window.setTimeout(function () {
          zoneEl.classList.remove('zone-focus-pop');
        }, 760);
      }

      lockMapPosition();
    }

    buttons.forEach(function (button) {
      button.addEventListener('click', function () {
        activate(button.dataset.zone, 'click');
      });
    });

    zoomButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        lockMapPosition();
      });
    });

    lockMapPosition();
    activate('food', 'init');
  }

  function setupForm() {
    document.querySelectorAll('form').forEach(function (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        const button = form.querySelector('button[type="submit"]');
        const status = form.querySelector('.form-status');
        if (!button) return;
        const oldText = button.textContent;
        button.disabled = true;
        button.textContent = 'Event flow review request ready';
        if (status) {
          status.textContent = 'Thank you. We will review your event flow and contact you to schedule a demo focused on your venue, audience and service points.';
        }
        setTimeout(function () {
          button.disabled = false;
          button.textContent = oldText;
        }, 2800);
      });
    });
  }

  function setupYear() {
    document.querySelectorAll('[data-year]').forEach(function (el) {
      el.textContent = new Date().getFullYear();
    });
  }

  function setupMobileNav() {
    const button = document.querySelector('.navbar-toggler');
    const menu = document.querySelector('.navbar-collapse');
    if (!button || !menu) return;

    function closeMenu() {
      menu.classList.remove('show');
      if (header) header.classList.remove('nav-open');
      button.setAttribute('aria-expanded', 'false');
    }

    button.addEventListener('click', function () {
      const isOpen = menu.classList.toggle('show');
      if (header) header.classList.toggle('nav-open', isOpen);
      button.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    menu.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', function () {
        if (window.innerWidth < 992) closeMenu();
      });
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 992) closeMenu();
    }, { passive: true });
  }

  function countUp(el) {
    if (!el || el.dataset.done) return;
    el.dataset.done = 'true';
    const target = Number(el.dataset.count || 0);
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const duration = 1300;
    const start = performance.now();

    function format(value) {
      return prefix + Math.floor(value).toLocaleString('en-US') + suffix;
    }

    function tick(now) {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = format(target * eased);
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = format(target);
    }

    requestAnimationFrame(tick);
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
})();
