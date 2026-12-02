const preferenceKey = 'portfolio-background-motion';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const observers = new Set<() => void>();
let paused = false;

try { paused = localStorage.getItem(preferenceKey) === 'paused'; } catch { /* Use the in-page setting. */ }

function notify() {
  observers.forEach(update => update());
}

reduced.addEventListener('change', notify);

export const motionAllowed = () => !paused && !reduced.matches;

export function bindMotionControl(button: HTMLButtonElement) {
  function update() {
    const label = reduced.matches ? 'Background motion off: follows system setting' : paused ? 'Resume background motion' : 'Pause background motion';
    button.setAttribute('aria-label', label);
    button.title = label;
    button.toggleAttribute('data-paused', paused && !reduced.matches);
    if (reduced.matches) {
      button.setAttribute('aria-disabled', 'true');

    } else {
      button.removeAttribute('aria-disabled');

    }
  }

  observers.add(update);
  update();
  button.dataset.motionReady = '';
  button.addEventListener('click', () => {
    if (reduced.matches) return;
    paused = !paused;
    try { localStorage.setItem(preferenceKey, paused ? 'paused' : 'playing'); } catch { /* The setting still works here. */ }
    notify();
  });
}

export function observeAmbientScene(
  canvas: HTMLCanvasElement,
  interval: number,
  draw: (deltaMs: number) => void,
  reset: () => void,
) {
  let visible = false;
  let timer = 0;
  let last = 0;

  function tick() {
    const now = performance.now();
    draw(Math.min(now - last, interval * 2));
    last = now;
    timer = window.setTimeout(tick, interval);
  }

  function sync() {
    if (visible && !document.hidden && motionAllowed()) {
      if (!timer) {
        last = performance.now();
        timer = window.setTimeout(tick, interval);
      }
    } else {
      clearTimeout(timer);
      timer = 0;
      if (reduced.matches) reset();
    }
  }

  observers.add(sync);
  document.addEventListener('visibilitychange', sync);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(canvas);
}
