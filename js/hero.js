import { calm, perFrame } from './utils.js';

export default function initHero() {
  let title = document.querySelector('.hero-inner');
  if (!title || calm) return;

  let photo = document.querySelector('.hero-page picture');
  let globe = document.querySelector('.globe');

  let move = () => {
    let y = window.scrollY;
    if (y >= window.innerHeight) return;

    if (photo) {
      photo.style.setProperty('--shift', `${Math.min(y * 0.25, 48)}px`);
      return;
    }

    globe.style.transform = `translateY(${y * 0.4}px)`;
    title.style.transform = `translateY(${y * 0.2}px)`;
    title.style.opacity = Math.max(0, 1 - y / (window.innerHeight * 0.6));
  };

  window.addEventListener('scroll', perFrame(move), { passive: true });
}
