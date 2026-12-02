import { observeAmbientScene } from './ambient-motion';

const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const ridges = [
  [
    0.72, 0.69, 0.73, 0.66, 0.71, 0.7, 0.76, 0.74, 0.78, 0.73, 0.76, 0.71, 0.73,
    0.67, 0.7, 0.72, 0.68,
  ],
  [
    0.79, 0.76, 0.72, 0.75, 0.78, 0.82, 0.8, 0.84, 0.83, 0.85, 0.85, 0.82, 0.8,
    0.83, 0.79, 0.77, 0.75,
  ],
  [
    0.9, 0.87, 0.88, 0.91, 0.92, 0.94, 0.94, 0.93, 0.94, 0.93, 0.91, 0.9, 0.89,
    0.9, 0.87, 0.85, 0.83,
  ],
];
const clouds = [
  // initial position, altitude, breadth, drift in canvas pixels per second
  [0.08, 0.25, 0.19, 1.4],
  [0.73, 0.36, 0.13, 1.9],
  [0.7, 0.62, 0.15, 2.8],
  [0.12, 0.57, 0.1, 1.7],
];
const clamp = (v: number) => Math.max(0, Math.min(1, v));
function ridge(layer: number, u: number) {
  const points = ridges[layer],
    k = u * (points.length - 1),
    i = Math.floor(k);
  return (
    points[i] +
    ((points[i + 1] ?? points[i]) - points[i]) * (k - i) +
    0.006 * Math.sin(u * 178 + layer) +
    0.003 * Math.sin(u * 432 + layer * 3)
  );
}
function rgb(hex: string) {
  const n = parseInt(hex.trim().slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}
const mix = (a: number[], b: number[], t: number) =>
  a.map((v, i) => Math.round(v + (b[i] - v) * t));

export function mountDawn(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  const plate = document.createElement('canvas');
  const paint = plate.getContext('2d');
  if (!ctx || !paint) return;
  let time = 0,
    band = 0,
    cloudInk = '',
    cloudShade = '';

  // Bake the dither and relief on resize/theme changes, not for each passing cloud.
  function compose() {
    if (!paint) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const scale = Math.max(2, rect.width / 480, rect.height / 360);
    const w = (canvas.width = plate.width = Math.ceil(rect.width / scale));
    const h = (canvas.height = plate.height = Math.ceil(rect.height / scale));
    const style = getComputedStyle(canvas);
    const bg = rgb(style.getPropertyValue('--color-background'));
    const accent = rgb(style.getPropertyValue('--color-accent'));
    const light = document.documentElement.dataset.theme?.endsWith('-light');
    // Anchor the mobile landscape below the copy, including when text is enlarged.
    const narrow = rect.width < 700;
    band = narrow ? Math.min(h * 0.52, 105) : h;
    const cx = w * (narrow ? 0.84 : 0.82);
    const cy = h - band + band * (ridge(0, cx / w) - 0.014);
    const radius = Math.max(
      5,
      Math.min(w * (narrow ? 0.082 : 0.044), band * 0.15),
    );
    const sky = Array.from({ length: 18 }, (_, i) =>
      mix(bg, accent, (i / 17) * (light ? 0.4 : 0.63)),
    );
    const strata = (light ? [0.35, 0.55, 0.76] : [0.41, 0.24, 0.085]).map(
      (t, i) =>
        light
          ? mix(mix(bg, accent, t), [9, 14, 23], 0.06 + i * 0.1)
          : mix(bg, accent, t),
    );
    const stone = strata.map((c) => mix(c, accent, 0.13));
    const disk = mix(accent, [255, 255, 255], light ? 0.98 : 0.81);
    cloudInk = `rgb(${mix(bg, accent, 0.42).join(',')})`;
    cloudShade = `rgb(${mix(bg, accent, 0.2).join(',')})`;
    const image = paint.createImageData(w, h);
    for (let x = 0; x < w; x++) {
      const u = x / w,
        dx = (x - cx) / radius;
      const heights = ridges.map((_, l) =>
        Math.round(h - band + ridge(l, u) * band),
      );
      const facets = heights.map((_, l) => 2 + 3 * Math.sin(u * 103 + l));
      for (let y = 0; y < h; y++) {
        const dither = (bayer[(y % 4) * 4 + (x % 4)] + 0.5) / 16,
          dy = (y - cy) / radius;
        const halo = clamp(1 - (dx * dx) / 20 - (dy * dy) / 9);
        const haze = clamp(1 - Math.abs(y - cy) / (band * 0.43));
        const value = clamp(0.025 + 0.31 * haze * haze + 0.65 * halo * halo);
        let color = sky[Math.min(17, Math.floor(value * 17 + dither))];
        if (dx * dx + dy * dy <= 1) color = disk;
        for (let l = 0; l < 3; l++) {
          if (y >= heights[l])
            color =
              y - heights[l] < facets[l] && dither < 0.48
                ? stone[l]
                : strata[l];
        }
        const p = (y * w + x) * 4;
        image.data[p] = color[0];
        image.data[p + 1] = color[1];
        image.data[p + 2] = color[2];
        image.data[p + 3] = 255;
      }
    }
    paint.putImageData(image, 0, 0);
    draw();
  }

  function draw() {
    if (!ctx || !band) return;
    const { width: w, height: h } = canvas;
    ctx.drawImage(plate, 0, 0);
    for (const [start, level, breadth, speed] of clouds) {
      const span = Math.round(w * breadth),
        rise = Math.max(2, Math.round(span * 0.075));
      const x = Math.round(
        ((start * w + span + time * speed) % (w + span)) - span,
      );
      const y = Math.round(h - band + level * band);
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = cloudShade;
      ctx.fillRect(x, y, span, 2);
      ctx.fillRect(
        x + Math.round(span * 0.16),
        y - 2,
        Math.round(span * 0.7),
        3,
      );
      ctx.fillRect(
        x + Math.round(span * 0.43),
        y - rise,
        Math.round(span * 0.25),
        rise,
      );
      ctx.fillStyle = cloudInk;
      ctx.fillRect(
        x + Math.round(span * 0.35),
        y - 2,
        Math.round(span * 0.49),
        1,
      );
      ctx.fillRect(
        x + Math.round(span * 0.43),
        y - rise,
        Math.round(span * 0.25),
        1,
      );
    }
    ctx.globalAlpha = 1;
  }
  const bounds = new ResizeObserver(compose);
  bounds.observe(canvas);
  new MutationObserver(compose).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
  observeAmbientScene(
    canvas,
    80,
    (delta) => {
      time += delta / 1000;
      draw();
    },
    () => {
      time = 0;
      draw();
    },
  );
}
