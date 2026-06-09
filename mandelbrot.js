const canvas = document.getElementById("c");
const ctx = canvas.getContext("2d");
const W = canvas.width, H = canvas.height;
const info = document.getElementById("info");

let centerX = -0.5, centerY = 0, halfHeight = 1.2;
let juliaMode = false;
const juliaC = { re: -0.7, im: 0.27015 };
let dragStart = null, dragged = false;

function maxIterFor(halfHeight) {
  // zoom deeper -> more iterations needed to resolve fine structure
  const depth = Math.log2(2.4 / halfHeight);
  return Math.min(1000, 80 + Math.round(depth * 40));
}

function escapeIter(cRe, cIm, zRe0, zIm0, maxIter) {
  let zRe = zRe0, zIm = zIm0;
  let zRe2 = zRe * zRe, zIm2 = zIm * zIm;
  let i = 0;
  while (i < maxIter && zRe2 + zIm2 <= 4) {
    zIm = 2 * zRe * zIm + cIm;
    zRe = zRe2 - zIm2 + cRe;
    zRe2 = zRe * zRe;
    zIm2 = zIm * zIm;
    i++;
  }
  if (i === maxIter) return maxIter;
  // smooth coloring via renormalized escape count
  const logZn = Math.log(zRe2 + zIm2) / 2;
  const nu = Math.log(logZn / Math.LN2) / Math.LN2;
  return i + 1 - nu;
}

function palette(t) {
  if (t >= 1) return [8, 8, 14];
  const hue = 200 + 140 * t;
  const light = 20 + 55 * Math.sqrt(t);
  return hsl(hue % 360, 70, light);
}

function hsl(h, s, l) {
  s /= 100; l /= 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r, g, b;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
}

function render() {
  const halfWidth = halfHeight * (W / H);
  const maxIter = maxIterFor(halfHeight);
  const img = ctx.createImageData(W, H);
  const data = img.data;

  for (let py = 0; py < H; py++) {
    const y = centerY + (py / H - 0.5) * 2 * halfHeight;
    for (let px = 0; px < W; px++) {
      const x = centerX + (px / W - 0.5) * 2 * halfWidth;
      let iter;
      if (juliaMode) {
        iter = escapeIter(juliaC.re, juliaC.im, x, y, maxIter);
      } else {
        iter = escapeIter(x, y, 0, 0, maxIter);
      }
      const t = iter / maxIter;
      const [r, g, b] = palette(t);
      const idx = (py * W + px) * 4;
      data[idx] = r; data[idx + 1] = g; data[idx + 2] = b; data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  info.textContent = `${juliaMode ? "julia" : "mandelbrot"} · half-height ${halfHeight.toExponential(2)} · ${maxIter} iters`;
}

function toComplex(px, py) {
  const halfWidth = halfHeight * (W / H);
  return {
    x: centerX + (px / W - 0.5) * 2 * halfWidth,
    y: centerY + (py / H - 0.5) * 2 * halfHeight,
  };
}

canvas.addEventListener("mousedown", e => {
  const r = canvas.getBoundingClientRect();
  dragStart = { px: e.clientX - r.left, py: e.clientY - r.top, cx: centerX, cy: centerY };
  dragged = false;
});

canvas.addEventListener("mousemove", e => {
  if (!dragStart) return;
  const r = canvas.getBoundingClientRect();
  const dx = e.clientX - r.left - dragStart.px;
  const dy = e.clientY - r.top - dragStart.py;
  if (Math.hypot(dx, dy) > 3) dragged = true;
  if (dragged) {
    const halfWidth = halfHeight * (W / H);
    centerX = dragStart.cx - dx / W * 2 * halfWidth;
    centerY = dragStart.cy - dy / H * 2 * halfHeight;
    render();
  }
});

window.addEventListener("mouseup", e => {
  if (!dragStart) return;
  if (!dragged) {
    const r = canvas.getBoundingClientRect();
    const px = e.clientX - r.left, py = e.clientY - r.top;
    const c = toComplex(px, py);
    centerX = c.x; centerY = c.y;
    halfHeight *= e.shiftKey ? 2 : 0.4;
    render();
  }
  dragStart = null;
});

document.getElementById("reset").addEventListener("click", () => {
  centerX = -0.5; centerY = 0; halfHeight = 1.2;
  render();
});

document.getElementById("julia").addEventListener("click", () => {
  juliaMode = !juliaMode;
  if (juliaMode) { centerX = 0; centerY = 0; halfHeight = 1.5; }
  else { centerX = -0.5; centerY = 0; halfHeight = 1.2; }
  render();
});

render();
