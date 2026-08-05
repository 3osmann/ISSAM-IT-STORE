import { deflateSync } from "zlib";
import { mkdirSync, writeFileSync } from "fs";
import { resolve, dirname } from "path";

const OUT = resolve(process.cwd(), "public");

// ---- minimal PNG encoder (truecolor RGB, no alpha) ----
function crc32(buf) {
  let table = crc32.table;
  if (!table) {
    table = crc32.table = new Int32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      table[n] = c;
    }
  }
  let crc = -1;
  for (let i = 0; i < buf.length; i++) crc = table[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ -1) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function makePng(width, height, pixelFn) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const raw = Buffer.alloc(height * (1 + width * 3));
  let o = 0;
  for (let y = 0; y < height; y++) {
    raw[o++] = 0; // filter none
    for (let x = 0; x < width; x++) {
      const [r, g, b] = pixelFn(x, y);
      raw[o++] = r;
      raw[o++] = g;
      raw[o++] = b;
    }
  }
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// brand colors
const BRAND = [37, 99, 235]; // #2563eb
const ACCENT = [6, 182, 212]; // #06b6d4
const GRAY = [148, 163, 184]; // slate-400

const lerp = (a, b, t) => Math.round(a + (b - a) * t);
const mix = (c1, c2, t) => [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)];

// gradient placeholder with "ISSAM IT STORE" vibe: soft diagonal gradient
function gradientPng(width, height) {
  return makePng(width, height, (x, y) => {
    const t = (x / width + y / height) / 2;
    return mix(BRAND, ACCENT, t);
  });
}

// neutral gray placeholder
function placeholderPng(size) {
  return makePng(size, size, (x, y) => {
    const border = x < 4 || y < 4 || x >= size - 4 || y >= size - 4;
    if (border) return [203, 213, 225];
    const t = (x + y) / (size * 2);
    return [lerp(GRAY[0], 226, t), lerp(GRAY[1], 232, t), lerp(GRAY[2], 240, t)];
  });
}

// logo: solid brand square
function logoPng(size) {
  return makePng(size, size, () => BRAND);
}

// ICO wrapping a PNG (256x256)
function makeIco(pngBuffer) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type icon
  header.writeUInt16LE(1, 4); // count
  const entry = Buffer.alloc(16);
  entry[0] = 0; // width 256
  entry[1] = 0; // height 256
  entry[2] = 0; // colors
  entry[3] = 0; // reserved
  entry.writeUInt16LE(1, 4); // planes
  entry.writeUInt16LE(32, 6); // bpp
  entry.writeUInt32LE(pngBuffer.length, 8);
  entry.writeUInt32LE(22, 12); // offset
  return Buffer.concat([header, entry, pngBuffer]);
}

mkdirSync(OUT, { recursive: true });
const files = {
  "placeholder.png": placeholderPng(800),
  "logo.png": logoPng(512),
  "og-image.png": gradientPng(1200, 630),
  "favicon.ico": makeIco(logoPng(256)),
};
for (const [name, buf] of Object.entries(files)) {
  writeFileSync(resolve(OUT, name), buf);
  console.log("✓", name, buf.length, "bytes");
}
