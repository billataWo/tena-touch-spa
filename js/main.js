/* ============================================
   Tena Touch — Main JavaScript
   ============================================ */

/* --- Navbar Scroll Effect --- */
const navbar = document.getElementById('navbar');
const floatBook = document.getElementById('floatBook');
const musicToggle = document.getElementById('musicToggle');

window.addEventListener('scroll', () => {
  if (navbar) {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }
  if (floatBook) {
    if (window.scrollY > 400) {
      floatBook.classList.add('visible');
    } else {
      floatBook.classList.remove('visible');
    }
  }
});

/* --- Mobile Nav Toggle --- */
const hamburger = document.getElementById('hamburger');
const mobileNav = document.getElementById('mobileNav');

if (hamburger && mobileNav) {
  hamburger.addEventListener('click', () => {
    const isOpen = mobileNav.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', isOpen);
  });

  // Close mobile nav on link click
  mobileNav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mobileNav.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    });
  });
}

/* --- Active Nav Link Highlighting --- */
const currentPage = window.location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.nav-links a, .nav-mobile a').forEach(link => {
  const href = link.getAttribute('href');
  if (href === currentPage || (currentPage === '' && href === 'index.html')) {
    link.classList.add('active');
  }
});

/* --- Intersection Observer: Scroll Animations --- */
const animConfig = { threshold: 0.1, rootMargin: '0px 0px -50px 0px' };
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, animConfig);

document.querySelectorAll('.fade-in, .fade-in-left, .fade-in-right').forEach(el => {
  observer.observe(el);
});

/* --- Music Toggle UI --- */
let musicPlaying = false;

if (musicToggle) {
  musicToggle.addEventListener('click', () => {
    musicPlaying = !musicPlaying;
    musicToggle.classList.toggle('paused', !musicPlaying);
    const label = musicToggle.querySelector('.music-label');
    if (label) {
      label.textContent = musicPlaying ? 'Ambient' : 'Music Off';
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

/* --- Booking Form Validation --- */
const bookingForm = document.getElementById('bookingForm');
const bookingSuccess = document.getElementById('bookingSuccess');

if (bookingForm) {
  bookingForm.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;

    const fields = bookingForm.querySelectorAll('[data-required]');
    fields.forEach(field => {
      const group = field.closest('.form-group');
      const errorMsg = group ? group.querySelector('.error-msg') : null;

      if (!field.value.trim()) {
        field.classList.add('error');
        if (group) group.classList.add('has-error');
        valid = false;
      } else if (field.type === 'tel' && !/^[\+\d\s\-\(\)]{7,}$/.test(field.value)) {
        field.classList.add('error');
        if (group) group.classList.add('has-error');
        if (errorMsg) errorMsg.textContent = 'Please enter a valid phone number.';
        valid = false;
      } else if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value)) {
        field.classList.add('error');
        if (group) group.classList.add('has-error');
        if (errorMsg) errorMsg.textContent = 'Please enter a valid email address.';
        valid = false;
      } else {
        field.classList.remove('error');
        if (group) group.classList.remove('has-error');
      }
    });

    // Clear errors on re-type
    if (valid && bookingSuccess) {
      bookingForm.style.display = 'none';
      bookingSuccess.style.display = 'block';
    }
  });

  // Real-time validation clear
  bookingForm.querySelectorAll('input, select, textarea').forEach(field => {
    field.addEventListener('input', () => {
      field.classList.remove('error');
      const group = field.closest('.form-group');
      if (group) group.classList.remove('has-error');
    });
  });
}

/* --- Gallery Lightbox Effect (simple) --- */
document.querySelectorAll('.gallery-item').forEach(item => {
  item.addEventListener('click', () => {
    const img = item.querySelector('img');
    if (!img) return;

    const overlay = document.createElement('div');
    overlay.style.cssText = `
      position: fixed; inset: 0; background: rgba(0,0,0,0.9);
      z-index: 9999; display: flex; align-items: center;
      justify-content: center; cursor: pointer; padding: 2rem;
    `;
    const imgEl = document.createElement('img');
    imgEl.src = img.src;
    imgEl.style.cssText = `
      max-width: 90vw; max-height: 90vh; object-fit: contain;
      border-radius: 12px; box-shadow: 0 20px 80px rgba(0,0,0,0.7);
    `;
    overlay.appendChild(imgEl);
    overlay.addEventListener('click', () => overlay.remove());
    document.body.appendChild(overlay);
  });
});

/* --- Testimonial Slider (auto-cycle on mobile) --- */
let currentTestimonial = 0;
const testimonials = document.querySelectorAll('.testimonial-card');

if (testimonials.length > 0 && window.innerWidth < 640) {
  testimonials.forEach((t, i) => {
    if (i !== 0) t.style.display = 'none';
  });

  setInterval(() => {
    testimonials[currentTestimonial].style.display = 'none';
    currentTestimonial = (currentTestimonial + 1) % testimonials.length;
    testimonials[currentTestimonial].style.display = 'block';
  }, 4000);
}
