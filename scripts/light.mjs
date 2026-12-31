// Bake translucent folds, edge highlights and a sparse layer of stray threads.
// The screen-space path leaves the copy clear at the 1440 x 900 design size.
import sharp from "sharp";
import { mkdirSync } from "node:fs";
mkdirSync("public", { recursive: true });
const S = 2,
  w = 1440 * S,
  h = 900 * S;
const light = new Float32Array(w * h * 3);
let seed = 10303;
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}
const sat = (v) => Math.min(1, Math.max(0, v));
const mix = (a, b, t) => a + (b - a) * t;
const gauss = (x, width) => Math.exp(-((x / width) ** 2));
function smooth(t) {
  t = sat(t);
  return t * t * (3 - 2 * t);
}
function shine(x, y, width, power, rgb) {
  if (x < 0 || x >= w || power < 0.0001) return;
  const from = Math.max(0, Math.floor(y - 3 * width)),
    to = Math.min(h, y + 3 * width);
  for (let j = from; j < to; j++) {
    const f = power * gauss(j - y, width),
      i = 3 * (j * w + x);
    light[i] += f * rgb[0];
    light[i + 1] += f * rgb[1];
    light[i + 2] += f * rgb[2];
  }
}
// Each cross section specifies both edges. They swap order at the twists.
const sections = [
  [340, 675, 752],
  [446, 723, 819],
  [550, 718, 801],
  [646, 649, 736],
  [724, 551, 603],
  [785, 487, 485],
  [866, 437, 361],
  [940, 421, 328],
  [1020, 437, 363],
  [1100, 465, 426],
  [1188, 478, 503],
  [1250, 463, 522],
  [1314, 420, 462],
  [1355, 381, 379],
  [1410, 344, 235],
  [1470, 314, 150],
];
function edge(x, axis) {
  const i = sections.findIndex(([u]) => u >= x);
  const a = sections[i - 1],
    b = sections[i],
    p = sections[i - 2] ?? a,
    q = sections[i + 1] ?? b;
  const dx = b[0] - a[0],
    t = (x - a[0]) / dx;
  const m = (b[axis] - p[axis]) / (b[0] - p[0]),
    n = (q[axis] - a[axis]) / (q[0] - a[0]);
  return (
    mix(a[axis], b[axis], smooth(t)) + dx * t * (t - 1) * ((t - 1) * m + t * n)
  );
}
const threads = Array.from({ length: 46 }, () => [
  random(),
  random(),
  random() * 6.28,
]);
for (let i = 346 * S; i < w; i++) {
  const x = i / S,
    a = edge(x, 1),
    b = edge(x, 2),
    mid = (a + b) / 2,
    twist = b - a;
  const opacity = smooth((x - 421) / 346);
  const blue = smooth((x - 978) / 350);
  const body = [mix(0.34, 0.004, blue), mix(0.018, 0.364, blue), 1];
  const rim = [mix(0.76, 0.014, blue), mix(0.24, 0.92, blue), 1];
  const specular = [mix(1, 0.19, blue), mix(0.5, 0.96, blue), 1];
  const flare = gauss(x - 792, 68) + gauss(x - 1353, 62);
  // Indirect illumination from the two sides of the folded sheet.
  shine(i, mid * S, 113 * S, 0.18 * opacity, body);
  for (const [j, y] of [a, b].entries()) {
    const level = (j === 0 ? 0.74 : 1.07) * opacity;
    shine(i, y * S, 43 * S, 0.23 * level, body);
    shine(i, y * S, 17 * S, 0.28 * level, body);
    shine(i, y * S, 6 * S, (0.23 + 0.26 * flare) * level, rim);
    shine(i, y * S, 1.65 * S, (0.67 + 0.64 * flare) * level, rim);
    shine(i, y * S, 0.85 * S, (0.45 + 0.99 * flare) * level, specular);
  }
  // Vary density and the apparent thickness as the surface turns edge-on.
  for (let s = 0; s <= 256; s++) {
    const u = s / 256;
    const y =
      mix(a, b, u) + Math.sin(u * Math.PI) * (10 + 6 * Math.cos(x * 0.018));
    const thickness = Math.max(19, Math.abs(twist));
    const density =
      0.23 +
      0.68 * gauss(u, 0.24) +
      0.8 * gauss(u - 1, 0.18) +
      0.18 * gauss(u - 0.66, 0.15);
    const power =
      density *
      opacity *
      (0.54 + 0.0037 * thickness) *
      Math.sqrt(thickness / 96);
    shine(i, y * S, 2.3 * S, power * 0.089, body);
  }
  for (const [u, v, phase] of threads) {
    const y =
      mix(a, b, u * 1.73 - 0.34) + (15 + v * 37) * Math.sin(phase + x * 0.0064);
    const f = gauss(x - 655, 186) + 0.59 * gauss(x - 1332, 145);
    shine(i, y * S, 0.48 * S, 0.33 * opacity * f * v * v, rim);
  }
}
for (let j = 0; j < 330; j++) {
  const x = (583 + 857 * random()) * S,
    y = (64 + 661 * random()) * S;
  const r = (0.26 + 1.46 * random() ** 5) * S;
  const l = (0.09 + random() ** 2 * 1.1) * sat((x / S - 607) / 240);
  const c = x < 1040 * S ? [0.66, 0.22, 1] : [0.08, 0.55, 1];
  for (let i = Math.floor(x - 6 * r); i <= x + 6 * r; i++) {
    shine(i, y, r, gauss(i - x, r) * l, c);
    shine(i, y, 3 * r, gauss(i - x, 3 * r) * l * 0.2, c);
  }
}
const data = Buffer.from(light.map((v) => 255 * (1 - Math.exp(-v))));
await sharp(data, { raw: { width: w, height: h, channels: 3 } })
  .webp({ quality: 93, smartSubsample: true })
  .toFile("public/filaments.webp");
