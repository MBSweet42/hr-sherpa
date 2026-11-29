(() => {
  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#primary-nav');
  const links = [...document.querySelectorAll('a[href^="#"]')];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  if (toggle && nav) document.documentElement.classList.add('js-nav');

  const closeMenu = ({ returnFocus = false } = {}) => {
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.querySelector('.sr-only').textContent = 'Open navigation';
    nav.classList.remove('is-open');
    if (returnFocus) toggle.focus();
  };

  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const opening = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(opening));
      toggle.querySelector('.sr-only').textContent = opening ? 'Close navigation' : 'Open navigation';
      nav.classList.toggle('is-open', opening);
      if (opening) nav.querySelector('a')?.focus({ preventScroll: true });
    });
    nav.addEventListener('click', event => {
      if (event.target.closest('a')) closeMenu();
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') closeMenu({ returnFocus: true });
    });
    document.addEventListener('click', event => {
      if (toggle.getAttribute('aria-expanded') === 'true' && !nav.contains(event.target) && !toggle.contains(event.target)) closeMenu();
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 700) closeMenu();
    });
  }

  let anchorRequest = 0;
  let cancelAnchor = () => {};
  links.forEach(link => link.addEventListener('click', event => {
    let target;
    try { target = document.querySelector(link.getAttribute('href')); } catch { return; }
    if (!target) return;
    event.preventDefault();
    cancelAnchor();
    const request = ++anchorRequest;
    const smooth = !reducedMotion.matches;
    let finished = false;
    let frame = 0;
    let watchdog = 0;
    const offset = () => (header?.getBoundingClientRect().height || 0) + (window.innerWidth <= 700 ? 12 : 18);
    const finish = () => {
      if (finished || request !== anchorRequest) return;
      finished = true;
      window.removeEventListener('scrollend', finish);
      window.clearTimeout(watchdog);
      window.cancelAnimationFrame(frame);
      const correction = target.getBoundingClientRect().top - offset();
      if (Math.abs(correction) > 2) window.scrollTo({ top: window.scrollY + correction, behavior: 'instant' });
      const hash = link.getAttribute('href');
      if (location.hash !== hash) history.pushState(null, '', hash);
      if (target.matches('section, main, article')) {
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }
    };
    target.scrollIntoView({ behavior: smooth ? 'smooth' : 'instant', block: 'start' });
    if (!smooth || Math.abs(target.getBoundingClientRect().top - offset()) < 3) {
      finish();
      cancelAnchor = () => {};
      return;
    }
    window.addEventListener('scrollend', finish, { once: true });
    watchdog = window.setTimeout(finish, 2200);
    let previousY = window.scrollY;
    let stableFrames = 0;
    const monitorScroll = () => {
      if (finished || request !== anchorRequest) return;
      if (Math.abs(window.scrollY - previousY) < 0.5) stableFrames += 1;
      else stableFrames = 0;
      previousY = window.scrollY;
      if (stableFrames >= 8) finish();
      else frame = window.requestAnimationFrame(monitorScroll);
    };
    frame = window.requestAnimationFrame(monitorScroll);
    cancelAnchor = () => {
      finished = true;
      window.removeEventListener('scrollend', finish);
      window.clearTimeout(watchdog);
      window.cancelAnimationFrame(frame);
    };
  }));

  let ticking = false;
  const updateHeader = () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        header?.classList.toggle('is-compact', window.scrollY > 30);
        ticking = false;
      });
      ticking = true;
    }
  };
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    document.documentElement.classList.add('js-motion');
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -28px 0px' });
    reveals.forEach(item => observer.observe(item));
  }

  const year = document.querySelector('#current-year');
  if (year) year.textContent = String(new Date().getFullYear());

  // Shared by the static preview and the WordPress theme. Only a form marked data-preview-only (the static
  // GitHub preview) is intercepted here; the WordPress form posts normally to its server-side handler.
  const form = document.querySelector('#inquiry-form[data-preview-only]');
  const result = document.querySelector('#form-result');
  const message = document.querySelector('#message');
  const count = document.querySelector('#message-count');
  const reviewButton = form?.querySelector('.submit-button');
  const serviceButtons = [...document.querySelectorAll('[data-service-select]')];
  const servicePanels = [...document.querySelectorAll('.service-detail')];
  const serviceSelector = document.querySelector('.service-selector');
  const serviceRegion = document.querySelector('#service-detail-area');
  const mobileServices = window.matchMedia('(max-width: 700px)');
  let selectedButton = mobileServices.matches ? null : (serviceButtons.find(button => button.getAttribute('aria-pressed') === 'true') || serviceButtons[0]);
  let selectedService = '';

  if (serviceButtons.length && servicePanels.length && serviceSelector && serviceRegion) {
    document.documentElement.classList.add('js-services');
    const renderService = () => {
      const mobile = mobileServices.matches;
      if (!mobile && !selectedButton) selectedButton = serviceButtons[0];
      selectedService = selectedButton?.dataset.serviceValue || '';
      serviceButtons.forEach(option => {
        const selected = option === selectedButton;
        option.classList.toggle('is-selected', selected);
        if (mobile) {
          option.removeAttribute('aria-pressed');
          option.setAttribute('aria-expanded', String(selected));
        } else {
          option.removeAttribute('aria-expanded');
          option.setAttribute('aria-pressed', String(selected));
        }
      });
      servicePanels.forEach(panel => {
        panel.hidden = !selectedButton || panel.id !== selectedButton.getAttribute('aria-controls');
      });
      if (mobile && selectedButton) selectedButton.insertAdjacentElement('afterend', serviceRegion);
      else serviceSelector.insertAdjacentElement('afterend', serviceRegion);
      serviceRegion.hidden = mobile && !selectedButton;
      const activeHeading = servicePanels.find(panel => panel.id === selectedButton?.getAttribute('aria-controls'))?.querySelector('h3');
      serviceRegion.setAttribute('aria-labelledby', activeHeading?.id || 'services-title');
    };
    serviceButtons.forEach(button => button.addEventListener('click', () => {
      selectedButton = mobileServices.matches && selectedButton === button ? null : button;
      renderService();
    }));
    mobileServices.addEventListener('change', renderService);
    renderService();
  }

  document.querySelector('.service-contact-link')?.addEventListener('click', () => {
    const area = document.querySelector('#area');
    if (area && [...area.options].some(option => option.value === selectedService)) area.value = selectedService;
  });

  const siteConfig = window.HRSherpaSiteConfig || {};
  if (siteConfig.businessEmailActive === true && siteConfig.businessEmail) {
    document.querySelectorAll('[data-business-email-slot]').forEach(slot => {
      const link = document.createElement('a');
      link.href = `mailto:${siteConfig.businessEmail}`;
      link.textContent = siteConfig.businessEmail;
      slot.replaceChildren(link);
      slot.hidden = false;
    });
  }

  if (form && reviewButton) {
    reviewButton.disabled = false;
    reviewButton.addEventListener('click', () => form.requestSubmit());
  }

  message?.addEventListener('input', () => {
    if (count) count.textContent = `${message.value.length} / 1200`;
  });
  form?.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    if (form.elements.website.value) return;
    if (result) result.textContent = "Online inquiries aren't available yet. Please try again later.";
  });
})();
