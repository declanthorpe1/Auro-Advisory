import { outlines, dotRows } from './land.js';
import { calm, clamp } from './utils.js';

// lat, lon, 1 = own office
let places = [
  [51.5, -0.1, 1], [47.4, 8.5, 1], [40.7, -74], [37.8, -122.4], [43.7, -79.4], [19.4, -99.1],
  [25.8, -80.2], [-23.5, -46.6], [-7, -35.3], [-34.6, -58.4], [-33.4, -70.7], [4.7, -74.1], [40.4, -3.7],
  [38.7, -9.1], [45.8, 16], [59.3, 18.1], [52.2, 21], [41, 29], [30, 31.2], [25.2, 55.3], [24.7, 46.7],
  [-1.3, 36.8], [6.5, 3.4], [-33.9, 18.4], [-26.2, 28], [33.6, -7.6], [19, 72.9], [13, 77.6],
  [43.2, 76.9], [1.3, 103.8], [-6.2, 106.8], [13.8, 100.5], [22.3, 114.2], [31.2, 121.5], [37.5, 127],
  [35.7, 139.7], [-33.9, 151.2], [-36.8, 174.8], [29.8, -95.4], [51, -114]
];

let RAD = Math.PI / 180;
let INK = '31, 45, 61';

let toPoint = (lon, lat) => [
  Math.cos(lat * RAD) * Math.sin(lon * RAD),
  Math.sin(lat * RAD),
  Math.cos(lat * RAD) * Math.cos(lon * RAD),
];

function buildGrid() {
  let grid = [];

  for (let lon = -180; lon < 180; lon += 15) {
    let line = [];
    for (let lat = -80; lat <= 80; lat += 4) line.push(toPoint(lon, lat));
    grid.push(line);
  }
  for (let lat = -75; lat <= 75; lat += 15) {
    let line = [];
    for (let lon = -180; lon <= 180; lon += 4) line.push(toPoint(lon, lat));
    grid.push(line);
  }
  return grid;
}

function buildCoast() {
  return outlines.map((flat) => {
    let line = [];
    for (let i = 0; i < flat.length; i += 2) line.push(toPoint(flat[i], flat[i + 1]));
    return line;
  });
}

function buildDots() {
  let dots = [];

  dotRows.forEach((row, i) => {
    let lat = -88 + i * 1.5;
    let around = Math.round(240 * Math.cos(lat * RAD));

    for (let k = 0; k < row.length; k += 2) {
      for (let n = 0; n < row[k + 1]; n++) {
        dots.push(toPoint(-180 + ((row[k] + n) * 360) / around, lat));
      }
    }
  });
  return dots;
}

export default function initGlobe(globe) {
  let canvas = globe.querySelector('canvas');
  let ctx = canvas.getContext('2d');
  let ratio = Math.min(window.devicePixelRatio || 1, 2);

  let grid = buildGrid();
  let coast = buildCoast();
  let dots = buildDots();
  let pins = places.map(([lat, lon, office]) => ({ point: toPoint(lon, lat), office }));

  let size, radius, unit;
  let turn = -12;
  let tilt = 18;
  let grabbed = null;
  let visible = true;

  function draw() {
    let sinTurn = Math.sin(turn * RAD);
    let cosTurn = Math.cos(turn * RAD);
    let sinTilt = Math.sin(tilt * RAD);
    let cosTilt = Math.cos(tilt * RAD);
    let middle = size / 2;

    // third value is depth, below 0 = far side
    let project = ([px, py, pz]) => {
      let x = px * cosTurn + pz * sinTurn;
      let z = pz * cosTurn - px * sinTurn;
      return [
        middle + x * radius,
        middle - (py * cosTilt - z * sinTilt) * radius,
        py * sinTilt + z * cosTilt,
      ];
    };

    let circle = (x, y, r) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
    };

    let drawLines = (lines, opacity) => {
      ctx.beginPath();
      lines.forEach((line) => {
        let drawing = false;

        line.forEach((point) => {
          let [x, y, depth] = project(point);
          if (depth < 0) {
            drawing = false;
          } else if (drawing) {
            ctx.lineTo(x, y);
          } else {
            ctx.moveTo(x, y);
            drawing = true;
          }
        });
      });
      ctx.strokeStyle = `rgba(${INK}, ${opacity})`;
      ctx.lineWidth = unit;
      ctx.stroke();
    };

    ctx.clearRect(0, 0, size, size);
    circle(middle, middle, radius);
    ctx.fillStyle = '#fff';
    ctx.fill();

    drawLines(grid, 0.14);

    let dot = 1.7 * unit;
    ctx.fillStyle = `rgba(${INK}, 0.55)`;
    dots.forEach((point) => {
      let [x, y, depth] = project(point);
      if (depth > 0) ctx.fillRect(x - dot / 2, y - dot / 2, dot, dot);
    });

    drawLines(coast, 0.7);

    pins.forEach(({ point, office }) => {
      let [x, y, depth] = project(point);
      if (depth < 0.05) return;

      let r = (office ? 5.5 : 3) * unit;
      circle(x, y, r * 2.2);
      ctx.fillStyle = 'rgba(225, 29, 36, 0.22)';
      ctx.fill();
      circle(x, y, r);
      ctx.fillStyle = '#e11d24';
      ctx.fill();
    });

    circle(middle, middle, radius);
    ctx.strokeStyle = `rgb(${INK})`;
    ctx.lineWidth = 2 * unit;
    ctx.stroke();
  }

  function resize() {
    size = Math.round(canvas.offsetWidth * ratio);
    canvas.width = size;
    canvas.height = size;
    unit = ratio * Math.max(0.7, canvas.offsetWidth / 800);
    radius = size / 2 - 2 * unit;
    draw();
  }

  function spin() {
    if (!visible) return;
    if (!grabbed) turn += 0.12;
    draw();
    requestAnimationFrame(spin);
  }

  canvas.addEventListener('pointerdown', (e) => {
    grabbed = { x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!grabbed) return;
    turn += (e.clientX - grabbed.x) * 0.25;
    tilt = clamp(tilt + (e.clientY - grabbed.y) * 0.25, -60, 60);
    grabbed = { x: e.clientX, y: e.clientY };
    if (calm) draw();
  });

  ['pointerup', 'pointercancel'].forEach((name) => {
    canvas.addEventListener(name, () => { grabbed = null; });
  });

  window.addEventListener('resize', resize);
  resize();

  if (calm) return;

  // stop drawing once the hero is off screen
  new IntersectionObserver((entries) => {
    let wasVisible = visible;
    visible = entries.at(-1).isIntersecting;
    if (visible && !wasVisible) spin();
  }).observe(globe);
  spin();
}
