/**
 * Google Drive URL utilities for zero-server static portfolio hosting (GitHub / Vercel).
 * Supports share links, /file/d/ID/view, open?id=ID, uc?id=ID, thumbnail URLs, or raw IDs.
 */

import { isValidImageFile, sanitizeUrl } from './security';

export function extractDriveFileId(input?: string | null): string | null {
  if (!input) return null;
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Match /d/FILE_ID/ or /file/d/FILE_ID
  const dMatch = trimmed.match(/\/d\/([a-zA-Z0-9_-]{15,})/);
  if (dMatch) return dMatch[1];

  // Match ?id=FILE_ID or &id=FILE_ID
  const idMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]{15,})/);
  if (idMatch) return idMatch[1];

  // Raw Drive file ID pasted directly
  if (/^[a-zA-Z0-9_-]{20,}$/.test(trimmed)) return trimmed;

  return null;
}

export function getDriveThumbnailUrl(fileId: string, width = 1200): string {
  return `https://drive.google.com/thumbnail?id=${encodeURIComponent(fileId)}&sz=w${width}`;
}

export function getDriveFallbackThumbUrl(fileId: string, width = 1200): string {
  return `https://lh3.googleusercontent.com/d/${encodeURIComponent(fileId)}=w${width}`;
}

export function getDrivePreviewUrl(fileId: string): string {
  return `https://drive.google.com/file/d/${encodeURIComponent(fileId)}/preview`;
}

export function getDriveViewUrl(fileId: string): string {
  return `https://drive.google.com/file/d/${encodeURIComponent(fileId)}/view?usp=sharing`;
}

/**
 * Normalizes any cover image input:
 * - If it's a Google Drive share link, converts it to a fast public thumbnail URL.
 * - Otherwise returns the trimmed URL / path / data URL as-is.
 */
export function resolveCoverUrl(input: string, width = 1200): string {
  const trimmed = input.trim();
  if (!trimmed) return '';
  if (trimmed.includes('drive.google.com') || trimmed.includes('docs.google.com')) {
    const id = extractDriveFileId(trimmed);
    if (id) return getDriveThumbnailUrl(id, width);
  }
  return sanitizeUrl(trimmed, { allowDataImage: true });
}

/**
 * Returns the fallback thumbnail URL when a Google Drive thumbnail fails to load.
 */
export function getImageFallback(url: string): string | null {
  if (!url) return null;
  if (url.includes('drive.google.com/thumbnail')) {
    const id = extractDriveFileId(url);
    if (id) return getDriveFallbackThumbUrl(id, 1200);
  }
  return null;
}

/**
 * Compresses an uploaded image file to a lightweight JPEG data URL
 * so custom covers stay crisp and fast inside `projects.json` on GitHub.
 */
export function compressImageToDataUrl(
  file: File,
  maxWidth = 800,
  quality = 0.72
): Promise<string> {
  return new Promise((resolve, reject) => {
    const check = isValidImageFile(file);
    if (!check.ok) {
      reject(new Error(check.error || 'ملف صورة غير صالح.'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}
