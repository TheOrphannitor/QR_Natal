// Generator QR lokal (Node.js). Tidak membutuhkan koneksi internet atau npm install.
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const QRCode = require('./vendor/QRCode');
const level = require('./vendor/QRCode/QRErrorCorrectLevel');

function normalizeUrl(input) {
  if (!input) throw new Error('Masukkan URL production HTTPS.');
  const url = new URL(input);
  if (url.protocol !== 'https:' || !url.hostname.includes('.') ||
      url.hostname === 'localhost' || url.username || url.password) {
    throw new Error('Masukkan URL publik HTTPS, bukan localhost atau URL dengan kredensial.');
  }
  // Parser URL menormalisasi karakter non-ASCII menjadi punycode/percent encoding.
  const value = url.href;
  if (!/^[\x20-\x7e]+$/.test(value) || value.length > 500) {
    throw new Error('URL terlalu panjang atau mengandung karakter yang tidak didukung.');
  }
  return value;
}

function encodeQr(url) {
  const qr = new QRCode(-1, level.M);
  qr.addData(url);
  qr.make();
  const size = qr.getModuleCount();
  return Array.from({ length: size }, (_, y) =>
    Array.from({ length: size }, (_, x) => qr.isDark(y, x))
  );
}

function svgFromMatrix(matrix, margin = 4) {
  const full = matrix.length + margin * 2;
  let d = '';
  for (let y = 0; y < matrix.length; y++) {
    for (let x = 0; x < matrix.length; x++) {
      if (matrix[y][x]) d += 'M' + (x + margin) + ' ' + (y + margin) + 'h1v1h-1z';
    }
  }
  return '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" viewBox="0 0 ' + full + ' ' + full + '" shape-rendering="crispEdges">\n' +
    '<rect width="' + full + '" height="' + full + '" fill="white"/>\n' +
    '<path d="' + d + '" fill="black"/>\n</svg>\n';
}

// Encode PNG grayscale 8-bit dengan zlib bawaan Node.js.
function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) {
    c ^= b;
    for (let n = 0; n < 8; n++) c = (c >>> 1) ^ ((c & 1) ? 0xedb88320 : 0);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const name = Buffer.from(type, 'ascii');
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([name, data])));
  return Buffer.concat([length, name, data, crc]);
}

function pngFromMatrix(matrix, margin = 4) {
  const modules = matrix.length + margin * 2;
  const scale = Math.ceil(1200 / modules);
  const size = modules * scale;
  const data = Buffer.alloc((size + 1) * size, 255);
  for (let y = 0; y < size; y++) {
    const row = y * (size + 1);
    data[row] = 0;
    const my = Math.floor(y / scale) - margin;
    if (my < 0 || my >= matrix.length) continue;
    for (let x = 0; x < size; x++) {
      const mx = Math.floor(x / scale) - margin;
      if (mx >= 0 && mx < matrix.length && matrix[my][mx]) data[row + x + 1] = 0;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;  // 8-bit
  ihdr[9] = 0;  // grayscale
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(data, { level: 9 })),
    chunk('IEND', Buffer.alloc(0))
  ]);
}

try {
  const url = normalizeUrl(process.argv[2]);
  const matrix = encodeQr(url);
  const dir = path.resolve(__dirname, '..', 'qr-output');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'QR_Natal_2026.svg'), svgFromMatrix(matrix));
  fs.writeFileSync(path.join(dir, 'QR_Natal_2026.png'), pngFromMatrix(matrix));
  fs.writeFileSync(path.join(dir, 'URL_QR.txt'), url + '\n', 'utf8');
  console.log('QR Code berhasil dibuat untuk: ' + url);
  console.log('Hasil: ' + dir);
  console.log('Uji scan dengan smartphone sebelum dicetak.');
} catch (err) {
  console.error('Gagal membuat QR: ' + err.message);
  console.error('Contoh: node tools/generate-qr.cjs "https://nama-proyek.vercel.app/Acara_RN_2026.pdf"');
  process.exitCode = 1;
}
