import { PROJECTS, type ProjectFrame, type ProjectItem } from '../data/portfolio';
import {
  isSafeJsonRepoPath,
  isValidGithubRepo,
  safeGetStorage,
  safeRemoveStorage,
  safeSetStorage,
  sanitizeUrl,
} from './security';

const DRAFT_KEY = 'hamdy_portfolio_projects_draft_v1';
const PIN_HASH_KEY = 'hamdy_portfolio_admin_pin_hash_v2';
const DEFAULT_ADMIN_HASH = '001586d52a18294d22851da24ada0ff08d702f6313756c9bf1ad7e11808e5682';
const GH_KEY = 'hamdy_portfolio_gh_config_v1';
const GH_TOKEN_SESSION_KEY = 'hamdy_portfolio_gh_token_session_v1';

export interface GithubPublishConfig {
  repo: string; // e.g. "mostafamayad/hamdy.pr"
  branch: string; // e.g. "main"
  path: string; // default "public/projects.json"
  token: string; // stored in sessionStorage by default for tighter security
  rememberToken?: boolean;
}

export type ProjectsSource = 'draft' | 'remote' | 'default';

export interface LoadedProjectsResult {
  projects: ProjectItem[];
  source: ProjectsSource;
}

/**
 * Normalizes and sanitizes any loaded/imported project object so
 * malformed JSON or dangerous URLs can NEVER crash or inject XSS.
 */
export function sanitizeProject(raw: unknown, idx: number): ProjectItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const str = (v: unknown, fb = '') => (typeof v === 'string' ? v : fb);
  const strArr = (v: unknown, fb: string[]) =>
    Array.isArray(v)
      ? v.filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
      : fb;

  const title = str(obj.title).trim();
  if (!title) return null;

  const fallbackCover = './images/project-automotive.jpg';
  const cover =
    sanitizeUrl(str(obj.cover), { allowDataImage: true }) || fallbackCover;
  const videoUrl = sanitizeUrl(str(obj.videoUrl)) || undefined;

  const galleryRaw = Array.isArray(obj.gallery) ? obj.gallery : [];
  const gallery: ProjectFrame[] = galleryRaw
    .map((f): ProjectFrame | null => {
      if (!f || typeof f !== 'object') return null;
      const fo = f as Record<string, unknown>;
      const rawImg = str(fo.image).trim();
      // "@cover" or empty image reuses the project's cover without duplicating huge base64 strings!
      const img =
        !rawImg || rawImg === '@cover'
          ? cover
          : sanitizeUrl(rawImg, { allowDataImage: true }) || cover;
      return {
        label: str(fo.label, 'Frame'),
        caption: str(fo.caption, title),
        image: img,
        ...(typeof fo.filter === 'string' ? { filter: fo.filter } : {}),
      };
    })
    .filter((x): x is ProjectFrame => Boolean(x));

  const summary = str(obj.summary, title);
  const description = strArr(obj.description, [summary]);

  return {
    id: str(obj.id, `project-${idx + 1}`).replace(/[^a-zA-Z0-9_-]/g, '-'),
    code: str(obj.code, String(idx + 1).padStart(2, '0')),
    category: str(obj.category, 'VIDEO · COMMERCIAL'),
    year: str(obj.year, String(new Date().getFullYear())),
    badge: str(obj.badge, `Project · ${new Date().getFullYear()}`),
    title,
    summary,
    description: description.length ? description : [summary],
    client: str(obj.client, 'Client'),
    role: str(obj.role, 'Photographer & Video Editor'),
    deliverables: str(obj.deliverables, '1× Master'),
    duration: typeof obj.duration === 'string' ? obj.duration : undefined,
    cover,
    videoUrl,
    tools: strArr(obj.tools, ['DaVinci Resolve']),
    gear: strArr(obj.gear, ['Sony FX3']),
    rawFilter: str(obj.rawFilter, 'saturate(0.45) contrast(0.76) brightness(0.95)'),
    gradedFilter: str(obj.gradedFilter, 'saturate(1.12) contrast(1.06)'),
    gradeLabel: str(obj.gradeLabel, 'Kodak 2383 Warm'),
    gallery:
      gallery.length > 0
        ? gallery
        : [{ label: 'Cover', caption: `${title} · Main frame`, image: cover }],
  };
}

export function sanitizeProjectsList(data: unknown): ProjectItem[] | null {
  if (!Array.isArray(data)) return null;
  const cleaned = data
    .map((item, idx) => sanitizeProject(item, idx))
    .filter((p): p is ProjectItem => Boolean(p));
  return cleaned.length > 0 ? cleaned : null;
}

export function getLocalDraftProjects(): ProjectItem[] | null {
  try {
    const raw = safeGetStorage('local', DRAFT_KEY);
    if (!raw) return null;
    return sanitizeProjectsList(JSON.parse(raw));
  } catch {
    return null;
  }
}

/**
 * Strips redundant gallery base64 copies before serializing to localStorage/JSON/GitHub.
 * Any gallery frame whose image equals `project.cover` is stored as "@cover" (6 bytes instead of ~150 KB!).
 */
export function compactProjectsForStorage(projects: ProjectItem[]): ProjectItem[] {
  return projects.map((p) => ({
    ...p,
    gallery: (p.gallery || []).map((f) =>
      f.image === p.cover ? { ...f, image: '@cover' } : f
    ),
  }));
}

export function saveLocalDraftProjects(projects: ProjectItem[]): boolean {
  const compacted = compactProjectsForStorage(projects);
  return safeSetStorage('local', DRAFT_KEY, JSON.stringify(compacted));
}

export function clearLocalDraftProjects(): void {
  safeRemoveStorage('local', DRAFT_KEY);
}

/**
 * Loads projects for the live site:
 * 1) Local draft in this browser (for instant admin preview)
 * 2) `projects.json` relative to Vite base URL (GitHub Pages & Vercel)
 * 3) Built-in PROJECTS fallback
 */
export async function loadPortfolioProjects(): Promise<LoadedProjectsResult> {
  const draft = getLocalDraftProjects();
  if (draft) {
    return { projects: draft, source: 'draft' };
  }

  try {
    const base = import.meta.env.BASE_URL || '/';
    const url = `${base}projects.json?v=${Date.now()}`;
    const res = await fetch(url, { cache: 'no-store' });
    if (res.ok) {
      const cleaned = sanitizeProjectsList(await res.json());
      if (cleaned) {
        return { projects: cleaned, source: 'remote' };
      }
    }
  } catch {
    // Fall back cleanly to built-in data
  }

  return { projects: PROJECTS, source: 'default' };
}

export function downloadProjectsJson(projects: ProjectItem[]): void {
  const compacted = compactProjectsForStorage(projects);
  const blob = new Blob([JSON.stringify(compacted, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'projects.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function sha256Hex(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function verifyAdminPassword(input: string): Promise<boolean> {
  const cleaned = input.trim();
  if (!cleaned) return false;
  const storedHash = safeGetStorage('local', PIN_HASH_KEY) || DEFAULT_ADMIN_HASH;
  const enteredHash = await sha256Hex(cleaned);
  return enteredHash === storedHash;
}

export async function setAdminPassword(newPass: string): Promise<boolean> {
  const cleaned = newPass.trim();
  if (!cleaned) return false;
  const hash = await sha256Hex(cleaned);
  return safeSetStorage('local', PIN_HASH_KEY, hash);
}

export function getGithubConfig(): GithubPublishConfig {
  try {
    const raw = safeGetStorage('local', GH_KEY);
    const sessionToken = safeGetStorage('session', GH_TOKEN_SESSION_KEY) || '';
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        repo: typeof parsed.repo === 'string' ? parsed.repo : 'mostafamayad/hamdy.pr',
        branch: typeof parsed.branch === 'string' ? parsed.branch : 'main',
        path: typeof parsed.path === 'string' ? parsed.path : 'public/projects.json',
        token: sessionToken || (parsed.rememberToken && typeof parsed.token === 'string' ? parsed.token : ''),
        rememberToken: Boolean(parsed.rememberToken),
      };
    }
  } catch {
    // ignore
  }
  return {
    repo: 'mostafamayad/hamdy.pr',
    branch: 'main',
    path: 'public/projects.json',
    token: safeGetStorage('session', GH_TOKEN_SESSION_KEY) || '',
    rememberToken: false,
  };
}

export function saveGithubConfig(cfg: GithubPublishConfig): void {
  // Store token in sessionStorage by default (safer than persistent localStorage!)
  if (cfg.token.trim()) {
    safeSetStorage('session', GH_TOKEN_SESSION_KEY, cfg.token.trim());
  } else {
    safeRemoveStorage('session', GH_TOKEN_SESSION_KEY);
  }
  safeSetStorage(
    'local',
    GH_KEY,
    JSON.stringify({
      repo: cfg.repo.trim(),
      branch: cfg.branch.trim() || 'main',
      path: cfg.path.trim() || 'public/projects.json',
      rememberToken: Boolean(cfg.rememberToken),
      token: cfg.rememberToken ? cfg.token.trim() : '',
    })
  );
}

export function clearGithubToken(): void {
  safeRemoveStorage('session', GH_TOKEN_SESSION_KEY);
  const current = getGithubConfig();
  safeSetStorage(
    'local',
    GH_KEY,
    JSON.stringify({
      repo: current.repo,
      branch: current.branch,
      path: current.path,
      rememberToken: false,
      token: '',
    })
  );
}

function toBase64Utf8(str: string): string {
  const bytes = new TextEncoder().encode(str);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

/**
 * Commits `projects.json` straight into a GitHub repo via GitHub REST Contents API.
 */
export async function publishProjectsToGithub(
  projects: ProjectItem[],
  cfg: GithubPublishConfig
): Promise<{ commitUrl?: string }> {
  const repo = cfg.repo.trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\/$/, '');
  const branch = cfg.branch.trim() || 'main';
  const filePath = cfg.path.trim().replace(/^\/+/, '') || 'public/projects.json';
  const token = cfg.token.trim();

  if (!isValidGithubRepo(repo)) {
    throw new Error('اكتب اسم الريبو بالشكل الصحيح: username/repo-name');
  }
  if (!isSafeJsonRepoPath(filePath)) {
    throw new Error('مسار الملف غير آمن — يجب أن يكون ملف JSON خارج src/ و .github/.');
  }
  if (!token) {
    throw new Error('أدخل GitHub Personal Access Token أولاً.');
  }

  const endpoint = `https://api.github.com/repos/${repo}/contents/${filePath}`;
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json',
  };

  let sha: string | undefined;
  const getRes = await fetch(`${endpoint}?ref=${encodeURIComponent(branch)}`, { headers });
  if (getRes.ok) {
    const existing = await getRes.json();
    sha = existing.sha;
  } else if (getRes.status !== 404) {
    const err = await getRes.json().catch(() => ({}));
    throw new Error(err.message || `GitHub GET failed (${getRes.status})`);
  }

  const compacted = compactProjectsForStorage(projects);
  const body = {
    message: `chore: update portfolio projects (${projects.length} items)`,
    content: toBase64Utf8(JSON.stringify(compacted, null, 2)),
    branch,
    ...(sha ? { sha } : {}),
  };

  const putRes = await fetch(endpoint, {
    method: 'PUT',
    headers,
    body: JSON.stringify(body),
  });

  if (!putRes.ok) {
    const err = await putRes.json().catch(() => ({}));
    throw new Error(err.message || `GitHub publish failed (${putRes.status})`);
  }

  const result = await putRes.json();
  return { commitUrl: result?.commit?.html_url };
}
