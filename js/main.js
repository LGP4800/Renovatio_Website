/* ════════════════════════════════════════
   RENOVATIO — main.js
   ════════════════════════════════════════ */

/* ── Navbar scroll effect ─────────────── */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
}, { passive: true });

/* ── Mobile hamburger ─────────────────── */
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('active');
  mobileMenu.classList.toggle('open');
});
mobileMenu.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => {
    hamburger.classList.remove('active');
    mobileMenu.classList.remove('open');
  });
});

/* ══════════════════════════════════════════
   SCROLL-DRIVEN VIDEO TRANSFORMATION
   ══════════════════════════════════════════ */
(function initScrollVideo() {
  const section   = document.querySelector('.vid-scroll');
  const vid       = document.getElementById('scrollVid');
  const hint      = document.getElementById('vidHint');
  const stageText = document.getElementById('vidStageText');
  const barFill   = document.getElementById('vidBarFill');
  const barGlow   = document.getElementById('vidBarGlow');
  const pctEl     = document.getElementById('vidPct');
  const cta       = document.getElementById('vidCta');

  if (!vid || !section) return;

  /* Scroll-per-second of video — controls pacing
     6 s video × 280 px/s ≈ 1680 px of travel feels natural */
  const PX_PER_SECOND = 280;

  /* Stage thresholds (0–1 progress) */
  const STAGES = [
    { from: 0,    to: 0.08,  label: 'BEFORE'        },
    { from: 0.08, to: 0.45,  label: 'IN PROGRESS'   },
    { from: 0.45, to: 0.80,  label: 'TAKING SHAPE'  },
    { from: 0.80, to: 1.01,  label: 'AFTER'         },
  ];

  let currentStage  = '';
  let rafId         = null;
  let isReady       = false;

  /* ─ Once metadata is known, size the section ─ */
  function onReady() {
    if (isReady) return;
    isReady = true;

    const duration  = vid.duration;
    const travelPx  = Math.round(duration * PX_PER_SECOND);
    section.style.height = `calc(100vh + ${travelPx}px)`;

    /* Kick off the rAF ticker */
    tick();
  }

  vid.addEventListener('loadedmetadata', onReady, { once: true });
  /* Fallback: if metadata already available before listener attached */
  if (vid.readyState >= 1) onReady();

  /* ─ Core rAF ticker ────────────────────────── */
  function tick() {
    const rect      = section.getBoundingClientRect();
    const travelPx  = section.offsetHeight - window.innerHeight;
    const scrolled  = Math.max(0, -rect.top);
    const progress  = travelPx > 0 ? Math.min(1, scrolled / travelPx) : 0;

    /* ── Set video time ── */
    const targetTime = progress * vid.duration;
    /* Only seek if diff > half a frame to avoid thrashing */
    if (Math.abs(vid.currentTime - targetTime) > 0.016) {
      vid.currentTime = targetTime;
    }

    const pct = Math.round(progress * 100);

    /* ── Progress bar + glow ── */
    barFill.style.width = `${pct}%`;
    barGlow.style.left  = `${pct}%`;

    /* ── Counter ── */
    pctEl.textContent = pct;

    /* ── Scroll hint: hide once we've scrolled a little ── */
    if (progress > 0.04) {
      hint.classList.add('hidden');
    } else {
      hint.classList.remove('hidden');
    }

    /* ── Stage label crossfade ── */
    const stage = STAGES.find(s => progress >= s.from && progress < s.to);
    if (stage && stage.label !== currentStage) {
      currentStage = stage.label;
      /* Fade out → swap text → fade in */
      stageText.style.opacity = '0';
      setTimeout(() => {
        stageText.textContent  = stage.label;
        stageText.style.opacity = '1';
      }, 220);
    }

    /* ── End CTA ── */
    if (progress >= 0.92) {
      cta.classList.add('visible');
    } else {
      cta.classList.remove('visible');
    }

    rafId = requestAnimationFrame(tick);
  }

  /* Pause rAF when section is completely off-screen for perf */
  const visObs = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) {
      if (!rafId) tick();
    } else {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }, { rootMargin: '200px' });
  visObs.observe(section);
})();

/* ══════════════════════════════════════════
   SCROLL-REVEAL
   ══════════════════════════════════════════ */
const reveals = document.querySelectorAll('.reveal');
const revealObs = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const delay = parseFloat(el.style.transitionDelay) || 0;
        setTimeout(() => el.classList.add('visible'), delay * 1000);
        revealObs.unobserve(el);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);

/* Stagger siblings */
document.querySelectorAll('.projects-grid, .testi-grid, .price-grid, .about-grid, .port-grid').forEach(grid => {
  grid.querySelectorAll('.reveal').forEach((el, i) => {
    el.style.transitionDelay = `${i * 0.08}s`;
  });
});

reveals.forEach(el => revealObs.observe(el));

/* ── Counter animation ────────────────── */
function animateCounter(el, target, duration = 1600) {
  const start = performance.now();
  const update = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(eased * target);
    if (progress < 1) requestAnimationFrame(update);
    else el.textContent = target;
  };
  requestAnimationFrame(update);
}

const statsSection = document.querySelector('.hero-stats');
let statsDone = false;
const statsObs = new IntersectionObserver(([entry]) => {
  if (entry.isIntersecting && !statsDone) {
    statsDone = true;
    document.querySelectorAll('.stat-n').forEach(el => {
      animateCounter(el, parseInt(el.dataset.target, 10));
    });
    statsObs.disconnect();
  }
}, { threshold: 0.5 });
if (statsSection) statsObs.observe(statsSection);

/* ── Portfolio filter ─────────────────── */
const filterBtns = document.querySelectorAll('.filter-btn');
const portItems  = document.querySelectorAll('.port-item');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;

    portItems.forEach(item => {
      const match = filter === 'all' || item.dataset.cat === filter;
      item.classList.toggle('hidden', !match);
      if (match) item.style.animation = 'fadeInUp .4s ease forwards';
    });
  });
});

/* ── Contact form ─────────────────────── */
const contactForm = document.getElementById('contactForm');
const formSuccess = document.getElementById('formSuccess');
if (contactForm) {
  contactForm.addEventListener('submit', e => {
    e.preventDefault();
    const btn = contactForm.querySelector('button[type="submit"]');
    btn.textContent = 'Sending…';
    btn.disabled = true;
    setTimeout(() => {
      btn.style.display = 'none';
      formSuccess.classList.add('show');
      contactForm.reset();
    }, 1200);
  });
}

/* ── Smooth anchor scroll ─────────────── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    window.scrollTo({ top: target.offsetTop - 80, behavior: 'smooth' });
  });
});

/* ── Inject animation keyframe ────────── */
const style = document.createElement('style');
style.textContent = `
  .port-item.hidden { display: none; }
  @keyframes fadeInUp {
    from { opacity: 0; transform: translateY(16px) scale(.98); }
    to   { opacity: 1; transform: none; }
  }
`;
document.head.appendChild(style);
