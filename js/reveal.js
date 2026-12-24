import { calm } from './utils.js';

let effects = {
  rise: `.section-head > :not(h2), .section-more, .expertise-head > .eyebrow, .expertise-card,
    .timeline li, .network, .network dl > div, .facts > div, .duties li, .service-value,
    .service-case, .flow figcaption, .case-card, .offices > .office`,
  'from-left': '.why > div:first-child, .intro-text, .service-head, .service-includes, .footer-brand',
  'from-right': '.why > .why-text, .service-text, .footer-links',
  zoom: `.offers, .expertise-map, .clients li, .affiliates li, .principles li, .flow-map,
    .intro-offices, .contact`,
  wipe: '.intro-photo, .principles-head, .service-photo, .case > img',
};

// "500+", "Über 60 %" etc, only the number moves
function countUp(el) {
  let text = el.textContent;
  let total = parseInt(text.match(/\d+/)[0], 10);
  let start;

  let tick = (now) => {
    start ??= now;
    let done = Math.min((now - start) / 2000, 1);
    let eased = 1 - (1 - done) ** 3;

    el.textContent = done < 1 ? text.replace(/\d+/, Math.round(total * eased)) : text;
    if (done < 1) requestAnimationFrame(tick);
  };

  requestAnimationFrame(tick);
}

function splitWords(heading) {
  let lines = heading.querySelectorAll('.line');
  let count = 0;

  (lines.length ? lines : [heading]).forEach((line) => {
    let words = line.textContent.trim().split(/\s+/).map((text) => {
      let word = document.createElement('span');
      word.className = 'word';
      word.textContent = text;
      word.style.setProperty('--word', count++);
      return word;
    });

    line.replaceChildren(...words.flatMap((word, i) => (i ? [' ', word] : [word])));
  });
  heading.classList.add('words');
}

export default function initReveal() {
  if (calm) return;

  // big top margin so fast scrolling never skips anything
  let observer = new IntersectionObserver((entries) => {
    let shown = 0;

    entries.filter((entry) => entry.isIntersecting).forEach(({ target, boundingClientRect }) => {
      let { classList } = target;

      if (classList.contains('reveal') && !classList.contains('wipe') && boundingClientRect.bottom > 0) {
        target.style.animationDelay = `${Math.min(shown++, 5) * 130}ms`;
      }
      classList.add('is-visible');
      if (target.parentNode.tagName === 'DL') countUp(target.querySelector('dd'));
      observer.unobserve(target);
    });
  }, { rootMargin: '99999px 0px -15% 0px' });

  Object.entries(effects).forEach(([name, selector]) => {
    document.querySelectorAll(selector).forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.85) return;
      el.classList.add('reveal', name);
      observer.observe(el);
    });
  });

  document.querySelectorAll('.hero h1, main h2').forEach((heading) => {
    splitWords(heading);
    observer.observe(heading);
  });

  // drop the classes afterwards, otherwise they block the hover styles
  document.addEventListener('animationend', ({ target, animationName }) => {
    if (!target.classList.contains('reveal') || !effects[animationName]) return;
    target.classList.remove('reveal', animationName);
    target.style.animationDelay = '';
  });
}
