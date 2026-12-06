/* ============================================
   Tena Touch — Main JavaScript
   ============================================ */

/* --- Site config: replace with the spa's real details before launch --- */
const SPA_CONFIG = {
  // International format, digits only (no +, spaces or dashes). Used for WhatsApp booking.
  whatsappNumber: '251911000000',
};

/* --- Translation helper ---
   main.js runs before the deferred lang.js, so look translations up lazily (at event time). */
function tr(key, fallback) {
  const lang = localStorage.getItem('tena-lang') || 'en';
  if (typeof translations !== 'undefined' && translations[key]) {
    return translations[key][lang] || translations[key].en || fallback;
  }
  return fallback;
}

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/* --- Navbar Scroll Effect --- */
const navbar = document.getElementById('navbar');
const floatBook = document.getElementById('floatBook');
const musicToggle = document.getElementById('musicToggle');

function onScroll() {
  // Pages without a dark hero (data-solid) keep the solid navbar at all times
  if (navbar) navbar.classList.toggle('scrolled', navbar.hasAttribute('data-solid') || window.scrollY > 60);
  if (floatBook) floatBook.classList.toggle('visible', window.scrollY > 400);
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* --- Mobile Nav Toggle --- */
const hamburger = document.getElementById('hamburger');
const mobileNav = document.getElementById('mobileNav');

if (hamburger && mobileNav) {
  const closeMobileNav = () => {
    mobileNav.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  };

  hamburger.addEventListener('click', () => {
    const isOpen = mobileNav.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', String(isOpen));
  });

  mobileNav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMobileNav));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileNav.classList.contains('open')) {
      closeMobileNav();
      hamburger.focus();
    }
  });
}

/* --- Active Nav Link Highlighting --- */
const currentPage = window.location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.nav-links a, .nav-mobile a').forEach(link => {
  const href = link.getAttribute('href');
  if (href === currentPage) {
    link.classList.add('active');
    link.setAttribute('aria-current', 'page');
  } else if (!link.classList.contains('btn')) {
    link.classList.remove('active');
  }
});

/* --- Intersection Observer: Scroll Animations --- */
const animatedEls = document.querySelectorAll('.fade-in, .fade-in-left, .fade-in-right');

if (reducedMotion.matches || !('IntersectionObserver' in window)) {
  animatedEls.forEach(el => el.classList.add('visible'));
} else {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  animatedEls.forEach(el => observer.observe(el));
}

/* --- Music Toggle UI --- */
let musicPlaying = false;

if (musicToggle) {
  musicToggle.setAttribute('aria-pressed', 'false');
  musicToggle.addEventListener('click', () => {
    musicPlaying = !musicPlaying;
    musicToggle.classList.toggle('paused', !musicPlaying);
    musicToggle.setAttribute('aria-pressed', String(musicPlaying));
    const label = musicToggle.querySelector('.music-label');
    if (label) {
      label.textContent = musicPlaying ? tr('music.on', 'Ambient') : tr('music.off', 'Music Off');
    }
  });
}

/* --- Float Book Button --- */
if (floatBook) {
  const floatBtn = floatBook.querySelector('.float-book-btn');
  if (floatBtn) {
    floatBtn.addEventListener('click', () => {
      window.location.href = 'booking.html';
    });
  }
}

/* =====================================================
   Booking Form
   ===================================================== */
const bookingForm = document.getElementById('bookingForm');
const bookingSuccess = document.getElementById('bookingSuccess');

/* Local YYYY-MM-DD (toISOString would give the UTC date, which is "yesterday"
   in Addis Ababa between midnight and 3am). */
function localISODate(d = new Date()) {
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/* "1:00 PM" -> 13 */
function parseHour(label) {
  const m = /^(\d{1,2}):\d{2}\s*(AM|PM)$/i.exec(label.trim());
  if (!m) return null;
  let h = parseInt(m[1], 10) % 12;
  if (m[2].toUpperCase() === 'PM') h += 12;
  return h;
}

if (bookingForm) {
  const dateInput = bookingForm.querySelector('#date');
  const timeSelect = bookingForm.querySelector('#time');
  const serviceSelect = bookingForm.querySelector('#service');

  /* Earliest bookable date is today */
  if (dateInput) dateInput.min = localISODate();

  /* Pre-select a service from ?service=... (set by the "Book This" buttons) */
  const requested = new URLSearchParams(window.location.search).get('service');
  if (serviceSelect && requested && serviceSelect.querySelector(`option[value="${CSS.escape(requested)}"]`)) {
    serviceSelect.value = requested;
  }

  /* Only offer start times within opening hours:
     Mon–Sat 9am–8pm, Sunday 10am–6pm (last start one hour before close). */
  function updateTimeSlots() {
    if (!dateInput || !timeSelect) return;
    const isSunday = dateInput.value && new Date(dateInput.value + 'T00:00').getDay() === 0;
    const [open, lastStart] = isSunday ? [10, 17] : [9, 19];

    timeSelect.querySelectorAll('option').forEach(opt => {
      const h = parseHour(opt.textContent);
      if (h === null) return; // placeholder option
      opt.disabled = h < open || h > lastStart;
    });

    const selected = timeSelect.selectedOptions[0];
    if (selected && selected.disabled) timeSelect.value = '';
  }
  if (dateInput) dateInput.addEventListener('change', updateTimeSlots);

  function setFieldError(field, hasError) {
    const group = field.closest('.form-group');
    field.classList.toggle('error', hasError);
    if (group) group.classList.toggle('has-error', hasError);
    field.setAttribute('aria-invalid', String(hasError));

    const errorMsg = group ? group.querySelector('.error-msg') : null;
    if (errorMsg) {
      if (!errorMsg.id) errorMsg.id = `${field.id}-error`;
      if (hasError) {
        field.setAttribute('aria-describedby', errorMsg.id);
      } else {
        field.removeAttribute('aria-describedby');
      }
    }
  }

  function validateField(field) {
    const value = field.value.trim();
    if (field.hasAttribute('data-required') && !value) return false;
    if (!value) return true; // optional and empty
    if (field.type === 'tel') return /^\+?[\d\s\-()]{7,}$/.test(value);
    if (field.type === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    if (field.type === 'date' && dateInput && value < dateInput.min) return false;
    return true;
  }

  function buildWhatsAppMessage() {
    const val = id => (bookingForm.querySelector('#' + id)?.value || '').trim();
    const optionText = id => {
      const sel = bookingForm.querySelector('#' + id);
      return sel && sel.value ? sel.selectedOptions[0].textContent.replace(/\s+/g, ' ').trim() : '';
    };

    const lines = [
      'New booking request — Tena Touch',
      '',
      `Name: ${val('firstName')} ${val('lastName')}`,
      `Phone: ${val('phone')}`,
      val('email') ? `Email: ${val('email')}` : null,
      `Service: ${optionText('service')}`,
      `Date: ${val('date')}`,
      `Time: ${val('time')}`,
      `Therapist: ${optionText('therapist') || 'No preference'}`,
      val('notes') ? `Notes: ${val('notes')}` : null,
    ];
    return lines.filter(l => l !== null).join('\n');
  }

  bookingForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const fields = bookingForm.querySelectorAll('input, select, textarea');
    let firstInvalid = null;

    fields.forEach(field => {
      const ok = validateField(field);
      setFieldError(field, !ok);
      if (!ok && !firstInvalid) firstInvalid = field;
    });

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const waUrl = `https://wa.me/${SPA_CONFIG.whatsappNumber}?text=${encodeURIComponent(buildWhatsAppMessage())}`;

    const waLink = document.getElementById('whatsappSend');
    if (waLink) waLink.href = waUrl;

    // Opened inside the submit handler, so popup blockers allow it.
    // The success panel also has a button in case it is blocked anyway.
    window.open(waUrl, '_blank', 'noopener');

    if (bookingSuccess) {
      bookingForm.hidden = true;
      bookingSuccess.style.display = 'block';
      const heading = bookingSuccess.querySelector('h2');
      if (heading) {
        heading.setAttribute('tabindex', '-1');
        heading.focus();
      }
    }
  });

  /* Clear a field's error as soon as the user edits it */
  bookingForm.querySelectorAll('input, select, textarea').forEach(field => {
    const evt = field.tagName === 'SELECT' || field.type === 'date' ? 'change' : 'input';
    field.addEventListener(evt, () => setFieldError(field, false));
  });
}

/* =====================================================
   Gallery Lightbox (keyboard accessible)
   ===================================================== */
const galleryItems = Array.from(document.querySelectorAll('.gallery-item')).filter(item => item.querySelector('img'));

if (galleryItems.length) {
  let lightbox = null;
  let currentIndex = 0;
  let returnFocusTo = null;

  galleryItems.forEach((item, i) => {
    const img = item.querySelector('img');
    item.setAttribute('tabindex', '0');
    item.setAttribute('role', 'button');
    item.setAttribute('aria-label', `${img.alt || 'Image'} — view larger`);
    item.addEventListener('click', () => openLightbox(i));
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(i);
      }
    });
  });

  function buildLightbox() {
    const el = document.createElement('div');
    el.className = 'lightbox';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'Image viewer');
    el.innerHTML = `
      <button type="button" class="lightbox-btn lightbox-close" aria-label="Close">&times;</button>
      <button type="button" class="lightbox-btn lightbox-prev" aria-label="Previous image">&#8249;</button>
      <figure class="lightbox-figure">
        <img class="lightbox-img" alt="" />
        <figcaption class="lightbox-caption"></figcaption>
      </figure>
      <button type="button" class="lightbox-btn lightbox-next" aria-label="Next image">&#8250;</button>
    `;

    el.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
    el.querySelector('.lightbox-prev').addEventListener('click', () => showImage(currentIndex - 1));
    el.querySelector('.lightbox-next').addEventListener('click', () => showImage(currentIndex + 1));
    el.addEventListener('click', (e) => { if (e.target === el) closeLightbox(); });

    el.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowLeft') showImage(currentIndex - 1);
      else if (e.key === 'ArrowRight') showImage(currentIndex + 1);
      else if (e.key === 'Tab') {
        // Keep focus inside the dialog
        const focusables = Array.from(el.querySelectorAll('button')).filter(b => !b.hidden);
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    if (galleryItems.length < 2) {
      el.querySelector('.lightbox-prev').hidden = true;
      el.querySelector('.lightbox-next').hidden = true;
    }

    document.body.appendChild(el);
    return el;
  }

  function showImage(index) {
    currentIndex = (index + galleryItems.length) % galleryItems.length;
    const item = galleryItems[currentIndex];
    const img = item.querySelector('img');
    const caption = item.querySelector('.gallery-overlay span');
    const lbImg = lightbox.querySelector('.lightbox-img');
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lightbox.querySelector('.lightbox-caption').textContent = caption ? caption.textContent.trim() : '';
  }

  function openLightbox(index) {
    if (!lightbox) lightbox = buildLightbox();
    returnFocusTo = document.activeElement;
    showImage(index);
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
    lightbox.querySelector('.lightbox-close').focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
    if (returnFocusTo) returnFocusTo.focus();
  }
}

/* =====================================================
   Testimonial Rotator (small screens only)
   ===================================================== */
const testimonials = document.querySelectorAll('.testimonial-card');

if (testimonials.length > 1) {
  const smallScreen = window.matchMedia('(max-width: 639px)');
  let current = 0;
  let timer = null;

  const show = (i) => testimonials.forEach((t, j) => { t.style.display = j === i ? '' : 'none'; });

  function stop() {
    clearInterval(timer);
    timer = null;
    testimonials.forEach(t => { t.style.display = ''; });
  }

  function resume() {
    if (timer || reducedMotion.matches) return; // reduced motion: one at a time, no auto-advance
    timer = setInterval(() => {
      current = (current + 1) % testimonials.length;
      show(current);
    }, 6000);
  }

  function pause() {
    clearInterval(timer);
    timer = null;
  }

  function start() {
    stop();
    current = 0;
    show(current);
    resume();
  }

  const sync = () => (smallScreen.matches ? start() : stop());
  sync();
  smallScreen.addEventListener('change', sync);

  // Pause while the reader is hovering or touching a card
  testimonials.forEach(t => {
    t.addEventListener('mouseenter', pause);
    t.addEventListener('mouseleave', () => { if (smallScreen.matches) resume(); });
    t.addEventListener('touchstart', pause, { passive: true });
    t.addEventListener('touchend', () => { if (smallScreen.matches) resume(); });
  });
}
