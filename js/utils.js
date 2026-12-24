export let calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export let clamp = (value, min, max) => Math.max(min, Math.min(max, value));

// run at most once per frame
export function perFrame(fn) {
  let queued = false;

  return () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      fn();
    });
  };
}
