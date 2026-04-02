/**
 * Run once: node generate-icons.js
 * Creates public/icons/icon-192.png and icon-512.png
 * No external dependencies needed (uses built-in zlib)
 */
const zlib = require('zlib');
const fs   = require('fs');
const path = require('path');

// ── CRC32 (PNG requires it) ───────────────────────────────────────────────────
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++)
    c = (c >>> 8) ^ CRC_TABLE[(c ^ buf[i]) & 0xFF];
  return (c ^ 0xFFFFFFFF) >>> 0;
}

function pngChunk(type, data) {
  const tBuf  = Buffer.from(type);
  const lenBuf = Buffer.alloc(4); lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4); crcBuf.writeUInt32BE(crc32(Buffer.concat([tBuf, data])), 0);
  return Buffer.concat([lenBuf, tBuf, data, crcBuf]);
}

// ── Draw a simple contact-book icon ──────────────────────────────────────────
function drawIcon(size) {
  // RGBA pixel buffer
  const pixels = Buffer.alloc(size * size * 4);

  const set = (x, y, r, g, b, a = 255) => {
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const i = (y * size + x) * 4;
    pixels[i] = r; pixels[i+1] = g; pixels[i+2] = b; pixels[i+3] = a;
  };

  const fillRect = (x1, y1, x2, y2, r, g, b) => {
    for (let y = y1; y <= y2; y++)
      for (let x = x1; x <= x2; x++) set(x, y, r, g, b);
  };

  const circle = (cx, cy, radius, r, g, b) => {
    for (let y = cy - radius; y <= cy + radius; y++)
      for (let x = cx - radius; x <= cx + radius; x++)
        if ((x-cx)**2 + (y-cy)**2 <= radius**2) set(x, y, r, g, b);
  };

  const s = size;

  // Indigo background with rounded feel (fill whole square)
  fillRect(0, 0, s-1, s-1, 99, 102, 241);  // indigo-500

  // White card shape in center
  const pad = Math.round(s * 0.18);
  const rnd = Math.round(s * 0.08);
  fillRect(pad, pad, s-pad, s-pad, 255, 255, 255);

  // Avatar circle (top-center of card)
  const cx = s >> 1;
  const cy = Math.round(s * 0.38);
  const av = Math.round(s * 0.12);
  circle(cx, cy, av, 99, 102, 241);

  // Body silhouette lines
  const lx1 = Math.round(s * 0.33), lx2 = Math.round(s * 0.67);
  const ly  = Math.round(s * 0.58);
  const lh  = Math.round(s * 0.04);
  fillRect(lx1, ly,      lx2, ly + lh,      180, 185, 248);
  fillRect(lx1, ly+lh*2, lx2, ly + lh*3,    180, 185, 248);

  return pixels;
}

function createPNG(size) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  // IHDR — RGBA
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;  // bit depth
  ihdr[9] = 6;  // RGBA color type

  // Raw scanlines: 1 filter byte + size*4 bytes per row
  const pixels = drawIcon(size);
  const raw = Buffer.alloc(size * (1 + size * 4));
  for (let y = 0; y < size; y++) {
    raw[y * (1 + size * 4)] = 0; // None filter
    pixels.copy(raw, y * (1 + size * 4) + 1, y * size * 4, (y + 1) * size * 4);
  }

  const idat = zlib.deflateSync(raw, { level: 9 });

  return Buffer.concat([
    sig,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

const dir = path.join(__dirname, 'public', 'icons');
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, 'icon-192.png'), createPNG(192));
fs.writeFileSync(path.join(dir, 'icon-512.png'), createPNG(512));
console.log('Icons yaratildi: public/icons/icon-192.png va icon-512.png');
