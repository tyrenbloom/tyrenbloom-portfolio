(function () {
  'use strict';

  const gsap = window.gsap;
  const scrollTrigger = window.ScrollTrigger;

  if (!gsap || typeof gsap.registerPlugin !== 'function') {
    console.error('GSAP failed to load. Portfolio motion effects are unavailable.');
    return;
  }

  if (!scrollTrigger) {
    console.error('GSAP ScrollTrigger failed to load. Scroll-based motion effects are unavailable.');
    window.gsap = gsap;
    window.TweenMax = gsap;
    return;
  }

  gsap.registerPlugin(scrollTrigger);
  window.gsap = gsap;
  window.ScrollTrigger = scrollTrigger;
  window.TweenMax = gsap;
})();
