(function () {
  'use strict';

  const featureInitializers = new Map();
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  let initialized = false;

  function runWhenIdle(callback, options) {
    if (motionPreference.matches) return;

    const timeout = options && options.timeout ? options.timeout : 1200;
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(callback, { timeout });
    } else {
      window.setTimeout(callback, Math.min(timeout, 800));
    }
  }

  function initializeFeatures() {
    featureInitializers.forEach((initialize, name) => {
      try {
        initialize();
      } catch (error) {
        console.error(`Failed to initialize the ${name} feature:`, error);
      }
    });
  }

  function markReady() {
    document.body.classList.add('app-ready');
    const loader = document.querySelector('.page-loader');
    if (loader) {
      loader.setAttribute('aria-hidden', 'true');
      window.setTimeout(() => loader.remove(), 400);
    }
  }

  function init() {
    if (initialized) return;
    initialized = true;

    app.navigation.init();
    initializeFeatures();
    window.requestAnimationFrame(markReady);
  }

  const app = {
    init,
    animations: {
      get prefersReducedMotion() {
        return motionPreference.matches;
      },
      runWhenIdle
    },
    navigation: {
      init() {
        if (window.Router) window.Router.init();
      },
      navigate(route) {
        if (!window.Router) {
          console.error('Portfolio navigation is unavailable because the router failed to load.');
          return null;
        }
        return window.Router.navigate(route);
      }
    },
    features: {
      register(name, initialize) {
        if (typeof name !== 'string' || !name || typeof initialize !== 'function') {
          throw new TypeError('Feature registration requires a name and initializer function.');
        }
        if (featureInitializers.has(name)) {
          throw new Error(`The ${name} feature has already been registered.`);
        }
        featureInitializers.set(name, initialize);
        if (initialized) {
          try {
            initialize();
          } catch (error) {
            console.error(`Failed to initialize the ${name} feature:`, error);
          }
        }
      }
    }
  };

  window.App = app;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', app.init, { once: true });
  } else {
    app.init();
  }
})();
