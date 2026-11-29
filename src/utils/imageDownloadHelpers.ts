export interface DownloadedImageInfo {
  filename: string;
  byteSize: number;
  mimeType: string;
}

const MIME_TO_EXTENSION: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/svg+xml': 'svg',
  'image/bmp': 'bmp',
  'image/avif': 'avif',
};

/**
 * Extracts the exact MIME type from a data URL (e.g. `data:image/png;base64,...`).
 */
export function extractMimeTypeFromDataUrl(src: string): string {
  const trimmed = (src || '').trim();
  const match = /^data:([^;,]+)(?:;[^,]*)?,/i.exec(trimmed);
  if (match && match[1]) {
    return match[1].toLowerCase().trim();
  }
  return '';
}

/**
 * Detects the best file extension matching the original uploaded image format.
 */
export function detectImageExtensionFromSrc(src: string): string {
  const trimmed = (src || '').trim();
  const mime = extractMimeTypeFromDataUrl(trimmed);
  if (mime && MIME_TO_EXTENSION[mime]) {
    return MIME_TO_EXTENSION[mime];
  }

  const cleanUrl = trimmed.split('?')[0].split('#')[0];
  const extMatch = /\.([a-zA-Z0-9]{2,5})$/.exec(cleanUrl);
  if (extMatch) {
    const ext = extMatch[1].toLowerCase();
    if (ext === 'jpeg') return 'jpg';
    if (['png', 'jpg', 'webp', 'gif', 'svg', 'bmp', 'avif'].includes(ext)) {
      return ext;
    }
  }
  return 'jpg';
}

/**
 * Sanitizes an identifier into a clean, filesystem-safe filename token.
 */
export function sanitizeFilenameToken(value: string, fallback = 'file'): string {
  const cleaned = (value || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);
  return cleaned || fallback;
}

/**
 * Builds a clear, filesystem-safe filename for a customer payment receipt screenshot.
 */
export function buildReceiptDownloadFilename(
  orderCode: string,
  utrNumber: string,
  src: string
): string {
  const ext = detectImageExtensionFromSrc(src);
  const safeOrder = sanitizeFilenameToken(orderCode, 'ORDER');
  const safeUtr = sanitizeFilenameToken(utrNumber, 'RECEIPT');
  return `payment-receipt-${safeOrder}-UTR-${safeUtr}.${ext}`;
}

/**
 * Builds a clear, filesystem-safe filename for a customer KYC document photo.
 */
export function buildKycDownloadFilename(
  docType: 'aadhaar' | 'pan',
  customerName: string,
  docNumber: string,
  src: string
): string {
  const ext = detectImageExtensionFromSrc(src);
  const safeName = sanitizeFilenameToken(customerName, 'customer').toLowerCase();
  const safeDoc = sanitizeFilenameToken(docNumber, docType);
  return `kyc-${docType}-${safeName}-${safeDoc}.${ext}`;
}

/**
 * Estimates the exact byte size of a data URL without re-encoding it.
 */
export function estimateDataUrlBytes(src: string): number {
  const trimmed = (src || '').trim();
  if (!trimmed.startsWith('data:')) return 0;
  const commaIdx = trimmed.indexOf(',');
  if (commaIdx < 0) return 0;
  const header = trimmed.slice(0, commaIdx).toLowerCase();
  const payload = trimmed.slice(commaIdx + 1);
  if (header.includes(';base64')) {
    const clean = payload.replace(/\s+/g, '');
    const padding = clean.endsWith('==') ? 2 : clean.endsWith('=') ? 1 : 0;
    return Math.max(0, Math.floor((clean.length * 3) / 4) - padding);
  }
  try {
    return new TextEncoder().encode(decodeURIComponent(payload)).length;
  } catch {
    return payload.length;
  }
}

/**
 * Formats byte count into human-readable KB / MB label.
 */
export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return 'Original';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Converts a data URL directly into an exact byte-for-byte Blob
 * with zero canvas re-encoding or compression loss.
 */
export function dataUrlToBlob(dataUrl: string): Blob {
  const trimmed = (dataUrl || '').trim();
  if (!trimmed.startsWith('data:')) {
    throw new Error('Invalid data URL');
  }
  const commaIdx = trimmed.indexOf(',');
  if (commaIdx < 0) {
    throw new Error('Malformed data URL');
  }

  const header = trimmed.slice(5, commaIdx);
  const body = trimmed.slice(commaIdx + 1);
  const isBase64 = /;base64/i.test(header);
  const mimeType = header.split(';')[0].trim() || 'application/octet-stream';

  if (isBase64) {
    const binaryString = atob(body.replace(/\s+/g, ''));
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return new Blob([bytes], { type: mimeType });
  }

  const decoded = decodeURIComponent(body);
  return new Blob([decoded], { type: mimeType });
}

/**
 * Triggers a direct lossless download of an uploaded image (data URL or remote URL)
 * preserving the original bytes, resolution, and file format.
 */
export async function downloadOriginalImage(
  src: string,
  filename: string
): Promise<DownloadedImageInfo> {
  const trimmed = (src || '').trim();
  if (!trimmed) {
    throw new Error('No image available to download.');
  }

  let blob: Blob | null = null;
  let mimeType = extractMimeTypeFromDataUrl(trimmed) || 'image/jpeg';

  if (trimmed.startsWith('data:')) {
    blob = dataUrlToBlob(trimmed);
    mimeType = blob.type || mimeType;
  } else {
    try {
      const response = await fetch(trimmed, { mode: 'cors' });
      if (response.ok) {
        blob = await response.blob();
        mimeType = blob.type || mimeType;
      }
    } catch {
      // Fallback below to direct anchor download if cross-origin fetch is blocked
    }
  }

  const anchor = document.createElement('a');
  anchor.download = filename;
  anchor.rel = 'noopener noreferrer';

  if (blob) {
    const objectUrl = URL.createObjectURL(blob);
    anchor.href = objectUrl;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
    return {
      filename,
      byteSize: blob.size,
      mimeType,
    };
  }

  anchor.href = trimmed;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  return {
    filename,
    byteSize: 0,
    mimeType,
  };
}
