// Compact, zero-dependency ISO/IEC 18004 Byte-mode QR generator (ECC Level M, Versions 1–8)
// Designed for offline competition pit displays so Pit Scout QR codes never depend on external hosts.

const VERSIONS = [
  null,
  { size: 21, total: 26, data: 16, ecc: 10 },
  { size: 25, total: 44, data: 28, ecc: 16 },
  { size: 29, total: 70, data: 44, ecc: 26 },
  { size: 33, total: 100, data: 64, ecc: 36 },
  { size: 37, total: 134, data: 86, ecc: 48 }, // 2 blocks of (43 data + 24 ecc) — handled in BLOCKS below
  { size: 41, total: 172, data: 108, ecc: 64 },
  { size: 45, total: 196, data: 124, ecc: 72 },
  { size: 49, total: 242, data: 154, ecc: 88 },
  { size: 53, total: 292, data: 182, ecc: 110 },
];

// ECC Level M block schedules: [count, dataCodewordsPerBlock, eccPerBlock]
const BLOCKS_M = [
  null,
  [[1, 16, 10]],
  [[1, 28, 16]],
  [[1, 44, 26]],
  [[2, 32, 18]],
  [[2, 43, 24]],
  [[4, 27, 16]],
  [[4, 31, 18]],
  [[2, 38, 22], [2, 39, 22]],
  [[3, 36, 22], [2, 37, 22]],
];

const ALIGNMENT = [
  [],
  [],
  [6, 18],
  [6, 22],
  [6, 26],
  [6, 30],
  [6, 34],
  [6, 22, 38],
  [6, 24, 42],
  [6, 26, 46],
];

// GF(256) with primitive polynomial 0x11d
const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);
{
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
}
const gfMul = (a, b) => (a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]]);

function rsGenerator(degree) {
  let poly = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array(poly.length + 1).fill(0);
    const root = EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], root);
    }
    poly = next;
  }
  return poly;
}

function rsRemainder(data, eccLen) {
  const gen = rsGenerator(eccLen);
  const res = new Uint8Array(data.length + eccLen);
  res.set(data);
  for (let i = 0; i < data.length; i++) {
    const factor = res[i];
    if (factor === 0) continue;
    for (let j = 0; j < gen.length; j++) {
      res[i + j] ^= gfMul(gen[j], factor);
    }
  }
  return res.slice(data.length);
}

function encodeBytes(text) {
  const bytes = new TextEncoder().encode(text);
  const ver = VERSIONS.findIndex((v, idx) => idx > 0 && v.data >= bytes.length + 2);
  if (ver < 0) throw new Error(`QR payload too long (${bytes.length} bytes)`);
  const spec = VERSIONS[ver];
  const bits = [];
  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
  };
  pushBits(0b0100, 4); // Byte mode
  pushBits(bytes.length, 8); // Ver 1-9 byte count is 8 bits
  for (const b of bytes) pushBits(b, 8);
  const maxBits = spec.data * 8;
  pushBits(0, Math.min(4, maxBits - bits.length));
  while (bits.length % 8 !== 0) bits.push(0);
  const padBytes = [0xec, 0x11];
  let pi = 0;
  while (bits.length < maxBits) {
    pushBits(padBytes[pi % 2], 8);
    pi++;
  }
  const codewords = new Uint8Array(spec.data);
  for (let i = 0; i < spec.data; i++) {
    let b = 0;
    for (let j = 0; j < 8; j++) b = (b << 1) | bits[i * 8 + j];
    codewords[i] = b;
  }

  // Split into RS blocks + interleave
  const groups = BLOCKS_M[ver];
  const dataBlocks = [];
  const eccBlocks = [];
  let offset = 0;
  for (const [count, dLen, eLen] of groups) {
    for (let i = 0; i < count; i++) {
      const slice = codewords.slice(offset, offset + dLen);
      offset += dLen;
      dataBlocks.push(slice);
      eccBlocks.push(rsRemainder(slice, eLen));
    }
  }

  const finalBytes = [];
  const maxDataLen = Math.max(...dataBlocks.map((b) => b.length));
  for (let i = 0; i < maxDataLen; i++) {
    for (const blk of dataBlocks) if (i < blk.length) finalBytes.push(blk[i]);
  }
  const eccLen = eccBlocks[0].length;
  for (let i = 0; i < eccLen; i++) {
    for (const blk of eccBlocks) finalBytes.push(blk[i]);
  }
  return { ver, size: spec.size, codewords: finalBytes };
}

function makeEmptyMatrix(size) {
  return Array.from({ length: size }, () => new Int8Array(size).fill(-1));
}

function drawFinder(m, r0, c0) {
  const n = m.length;
  for (let r = -1; r <= 7; r++) {
    for (let c = -1; c <= 7; c++) {
      const rr = r0 + r, cc = c0 + c;
      if (rr < 0 || rr >= n || cc < 0 || cc >= n) continue;
      if (r === -1 || r === 7 || c === -1 || c === 7) {
        m[rr][cc] = 0;
      } else {
        const edge = r === 0 || r === 6 || c === 0 || c === 6;
        const core = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        m[rr][cc] = edge || core ? 1 : 0;
      }
    }
  }
}

function drawAlignment(m, r0, c0) {
  for (let r = -2; r <= 2; r++) {
    for (let c = -2; c <= 2; c++) {
      const on = Math.abs(r) === 2 || Math.abs(c) === 2 || (r === 0 && c === 0);
      m[r0 + r][c0 + c] = on ? 1 : 0;
    }
  }
}

function formatBits(maskId) {
  // ECC M = 00
  const data = (0b00 << 3) | maskId;
  let rem = data << 10;
  const poly = 0b10100110111;
  for (let i = 14; i >= 10; i--) {
    if ((rem >> i) & 1) rem ^= poly << (i - 10);
  }
  return ((data << 10) | rem) ^ 0b101010000010010;
}

function versionBits(ver) {
  if (ver < 7) return 0;
  let rem = ver << 12;
  const poly = 0b1111100100101;
  for (let i = 17; i >= 12; i--) {
    if ((rem >> i) & 1) rem ^= poly << (i - 12);
  }
  return (ver << 12) | rem;
}

function applyFormatAndVersion(m, ver, maskId) {
  const n = m.length;
  const fmt = formatBits(maskId);
  // ISO 18004 format placement: bit 14 (MSB) at i=0 down to bit 0 (LSB) at i=14
  for (let i = 0; i < 15; i++) {
    const b = (fmt >> (14 - i)) & 1;
    // Copy 1 around top-left finder
    if (i < 6) m[8][i] = b;
    else if (i === 6) m[8][7] = b;
    else if (i === 7) m[8][8] = b;
    else if (i === 8) m[7][8] = b;
    else m[14 - i][8] = b;

    // Copy 2 split between bottom-left (bits 14..8) and top-right (bits 7..0)
    if (i < 7) m[n - 1 - i][8] = b;
    else m[8][n - 15 + i] = b;
  }

  if (ver >= 7) {
    const vb = versionBits(ver);
    for (let i = 0; i < 18; i++) {
      const b = (vb >> i) & 1;
      const r = Math.floor(i / 3), c = n - 11 + (i % 3);
      m[r][c] = b;
      m[c][r] = b;
    }
  }
}

const MASKS = [
  (r, c) => (r + c) % 2 === 0,
  (r) => r % 2 === 0,
  (r, c) => c % 3 === 0,
  (r, c) => (r + c) % 3 === 0,
  (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
  (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
  (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
  (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
];

function penalty(m) {
  const n = m.length;
  let score = 0, dark = 0;
  for (let r = 0; r < n; r++) {
    let runR = 1, runC = 1;
    for (let c = 0; c < n; c++) {
      if (m[r][c]) dark++;
      if (c > 0) {
        if (m[r][c] === m[r][c - 1]) runR++;
        else { if (runR >= 5) score += 3 + (runR - 5); runR = 1; }
        if (m[c][r] === m[c - 1][r]) runC++;
        else { if (runC >= 5) score += 3 + (runC - 5); runC = 1; }
      }
      if (r < n - 1 && c < n - 1) {
        const v = m[r][c];
        if (v === m[r][c + 1] && v === m[r + 1][c] && v === m[r + 1][c + 1]) score += 3;
      }
    }
    if (runR >= 5) score += 3 + (runR - 5);
    if (runC >= 5) score += 3 + (runC - 5);
  }
  const pct = (dark * 100) / (n * n);
  score += Math.floor(Math.abs(pct - 50) / 5) * 10;
  return score;
}

export function generateQrMatrix(text) {
  const { ver, size, codewords } = encodeBytes(text);
  const base = makeEmptyMatrix(size);
  drawFinder(base, 0, 0);
  drawFinder(base, 0, size - 7);
  drawFinder(base, size - 7, 0);
  for (let i = 8; i < size - 8; i++) {
    base[6][i] = i % 2 === 0 ? 1 : 0;
    base[i][6] = i % 2 === 0 ? 1 : 0;
  }
  const pos = ALIGNMENT[ver];
  for (const r of pos) {
    for (const c of pos) {
      if (base[r][c] === -1) drawAlignment(base, r, c);
    }
  }
  base[size - 8][8] = 1; // dark module
  // Reserve format + version info cells before placing data bits
  for (let i = 0; i < 9; i++) {
    if (base[8][i] === -1) base[8][i] = 0;
    if (base[i][8] === -1) base[i][8] = 0;
  }
  for (let i = 0; i < 8; i++) {
    if (base[8][size - 1 - i] === -1) base[8][size - 1 - i] = 0;
    if (base[size - 1 - i][8] === -1) base[size - 1 - i][8] = 0;
  }
  if (ver >= 7) {
    for (let r = 0; r < 6; r++) {
      for (let c = size - 11; c < size - 8; c++) {
        base[r][c] = 0;
        base[c][r] = 0;
      }
    }
  }

  const dataCoord = [];
  let dir = -1;
  for (let c = size - 1; c > 0; c -= 2) {
    if (c === 6) c--;
    for (let i = 0; i < size; i++) {
      const r = dir < 0 ? size - 1 - i : i;
      for (const cc of [c, c - 1]) {
        if (base[r][cc] === -1) dataCoord.push([r, cc]);
      }
    }
    dir = -dir;
  }

  let best = null, bestScore = Infinity;
  for (let mask = 0; mask < 8; mask++) {
    const m = base.map((row) => new Int8Array(row));
    let bitIdx = 0;
    for (const [r, c] of dataCoord) {
      const byte = codewords[bitIdx >> 3] ?? 0;
      const bit = bitIdx < codewords.length * 8 ? (byte >> (7 - (bitIdx & 7))) & 1 : 0;
      m[r][c] = bit ^ (MASKS[mask](r, c) ? 1 : 0);
      bitIdx++;
    }
    applyFormatAndVersion(m, ver, mask);
    const s = penalty(m);
    if (s < bestScore) {
      bestScore = s;
      best = m;
    }
  }
  return best;
}

export function renderQrSvg(text, { label = 'QR code', margin = 3 } = {}) {
  const m = generateQrMatrix(text);
  const n = m.length;
  const total = n + margin * 2;
  let d = '';
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (m[r][c] === 1) d += `M${c + margin},${r + margin}h1v1h-1z`;
    }
  }
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', `0 0 ${total} ${total}`);
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', label);
  svg.setAttribute('shape-rendering', 'crispEdges');
  const bg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  bg.setAttribute('width', String(total));
  bg.setAttribute('height', String(total));
  bg.setAttribute('fill', '#ffffff');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', d);
  path.setAttribute('fill', '#080a0f');
  svg.append(bg, path);
  return svg;
}
