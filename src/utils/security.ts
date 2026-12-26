/**
 * Security & validation helpers for safe static-site rendering,
 * safe storage access, and strict GitHub API input validation.
 */

export function sanitizeUrl(
  raw: string | undefined | null,
  options: { allowDataImage?: boolean; allowMailTel?: boolean } = {}
): string {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';

  // Allow safe relative paths (block protocol-relative //evil.com)
  if (
    (trimmed.startsWith('./') || trimmed.startsWith('/') || trimmed.startsWith('../')) &&
    !trimmed.startsWith('//')
  ) {
    return trimmed;
  }

  // Allow strictly raster data URLs for compressed cover/CV images only
  if (options.allowDataImage && /^data:image\/(jpeg|jpg|png|webp|gif);base64,[a-zA-Z0-9+/=]+$/i.test(trimmed)) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    const proto = parsed.protocol.toLowerCase();
    if (proto === 'https:' || proto === 'http:') return parsed.toString();
    if (options.allowMailTel && (proto === 'mailto:' || proto === 'tel:')) return trimmed;
    return '';
  } catch {
    return '';
  }
}

export function safeGetStorage(store: 'local' | 'session', key: string): string | null {
  try {
    const api = store === 'local' ? window.localStorage : window.sessionStorage;
    return api.getItem(key);
  } catch {
    return null;
  }
}

export function safeSetStorage(store: 'local' | 'session', key: string, value: string): boolean {
  try {
    const api = store === 'local' ? window.localStorage : window.sessionStorage;
    api.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function safeRemoveStorage(store: 'local' | 'session', key: string): void {
  try {
    const api = store === 'local' ? window.localStorage : window.sessionStorage;
    api.removeItem(key);
  } catch {
    // ignore storage errors
  }
}

export function isValidGithubRepo(repo: string): boolean {
  const cleaned = repo.trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\/$/, '');
  return /^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$/.test(cleaned);
}

export function isSafeJsonRepoPath(filePath: string): boolean {
  const cleaned = filePath.trim().replace(/^\/+/, '');
  if (!cleaned || cleaned.includes('..') || cleaned.includes('\\')) return false;
  // Prevent accidentally overwriting workflows, source code, or configs
  if (cleaned.startsWith('.github/') || cleaned.startsWith('src/')) return false;
  return /^[a-zA-Z0-9/_.-]+\.json$/i.test(cleaned);
}

export function isValidImageFile(file: File): { ok: boolean; error?: string } {
  if (!file.type || !file.type.startsWith('image/')) {
    return { ok: false, error: 'اختر ملف صورة صالح (JPG, PNG, WebP).' };
  }
  if (file.type === 'image/svg+xml') {
    return { ok: false, error: 'ملفات SVG غير مسموح برفعها كغلاف لأسباب أمنية.' };
  }
  const maxBytes = 12 * 1024 * 1024;
  if (file.size > maxBytes) {
    return { ok: false, error: 'حجم الصورة كبير جداً (الحد الأقصى 12MB).' };
  }
  return { ok: true };
}
