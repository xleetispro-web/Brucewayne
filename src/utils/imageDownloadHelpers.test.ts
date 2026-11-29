import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildKycDownloadFilename,
  buildReceiptDownloadFilename,
  dataUrlToBlob,
  detectImageExtensionFromSrc,
  estimateDataUrlBytes,
  extractMimeTypeFromDataUrl,
  formatFileSize,
  sanitizeFilenameToken,
} from './imageDownloadHelpers';

test('extractMimeTypeFromDataUrl and detectImageExtensionFromSrc preserve original formats', () => {
  assert.equal(extractMimeTypeFromDataUrl('data:image/png;base64,iVBORw0KGgo='), 'image/png');
  assert.equal(extractMimeTypeFromDataUrl('data:image/jpeg;base64,/9j/4AAQ'), 'image/jpeg');
  assert.equal(extractMimeTypeFromDataUrl('data:image/webp;base64,UklGRg=='), 'image/webp');

  assert.equal(detectImageExtensionFromSrc('data:image/png;base64,iVBORw0KGgo='), 'png');
  assert.equal(detectImageExtensionFromSrc('data:image/jpeg;base64,/9j/4AAQ'), 'jpg');
  assert.equal(detectImageExtensionFromSrc('data:image/webp;base64,UklGRg=='), 'webp');
  assert.equal(detectImageExtensionFromSrc('https://cdn.example.com/receipt.png?v=1'), 'png');
  assert.equal(detectImageExtensionFromSrc('https://cdn.example.com/photo.jpeg'), 'jpg');
  assert.equal(detectImageExtensionFromSrc(''), 'jpg');
});

test('buildReceiptDownloadFilename produces sanitized, descriptive filenames with original extension', () => {
  assert.equal(
    buildReceiptDownloadFilename('RMJ-109481', '862564257876', 'data:image/png;base64,AAAA'),
    'payment-receipt-RMJ-109481-UTR-862564257876.png'
  );
  assert.equal(
    buildReceiptDownloadFilename('RMJ 109/481', 'UTR# 9988', 'data:image/jpeg;base64,/9j/'),
    'payment-receipt-RMJ-109-481-UTR-UTR-9988.jpg'
  );
});

test('buildKycDownloadFilename builds clean filenames for Aadhaar and PAN documents', () => {
  assert.equal(
    buildKycDownloadFilename('aadhaar', 'Rohan Verma', '482910384756', 'data:image/png;base64,abc'),
    'kyc-aadhaar-rohan-verma-482910384756.png'
  );
  assert.equal(
    buildKycDownloadFilename('pan', 'Rohan Verma', 'ABCDE1234F', 'data:image/webp;base64,abc'),
    'kyc-pan-rohan-verma-ABCDE1234F.webp'
  );
});

test('dataUrlToBlob preserves exact original bytes and MIME type without re-encoding', async () => {
  const originalBytes = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 0, 1, 2, 3]);
  const base64 = Buffer.from(originalBytes).toString('base64');
  const dataUrl = `data:image/png;base64,${base64}`;

  const blob = dataUrlToBlob(dataUrl);
  assert.equal(blob.type, 'image/png');
  assert.equal(blob.size, originalBytes.length);

  const roundTrip = new Uint8Array(await blob.arrayBuffer());
  assert.deepEqual(Array.from(roundTrip), Array.from(originalBytes));
});

test('estimateDataUrlBytes and formatFileSize calculate readable sizes', () => {
  const raw = Buffer.from('hello world!').toString('base64');
  const dataUrl = `data:image/png;base64,${raw}`;
  assert.equal(estimateDataUrlBytes(dataUrl), 12);
  assert.equal(formatFileSize(12), '12 B');
  assert.equal(formatFileSize(2048), '2.0 KB');
  assert.equal(formatFileSize(1572864), '1.50 MB');
  assert.equal(formatFileSize(0), 'Original');
  assert.equal(sanitizeFilenameToken('  @# ', 'fallback'), 'fallback');
});
