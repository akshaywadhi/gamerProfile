/* ===== enhancements.js — Clean Single-Source-of-Truth ===== */

document.addEventListener('DOMContentLoaded', () => {

  /* ---- 1. PRELOADER (faster: 1.2s) ---- */
  const preloader = document.getElementById('preloader');
  if (preloader) {
    window.addEventListener('load', () => {
      setTimeout(() => preloader.classList.add('hidden'), 1200);
    });
    setTimeout(() => preloader && preloader.classList.add('hidden'), 2500);
  }

  /* ---- 2. SCROLL PROGRESS BAR ---- */
  const prog = document.getElementById('scroll-progress');
  if (prog) {
    window.addEventListener('scroll', () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max > 0) prog.style.width = ((window.scrollY / max) * 100) + '%';
    }, { passive: true });
  }

  /* ---- 3. HAMBURGER — NOTE: onclick="toggleMobileNav()" handles click ---- */
  /*         This file only handles overlay/links/ESC, NO duplicate click listener */
  const mobileOverlay = document.getElementById('mobileOverlay');
  mobileOverlay && mobileOverlay.addEventListener('click', () => {
    if (typeof toggleMobileNav === 'function') toggleMobileNav();
  });
  document.querySelectorAll('#mobileNav a').forEach(a => {
    a.addEventListener('click', () => {
      const nav = document.getElementById('mobileNav');
      if (nav && nav.classList.contains('open') && typeof toggleMobileNav === 'function') {
        toggleMobileNav();
      }
    });
  });

  /* ---- 4. ACTIVE NAV ON SCROLL ---- */
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a');
  const mobileLinks = document.querySelectorAll('#mobileNav a');

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        const allLinks = [...navLinks, ...mobileLinks];
        allLinks.forEach(a => {
          a.classList.toggle('active', a.getAttribute('href') === '#' + id);
        });
      }
    });
  }, { threshold: 0.25, rootMargin: '-80px 0px -30% 0px' });

  sections.forEach(s => sectionObserver.observe(s));

  /* ---- 5. GLITCH EFFECT ON HERO NAME ---- */
  const heroName = document.querySelector('.hero-name');
  if (heroName) heroName.setAttribute('data-text', heroName.textContent.trim());

  /* ---- 6. HUD CORNERS — inject into each showcase-card ---- */
  document.querySelectorAll('.showcase-card').forEach(card => {
    ['hud-tl', 'hud-tr', 'hud-bl', 'hud-br'].forEach(cls => {
      const el = document.createElement('div');
      el.className = cls;
      card.appendChild(el);
    });
  });

  /* ---- 7. LAZY LOADING — skip hero image (above fold) ---- */
  document.querySelectorAll('img:not([loading])').forEach(img => {
    const isHero = img.closest('.hero-bg') !== null;
    img.setAttribute('loading', isHero ? 'eager' : 'lazy');
  });

  /* ---- 8. LIGHTBOX ---- */
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbCaption = document.getElementById('lbCaption');
  const lbClose = document.getElementById('lbClose');
  const lbPrev = document.getElementById('lbPrev');
  const lbNext = document.getElementById('lbNext');

  // Only image cards (not video cards)
  const galleryCards = Array.from(
    document.querySelectorAll('.showcase-card, .interior-card:not(.before-after-wrap)')
  );
  let currentIndex = 0;

  function openLightbox(index) {
    currentIndex = index;
    const card = galleryCards[index];
    const img = card.querySelector('img');
    if (!img || !lbImg) return;
    lbImg.src = img.src;
    // Safely get caption - check card-overlay h4 first, then interior-label h4, then alt
    const h4 = card.querySelector('.card-overlay h4, .interior-label h4');
    if (lbCaption) lbCaption.textContent = h4 ? h4.textContent : img.alt;
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (lightbox) lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }

  function showPrev() {
    currentIndex = (currentIndex - 1 + galleryCards.length) % galleryCards.length;
    openLightbox(currentIndex);
  }

  function showNext() {
    currentIndex = (currentIndex + 1) % galleryCards.length;
    openLightbox(currentIndex);
  }

  galleryCards.forEach((card, i) => {
    card.style.cursor = 'zoom-in';
    card.addEventListener('click', (e) => {
      if (e.target.closest('video') || e.target.closest('.ba-divider')) return;
      openLightbox(i);
    });
  });

  lbClose && lbClose.addEventListener('click', closeLightbox);
  lbPrev && lbPrev.addEventListener('click', (e) => { e.stopPropagation(); showPrev(); });
  lbNext && lbNext.addEventListener('click', (e) => { e.stopPropagation(); showNext(); });
  lightbox && lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });

  document.addEventListener('keydown', (e) => {
    if (lightbox && lightbox.classList.contains('open')) {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showPrev();
      if (e.key === 'ArrowRight') showNext();
    } else if (e.key === 'Escape') {
      // Close mobile nav too
      const nav = document.getElementById('mobileNav');
      if (nav && nav.classList.contains('open') && typeof toggleMobileNav === 'function') {
        toggleMobileNav();
      }
    }
  });

  /* ---- 9. BEFORE/AFTER SLIDER ---- */
  const baWrap = document.querySelector('.before-after-wrap');
  if (baWrap) {
    const baAfter = baWrap.querySelector('.ba-after');
    const baDivider = baWrap.querySelector('.ba-divider');
    let dragging = false;

    function setPos(x) {
      const rect = baWrap.getBoundingClientRect();
      let pct = ((x - rect.left) / rect.width) * 100;
      pct = Math.min(Math.max(pct, 2), 98);
      if (baAfter) baAfter.style.width = pct + '%';
      if (baDivider) baDivider.style.left = pct + '%';
    }

    baWrap.addEventListener('mousedown', (e) => { dragging = true; setPos(e.clientX); });
    window.addEventListener('mousemove', (e) => { if (dragging) setPos(e.clientX); });
    window.addEventListener('mouseup', () => { dragging = false; });

    // Touch: prevent page scroll only when dragging on slider
    baWrap.addEventListener('touchstart', (e) => { dragging = true; setPos(e.touches[0].clientX); }, { passive: true });
    baWrap.addEventListener('touchmove', (e) => {
      if (dragging) { e.preventDefault(); setPos(e.touches[0].clientX); }
    }, { passive: false }); // passive:false allows preventDefault
    window.addEventListener('touchend', () => { dragging = false; });
  }

  /* ---- 10. SKILL BAR ANIMATION ---- */
  document.querySelectorAll('.skill-fill').forEach(fill => {
    fill.style.width = '0%';
  });
  const skillObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const fill = entry.target;
        const target = fill.getAttribute('data-width') || '0';
        fill.style.width = target + '%';
        skillObserver.unobserve(fill);
      }
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('.skill-fill').forEach(f => skillObserver.observe(f));

  /* ---- 11. SCROLL REVEAL ---- */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });
  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  /* ---- 12. BACK TO TOP BUTTON ---- */
  const btt = document.getElementById('backToTop');
  if (btt) {
    window.addEventListener('scroll', () => {
      btt.classList.toggle('visible', window.scrollY > 600);
    }, { passive: true });
    btt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* ---- 13. SUBTLE HOVER SOUND FX ---- */
  let audioCtx = null;
  function playHoverTick() {
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.frequency.value = 320; // lower, less annoying
      osc.type = 'sine';
      gain.gain.setValueAtTime(0.03, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.07);
      osc.start(); osc.stop(audioCtx.currentTime + 0.07);
    } catch (e) { }
  }
  document.querySelectorAll('.nav-links a, .hero-cta, .social-link').forEach(el => {
    el.addEventListener('mouseenter', playHoverTick);
  });

  /* ---- 14. DYNAMIC FOOTER YEAR ---- */
  const yearEl = document.getElementById('footerYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---- 15. CURSOR GLOW ---- */
  const cursor = document.getElementById('cursorGlow');
  if (cursor) {
    window.addEventListener('mousemove', (e) => {
      cursor.style.left = e.clientX + 'px';
      cursor.style.top = e.clientY + 'px';
    }, { passive: true });
  }

  /* ---- 16. PARTICLES ---- */
  const particleContainer = document.getElementById('particles');
  if (particleContainer) {
    for (let i = 0; i < 20; i++) {
      const p = document.createElement('div');
      p.className = 'float-particle';
      const size = Math.random() * 4 + 2;
      p.style.cssText = `
        width:${size}px; height:${size}px; left:${Math.random() * 100}%;
        background:${['#00d4ff', '#a855f7', '#ff2d55'][Math.floor(Math.random() * 3)]};
        animation-duration:${Math.random() * 15 + 10}s;
        animation-delay:${Math.random() * 10}s;
      `;
      particleContainer.appendChild(p);
    }
  }

});
