# mandelbrot-explorer

A zoomable Mandelbrot / Julia set explorer on a canvas, computed
pixel-by-pixel in JavaScript with smooth (renormalized) escape-time
coloring. Open `index.html`.

- **click** to zoom in centered on that point, **shift-click** to
  zoom out
- **drag** to pan
- **toggle julia mode** switches to the Julia set for a fixed
  `c = -0.7 + 0.27015i`, using the clicked point as `z0` instead
- iteration count scales up automatically as you zoom in, so deep
  zooms stay sharp instead of going flat
