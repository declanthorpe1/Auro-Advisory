import { calm, clamp, perFrame } from './utils.js';

export default function initTimeline() {
  let timeline = document.querySelector('.timeline');
  if (!timeline || calm) return;

  let steps = timeline.querySelectorAll('li');

  let draw = () => {
    let box = timeline.getBoundingClientRect();
    let reached = clamp(window.innerHeight * 0.6 - box.top, 0, box.height);

    timeline.style.setProperty('--progress', reached / box.height);
    steps.forEach((step) => {
      step.classList.toggle('is-reached', reached > 0 && step.offsetTop <= reached);
    });
  };

  let queueDraw = perFrame(draw);

  timeline.classList.add('is-tracking');
  draw();
  window.addEventListener('scroll', queueDraw, { passive: true });
  window.addEventListener('resize', queueDraw);
  window.addEventListener('load', queueDraw);
}
