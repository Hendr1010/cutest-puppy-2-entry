// Draw the Cutest Puppy — procedural portrait, stdlib only.
// Renders a 1024x1024 PNG of a golden puppy face: huge glossy eyes,
// floppy caramel ears, tiny pink nose, tongue out, warm pastel light.
// Writes exactly one file: <MAKEFUN_OUTPUT_DIR>/entry.png
import { writeFileSync, mkdirSync } from "node:fs";
import { deflateSync } from "node:zlib";
import { join } from "node:path";

const W = 1024;
const H = 1024;
const buf = new Float32Array(W * H * 3);

type RGB = [number, number, number];
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
// Deterministic pseudo-random for bokeh placement.
let seed = 1234567;
const rnd = () => {
  seed = (seed * 1103515245 + 12345) & 0x7fffffff;
  return seed / 0x7fffffff;
};

function blend(x: number, y: number, c: RGB, a: number) {
  if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return;
  const i = (y * W + x) * 3;
  const ia = 1 - a;
  buf[i] = buf[i] * ia + c[0] * a;
  buf[i + 1] = buf[i + 1] * ia + c[1] * a;
  buf[i + 2] = buf[i + 2] * ia + c[2] * a;
}

function ellipse(
  cx: number, cy: number, rx: number, ry: number, rot: number,
  c: RGB, alpha: number, soft = 0.02,
) {
  const cos = Math.cos(rot), sin = Math.sin(rot);
  const x0 = Math.max(0, Math.floor(cx - rx - ry - 4));
  const x1 = Math.min(W - 1, Math.ceil(cx + rx + ry + 4));
  const y0 = Math.max(0, Math.floor(cy - rx - ry - 4));
  const y1 = Math.min(H - 1, Math.ceil(cy + rx + ry + 4));
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const u = (dx * cos + dy * sin) / rx;
      const v = (-dx * sin + dy * cos) / ry;
      const d = Math.sqrt(u * u + v * v);
      const a = alpha * (1 - smooth(1 - soft, 1, d));
      if (a > 0.001) blend(x, y, c, a);
    }
  }
}

function circle(cx: number, cy: number, r: number, c: RGB, alpha = 1, soft = 0.02) {
  ellipse(cx, cy, r, r, 0, c, alpha, soft);
}

function rrect(cx: number, cy: number, w: number, h: number, r: number, c: RGB, alpha = 1) {
  const x0 = Math.max(0, Math.floor(cx - w / 2 - 2));
  const x1 = Math.min(W - 1, Math.ceil(cx + w / 2 + 2));
  const y0 = Math.max(0, Math.floor(cy - h / 2 - 2));
  const y1 = Math.min(H - 1, Math.ceil(cy + h / 2 + 2));
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const px = x + 0.5, py = y + 0.5;
      const qx = Math.abs(px - cx) - (w / 2 - r);
      const qy = Math.abs(py - cy) - (h / 2 - r);
      const ox = Math.max(qx, 0), oy = Math.max(qy, 0);
      const d = Math.sqrt(ox * ox + oy * oy) - r;
      const a = alpha * (1 - smooth(-1.5, 1.5, d));
      if (a > 0.001) blend(x, y, c, a);
    }
  }
}

function bezierDots(
  p0: [number, number], p1: [number, number], p2: [number, number],
  r: number, c: RGB, alpha = 1,
) {
  for (let t = 0; t <= 1.0001; t += 0.01) {
    const mt = 1 - t;
    const x = mt * mt * p0[0] + 2 * mt * t * p1[0] + t * t * p2[0];
    const y = mt * mt * p0[1] + 2 * mt * t * p1[1] + t * t * p2[1];
    circle(x, y, r, c, alpha, 0.12);
  }
}

function heart(cx: number, cy: number, s: number, c: RGB, alpha = 1) {
  const x0 = Math.max(0, Math.floor(cx - s - 2));
  const x1 = Math.min(W - 1, Math.ceil(cx + s + 2));
  const y0 = Math.max(0, Math.floor(cy - s - 2));
  const y1 = Math.min(H - 1, Math.ceil(cy + s + 2));
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const u = (x + 0.5 - cx) / s;
      const v = -(y + 0.5 - cy) / s;
      const f = Math.pow(u * u + v * v - 1, 3) - u * u * Math.pow(v, 3);
      const a = alpha * (1 - smooth(-0.06, 0.02, f));
      if (a > 0.001) blend(x, y, c, a);
    }
  }
}

// ---------- palette ----------
const CREAM: RGB = [250, 226, 178];
const CREAM_DARK: RGB = [238, 203, 143];
const CARAMEL: RGB = [196, 128, 62];
const CARAMEL_DARK: RGB = [158, 96, 42];
const MUZZLE: RGB = [255, 243, 214];
const PINK: RGB = [255, 158, 178];
const PINK_DARK: RGB = [238, 110, 138];
const DARK: RGB = [52, 32, 20];
const NOSE: RGB = [122, 62, 58];
const WHITE: RGB = [255, 255, 255];
const BLUSH: RGB = [255, 170, 165];

// ---------- background: warm gradient + glow + bokeh ----------
for (let y = 0; y < H; y++) {
  const t = y / H;
  const r = 255 - 18 * t;
  const g = 233 - 42 * t;
  const b = 201 - 30 * t;
  for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 3;
    buf[i] = r; buf[i + 1] = g; buf[i + 2] = b;
  }
}
// soft radial glow behind the head
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const dx = (x - 512) / 560, dy = (y - 470) / 560;
    const d = Math.sqrt(dx * dx + dy * dy);
    const a = 0.35 * (1 - smooth(0.35, 1, d));
    if (a > 0.002) blend(x, y, [255, 250, 235], a);
  }
}
// golden bokeh dots
for (let k = 0; k < 26; k++) {
  const bx = 40 + rnd() * 944;
  const by = 30 + rnd() * 964;
  const br = 12 + rnd() * 34;
  const edge = Math.hypot(bx - 512, by - 470);
  if (edge < 380) continue; // keep the face clear
  circle(bx, by, br, [255, 244, 214], 0.16 + rnd() * 0.16, 0.15);
  circle(bx, by, br * 0.45, [255, 255, 255], 0.12, 0.2);
}

// ---------- ground shadow ----------
ellipse(512, 948, 330, 52, 0, [150, 90, 50], 0.20, 0.12);

// ---------- body / chest + front paws ----------
ellipse(512, 1010, 330, 210, 0, CREAM_DARK, 1, 0.03);
ellipse(512, 990, 300, 190, 0, CREAM, 1, 0.03);
ellipse(360, 952, 118, 82, -0.18, CREAM, 1, 0.04);
ellipse(664, 952, 118, 82, 0.18, CREAM, 1, 0.04);
// toe lines on paws
for (const px of [330, 360, 390]) bezierDots([px, 918], [px, 946], [px, 972], 4, CREAM_DARK, 0.55);
for (const px of [634, 664, 694]) bezierDots([px, 918], [px, 946], [px, 972], 4, CREAM_DARK, 0.55);

// ---------- ears (floppy, behind head) ----------
ellipse(238, 330, 118, 218, 0.52, CARAMEL_DARK, 1, 0.03);
ellipse(246, 344, 92, 184, 0.52, CARAMEL, 1, 0.03);
ellipse(252, 380, 46, 108, 0.52, [120, 70, 34], 0.85, 0.05);
ellipse(786, 330, 118, 218, -0.52, CARAMEL_DARK, 1, 0.03);
ellipse(778, 344, 92, 184, -0.52, CARAMEL, 1, 0.03);
ellipse(772, 380, 46, 108, -0.52, [120, 70, 34], 0.85, 0.05);

// ---------- head ----------
ellipse(512, 478, 336, 306, 0, [214, 164, 96], 1, 0.02); // fur outline
ellipse(512, 474, 322, 292, 0, CREAM, 1, 0.025);
// forehead tuft
circle(452, 212, 42, CREAM, 1, 0.05);
circle(512, 196, 48, CREAM, 1, 0.05);
circle(572, 212, 42, CREAM, 1, 0.05);
circle(482, 226, 34, CREAM_DARK, 0.5, 0.06);
circle(542, 226, 34, CREAM_DARK, 0.5, 0.06);

// ---------- muzzle ----------
ellipse(512, 596, 196, 132, 0, MUZZLE, 1, 0.04);
ellipse(512, 616, 150, 96, 0, [255, 248, 228], 1, 0.04);

// ---------- blush ----------
ellipse(318, 596, 56, 34, 0, BLUSH, 0.55, 0.1);
ellipse(706, 596, 56, 34, 0, BLUSH, 0.55, 0.1);

// ---------- eyes: huge, glossy ----------
for (const ex of [392, 632]) {
  ellipse(ex, 438, 74, 82, 0, [255, 255, 255], 0.9, 0.06); // eye white glow
  circle(ex, 442, 62, DARK, 1, 0.015);
  circle(ex, 448, 30, [26, 16, 10], 1, 0.02); // pupil
  circle(ex - 22, 414, 20, WHITE, 0.95, 0.08); // big highlight
  circle(ex + 18, 468, 9, WHITE, 0.8, 0.1); // small highlight
  // upper lid shading
  ellipse(ex, 396, 66, 26, 0, CREAM_DARK, 0.45, 0.12);
}
// eyebrows
bezierDots([352, 348], [392, 330], [432, 348], 7, CARAMEL, 0.9);
bezierDots([592, 348], [632, 330], [672, 348], 7, CARAMEL, 0.9);

// ---------- nose ----------
for (let y = 0; y < 1; y++) {
  // rounded-triangle nose built from three overlapping circles + centre fill
}
circle(474, 556, 34, NOSE, 1, 0.03);
circle(550, 556, 34, NOSE, 1, 0.03);
circle(512, 566, 40, NOSE, 1, 0.03);
rrect(512, 566, 108, 44, 20, NOSE, 1);
circle(492, 550, 12, [255, 200, 190], 0.7, 0.1); // nose shine

// ---------- mouth + tongue ----------
bezierDots([512, 606], [468, 636], [448, 668], 6, [120, 70, 50], 0.9);
bezierDots([512, 606], [556, 636], [576, 668], 6, [120, 70, 50], 0.9);
rrect(512, 716, 96, 104, 44, PINK_DARK, 1);
rrect(512, 710, 84, 92, 40, PINK, 1);
bezierDots([512, 668], [512, 706], [512, 748], 4, PINK_DARK, 0.6);
ellipse(492, 700, 14, 22, -0.2, [255, 205, 215], 0.7, 0.1); // tongue shine

// ---------- freckles on the muzzle ----------
for (const [fx, fy] of [[440, 600], [462, 622], [584, 600], [562, 622], [452, 578], [572, 578]] as const) {
  circle(fx, fy, 4, [150, 100, 60], 0.55, 0.15);
}

// ---------- red collar with gold tag (peeking under the chin) ----------
ellipse(512, 806, 238, 52, 0, [196, 52, 52], 1, 0.05);
ellipse(512, 800, 238, 46, 0, [224, 74, 66], 1, 0.05);
circle(512, 852, 34, [246, 196, 84], 1, 0.03);
circle(512, 852, 26, [255, 214, 110], 1, 0.03);
heart(512, 852, 11, [196, 52, 52], 1);
// ear top highlights for depth
ellipse(238, 300, 60, 130, 0.52, [220, 158, 88], 0.5, 0.08);
ellipse(786, 300, 60, 130, -0.52, [220, 158, 88], 0.5, 0.08);

// ---------- floating hearts ----------
heart(150, 180, 30, PINK, 0.9);
heart(884, 150, 24, PINK_DARK, 0.85);
heart(896, 700, 20, PINK, 0.8);
heart(128, 660, 18, PINK_DARK, 0.8);

// ---------- vignette ----------
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const dx = (x - 512) / 512, dy = (y - 512) / 512;
    const d = Math.sqrt(dx * dx + dy * dy);
    const a = 0.16 * smooth(0.75, 1.25, d);
    if (a > 0.002) blend(x, y, [120, 70, 40], a);
  }
}

// ---------- PNG encode (stdlib zlib + CRC32) ----------
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  crcTable[n] = c >>> 0;
}
function crc32(b: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = crcTable[(c ^ b[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td), 0);
  return Buffer.concat([len, td, crc]);
}
const raw = Buffer.alloc(H * (1 + W * 3));
for (let y = 0; y < H; y++) {
  raw[y * (1 + W * 3)] = 0; // filter none
  for (let x = 0; x < W; x++) {
    const si = (y * W + x) * 3;
    const di = y * (1 + W * 3) + 1 + x * 3;
    raw[di] = Math.max(0, Math.min(255, Math.round(buf[si])));
    raw[di + 1] = Math.max(0, Math.min(255, Math.round(buf[si + 1])));
    raw[di + 2] = Math.max(0, Math.min(255, Math.round(buf[si + 2])));
  }
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0);
ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8; // bit depth
ihdr[9] = 2; // colour type RGB
ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk("IHDR", ihdr),
  chunk("IDAT", deflateSync(raw, { level: 9 })),
  chunk("IEND", Buffer.alloc(0)),
]);

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.png");
writeFileSync(outPath, png);
console.log("wrote", outPath, png.length, "bytes");
