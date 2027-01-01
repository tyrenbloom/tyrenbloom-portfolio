import { animate, inView, motionValue } from 'motion';

const entranceEase = 'easeOut';

function animateUp(element: Element, delay: number, offset = 16, duration = 0.62) {
  animate(
    element,
    { opacity: [0, 1], translate: [`0px ${offset}px`, '0px 0px'] },
    {
      delay,
      duration,
      ease: entranceEase
    }
  );
}

function splitHeadingIntoLines(heading: HTMLElement) {
  const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
  const textNodes: Text[] = [];

  while (walker.nextNode()) {
    if (walker.currentNode instanceof Text) textNodes.push(walker.currentNode);
  }

  const words: HTMLElement[] = [];
  const tokens = /\s+|[^\s]+/g;

  textNodes.forEach((textNode) => {
    const fragment = document.createDocumentFragment();

    for (const token of textNode.textContent?.match(tokens) ?? []) {
      if (/^\s+$/.test(token)) {
        fragment.append(document.createTextNode(token));
        continue;
      }

      const word = document.createElement('span');
      const inner = document.createElement('span');
      word.className = 'hero-word';
      inner.className = 'hero-word__inner';
      inner.textContent = token;
      word.append(inner);
      fragment.append(word);
      words.push(inner);
    }

    textNode.replaceWith(fragment);
  });

  const lineTops: number[] = [];
  const lines: HTMLElement[][] = [];

  words.forEach((word) => {
    const top = Math.round(word.getBoundingClientRect().top);
    let lineIndex = lineTops.findIndex((lineTop) => Math.abs(lineTop - top) < 2);

    if (lineIndex === -1) {
      lineIndex = lineTops.length;
      lineTops.push(top);
      lines.push([]);
    }

    lines[lineIndex].push(word);
  });

  return lines;
}

function animateHeroEntrance() {
  const heroCopy = document.querySelector<HTMLElement>('[data-hero-copy]');
  const heroCard = document.querySelector<HTMLElement>('[data-hero-card]');
  if (!heroCopy || !heroCard) return;

  const eyebrow = heroCopy.querySelector('.eyebrow');
  const heading = heroCopy.querySelector<HTMLElement>('h1');
  const intro = heroCopy.querySelector('.hero-intro');
  const actions = heroCopy.querySelectorAll<HTMLElement>('.hero-actions .button');
  const footnote = heroCopy.querySelector('.hero-footnote');

  if (eyebrow) animateUp(eyebrow, 0, 10, 0.48);

  const lines = heading ? splitHeadingIntoLines(heading) : [];
  lines.forEach((line, lineIndex) => {
    line.forEach((word, wordIndex) => {
      animateUp(word, 0.12 + lineIndex * 0.14 + wordIndex * 0.018, 30, 0.7);
    });
  });

  const supportingDelay = 0.5 + lines.length * 0.14;
  if (intro) animateUp(intro, supportingDelay, 14);

  actions.forEach((button, index) => {
    animateUp(button, supportingDelay + 0.14 + index * 0.1, 12, 0.52);
  });

  if (footnote) animateUp(footnote, supportingDelay + 0.36, 10, 0.5);

  animate(
    heroCard,
    {
      opacity: [0, 1],
      translate: ['0px 22px', '0px 0px'],
      '--profile-scale': [0.975, 1]
    },
    {
      delay: 0.2,
      type: 'spring',
      stiffness: 180,
      damping: 24
    }
  );
}

function revealOnScroll() {
  const revealed = new WeakSet<Element>();

  document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((element) => {
    element.style.opacity = '0';

    inView(
      element,
      (target) => {
        if (revealed.has(target)) return;
        revealed.add(target);

        const group = element.closest('.project-grid, .skills-grid');
        const siblings = group?.querySelectorAll('[data-reveal]');
        const index = siblings ? Array.from(siblings).indexOf(element) : 0;

        animateUp(element, index * 0.09, 18, 0.66);
      },
      { amount: 0.12, margin: '0px 0px -8% 0px' }
    );
  });
}

function bindProfileTilt() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const card = document.querySelector<HTMLElement>('[data-hero-card]');
  if (!card) return;

  const tiltX = motionValue(0);
  const tiltY = motionValue(0);
  let tiltXAnimation: { stop: () => void } | undefined;
  let tiltYAnimation: { stop: () => void } | undefined;
  let frame = 0;
  let pointerX = 0;
  let pointerY = 0;

  tiltX.on('change', (value) => card.style.setProperty('--tilt-x', `${value}deg`));
  tiltY.on('change', (value) => card.style.setProperty('--tilt-y', `${value}deg`));

  card.addEventListener('pointermove', (event) => {
    const bounds = card.getBoundingClientRect();
    pointerX = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
    pointerY = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));

    if (frame) return;
    frame = window.requestAnimationFrame(() => {
      frame = 0;
      card.style.setProperty('--pointer-x', `${pointerX * 100}%`);
      card.style.setProperty('--pointer-y', `${pointerY * 100}%`);

      tiltXAnimation?.stop();
      tiltYAnimation?.stop();
      tiltXAnimation = animate(tiltX, (0.5 - pointerY) * 7, {
        type: 'spring',
        stiffness: 240,
        damping: 26
      });
      tiltYAnimation = animate(tiltY, (pointerX - 0.5) * 9, {
        type: 'spring',
        stiffness: 240,
        damping: 26
      });
    });
  });

  card.addEventListener('pointerleave', () => {
    if (frame) window.cancelAnimationFrame(frame);
    frame = 0;
    tiltXAnimation?.stop();
    tiltYAnimation?.stop();
    tiltXAnimation = animate(tiltX, 0, { type: 'spring', stiffness: 240, damping: 26 });
    tiltYAnimation = animate(tiltY, 0, { type: 'spring', stiffness: 240, damping: 26 });
  });
}

function bindMagneticButtons() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  document.querySelectorAll<HTMLElement>('.button').forEach((button) => {
    button.addEventListener('pointermove', (event) => {
      const bounds = button.getBoundingClientRect();
      const x = Math.max(-4, Math.min(4, (event.clientX - bounds.left - bounds.width / 2) * 0.06));
      const y = Math.max(-4, Math.min(4, (event.clientY - bounds.top - bounds.height / 2) * 0.06));
      button.style.setProperty('--magnetic-x', `${x.toFixed(1)}px`);
      button.style.setProperty('--magnetic-y', `${y.toFixed(1)}px`);
    });

    button.addEventListener('pointerleave', () => {
      button.style.setProperty('--magnetic-x', '0px');
      button.style.setProperty('--magnetic-y', '0px');
    });
  });
}

export function initMotionEnhancements(reducedMotion: boolean) {
  if (reducedMotion) return;

  animateHeroEntrance();
  revealOnScroll();
  bindProfileTilt();
  bindMagneticButtons();
}
