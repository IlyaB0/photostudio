(() => {
  'use strict';

  // ==========================================
  // LIGHTFRAME — PHOTO STUDIO WEBSITE
  // Main JavaScript
  // ==========================================

  const reduceMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;


  // ==========================================
  // 1. MOBILE NAVIGATION
  // ==========================================

  const menuToggle = document.querySelector('.menu-toggle');
  const navLinks = document.querySelector('.nav-links');

  if (menuToggle && navLinks) {

    menuToggle.addEventListener('click', () => {

      const isOpen =
        menuToggle.getAttribute('aria-expanded') === 'true';

      menuToggle.setAttribute(
        'aria-expanded',
        String(!isOpen)
      );

      menuToggle.setAttribute(
        'aria-label',
        isOpen ? 'Открыть меню' : 'Закрыть меню'
      );

      navLinks.classList.toggle('is-open', !isOpen);

    });


    // Close menu after clicking a navigation link

    navLinks.querySelectorAll('a').forEach((link) => {

      link.addEventListener('click', () => {

        menuToggle.setAttribute('aria-expanded', 'false');

        menuToggle.setAttribute(
          'aria-label',
          'Открыть меню'
        );

        navLinks.classList.remove('is-open');

      });

    });


    // Close menu with Escape

    document.addEventListener('keydown', (event) => {

      if (event.key === 'Escape') {

        menuToggle.setAttribute('aria-expanded', 'false');

        menuToggle.setAttribute(
          'aria-label',
          'Открыть меню'
        );

        navLinks.classList.remove('is-open');

      }

    });

  }



  // ==========================================
  // 2. SCROLL REVEAL ANIMATIONS
  // ==========================================

  const revealItems = document.querySelectorAll(
    'main .reveal'
  );

  if (
    'IntersectionObserver' in window &&
    !reduceMotion
  ) {

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {

        entries.forEach((entry) => {

          if (entry.isIntersecting) {

            entry.target.classList.add('is-visible');

            observer.unobserve(entry.target);

          }

        });

      },
      {
        threshold: 0.13,
        rootMargin: '0px 0px -35px 0px'
      }
    );

    revealItems.forEach((item) => {
      revealObserver.observe(item);
    });

  } else {

    revealItems.forEach((item) => {
      item.classList.add('is-visible');
    });

  }



  // ==========================================
  // 3. HERO PARALLAX EFFECT
  // ==========================================

  const heroImage = document.querySelector('.hero-image');

  if (heroImage && !reduceMotion) {

    let ticking = false;

    window.addEventListener(
      'scroll',
      () => {

        if (ticking) return;

        ticking = true;

        window.requestAnimationFrame(() => {

          const offset = Math.min(
            window.scrollY * 0.16,
            85
          );

          heroImage.style.transform =
            `translate3d(0, ${offset}px, 0) scale(1.035)`;

          ticking = false;

        });

      },
      { passive: true }
    );

  }



  // ==========================================
  // 4. PORTFOLIO FILTERS
  // ==========================================

  const filterButtons = [
    ...document.querySelectorAll('.filter-btn')
  ];

  const workCards = [
    ...document.querySelectorAll('.work-card')
  ];

  const portfolioGrid = document.querySelector(
    '.portfolio-grid'
  );

  filterButtons.forEach((button) => {

    button.addEventListener('click', () => {

      const filter = button.dataset.filter;

      // Update active button

      filterButtons.forEach((item) => {

        const active = item === button;

        item.classList.toggle(
          'is-active',
          active
        );

        item.setAttribute(
          'aria-pressed',
          String(active)
        );

      });


      // Filter gallery images

      workCards.forEach((card) => {

        const show =
          filter === 'all' ||
          card.dataset.category === filter;

        card.classList.toggle(
          'is-hidden',
          !show
        );

        card.setAttribute(
          'tabindex',
          show ? '0' : '-1'
        );

      });


      // Adjust gallery layout when filtering

      if (portfolioGrid) {

        portfolioGrid.classList.toggle(
          'is-filtered',
          filter !== 'all'
        );

      }

    });

  });



  // ==========================================
  // 5. PORTFOLIO LIGHTBOX
  // ==========================================

  const lightbox = document.querySelector('.lightbox');

  const lightboxImage = document.querySelector(
    '.lightbox-image'
  );

  const lightboxTitle = document.querySelector(
    '.lightbox-title'
  );

  const lightboxSubtitle = document.querySelector(
    '.lightbox-subtitle'
  );

  const lightboxCount = document.querySelector(
    '.lightbox-count'
  );

  const closeButton = document.querySelector(
    '.lightbox-close'
  );

  const previousButton = document.querySelector(
    '.lightbox-prev'
  );

  const nextButton = document.querySelector(
    '.lightbox-next'
  );


  let activeCards = [];

  let currentIndex = 0;

  let lastFocusedElement = null;


  // Get only visible portfolio images

  const visibleCards = () => {

    return workCards.filter((card) => {

      return !card.classList.contains('is-hidden');

    });

  };


  // Display current image

  const renderLightboxImage = () => {

    const card = activeCards[currentIndex];

    if (!card || !lightboxImage) return;

    lightboxImage.classList.remove('is-loaded');

    const image = card.querySelector('img');

    lightboxImage.src =
      card.dataset.full || image.src;

    lightboxImage.alt = image.alt;

    if (lightboxTitle) {

      lightboxTitle.textContent =
        card.dataset.title || '';

    }

    if (lightboxSubtitle) {

      lightboxSubtitle.textContent =
        card.dataset.subtitle || '';

    }

    if (lightboxCount) {

      lightboxCount.textContent =
        `${String(currentIndex + 1).padStart(2, '0')} / ${String(activeCards.length).padStart(2, '0')}`;

    }

  };


  // Open lightbox

  const openLightbox = (card) => {

    if (!lightbox || !lightboxImage) return;

    activeCards = visibleCards();

    currentIndex = activeCards.indexOf(card);

    if (currentIndex < 0) return;

    lastFocusedElement = document.activeElement;

    lightbox.classList.add('is-open');

    lightbox.setAttribute(
      'aria-hidden',
      'false'
    );

    document.body.classList.add('is-locked');

    renderLightboxImage();

    if (closeButton) {
      closeButton.focus();
    }

  };


  // Close lightbox

  const closeLightbox = () => {

    if (!lightbox) return;

    lightbox.classList.remove('is-open');

    lightbox.setAttribute(
      'aria-hidden',
      'true'
    );

    document.body.classList.remove('is-locked');

    if (lightboxImage) {
      lightboxImage.removeAttribute('src');
    }

    if (
      lastFocusedElement &&
      typeof lastFocusedElement.focus === 'function'
    ) {

      lastFocusedElement.focus();

    }

  };


  // Navigate between images

  const moveLightbox = (direction) => {

    if (!activeCards.length) return;

    currentIndex =
      (
        currentIndex +
        direction +
        activeCards.length
      ) % activeCards.length;

    renderLightboxImage();

  };


  // Lightbox image loaded

  if (lightboxImage) {

    lightboxImage.addEventListener('load', () => {

      lightboxImage.classList.add('is-loaded');

    });

  }


  // Open image by clicking portfolio card

  workCards.forEach((card) => {

    card.addEventListener('click', () => {

      openLightbox(card);

    });

  });


  // Lightbox buttons

  if (closeButton) {

    closeButton.addEventListener(
      'click',
      closeLightbox
    );

  }

  if (previousButton) {

    previousButton.addEventListener(
      'click',
      () => moveLightbox(-1)
    );

  }

  if (nextButton) {

    nextButton.addEventListener(
      'click',
      () => moveLightbox(1)
    );

  }


  // Close by clicking outside image

  if (lightbox) {

    lightbox.addEventListener('click', (event) => {

      if (event.target === lightbox) {

        closeLightbox();

      }

    });

  }


  // Keyboard navigation

  document.addEventListener('keydown', (event) => {

    if (
      !lightbox ||
      !lightbox.classList.contains('is-open')
    ) {
      return;
    }

    if (event.key === 'Escape') {

      closeLightbox();

    }

    if (event.key === 'ArrowLeft') {

      moveLightbox(-1);

    }

    if (event.key === 'ArrowRight') {

      moveLightbox(1);

    }

  });



  // ==========================================
  // 6. BOOKING DATE VALIDATION
  // ==========================================

  const dateInput = document.querySelector(
    '#shoot-date'
  );

  if (dateInput) {

    const today = new Date();

    const localDate = new Date(
      today.getTime() -
      today.getTimezoneOffset() * 60000
    )
      .toISOString()
      .slice(0, 10);

    // Prevent booking dates in the past

    dateInput.min = localDate;

  }



  // ==========================================
  // 7. BOOKING FORM
  // ==========================================

  const form = document.querySelector(
    '#booking-form'
  );

  const formError = document.querySelector(
    '#form-error'
  );

  const formSuccess = document.querySelector(
    '#form-success'
  );


  // IMPORTANT:
  // Replace this address with your real email.

  const CONTACT_EMAIL = 'studio@example.com';


  // Field error handler

  const setFieldError = (field, message) => {

    const wrapper = field.closest('.field');

    if (!wrapper) return;

    wrapper.classList.toggle(
      'has-error',
      Boolean(message)
    );

    const error = wrapper.querySelector(
      '.field-error'
    );

    if (error) {

      error.textContent = message || '';

    }

  };


  if (form) {

    // Remove errors when user starts editing fields

    form
      .querySelectorAll('input, select, textarea')
      .forEach((field) => {

        field.addEventListener('input', () => {

          setFieldError(field, '');

        });

        field.addEventListener('change', () => {

          setFieldError(field, '');

        });

      });


    // Form submission

    form.addEventListener('submit', (event) => {

      event.preventDefault();

      if (formError) {
        formError.textContent = '';
      }

      if (formSuccess) {
        formSuccess.textContent = '';
      }


      // Get form fields

      const name = form.elements.name;

      const contact = form.elements.contact;

      const session = form.elements.session;

      const consent = form.elements.consent;

      let valid = true;


      // Validate name

      if (name.value.trim().length < 2) {

        setFieldError(
          name,
          'Укажите имя (не менее 2 символов).'
        );

        valid = false;

      }


      // Validate phone or email

      const contactValue = contact.value.trim();

      const looksLikeEmail =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
          contactValue
        );

      const looksLikePhone =
        /^[+\d][\d\s()\-]{5,}$/.test(
          contactValue
        );

      if (!looksLikeEmail && !looksLikePhone) {

        setFieldError(
          contact,
          'Введите корректный телефон или e-mail.'
        );

        valid = false;

      }


      // Validate session type

      if (!session.value) {

        setFieldError(
          session,
          'Выберите тип фотосессии.'
        );

        valid = false;

      }


      // Validate personal data consent

      if (!consent.checked) {

        if (formError) {

          formError.textContent =
            'Для отправки заявки необходимо согласие на обработку персональных данных.';

        }

        valid = false;

      }


      // Validate date

      if (
        dateInput &&
        dateInput.value &&
        dateInput.value < dateInput.min
      ) {

        setFieldError(
          dateInput,
          'Выберите сегодняшнюю или будущую дату.'
        );

        valid = false;

      }


      // Stop submission if validation failed

      if (!valid) {

        const firstInvalid = form.querySelector(
          '.has-error input, .has-error select, .consent input:not(:checked)'
        );

        if (firstInvalid) {

          firstInvalid.focus();

        }

        return;

      }


      // Collect form data

      const data = new FormData(form);

      const dateValue =
        data.get('date') || 'Пока не определена';

      const message =
        data.get('message') || 'Не указано';


      // Prepare email

      const subject = encodeURIComponent(
        'Заявка на фотосессию — LIGHTFRAME'
      );

      const body = encodeURIComponent(

        `Новая заявка на фотосессию

Имя: ${data.get('name')}

Контакт: ${data.get('contact')}

Дата съёмки: ${dateValue}

Тип фотосессии: ${data.get('session')}

Комментарий: ${message}

Источник: сайт LIGHTFRAME`

      );


      // Show success message

      if (formSuccess) {

        formSuccess.textContent =
          'Заявка подготовлена. Откроется почтовое приложение — проверьте письмо и нажмите «Отправить».';

      }


      // Open email application

      window.location.href =
        `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;

    });

  }



  // ==========================================
  // 8. DYNAMIC COPYRIGHT YEAR
  // ==========================================

  const yearNode = document.querySelector(
    '#current-year'
  );

  if (yearNode) {

    yearNode.textContent = String(
      new Date().getFullYear()
    );

  }


  // ==========================================
  // LIGHTFRAME INITIALIZATION COMPLETE
  // ==========================================

  console.log(
    'LIGHTFRAME Studio — website initialized successfully.'
  );

})();