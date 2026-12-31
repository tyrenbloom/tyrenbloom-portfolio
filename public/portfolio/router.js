/**
 * Simple Client-Side Router for Portfolio
 *
 * Features:
 * - Hash-based navigation (#about, #showcase, #playtrace/*)
 * - Automatic section highlighting
 * - History API support (back/forward buttons)
 * - 404 handling for unknown routes
 * - Smooth scrolling with offsets
 * - Keyboard navigation
 */

const Router = (() => {
  // Known routes and their corresponding sections
  const routes = {
    '': 'top',
    'about': 'about',
    'showcase': 'showcase',
    'education': 'education',
    'certifications': 'certifications',
    'skills': 'skills',
    'resume': 'resume',
    'contact': 'contact',
    'playtrace': 'playtrace-overview',
    'playtrace/overview': 'playtrace-overview',
    'playtrace/library': 'playtrace-library',
    'playtrace/library': 'playtrace-library',
    'playtrace/gamedetails': 'playtrace-gamedetails',
    'playtrace/achievements': 'playtrace-achievements',
  };

  // Section identifiers to search for
  const sectionIds = {
    top: '#top',
    about: '#about',
    showcase: '#showcase',
    education: '#education',
    certifications: '#certifications',
    skills: '#skills',
    resume: '#resume',
    contact: '#contact',
    'playtrace-overview': '#playtrace-overview',
    'playtrace-library': '#playtrace-library',
    'playtrace-gamedetails': '#playtrace-gamedetails',
    'playtrace-achievements': '#playtrace-achievements',
  };

  let currentHash = '';
  let scrollPositions = {};
  let activeSection = null;
  let initialized = false;

  // Initialize router
  function init() {
    if (initialized) return;
    initialized = true;

    // Handle browser back/forward buttons
    window.addEventListener('popstate', onHistoryChange);
    // Handle hash changes
    window.addEventListener('hashchange', onHashChange);
    // Initial route
    handleRoute(hashToArray(window.location.hash));
    // Setup keyboard navigation
    setupKeyboardNavigation();
    // Setup scroll-triggered nav highlighting
    setupScrollSpy();
  }

  // Parse hash into [module, feature] parts
  function hashToArray(hash) {
    if (!hash || hash === '' || hash === '#') return [''];

    const parts = hash.replace('#', '').split('/');
    return parts[0] ? parts[0].split('-') : [''];
  }

  // Get route key from current hash
  function getRouteKey(modules) {
    const main = modules[0] || '';
    const feature = modules.slice(1).join('-');
    return feature ? `${main}/${feature}` : main;
  }

  // Find section ID for current route
  function getSectionId(routeKey) {
    return routes[routeKey];
  }

  // Navigate to a route
  function navigate(route, pushToHistory = true) {
    if (!route) route = '';

    const routeKey = getRouteKey(hashToArray(route || currentHash));
    const sectionId = getSectionId(routeKey);

    if (sectionId) {
      const section = document.querySelector(sectionId);

      if (!pushToHistory) {
        // Update URL without pushing to history (for navigation)
        if (window.history.replaceState) {
          window.history.replaceState(null, '', '#' + (route === 'top' ? '' : route));
        }
      } else if (window.history.pushState) {
        // Push to history stack
        if (route === 'top') {
          window.history.pushState(null, document.title + ' - Home', '#');
        } else {
          window.history.pushState(null, document.title + ' - ' + routeKey, '#' + route);
        }
      }

      // Save scroll position before navigating
      if (currentHash && scrollPositions[currentHash]) {
        scrollPositions[currentHash] = window.pageYOffset;
      }

      // Navigate to section
      handleSectionNavigation(section);
      currentHash = route === 'top' ? '' : route;

      return section;
    } else {
      // 404 - unknown route
      console.warn(`Unknown route: ${route}`);
      return null;
    }
  }

  // Handle navigation to a section
  function handleSectionNavigation(section) {
    if (!section) return;

    // Smooth scroll to section
    const offset = 80; // Account for header height
    const elementPosition = section.getBoundingClientRect().top;
    const offsetPosition = elementPosition + window.pageYOffset - offset;

    window.scrollTo({
      top: offsetPosition,
      behavior: 'smooth'
    });

    // Ensure section is visible
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // Initialize ScrollSpy for section highlighting
  function setupScrollSpy() {
    const intersects = () => {
      const sections = Object.values(sectionIds)
        .filter(id => id)
        .map(id => document.querySelector(id))
        .filter(el => el && el.offsetParent !== null);

      if (sections.length === 0) return;

      let current = '';
      const scrollY = window.scrollY;

      for (const id of Object.keys(sectionIds)) {
        const section = document.querySelector(sectionIds[id]);
        if (section && section.offsetTop - offset <= scrollY) {
          current = id < 10 ? '#' + id : ''; // Simplified logic
        }
      }

      if (current && current !== currentHash) {
        updateActiveNavLink(current);
      }
    };

    const offset = 150; // Offset for scroll spy
    window.addEventListener('scroll', () => {
      requestAnimationFrame(intersects);
    });
  }

  // Update active navigation link
  function updateActiveNavLink(hash) {
    if (!hash) return;
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === hash);
    });
  }

  // Setup keyboard navigation
  function setupKeyboardNavigation() {
    document.addEventListener('keydown', (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;

      const sections = Object.values(sectionIds)
        .filter(id => id && /^#[a-z\d-]+$/.test(id))
        .map(id => document.querySelector(id))
        .filter(el => el && el.offsetParent !== null);

      if (sections.length === 0) return;

      let currentIndex = sections.findIndex(section =>
        section.contains(document.activeElement)
      );

      // Find which section is currently in view
      const scrollY = window.scrollY;
      sections.sort((a, b) => a.offsetTop - b.offsetTop);
      currentIndex = sections.findIndex(section => {
        const rect = section.getBoundingClientRect();
        return rect.top <= offset && rect.bottom >= offset;
      });

      if ( currentIndex === -1 ) {
        currentIndex = 0; // Default to first section
      }

      // Handle arrow keys
      if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && e.target.tagName === 'BODY') {
        e.preventDefault();
        const direction = e.key === 'ArrowUp' ? -1 : 1;

        let newIndex = currentIndex + direction;
        if (newIndex < 0) newIndex = 0;
        if (newIndex >= sections.length) newIndex = sections.length - 1;

        const targetSection = sections[newIndex];
        const offset = 150;
        targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });

        // Update nav links
        updateActiveNavLink(sectionIds[newIndex < 10 ? '#' + newIndex : '']);
      }
    });
  }

  // Handle hash change event
  function onHashChange() {
    const [module, feature] = hashToArray(window.location.hash);
    const routeKey = getRouteKey([module, feature]);
    const sectionId = getSectionId(routeKey);

    handleHashChanged(routeKey, sectionId);
  }

  // Handle history change (back/forward buttons)
  function onHistoryChange() {
    const [module, feature] = hashToArray(window.location.hash);
    const routeKey = getRouteKey([module, feature]);
    const sectionId = getSectionId(routeKey);

    handleHashChanged(routeKey, sectionId);
  }

  // Handle hash change logic
  function handleHashChanged(routeKey, sectionId) {
    if (/^#project\/[^/]+\/?$/.test(window.location.hash)) return;

    currentHash = routeKey === '' ? '' : routeKey;

    if (sectionId) {
      const section = document.querySelector(sectionId);

      // Show all timed-out sections (for navigation)
      document.querySelectorAll('#main > section').forEach(section => {
        if (section.id && section.id.includes('playtrace')) {
          section.hidden = false;
        }
      });

      // Handle section-specific logic for Playtrace
      if (sectionId === '#playtrace-overview') {
        // Load game details if URL has query param
        const urlParams = new URLSearchParams(window.location.hash.split('?')[1]);
        const game = urlParams.get('game');
        if (game === 'naraka' || game === 'deadlock') {
          loadGameDetails(game);
        }
      }

      // Restore scroll position if available
      if (scrollPositions[currentHash]) {
        setTimeout(() => {
          window.scrollTo({
            top: scrollPositions[currentHash],
            behavior: 'smooth'
          });
        }, 100);
      }

      handleSectionNavigation(section);
      updateActiveNavLink(sectionId);

      // Scroll to top if it's a short page
      if (!section) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }

      return true;
    } else {
      // 404 - serve home or show not found
      console.warn(`404 - Route not found: ${currentHash}`);
      const notFoundSection = document.querySelector('#section-not-found') || document.querySelector('#playtrace-overview');
      if (notFoundSection) {
        handleSectionNavigation(notFoundSection);
      } else {
        navigate('', false);
      }
      return false;
    }
  }

  // Handle initial route load
  function handleRoute([module, feature]) {
    if (/^#project\/[^/]+\/?$/.test(window.location.hash)) return;

    const routeKey = getRouteKey([module, feature]);
    const sectionId = getSectionId(routeKey);

    if (sectionId) {
      const section = document.querySelector(sectionId);

      // Show all timed-out sections (for initial page load)
      document.querySelectorAll('#main > section').forEach(section => {
        if (section.id && section.id.includes('playtrace') || section.id === 'project-detail') {
          section.hidden = false;
        }
      });

      if (section) {
        // Save initial scroll position
        scrollPositions[currentHash = routeKey === '' ? '' : routeKey] = window.pageYOffset;

        handleSectionNavigation(section);
        updateActiveNavLink(sectionId);
        initialized = true;

        // Load default game details if on Playtrace overview
        if (sectionId === '#playtrace-overview') {
          const urlParams = new URLSearchParams(window.location.hash.split('?')[1]);
          const game = urlParams.get('game');
          if (game) {
            loadGameDetails(game);
          }
        }
        return;
      }
    }

    // Default to home page
    handleRoute(['', '']);
  }

  // Load game details dynamically for Playtrace
  function loadGameDetails(game) {
    const gameDetails = document.querySelector('#playtrace-gamedetails');
    if (!gameDetails) return;

    const gameTitle = game === 'naraka' ? 'NARAKA: BLADEPOINT' : 'Deadlock';
    const gameHours = game === 'naraka' ? '4,140.5' : '734.3';
    const gameCover = game === 'naraka' ? '../assets/steam-naraka-cover.jpg' : '../assets/steam-deadlock-cover.jpg';

    gameDetails.innerHTML = `
      <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 24px;">
        <a href="#playtrace-overview" class="nav-link" style="font-size: 12px;">&larr; Back to overview</a>
      </div>
      <header style="margin-bottom: 32px; display: flex; align-items: flex-end; gap: 24px; flex-wrap: wrap;">
        <img src="${gameCover}" alt="${gameTitle} cover" style="width: 140px; height: 90px; object-fit: cover; border-radius: 8px; background: var(--surface); border: 1px solid var(--line); margin-bottom: 0;">
        <div>
          <h1 style="font-size: 36px; font-weight: 700; margin: 0;">${gameTitle}</h1>
          <p style="color: var(--ink-soft); font-size: 16px; margin-top: 8px; display: flex; align-items: center; gap: 12px;">
            <span style="background: rgba(116, 255, 237, 0.15); color: var(--aqua); padding: 4px 12px; border-radius: 4px; font-size: 13px; font-weight: 600;">${game === 'naraka' ? '97.5%' : 'Achievement data'} Complete</span>
            <span>${gameHours} Hours Played</span>
          </p>
        </div>
      </header>
      <div style="background: var(--surface); border: 1px solid var(--line); border-radius: 12px; padding: 32px; margin-bottom: 32px;">
        <h3 style="font-size: 18px; font-weight: 600; margin-bottom: 16px;">Achievements</h3>
        <div style="display: flex; align-items: center; gap: 24px; margin-bottom: 16px;">
          <div style="width: 100px; height: 100px; border-radius: 50%; border: 4px solid ${game === 'naraka' ? 'var(--aqua)' : 'var(--muted)'}; display: flex; align-items: center; justify-content: center;">
            <span style="font-size: 24px; font-weight: 700; color: var(--ink);">${game === 'naraka' ? '97.5%' : '—'}</span>
          </div>
          <div>
            <p style="color: var(--ink-soft); font-size: 12px; font-family: var(--font-mono); text-transform: uppercase; margin-bottom: 4px;">Total Achievements</p>
            <p style="font-size: 24px; font-weight: 600; margin: 0; color: var(--ink);">${game === 'naraka' ? '39 of 40' : 'Not available'}</p>
          </div>
        </div>
        ${game === 'naraka' ? `
        <progress max="40" value="39" style="width: 100%; height: 12px; color: var(--aqua);"></progress>
        ` : ''}
      </div>
      <div style="background: var(--surface); border: 1px solid var(--line); border-radius: 12px; padding: 24px;">
        <h3 style="font-size: 18px; font-weight: 600; margin-bottom: 16px;">Game Statistics</h3>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px;">
          <div>
            <p style="color: var(--ink-soft); font-size: 12px; font-family: var(--font-mono); text-transform: uppercase; margin-bottom: 8px;">Playtime</p>
            <p style="font-size: 24px; font-weight: 700; margin: 0;">${gameHours} Hours</p>
          </div>
          <div>
            <p style="color: var(--ink-soft); font-size: 12px; font-family: var(--font-mono); text-transform: uppercase; margin-bottom: 8px;">Last Played</p>
            <p style="font-size: 16px; font-weight: 600; margin: 0; color: var(--ink);">${game === 'naraka' ? 'Nov 2, 2026' : 'Nov 6, 2026'}</p>
          </div>
          <div>
            <p style="color: var(--ink-soft); font-size: 12px; font-family: var(--font-mono); text-transform: uppercase; margin-bottom: 8px;">Library Status</p>
            <p style="font-size: 16px; font-weight: 600; margin: 0; color: var(--ink);">${game === 'naraka' ? 'Connected' : 'Not connected'}</p>
          </div>
        </div>
      </div>
      <div style="margin-top: 32px; display: flex; gap: 12px;">
        ${game === 'naraka' ? `
        <a href="https://steamcommunity.com/profiles/76561198334430826/achievements/1203220" target="_blank" rel="noopener noreferrer" class="button button-primary">View on Steam</a>
        ` : ''}
        <a href="#playtrace-library" class="button button-secondary">View Library</a>
      </div>
    `;
  }

  // Public API
  return {
    init,
    navigate,
    getRoute: () => currentHash,
    loadGameDetails,
  };
})();

window.Router = Router;

// Export for module usage if needed
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Router;
}
