// ============================================================
// BFX LEARN — Interactions
// ============================================================

import './three-scene.js';

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Sticky nav ----------
const nav = document.getElementById('nav');
const onScroll = () => {
  if (window.scrollY > 16) nav.classList.add('is-scrolled');
  else nav.classList.remove('is-scrolled');
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ---------- Curriculum tabs ----------
const tabs = document.querySelectorAll('.curr-tab');
const panels = document.querySelectorAll('.curr-panel');
tabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    const target = tab.dataset.track;
    tabs.forEach((t) => {
      t.classList.toggle('is-active', t === tab);
      t.setAttribute('aria-selected', t === tab ? 'true' : 'false');
    });
    panels.forEach((panel) => {
      panel.hidden = panel.dataset.panel !== target;
    });
  });
});

// ---------- Smooth anchor scroll ----------
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (e) => {
    const id = link.getAttribute('href');
    if (id.length <= 1) return;
    const el = document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    const top = el.getBoundingClientRect().top + window.scrollY - 88;
    window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
  });
});

// ---------- Reveal-on-scroll ----------
const reveals = document.querySelectorAll(
  '.feature-card, .curr-mod, .testimonial, .section-head, .hero-meta, .logo-strip, .cta-card'
);
reveals.forEach((el, i) => {
  el.classList.add('reveal');
  el.style.setProperty('--reveal-delay', `${(i % 4) * 60}ms`);
});
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
  );
  reveals.forEach((el) => io.observe(el));
} else {
  reveals.forEach((el) => el.classList.add('is-visible'));
}

// ---------- Ambient orb parallax ----------
const orbs = document.querySelectorAll('.ambient-orb');
if (!reduced && orbs.length) {
  let raf = null, mx = 0, my = 0;
  document.addEventListener('mousemove', (e) => {
    mx = (e.clientX / window.innerWidth - 0.5) * 2;
    my = (e.clientY / window.innerHeight - 0.5) * 2;
    if (raf) return;
    raf = requestAnimationFrame(() => {
      orbs.forEach((orb, i) => {
        const depth = (i + 1) * 8;
        orb.style.transform = `translate(${mx * depth}px, ${my * depth}px)`;
      });
      raf = null;
    });
  }, { passive: true });
}

// ---------- Mobile nav toggle ----------
const navToggle = document.querySelector('.nav-toggle');
if (navToggle) {
  navToggle.addEventListener('click', () => {
    const expanded = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!expanded));
  });
}

// ---------- Scroll progress bar ----------
const progressBar = document.querySelector('.scroll-progress span');
if (progressBar) {
  let raf = null;
  const updateProgress = () => {
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    const pct = Math.min(window.scrollY / Math.max(docH, 1), 1);
    progressBar.style.transform = `scaleX(${pct})`;
    raf = null;
  };
  window.addEventListener('scroll', () => {
    if (raf) return;
    raf = requestAnimationFrame(updateProgress);
  }, { passive: true });
  updateProgress();
}

// ---------- Cursor spotlight ----------
const spotlight = document.querySelector('.cursor-spotlight');
if (spotlight && !reduced && matchMedia('(pointer: fine)').matches) {
  let tx = 0, ty = 0, cx = 0, cy = 0;
  let active = false;

  document.addEventListener('mousemove', (e) => {
    tx = e.clientX;
    ty = e.clientY;
    if (!active) {
      cx = tx; cy = ty;
      spotlight.classList.add('is-active');
      active = true;
    }
  }, { passive: true });

  document.addEventListener('mouseleave', () => {
    spotlight.classList.remove('is-active');
    active = false;
  });

  const animateSpotlight = () => {
    cx += (tx - cx) * 0.12;
    cy += (ty - cy) * 0.12;
    spotlight.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%)`;
    requestAnimationFrame(animateSpotlight);
  };
  animateSpotlight();
}

// ---------- Tag cards for 3D tilt ----------
document.querySelectorAll('.feature-card').forEach((el) => el.dataset.tilt = '8');
document.querySelectorAll('.testimonial').forEach((el) => el.dataset.tilt = '5');
document.querySelectorAll('.dash-card').forEach((el) => el.dataset.tilt = '10');
document.querySelectorAll('.curr-mod').forEach((el) => el.dataset.tilt = '4');
document.querySelectorAll('.problem-card').forEach((el) => el.dataset.tilt = '6');
document.querySelectorAll('.result-card').forEach((el) => el.dataset.tilt = '6');
document.querySelectorAll('.aud-card').forEach((el) => el.dataset.tilt = '5');
document.querySelectorAll('.course-card').forEach((el) => el.dataset.tilt = '6');
document.querySelectorAll('.faculty-card').forEach((el) => el.dataset.tilt = '4');
document.querySelectorAll('.faculty-feature').forEach((el) => el.dataset.tilt = '3');

// ---------- 3D tilt on cards ----------
if (!reduced && matchMedia('(pointer: fine)').matches) {
  document.querySelectorAll('[data-tilt]').forEach((el) => {
    const intensity = parseFloat(el.dataset.tilt) || 8;
    let raf = null;
    let rect = null;

    el.addEventListener('mouseenter', () => {
      rect = el.getBoundingClientRect();
      el.classList.add('is-tilting');
    });
    el.addEventListener('mousemove', (e) => {
      if (!rect) rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        el.style.setProperty('--tx', `${-y * intensity}deg`);
        el.style.setProperty('--ty', `${x * intensity}deg`);
        el.style.setProperty('--mx', `${(x + 0.5) * 100}%`);
        el.style.setProperty('--my', `${(y + 0.5) * 100}%`);
        raf = null;
      });
    });
    el.addEventListener('mouseleave', () => {
      el.classList.remove('is-tilting');
      el.style.setProperty('--tx', '0deg');
      el.style.setProperty('--ty', '0deg');
      rect = null;
    });
  });
}

// ---------- Hero text scroll parallax ----------
const heroLeft = document.querySelector('.hero-left');
const heroRight = document.querySelector('.hero-right');
if (heroLeft && heroRight && !reduced) {
  let raf = null;
  const onParallax = () => {
    const y = window.scrollY;
    if (y > window.innerHeight) { raf = null; return; }
    heroLeft.style.transform = `translate3d(0, ${y * 0.15}px, 0)`;
    heroRight.style.transform = `translate3d(0, ${y * -0.08}px, 0)`;
    raf = null;
  };
  window.addEventListener('scroll', () => {
    if (raf) return;
    raf = requestAnimationFrame(onParallax);
  }, { passive: true });
}

// ---------- Animated number counters ----------
const counterEls = document.querySelectorAll('[data-count]');

const formatNum = (n, target) => {
  // If the target has decimal precision, keep one decimal during animation when close
  const isLarge = target >= 1000;
  if (isLarge) {
    return Math.round(n).toLocaleString('en-US');
  }
  return Math.round(n).toString();
};

const animateCounter = (el) => {
  const target = parseFloat(el.dataset.count);
  if (isNaN(target)) return;
  const prefix = el.dataset.prefix || '';
  const suffix = el.dataset.suffix || '';
  const duration = 1600;
  const start = performance.now();

  const tick = (now) => {
    const elapsed = now - start;
    const t = Math.min(elapsed / duration, 1);
    // ease-out-cubic
    const eased = 1 - Math.pow(1 - t, 3);
    const value = target * eased;
    el.textContent = `${prefix}${formatNum(value, target)}${suffix}`;
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

if ('IntersectionObserver' in window && counterEls.length) {
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          if (reduced) {
            const el = entry.target;
            const target = parseFloat(el.dataset.count);
            const prefix = el.dataset.prefix || '';
            const suffix = el.dataset.suffix || '';
            el.textContent = `${prefix}${formatNum(target, target)}${suffix}`;
          } else {
            animateCounter(entry.target);
          }
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4, rootMargin: '0px 0px -10% 0px' }
  );
  counterEls.forEach((el) => counterObserver.observe(el));
}

// ---------- FAQ smooth single-open behavior ----------
// Allow only one FAQ open at a time, with smooth cross-fade
document.querySelectorAll('.faq-item').forEach((item) => {
  item.addEventListener('toggle', () => {
    if (item.open) {
      document.querySelectorAll('.faq-item[open]').forEach((other) => {
        if (other !== item) other.open = false;
      });
    }
  });
});

// ---------- Magnetic primary button ----------
document.querySelectorAll('.btn-primary').forEach((btn) => {
  if (reduced || !matchMedia('(pointer: fine)').matches) return;
  let raf = null;
  btn.addEventListener('mousemove', (e) => {
    const rect = btn.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    if (raf) return;
    raf = requestAnimationFrame(() => {
      btn.style.transform = `translate(${x * 0.18}px, ${y * 0.22}px)`;
      raf = null;
    });
  });
  btn.addEventListener('mouseleave', () => {
    btn.style.transform = '';
  });
});
