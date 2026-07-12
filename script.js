/* ============================================================
   BANSON DIGITAL WORLD — Portfolio Script
   Vanilla JS, no dependencies.
   ============================================================ */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------
     1. LOADING SCREEN
     Simulates a short "build" sequence, then reveals the page.
     --------------------------------------------------------- */
  function initLoader() {
    const loader = document.getElementById('loader');
    const fill = document.getElementById('loaderFill');
    const status = document.getElementById('loaderStatus');
    if (!loader) return;

    const steps = [
      { pct: 25, text: 'installing dependencies…' },
      { pct: 55, text: 'compiling assets…' },
      { pct: 80, text: 'optimizing build…' },
      { pct: 100, text: 'done. welcome.' }
    ];

    let i = 0;
    const run = () => {
      if (i >= steps.length) {
        setTimeout(() => loader.classList.add('is-hidden'), 250);
        document.body.style.overflow = '';
        return;
      }
      const step = steps[i];
      fill.style.width = step.pct + '%';
      status.textContent = step.text;
      i++;
      setTimeout(run, prefersReducedMotion ? 0 : 320);
    };

    document.body.style.overflow = 'hidden';
    setTimeout(run, prefersReducedMotion ? 0 : 200);

    // Safety net: never let the loader block the page for more than 3.5s
    setTimeout(() => {
      loader.classList.add('is-hidden');
      document.body.style.overflow = '';
    }, 3500);
  }

  /* ---------------------------------------------------------
     2. PARTICLE CANVAS BACKGROUND
     Lightweight connected-dot network, paused off-screen and
     under reduced-motion preference.
     --------------------------------------------------------- */
  function initParticles() {
    const canvas = document.getElementById('particleCanvas');
    if (!canvas || prefersReducedMotion) return;
    const ctx = canvas.getContext('2d');
    let particles = [];
    let w, h, rafId;
    let running = true;

    function getAccent() {
      return getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#22D3EE';
    }

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = Math.max(window.innerHeight, document.body.scrollHeight * 0.0 + window.innerHeight);
      const count = Math.min(70, Math.floor((w * h) / 26000));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25
      }));
    }

    function tick() {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      const accent = getAccent();
      ctx.fillStyle = accent;

      for (const p of particles) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        ctx.globalAlpha = 0.55;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.strokeStyle = accent;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i], b = particles[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.globalAlpha = (1 - dist / 120) * 0.15;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(tick);
    }

    // Only animate while hero is roughly in view, to save cycles further down the page
    const heroEl = document.getElementById('home');
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        running = entry.isIntersecting;
        if (running && !rafId) tick();
      });
    }, { threshold: 0 });
    if (heroEl) io.observe(heroEl);

    resize();
    tick();
    window.addEventListener('resize', () => { resize(); }, { passive: true });
  }

  /* ---------------------------------------------------------
     3. SCROLL PROGRESS BAR
     --------------------------------------------------------- */
  function initScrollProgress() {
    const bar = document.getElementById('scrollProgress');
    if (!bar) return;
    const update = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      bar.style.width = pct + '%';
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  /* ---------------------------------------------------------
     4. STICKY NAV: shadow on scroll + mobile menu + active link
     --------------------------------------------------------- */
  function initNav() {
    const nav = document.getElementById('nav');
    const burger = document.getElementById('navBurger');
    const links = document.getElementById('navLinks');
    if (!nav) return;

    window.addEventListener('scroll', () => {
      nav.style.borderBottomColor = window.scrollY > 12
        ? 'var(--border-strong)'
        : 'var(--border)';
    }, { passive: true });

    if (burger && links) {
      burger.addEventListener('click', () => {
        const isOpen = nav.classList.toggle('is-menu-open');
        burger.classList.toggle('is-active', isOpen);
        burger.setAttribute('aria-expanded', String(isOpen));
        burger.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
      });

      links.querySelectorAll('a').forEach(a => {
        a.addEventListener('click', () => {
          nav.classList.remove('is-menu-open');
          burger.classList.remove('is-active');
          burger.setAttribute('aria-expanded', 'false');
        });
      });
    }

    // Highlight active section link
    const sections = document.querySelectorAll('main section[id]');
    const navLinks = document.querySelectorAll('.nav__link');
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navLinks.forEach(link => {
            link.style.color = link.getAttribute('href') === `#${id}` ? 'var(--text)' : '';
          });
        }
      });
    }, { rootMargin: '-40% 0px -50% 0px' });
    sections.forEach(s => sectionObserver.observe(s));
  }

  /* ---------------------------------------------------------
     5. DARK / LIGHT MODE TOGGLE
     Persists choice in-memory for the session (no localStorage
     per artifact rules — but this is a plain static site, so
     localStorage IS safe and appropriate here outside the
     Claude artifact sandbox).
     --------------------------------------------------------- */
  function initThemeToggle() {
    const toggle = document.getElementById('themeToggle');
    const root = document.documentElement;
    if (!toggle) return;

    const stored = (() => {
      try { return localStorage.getItem('banson-theme'); } catch (e) { return null; }
    })();
    const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
    const initial = stored || (prefersLight ? 'light' : 'dark');
    if (initial === 'light') {
      root.setAttribute('data-theme', 'light');
      toggle.setAttribute('aria-pressed', 'true');
    }

    toggle.addEventListener('click', () => {
      const isLight = root.getAttribute('data-theme') === 'light';
      if (isLight) {
        root.removeAttribute('data-theme');
        toggle.setAttribute('aria-pressed', 'false');
      } else {
        root.setAttribute('data-theme', 'light');
        toggle.setAttribute('aria-pressed', 'true');
      }
      try { localStorage.setItem('banson-theme', isLight ? 'dark' : 'light'); } catch (e) { /* no-op */ }
    });
  }

  /* ---------------------------------------------------------
     6. TYPING ANIMATION (hero role line)
     --------------------------------------------------------- */
  function initTypingAnimation() {
    const el = document.getElementById('typedRole');
    if (!el) return;
    const roles = [
      'Web Developer',
      'Mobile App Developer',
      'Computer Science Student',
      'Founder of BANSON Digital World'
    ];

    if (prefersReducedMotion) {
      el.textContent = roles[0];
      return;
    }

    let roleIndex = 0, charIndex = 0, deleting = false;

    function tick() {
      const current = roles[roleIndex];
      if (!deleting) {
        charIndex++;
        el.textContent = current.slice(0, charIndex);
        if (charIndex === current.length) {
          deleting = true;
          setTimeout(tick, 1500);
          return;
        }
      } else {
        charIndex--;
        el.textContent = current.slice(0, charIndex);
        if (charIndex === 0) {
          deleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
        }
      }
      setTimeout(tick, deleting ? 35 : 65);
    }
    tick();
  }

  /* ---------------------------------------------------------
     7. SCROLL REVEAL
     --------------------------------------------------------- */
  function initScrollReveal() {
    const targets = document.querySelectorAll('[data-reveal]');
    if (!targets.length) return;

    if (prefersReducedMotion) {
      targets.forEach(t => t.classList.add('is-visible'));
      return;
    }

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          const target = entry.target;
          setTimeout(() => target.classList.add('is-visible'), (i % 6) * 60);
          io.unobserve(target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

    targets.forEach(t => io.observe(t));
  }

  /* ---------------------------------------------------------
     8. SKILL BARS — animate fill when visible
     --------------------------------------------------------- */
  function initSkillBars() {
    const bars = document.querySelectorAll('.skill-bar__fill');
    if (!bars.length) return;

    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const level = el.getAttribute('data-level') || '0';
          el.style.width = level + '%';
          io.unobserve(el);
        }
      });
    }, { threshold: 0.4 });

    bars.forEach(b => io.observe(b));
  }

  /* ---------------------------------------------------------
     9. ANIMATED STAT COUNTERS
     --------------------------------------------------------- */
  function initStatCounters() {
    const stats = document.querySelectorAll('.stat__num');
    if (!stats.length) return;

    function animateCount(el) {
      const target = parseInt(el.getAttribute('data-count'), 10) || 0;
      const suffix = el.getAttribute('data-suffix') || '';
      if (prefersReducedMotion) {
        el.textContent = target + suffix;
        return;
      }
      const duration = 1400;
      const start = performance.now();

      function step(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.floor(eased * target) + suffix;
        if (progress < 1) requestAnimationFrame(step);
        else el.textContent = target + suffix;
      }
      requestAnimationFrame(step);
    }

    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    stats.forEach(s => io.observe(s));
  }

  /* ---------------------------------------------------------
     10. PROJECT FILTERING
     --------------------------------------------------------- */
  function initProjectFilter() {
    const buttons = document.querySelectorAll('.filter-btn');
    const cards = document.querySelectorAll('.project-card');
    if (!buttons.length || !cards.length) return;

    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        buttons.forEach(b => { b.classList.remove('is-active'); b.setAttribute('aria-selected', 'false'); });
        btn.classList.add('is-active');
        btn.setAttribute('aria-selected', 'true');

        const filter = btn.getAttribute('data-filter');
        cards.forEach(card => {
          const match = filter === 'all' || card.getAttribute('data-category') === filter;
          card.classList.toggle('is-hidden', !match);
        });
      });
    });
  }

  /* ---------------------------------------------------------
     11. CONTACT FORM VALIDATION
     --------------------------------------------------------- */
  function initContactForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;
    const success = document.getElementById('formSuccess');

    const validators = {
      fullName: v => v.trim().length >= 2 || 'Please enter your full name.',
      email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) || 'Please enter a valid email address.',
      subject: v => v.trim().length >= 3 || 'Please enter a subject.',
      message: v => v.trim().length >= 10 || 'Message should be at least 10 characters.'
    };

    function validateField(field) {
      const name = field.name;
      const validator = validators[name];
      if (!validator) return true;
      const result = validator(field.value);
      const errorEl = document.getElementById('err-' + name);
      const row = field.closest('.form-row');
      if (result === true) {
        if (errorEl) errorEl.textContent = '';
        if (row) row.classList.remove('has-error');
        return true;
      } else {
        if (errorEl) errorEl.textContent = result;
        if (row) row.classList.add('has-error');
        return false;
      }
    }

    form.querySelectorAll('.form-input').forEach(field => {
      field.addEventListener('blur', () => validateField(field));
      field.addEventListener('input', () => {
        if (field.closest('.form-row').classList.contains('has-error')) validateField(field);
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fields = form.querySelectorAll('.form-input');
      let allValid = true;
      fields.forEach(field => { if (!validateField(field)) allValid = false; });

      if (allValid) {
        success.textContent = '✓ Message ready — your email client will open to send it to barugaharebanson8@gmail.com.';
        const name = encodeURIComponent(form.fullName.value);
        const subject = encodeURIComponent(form.subject.value);
        const body = encodeURIComponent(`From: ${form.fullName.value} (${form.email.value})\n\n${form.message.value}`);
        window.location.href = `mailto:barugaharebanson8@gmail.com?subject=${subject}&body=${body}`;
        form.reset();
      } else {
        success.textContent = '';
      }
    });
  }

  /* ---------------------------------------------------------
     12. BACK TO TOP BUTTON
     --------------------------------------------------------- */
  function initBackToTop() {
    const btn = document.getElementById('backToTop');
    if (!btn) return;
    window.addEventListener('scroll', () => {
      btn.classList.toggle('is-visible', window.scrollY > 600);
    }, { passive: true });
    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  /* ---------------------------------------------------------
     13. FOOTER YEAR
     --------------------------------------------------------- */
  function initFooterYear() {
    const el = document.getElementById('year');
    if (el) el.textContent = new Date().getFullYear();
  }

  /* ---------------------------------------------------------
     INIT
     --------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', () => {
    initLoader();
    initParticles();
    initScrollProgress();
    initNav();
    initThemeToggle();
    initTypingAnimation();
    initScrollReveal();
    initSkillBars();
    initStatCounters();
    initProjectFilter();
    initContactForm();
    initBackToTop();
    initFooterYear();
  });
})();
