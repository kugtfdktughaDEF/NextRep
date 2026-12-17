import fs from 'fs';
import zlib from 'zlib';

function createPng(width, height, r, g, b) {
  // 8-byte PNG signature
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  // IHDR chunk
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData.writeUInt8(8, 8); // bit depth
  ihdrData.writeUInt8(6, 9); // color type RGBA
  ihdrData.writeUInt8(0, 10); // compression
  ihdrData.writeUInt8(0, 11); // filter
  ihdrData.writeUInt8(0, 12); // interlace
  const ihdr = makeChunk('IHDR', ihdrData);

  // Raw image scanlines
  const rowLength = width * 4 + 1;
  const rawData = Buffer.alloc(rowLength * height);

  const cx = width / 2;
  const cy = height / 2;
  const radius = width * 0.42;

  for (let y = 0; y < height; y++) {
    const rowOffset = y * rowLength;
    rawData[rowOffset] = 0; // Filter byte: None

    for (let x = 0; x < width; x++) {
      const pxOffset = rowOffset + 1 + x * 4;
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // Dark background #111111
      let pr = 17, pg = 17, pb = 17, pa = 255;

      // Orange basketball circle #FF7A00
      if (dist <= radius) {
        pr = 255; pg = 122; pb = 0;

        // Seams or badge in center
        if (Math.abs(dx) < 4 || Math.abs(dy) < 4) {
          pr = 17; pg = 17; pb = 17;
        }

        // Center badge
        if (Math.abs(dx) < width * 0.22 && Math.abs(dy) < height * 0.12) {
          pr = 17; pg = 17; pb = 17;
          // NR letter simulation
          if ((Math.abs(dx + width * 0.1) < width * 0.04) || (Math.abs(dx - width * 0.1) < width * 0.04)) {
            pr = 255; pg = 255; pb = 255;
          }
        }
      }

      rawData[pxOffset] = pr;
      rawData[pxOffset + 1] = pg;
      rawData[pxOffset + 2] = pb;
      rawData[pxOffset + 3] = pa;
    }
  }

  const compressed = zlib.deflateSync(rawData);
  const idat = makeChunk('IDAT', compressed);
  const iend = makeChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdr, idat, iend]);
}

function makeChunk(type, data) {
  const len = data.length;
  const buf = Buffer.alloc(4 + 4 + len + 4);
  buf.writeUInt32BE(len, 0);
  buf.write(type, 4);
  data.copy(buf, 8);

  const crc = crc32(Buffer.concat([Buffer.from(type), data]));
  buf.writeUInt32BE(crc, 8 + len);
  return buf;
}

// Simple CRC32 implementation
function crc32(buf) {
  let table = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      if (c & 1) c = 0xedb88320 ^ (c >>> 1);
      else c = c >>> 1;
    }
    table[n] = c;
  }
  let crc = 0 ^ (-1);
  for (let i = 0; i < buf.length; i++) {
    crc = (crc >>> 8) ^ table[(crc ^ buf[i]) & 0xff];
  }
  return (crc ^ (-1)) >>> 0;
}

if (!fs.existsSync('public')) fs.mkdirSync('public');

fs.writeFileSync('public/icon-192.png', createPng(192, 192, 255, 122, 0));
fs.writeFileSync('public/icon-512.png', createPng(512, 512, 255, 122, 0));
fs.writeFileSync('public/apple-touch-icon.png', createPng(180, 180, 255, 122, 0));

console.log('Successfully generated PWA icon assets: 192x192, 512x512, apple-touch-icon.');
