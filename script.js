// Newly Partner case study — DW Studio

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  /* ---------- Scroll-reveal ---------- */
  const revealEls = document.querySelectorAll('.reveal');

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));

    // Safety net: if anything is still hidden after a few seconds
    // (e.g. it's tucked in a spot the observer never triggered for),
    // reveal it anyway so content is never permanently invisible.
    window.setTimeout(() => {
      document.querySelectorAll('.reveal:not(.is-visible)').forEach((el) => {
        el.classList.add('is-visible');
      });
    }, 3000);
  }

  /* ---------- Hero image curtain reveal on load ---------- */
  const heroFrame = document.querySelector('.hero-image.load-in');
  if (heroFrame) {
    if (prefersReducedMotion) {
      heroFrame.classList.add('is-revealed');
    } else {
      window.setTimeout(() => heroFrame.classList.add('is-revealed'), 700);
    }
  }

  /* ---------- Subtle hero parallax drift ---------- */
  function updateHeroParallax() {
    if (!heroFrame || prefersReducedMotion) return;
    const rect = heroFrame.getBoundingClientRect();
    const viewportH = window.innerHeight;
    if (rect.bottom < 0 || rect.top > viewportH) return;
    const progress = (rect.top - viewportH) / (0 - viewportH); // 0 at bottom entry, 1 near top
    const clamped = Math.min(Math.max(progress, 0), 1);
    const shift = (clamped - 0.5) * 24; // -12px .. 12px
    heroFrame.style.transform = `translateY(${shift}px)`;
  }

  /* ---------- Sliding index-nav dot ---------- */
  const indexDot = document.getElementById('indexDot');

  function updateIndexDot(activeLink) {
    if (!indexDot || !activeLink) return;
    const list = activeLink.closest('ol');
    const listItem = activeLink.closest('li');
    if (!list || !listItem) return;
    const offset = listItem.offsetTop + listItem.offsetHeight / 2 - 3;
    indexDot.style.transform = `translateY(${offset}px)`;
  }

  // Set initial dot position once layout is ready
  window.requestAnimationFrame(() => {
    const firstLink = document.querySelector('.index-nav a');
    updateIndexDot(firstLink);
  });
  const header = document.getElementById('siteHeader');
  const progressBar = document.getElementById('progressBar');
  const indexProgress = document.getElementById('indexProgress');

  let ticking = false;

  function updateOnScroll() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

    if (progressBar) progressBar.style.width = pct + '%';
    if (indexProgress) indexProgress.style.height = pct + '%';

    if (header) {
      header.classList.toggle('is-scrolled', scrollTop > 8);
    }

    updateHeroParallax();

    ticking = false;
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        requestAnimationFrame(updateOnScroll);
        ticking = true;
      }
    },
    { passive: true }
  );

  updateOnScroll();

  /* ---------- Scrollspy for the side index nav ---------- */
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.index-nav a');

  if (sections.length && navLinks.length && 'IntersectionObserver' in window) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navLinks.forEach((link) => {
              const match = link.getAttribute('href') === `#${id}`;
              link.classList.toggle('is-active', match);
              if (match) {
                link.setAttribute('aria-current', 'true');
                updateIndexDot(link);
              } else {
                link.removeAttribute('aria-current');
              }
            });
          }
        });
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: 0 }
    );

    sections.forEach((section) => spyObserver.observe(section));
  }

  /* ---------- Subtle magnetic hover on pill buttons (mouse only) ---------- */
  const supportsFinePointer = window.matchMedia('(pointer: fine)').matches;

  if (!prefersReducedMotion && supportsFinePointer) {
    document.querySelectorAll('.btn-pill').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.15}px, ${y * 0.3}px)`;
      });

      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  /* ---------- Contact form submission (Formspree) ---------- */
  const form = document.getElementById('contactForm');
  if (form) {
    const status = document.getElementById('formStatus');
    const submitBtn = form.querySelector('.submit-btn');
    const btnText = form.querySelector('.btn-text');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      submitBtn.disabled = true;
      btnText.textContent = 'Sending...';
      status.textContent = '';
      status.className = 'form-status';

      try {
        const response = await fetch(form.action, {
          method: 'POST',
          body: new FormData(form),
          headers: { Accept: 'application/json' },
        });

        if (response.ok) {
          status.textContent = "Thanks — your message is on its way. I'll be in touch soon.";
          status.className = 'form-status success';
          form.reset();
        } else {
          status.textContent = 'Something went wrong. Please try again or email me directly.';
          status.className = 'form-status error';
        }
      } catch (err) {
        status.textContent = 'Network error. Please check your connection and try again.';
        status.className = 'form-status error';
      } finally {
        submitBtn.disabled = false;
        btnText.textContent = 'Send message';
      }
    });
  }
});