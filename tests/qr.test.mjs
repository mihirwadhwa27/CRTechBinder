import test from 'node:test';
import assert from 'node:assert/strict';
import { generateQrMatrix } from '../src/qr.js';

test('generateQrMatrix produces valid finder, timing, and dark modules for scout URLs', () => {
  const urls = [
    'https://ais-pre-l7zrblgbpsl3ycchvngpz2-852663830335.us-east1.run.app/?robot=entropy&view=scout',
    'http://localhost:3000/?robot=entropy&view=scout',
  ];
  for (const url of urls) {
    const m = generateQrMatrix(url);
    const n = m.length;
    assert.ok(n >= 21 && (n - 21) % 4 === 0, `Invalid QR size ${n}`);
    // Top-left, top-right, bottom-left 7x7 finder outer corners + center
    for (const [r0, c0] of [[0, 0], [0, n - 7], [n - 7, 0]]) {
      assert.equal(m[r0][c0], 1);
      assert.equal(m[r0 + 3][c0 + 3], 1);
      assert.equal(m[r0 + 1][c0 + 1], 0);
      assert.equal(m[r0 + 6][c0 + 6], 1);
    }
    // Timing pattern alternating bits on row 6 / col 6
    for (let i = 8; i < n - 8; i++) {
      assert.equal(m[6][i], i % 2 === 0 ? 1 : 0);
      assert.equal(m[i][6], i % 2 === 0 ? 1 : 0);
    }
    // Mandatory dark module at (n - 8, 8)
    assert.equal(m[n - 8][8], 1);
  }
});
