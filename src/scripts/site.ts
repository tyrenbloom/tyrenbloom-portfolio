import { initMotionEnhancements } from './animations';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const menuToggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
const siteNav = document.querySelector<HTMLElement>('[data-site-nav]');

function closeMenu() {
  if (!menuToggle || !siteNav) return;
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open navigation');
  siteNav.classList.remove('is-open');
}

if (menuToggle && siteNav) {
  menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
    siteNav.classList.toggle('is-open', !isOpen);
  });

  siteNav.querySelectorAll<HTMLAnchorElement>('a').forEach((link) => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      menuToggle.focus();
    }
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 760) closeMenu();
  });
}

document.querySelectorAll<HTMLButtonElement>('[data-certificate-trigger]').forEach((trigger) => {
  const dialogId = trigger.getAttribute('aria-controls');
  const dialog = dialogId ? document.getElementById(dialogId) : null;
  if (!(dialog instanceof HTMLDialogElement)) return;

  trigger.addEventListener('click', () => dialog.showModal());
  dialog.querySelector('[data-dialog-close]')?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') dialog.close();
  });
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
});

const year = String(new Date().getFullYear());
document.querySelectorAll<HTMLElement>('[data-current-year]').forEach((node) => {
  node.textContent = year;
});

const progressBar = document.querySelector<HTMLElement>('.scroll-progress');
const siteHeader = document.querySelector<HTMLElement>('.site-header');
const scrollOrbit = document.querySelector<HTMLButtonElement>('[data-scroll-orbit]');
const scrollOrbitProgress = document.querySelector<SVGCircleElement>('.scroll-orbit__progress');
if (progressBar) {
  const updateProgress = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? Math.max(0, Math.min(1, window.scrollY / scrollable)) : 0;
    const atBottom = scrollable > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;

    progressBar.style.transform = `scaleX(${progress})`;
    siteHeader?.classList.toggle('is-scrolled', window.scrollY > 16);

    if (scrollOrbit && scrollOrbitProgress) {
      scrollOrbitProgress.style.strokeDashoffset = String((1 - progress) * 100);
      scrollOrbit.classList.toggle('is-visible', window.scrollY > 48);
      scrollOrbit.classList.toggle('is-complete', atBottom);
      scrollOrbit.disabled = !atBottom;
      scrollOrbit.setAttribute('aria-label', atBottom ? 'Back to top' : `Scroll progress ${Math.round(progress * 100)} percent`);
    }
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);
  updateProgress();
}

scrollOrbit?.addEventListener('click', () => {
  if (scrollOrbit.disabled) return;
  window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
});

const observedSections = document.querySelectorAll<HTMLElement>('main section[id]');
if ('IntersectionObserver' in window) {
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting || !(entry.target instanceof HTMLElement)) return;
      document.querySelectorAll<HTMLAnchorElement>('.site-nav a').forEach((link) => {
        const active = link.hash === `#${entry.target.id}`;
        link.classList.toggle('is-active', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-25% 0px -65% 0px', threshold: 0 });
  observedSections.forEach((section) => sectionObserver.observe(section));
}

initMotionEnhancements(reducedMotion.matches);
