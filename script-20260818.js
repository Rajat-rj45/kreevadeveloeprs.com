const header = document.querySelector('.site-header');
const menu = document.querySelector('.site-nav');
const menuToggle = document.querySelector('.menu-toggle');
const overlay = document.querySelector('.menu-overlay');

function syncHeaderHeight() {
  document.documentElement.style.setProperty('--header-height', `${header.offsetHeight}px`);
}

syncHeaderHeight();
window.addEventListener('load', syncHeaderHeight);
new ResizeObserver(syncHeaderHeight).observe(header);

function setMenu(open) {
  menu.classList.toggle('is-open', open);
  menuToggle.classList.toggle('is-open', open);
  overlay.classList.toggle('is-open', open);
  document.body.classList.toggle('menu-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  overlay.setAttribute('aria-hidden', String(!open));
}

menuToggle.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
overlay.addEventListener('click', () => setMenu(false));

menu.addEventListener('click', (event) => {
  if (event.target.closest('a') && window.innerWidth <= 992) setMenu(false);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') setMenu(false);
});

window.addEventListener('resize', () => {
  syncHeaderHeight();
  if (window.innerWidth > 992) setMenu(false);
});

window.addEventListener('scroll', () => {
  header.classList.toggle('has-scrolled', window.scrollY >= 70);
}, { passive: true });

const slides = [...document.querySelectorAll('.hero-slide')];
const dots = [...document.querySelectorAll('.hero-dots button')];
const previousSlide = document.querySelector('.hero-prev');
const nextSlide = document.querySelector('.hero-next');
let activeSlide = 0;
let heroTimer;

function showSlide(index) {
  activeSlide = (index + slides.length) % slides.length;
  slides.forEach((slide, slideIndex) => slide.classList.toggle('is-active', slideIndex === activeSlide));
  dots.forEach((dot, dotIndex) => dot.classList.toggle('is-active', dotIndex === activeSlide));
}

function startHeroTimer() {
  clearInterval(heroTimer);
  heroTimer = setInterval(() => showSlide(activeSlide + 1), 7500);
}

previousSlide.addEventListener('click', () => {
  showSlide(activeSlide - 1);
  startHeroTimer();
});

nextSlide.addEventListener('click', () => {
  showSlide(activeSlide + 1);
  startHeroTimer();
});

dots.forEach((dot, index) => dot.addEventListener('click', () => {
  showSlide(index);
  startHeroTimer();
}));

startHeroTimer();

const overviewText = document.querySelector('.overview-text');
const overviewReadMore = document.querySelector('.overview-read-more');

if (overviewText && overviewReadMore) {
  overviewReadMore.addEventListener('click', () => {
    const expanded = overviewText.classList.toggle('is-expanded');
    overviewReadMore.setAttribute('aria-expanded', String(expanded));
    overviewReadMore.firstChild.textContent = expanded ? 'Read Less ' : 'Read More ';
  });
}

const galleryCards = [...document.querySelectorAll('.gallery-card')];
const defaultGalleryCard = galleryCards.find((card) => card.classList.contains('is-active'));

function activateGalleryCard(activeCard) {
  galleryCards.forEach((card) => card.classList.toggle('is-active', card === activeCard));
}

galleryCards.forEach((card) => {
  card.addEventListener('mouseenter', () => activateGalleryCard(card));
  card.addEventListener('focus', () => activateGalleryCard(card));
  card.addEventListener('click', () => activateGalleryCard(card));
});

document.querySelector('.gallery-strip')?.addEventListener('mouseleave', () => {
  if (defaultGalleryCard) activateGalleryCard(defaultGalleryCard);
});

const paymentStage = document.querySelector('.payment-stage');
const paymentOptions = [...document.querySelectorAll('[data-plan-option]')];
const paymentSegments = [...document.querySelectorAll('[data-plan-segment]')];
const paymentConnectors = [...document.querySelectorAll('[data-plan-connector]')];
const paymentDots = [...document.querySelectorAll('[data-plan-dot]')];
let selectedPaymentPlan = 0;

function activatePaymentPlan(index) {
  paymentStage?.classList.add('has-active');
  paymentOptions.forEach((option, optionIndex) => {
    const active = optionIndex === index;
    option.classList.toggle('is-active', active);
    option.setAttribute('aria-pressed', String(active));
  });
  paymentSegments.forEach((segment, segmentIndex) => {
    segment.classList.toggle('is-active', segmentIndex === index);
  });
  paymentConnectors.forEach((connector, connectorIndex) => connector.classList.toggle('is-active', connectorIndex === index));
  paymentDots.forEach((dot, dotIndex) => dot.classList.toggle('is-active', dotIndex === index));
}

paymentOptions.forEach((option, index) => {
  option.addEventListener('focus', () => activatePaymentPlan(index));
  option.addEventListener('click', () => {
    selectedPaymentPlan = index;
    activatePaymentPlan(index);
  });
});

paymentSegments.forEach((segment, index) => {
  segment.addEventListener('mouseenter', () => activatePaymentPlan(index));
  segment.addEventListener('click', () => {
    selectedPaymentPlan = index;
    activatePaymentPlan(index);
  });
});

paymentStage?.addEventListener('mouseleave', () => activatePaymentPlan(selectedPaymentPlan));
activatePaymentPlan(selectedPaymentPlan);

// Context-aware enquiry popup -------------------------------------------------
const enquiryModal = document.querySelector('#enquiry-modal');
const enquiryDialog = enquiryModal?.querySelector('.enquiry-modal__dialog');
const enquiryTitle = document.querySelector('#enquiry-modal-title');
const enquiryForm = document.querySelector('#enquiry-form');
const enquiryType = document.querySelector('#enquiry-type');
const enquiryPageUrl = document.querySelector('#enquiry-page-url');
const enquirySubmit = document.querySelector('#enquiry-submit');
const enquirySuccess = document.querySelector('#enquiry-success');
const enquirySuccessCopy = document.querySelector('#enquiry-success-copy');
const enquiryTriggers = [...document.querySelectorAll('.js-enquiry-popup')];
let lastEnquiryTrigger = null;
let activeDownload = '';

function getFocusableModalElements() {
  if (!enquiryModal) return [];
  return [...enquiryModal.querySelectorAll('button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')]
    .filter((element) => !element.closest('[hidden]'));
}

function clearEnquiryErrors() {
  enquiryForm?.querySelectorAll('.enquiry-form__field').forEach((field) => field.classList.remove('has-error'));
  enquiryForm?.querySelectorAll('.enquiry-form__error').forEach((error) => { error.textContent = ''; });
}

function setFieldError(input, message) {
  const field = input.closest('.enquiry-form__field');
  const error = enquiryForm?.querySelector(`[data-error-for="${input.id}"]`);
  field?.classList.toggle('has-error', Boolean(message));
  if (error) error.textContent = message;
}

function openEnquiryModal(trigger) {
  if (!enquiryModal || !enquiryForm) return;

  lastEnquiryTrigger = trigger;
  activeDownload = trigger.dataset.download || '';
  enquiryTitle.textContent = trigger.dataset.enquiryTitle || 'Request Kreeva Swaranaya Details';
  enquiryType.value = trigger.dataset.enquiry || 'general';
  enquiryPageUrl.value = window.location.href;
  enquirySubmit.querySelector('span').textContent = trigger.dataset.submitLabel || 'Submit & Get Details';

  enquiryForm.reset();
  enquiryForm.hidden = false;
  enquirySuccess.hidden = true;
  clearEnquiryErrors();

  enquiryModal.classList.add('is-open');
  enquiryModal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');

  window.setTimeout(() => document.querySelector('#enquiry-name')?.focus(), 80);
}

function closeEnquiryModal() {
  if (!enquiryModal) return;
  enquiryModal.classList.remove('is-open');
  enquiryModal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-open');
  clearEnquiryErrors();
  lastEnquiryTrigger?.focus({ preventScroll: true });
}

enquiryTriggers.forEach((trigger) => {
  trigger.addEventListener('click', (event) => {
    event.preventDefault();
    openEnquiryModal(trigger);
  });
});

enquiryModal?.querySelectorAll('[data-modal-close]').forEach((button) => {
  button.addEventListener('click', closeEnquiryModal);
});

document.addEventListener('keydown', (event) => {
  if (!enquiryModal?.classList.contains('is-open')) return;

  if (event.key === 'Escape') {
    event.preventDefault();
    closeEnquiryModal();
    return;
  }

  if (event.key !== 'Tab') return;
  const focusable = getFocusableModalElements();
  if (!focusable.length) return;

  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});

const enquiryPhone = document.querySelector('#enquiry-phone');
enquiryPhone?.addEventListener('input', () => {
  enquiryPhone.value = enquiryPhone.value.replace(/\D/g, '').slice(0, 10);
  if (enquiryPhone.value.length === 10) setFieldError(enquiryPhone, '');
});

['#enquiry-name', '#enquiry-email'].forEach((selector) => {
  document.querySelector(selector)?.addEventListener('input', (event) => setFieldError(event.currentTarget, ''));
});

function downloadRequestedFloorPlan(path) {
  if (!path) return;
  const link = document.createElement('a');
  link.href = path;
  link.download = path.split('/').pop() || 'floor-plan.png';
  document.body.appendChild(link);
  link.click();
  link.remove();
}

enquiryForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearEnquiryErrors();

  const name = document.querySelector('#enquiry-name');
  const phone = document.querySelector('#enquiry-phone');
  const email = document.querySelector('#enquiry-email');
  let valid = true;

  if (name.value.trim().length < 2) {
    setFieldError(name, 'Please enter your full name.');
    valid = false;
  }

  if (!/^[6-9]\d{9}$/.test(phone.value.trim())) {
    setFieldError(phone, 'Enter a valid 10-digit Indian mobile number.');
    valid = false;
  }

  if (email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
    setFieldError(email, 'Enter a valid email address or leave it blank.');
    valid = false;
  }

  if (!valid) {
    enquiryForm.querySelector('.has-error input')?.focus();
    return;
  }

  const submitLabel = enquirySubmit.querySelector('span');
  const originalLabel = submitLabel.textContent;
  enquirySubmit.disabled = true;
  submitLabel.textContent = 'Submitting...';

  // Submit directly to FormSubmit's AJAX endpoint.
  // contact@royalresidencies.com is the receiver address.
  const endpoint = enquiryForm.action;
  const formData = new FormData(enquiryForm);
  formData.set('name', name.value.trim());
  formData.set('phone', `+91${phone.value.trim()}`);
  formData.set('email', email.value.trim());
  formData.set('enquiry_type', enquiryType.value);
  formData.set('page_url', enquiryPageUrl.value);
  formData.set('submitted_at', new Date().toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short'
  }));

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Accept': 'application/json' },
      body: formData
    });

    const result = await response.json().catch(() => ({}));
    if (!response.ok || result.success === false) {
      throw new Error(result.message || 'Unable to submit enquiry. Please try again.');
    }

    enquiryForm.hidden = true;
    enquirySuccess.hidden = false;
    enquirySuccessCopy.textContent = activeDownload
      ? 'Your details have been submitted. The requested floor plan is opening now.'
      : 'Your request has been recorded. Our property advisor will assist you with the requested Kreeva Swaranaya details.';

    if (activeDownload) window.setTimeout(() => downloadRequestedFloorPlan(activeDownload), 300);
    enquirySuccess.querySelector('button')?.focus();
  } catch (error) {
    setFieldError(phone, error?.message || 'Submission could not be completed. Please try again.');
    phone.focus();
  } finally {
    enquirySubmit.disabled = false;
    submitLabel.textContent = originalLabel;
  }
});

// Mobile-only UX enhancements -------------------------------------------------
const mobileMedia = window.matchMedia('(max-width: 576px)');

// Move the overview CTA below imagery only on mobile, restoring its original
// DOM position on larger viewports so desktop remains pixel-identical.
const overviewShellMobile = document.querySelector('.overview-shell');
const overviewCopyMobile = document.querySelector('.overview-copy');
const overviewImagesMobile = document.querySelector('.overview-images');
const overviewBottomMobile = document.querySelector('.overview-bottom');
const overviewBottomPlaceholder = overviewBottomMobile ? document.createComment('overview-bottom-original-position') : null;
if (overviewBottomMobile && overviewBottomPlaceholder) overviewBottomMobile.before(overviewBottomPlaceholder);

function syncMobileOverviewOrder() {
  if (!overviewBottomMobile || !overviewBottomPlaceholder || !overviewImagesMobile || !overviewCopyMobile) return;
  if (mobileMedia.matches) {
    overviewImagesMobile.insertAdjacentElement('afterend', overviewBottomMobile);
    overviewBottomMobile.classList.add('mobile-after-images');
  } else {
    overviewBottomPlaceholder.parentNode?.insertBefore(overviewBottomMobile, overviewBottomPlaceholder.nextSibling);
    overviewBottomMobile.classList.remove('mobile-after-images');
  }
}

// Mobile gallery lightbox: image-only viewer with touch swipe.
const mobileGalleryCards = [...document.querySelectorAll('.gallery-card')];
let mobileGalleryIndex = 0;
let mobileGalleryLightbox = null;
let mobileGalleryImage = null;
let mobileGalleryTouchStartX = 0;
let mobileGalleryTouchStartY = 0;

function ensureMobileGalleryLightbox() {
  if (mobileGalleryLightbox || !mobileGalleryCards.length) return;

  mobileGalleryLightbox = document.createElement('div');
  mobileGalleryLightbox.className = 'mobile-gallery-lightbox mobile-gallery-lightbox--minimal';
  mobileGalleryLightbox.setAttribute('aria-hidden', 'true');
  mobileGalleryLightbox.setAttribute('role', 'dialog');
  mobileGalleryLightbox.setAttribute('aria-label', 'Kreeva Swaranaya gallery');
  mobileGalleryLightbox.innerHTML = `
    <button class="mobile-gallery-lightbox__close" type="button" aria-label="Close gallery">
      <span aria-hidden="true">&times;</span>
    </button>
    <div class="mobile-gallery-lightbox__viewport">
      <img class="mobile-gallery-lightbox__image" alt="Kreeva Swaranaya gallery image" draggable="false">
    </div>`;

  document.body.appendChild(mobileGalleryLightbox);
  mobileGalleryImage = mobileGalleryLightbox.querySelector('.mobile-gallery-lightbox__image');
  const viewport = mobileGalleryLightbox.querySelector('.mobile-gallery-lightbox__viewport');
  const closeButton = mobileGalleryLightbox.querySelector('.mobile-gallery-lightbox__close');

  closeButton?.addEventListener('click', closeMobileGallery);

  viewport.addEventListener('touchstart', (event) => {
    const touch = event.changedTouches[0];
    mobileGalleryTouchStartX = touch.clientX;
    mobileGalleryTouchStartY = touch.clientY;
  }, { passive: true });

  viewport.addEventListener('touchend', (event) => {
    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - mobileGalleryTouchStartX;
    const deltaY = touch.clientY - mobileGalleryTouchStartY;
    if (Math.abs(deltaX) < 42 || Math.abs(deltaX) < Math.abs(deltaY)) return;
    renderMobileGallery(mobileGalleryIndex + (deltaX < 0 ? 1 : -1));
  }, { passive: true });

  // Keep the viewer visually clean: tap the dark area around the image to close.
  viewport.addEventListener('click', (event) => {
    if (event.target === viewport) closeMobileGallery();
  });
}

function renderMobileGallery(index) {
  if (!mobileGalleryCards.length || !mobileGalleryImage) return;
  mobileGalleryIndex = (index + mobileGalleryCards.length) % mobileGalleryCards.length;
  const source = mobileGalleryCards[mobileGalleryIndex].querySelector('img');
  mobileGalleryImage.classList.add('is-changing');
  window.setTimeout(() => {
    mobileGalleryImage.src = source?.currentSrc || source?.src || '';
    mobileGalleryImage.alt = source?.alt || 'Kreeva Swaranaya gallery image';
    mobileGalleryImage.classList.remove('is-changing');
  }, 90);
}

function openMobileGallery(index) {
  if (!mobileMedia.matches) return;
  ensureMobileGalleryLightbox();
  renderMobileGallery(index);
  mobileGalleryLightbox.classList.add('is-open');
  mobileGalleryLightbox.setAttribute('aria-hidden', 'false');
  document.body.classList.add('mobile-lightbox-open');
  window.requestAnimationFrame(() => {
    mobileGalleryLightbox.querySelector('.mobile-gallery-lightbox__close')?.focus({ preventScroll: true });
  });
}

function closeMobileGallery() {
  if (!mobileGalleryLightbox) return;
  mobileGalleryLightbox.classList.remove('is-open');
  mobileGalleryLightbox.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('mobile-lightbox-open');
}

mobileGalleryCards.forEach((card, index) => {
  card.addEventListener('click', (event) => {
    if (!mobileMedia.matches) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    openMobileGallery(index);
  }, true);
});

document.addEventListener('keydown', (event) => {
  if (!mobileGalleryLightbox?.classList.contains('is-open')) return;
  if (event.key === 'Escape') closeMobileGallery();
  if (event.key === 'ArrowLeft') renderMobileGallery(mobileGalleryIndex - 1);
  if (event.key === 'ArrowRight') renderMobileGallery(mobileGalleryIndex + 1);
});

// Mobile amenities: single active card, swipe, arrows and dots.
const mobileAmenityCards = [...document.querySelectorAll('.amenity-card')];
const mobileAmenityDotsWrap = document.querySelector('.amenities-mobile-dots');
const mobileAmenityPrev = document.querySelector('.amenities-mobile-prev');
const mobileAmenityNext = document.querySelector('.amenities-mobile-next');
const mobileAmenitiesGrid = document.querySelector('.amenities-grid');
let mobileAmenityIndex = 0;
let mobileAmenityTouchStartX = 0;

function renderMobileAmenity(index) {
  if (!mobileAmenityCards.length) return;
  mobileAmenityIndex = (index + mobileAmenityCards.length) % mobileAmenityCards.length;
  mobileAmenityCards.forEach((card, cardIndex) => card.classList.toggle('is-mobile-active', mobileMedia.matches && cardIndex === mobileAmenityIndex));
  if (mobileAmenityDotsWrap) {
    [...mobileAmenityDotsWrap.children].forEach((dot, dotIndex) => dot.classList.toggle('is-active', dotIndex === mobileAmenityIndex));
  }
}

if (mobileAmenityDotsWrap) {
  mobileAmenityCards.forEach((_, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'amenities-mobile-dot';
    dot.setAttribute('aria-label', `Show amenity ${index + 1}`);
    dot.addEventListener('click', () => renderMobileAmenity(index));
    mobileAmenityDotsWrap.appendChild(dot);
  });
}
mobileAmenityPrev?.addEventListener('click', () => renderMobileAmenity(mobileAmenityIndex - 1));
mobileAmenityNext?.addEventListener('click', () => renderMobileAmenity(mobileAmenityIndex + 1));
mobileAmenitiesGrid?.addEventListener('touchstart', (event) => { mobileAmenityTouchStartX = event.changedTouches[0].clientX; }, { passive: true });
mobileAmenitiesGrid?.addEventListener('touchend', (event) => {
  if (!mobileMedia.matches) return;
  const delta = event.changedTouches[0].clientX - mobileAmenityTouchStartX;
  if (Math.abs(delta) < 42) return;
  renderMobileAmenity(mobileAmenityIndex + (delta < 0 ? 1 : -1));
}, { passive: true });

function syncMobileEnhancements() {
  syncMobileOverviewOrder();
  if (mobileMedia.matches) {
    renderMobileAmenity(mobileAmenityIndex);
  } else {
    mobileAmenityCards.forEach((card) => card.classList.remove('is-mobile-active'));
    closeMobileGallery();
  }
}

syncMobileEnhancements();
mobileMedia.addEventListener?.('change', syncMobileEnhancements);

// Desktop gallery lightbox: click any gallery image to open a polished full-screen viewer.
const desktopGalleryCards = [...document.querySelectorAll('.gallery-card')];
let desktopGalleryIndex = 0;
let desktopGalleryLightbox = null;
let desktopGalleryImage = null;
let desktopGalleryCounter = null;

function ensureDesktopGalleryLightbox() {
  if (desktopGalleryLightbox || !desktopGalleryCards.length) return;

  desktopGalleryLightbox = document.createElement('div');
  desktopGalleryLightbox.className = 'desktop-gallery-lightbox';
  desktopGalleryLightbox.setAttribute('aria-hidden', 'true');
  desktopGalleryLightbox.setAttribute('role', 'dialog');
  desktopGalleryLightbox.setAttribute('aria-modal', 'true');
  desktopGalleryLightbox.setAttribute('aria-label', 'Kreeva Swaranaya image gallery');
  desktopGalleryLightbox.innerHTML = `
    <div class="desktop-gallery-lightbox__counter" aria-live="polite"></div>
    <button class="desktop-gallery-lightbox__close" type="button" aria-label="Close gallery">×</button>
    <button class="desktop-gallery-lightbox__arrow desktop-gallery-lightbox__arrow--prev" type="button" aria-label="Previous image">‹</button>
    <div class="desktop-gallery-lightbox__stage">
      <img class="desktop-gallery-lightbox__image" alt="Kreeva Swaranaya gallery image" draggable="false">
    </div>
    <button class="desktop-gallery-lightbox__arrow desktop-gallery-lightbox__arrow--next" type="button" aria-label="Next image">›</button>`;

  document.body.appendChild(desktopGalleryLightbox);
  desktopGalleryImage = desktopGalleryLightbox.querySelector('.desktop-gallery-lightbox__image');
  desktopGalleryCounter = desktopGalleryLightbox.querySelector('.desktop-gallery-lightbox__counter');

  desktopGalleryLightbox.querySelector('.desktop-gallery-lightbox__close')?.addEventListener('click', closeDesktopGallery);
  desktopGalleryLightbox.querySelector('.desktop-gallery-lightbox__arrow--prev')?.addEventListener('click', () => renderDesktopGallery(desktopGalleryIndex - 1));
  desktopGalleryLightbox.querySelector('.desktop-gallery-lightbox__arrow--next')?.addEventListener('click', () => renderDesktopGallery(desktopGalleryIndex + 1));

  desktopGalleryLightbox.addEventListener('click', (event) => {
    if (event.target === desktopGalleryLightbox) closeDesktopGallery();
  });
}

function renderDesktopGallery(index) {
  if (!desktopGalleryCards.length || !desktopGalleryImage) return;
  desktopGalleryIndex = (index + desktopGalleryCards.length) % desktopGalleryCards.length;
  const source = desktopGalleryCards[desktopGalleryIndex].querySelector('img');
  desktopGalleryImage.classList.add('is-changing');
  window.setTimeout(() => {
    desktopGalleryImage.src = source?.currentSrc || source?.src || '';
    desktopGalleryImage.alt = source?.alt || 'Kreeva Swaranaya gallery image';
    if (desktopGalleryCounter) desktopGalleryCounter.textContent = `${desktopGalleryIndex + 1} / ${desktopGalleryCards.length}`;
    desktopGalleryImage.classList.remove('is-changing');
  }, 80);
}

function openDesktopGallery(index) {
  if (window.matchMedia('(max-width: 992px)').matches) return;
  ensureDesktopGalleryLightbox();
  renderDesktopGallery(index);
  desktopGalleryLightbox?.classList.add('is-open');
  desktopGalleryLightbox?.setAttribute('aria-hidden', 'false');
  document.body.classList.add('desktop-gallery-open');
  desktopGalleryLightbox?.querySelector('.desktop-gallery-lightbox__close')?.focus({ preventScroll: true });
}

function closeDesktopGallery() {
  if (!desktopGalleryLightbox) return;
  desktopGalleryLightbox.classList.remove('is-open');
  desktopGalleryLightbox.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('desktop-gallery-open');
}

desktopGalleryCards.forEach((card, index) => {
  card.setAttribute('role', 'button');
  card.setAttribute('aria-label', `Open gallery image ${index + 1} of ${desktopGalleryCards.length}`);
  card.addEventListener('click', (event) => {
    if (window.matchMedia('(max-width: 992px)').matches) return;
    event.preventDefault();
    openDesktopGallery(index);
  });
  card.addEventListener('keydown', (event) => {
    if (window.matchMedia('(max-width: 992px)').matches) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openDesktopGallery(index);
    }
  });
});

document.addEventListener('keydown', (event) => {
  if (!desktopGalleryLightbox?.classList.contains('is-open')) return;
  if (event.key === 'Escape') closeDesktopGallery();
  if (event.key === 'ArrowLeft') renderDesktopGallery(desktopGalleryIndex - 1);
  if (event.key === 'ArrowRight') renderDesktopGallery(desktopGalleryIndex + 1);
});

// FAQ accordion ---------------------------------------------------------------
const faqItems = [...document.querySelectorAll('.faq-item')];

faqItems.forEach((item) => {
  const toggle = item.querySelector('.faq-toggle');
  const answer = item.querySelector('.faq-answer');
  if (!toggle || !answer) return;

  toggle.addEventListener('click', () => {
    const willOpen = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(willOpen));
    answer.hidden = !willOpen;
    item.classList.toggle('is-open', willOpen);
  });
});
