import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, '..', 'src', 'icons');

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  const combined = Buffer.concat([typeBuf, data]);
  crcBuf.writeUInt32BE(crc32(combined), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePng(width, height, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0;
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const compressed = zlib.deflateSync(raw, { level: 9 });

  return Buffer.concat([
    sig,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', compressed),
    makeChunk('IEND', Buffer.alloc(0))
  ]);
}

function drawIcon(size) {
  const buf = Buffer.alloc(size * size * 4);
  const rCorner = size * 0.22;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const nx = (x + 0.5) / size;
      const ny = (y + 0.5) / size;

      // Rounded square mask
      const dx = Math.max(rCorner - x, 0, x - (size - 1 - rCorner));
      const dy = Math.max(rCorner - y, 0, y - (size - 1 - rCorner));
      const dist = Math.hypot(dx, dy);
      let alpha = 255;
      if (dist > rCorner) alpha = 0;
      else if (dist > rCorner - 1) alpha = Math.round((rCorner - dist) * 255);

      // Clinical teal gradient (#0f766e -> #0ea5a0)
      const t = (nx + ny) / 2;
      let R = Math.round(15 + (14 - 15) * t);
      let G = Math.round(118 + (165 - 118) * t);
      let B = Math.round(110 + (160 - 110) * t);

      // Shield outline + medical cross in crisp white
      const cx = Math.abs(nx - 0.5);
      const cy = Math.abs(ny - 0.5);
      const inHorizCross = cx <= 0.25 && cy <= 0.085;
      const inVertCross = cy <= 0.25 && cx <= 0.085;

      // Subtle inner border ring
      const inBorder =
        nx > 0.12 &&
        nx < 0.88 &&
        ny > 0.12 &&
        ny < 0.88 &&
        (nx < 0.17 || nx > 0.83 || ny < 0.17 || ny > 0.83);

      if (inHorizCross || inVertCross) {
        R = 255;
        G = 255;
        B = 255;
      } else if (inBorder && size >= 32) {
        R = Math.min(255, R + 45);
        G = Math.min(255, G + 45);
        B = Math.min(255, B + 45);
      }

      const idx = (y * size + x) * 4;
      buf[idx] = R;
      buf[idx + 1] = G;
      buf[idx + 2] = B;
      buf[idx + 3] = alpha;
    }
  }

  return encodePng(size, size, buf);
}

fs.mkdirSync(OUT_DIR, { recursive: true });
for (const size of [16, 32, 48, 128]) {
  const png = drawIcon(size);
  fs.writeFileSync(path.join(OUT_DIR, `icon${size}.png`), png);
}
console.log('Generated PNG icons (16, 32, 48, 128) in src/icons/');
