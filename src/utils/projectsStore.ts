import { PROJECTS, type ProjectItem } from '../data/portfolio';

const DRAFT_KEY = 'hamdy_portfolio_projects_draft_v1';
const PIN_KEY = 'hamdy_portfolio_admin_pin_v1';
const GH_KEY = 'hamdy_portfolio_gh_config_v1';

export interface GithubPublishConfig {
  repo: string; // e.g. "username/hamdy-fayed-portfolio"
  branch: string; // e.g. "main"
  path: string; // default "public/projects.json"
  token: string; // fine-grained PAT stored ONLY in local browser
}

export type ProjectsSource = 'draft' | 'remote' | 'default';

export interface LoadedProjectsResult {
  projects: ProjectItem[];
  source: ProjectsSource;
}

export function getLocalDraftProjects(): ProjectItem[] | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    return null;
  } catch {
    return null;
  }
}

export function saveLocalDraftProjects(projects: ProjectItem[]): void {
  localStorage.setItem(DRAFT_KEY, JSON.stringify(projects));
}

export function clearLocalDraftProjects(): void {
  localStorage.removeItem(DRAFT_KEY);
}

/**
 * Loads projects for the live site:
 * 1) If the admin has a saved local draft in this browser, show it immediately for live preview.
 * 2) Otherwise fetch `projects.json` relative to Vite base URL (works on GitHub Pages & Vercel!).
 * 3) Fallback to built-in PROJECTS constant.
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
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        return { projects: data, source: 'remote' };
      }
    }
  } catch {
    // Fall back cleanly to built-in data
  }

  return { projects: PROJECTS, source: 'default' };
}

export function downloadProjectsJson(projects: ProjectItem[]): void {
  const blob = new Blob([JSON.stringify(projects, null, 2)], {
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

export function getAdminPin(): string {
  try {
    return localStorage.getItem(PIN_KEY) || '1234';
  } catch {
    return '1234';
  }
}

export function setAdminPin(pin: string): void {
  localStorage.setItem(PIN_KEY, pin.trim() || '1234');
}

export function getGithubConfig(): GithubPublishConfig {
  try {
    const raw = localStorage.getItem(GH_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        repo: parsed.repo || '',
        branch: parsed.branch || 'main',
        path: parsed.path || 'public/projects.json',
        token: parsed.token || '',
      };
    }
  } catch {
    // ignore
  }
  return { repo: '', branch: 'main', path: 'public/projects.json', token: '' };
}

export function saveGithubConfig(cfg: GithubPublishConfig): void {
  localStorage.setItem(GH_KEY, JSON.stringify(cfg));
}

function toBase64Utf8(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/**
 * Commits `projects.json` straight into a GitHub repo via GitHub REST Contents API.
 * Safe for static hosting: token stays strictly inside the admin's own browser localStorage.
 */
export async function publishProjectsToGithub(
  projects: ProjectItem[],
  cfg: GithubPublishConfig
): Promise<{ commitUrl?: string }> {
  const repo = cfg.repo.trim().replace(/^https?:\/\/github\.com\//, '').replace(/\/$/, '');
  const branch = cfg.branch.trim() || 'main';
  const filePath = cfg.path.trim().replace(/^\/+/, '') || 'public/projects.json';
  const token = cfg.token.trim();

  if (!repo || !repo.includes('/')) {
    throw new Error('اكتب اسم الريبو بالشكل الصحيح: username/repo-name');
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

  // Get existing file SHA if it exists
  let sha: string | undefined;
  const getRes = await fetch(`${endpoint}?ref=${encodeURIComponent(branch)}`, { headers });
  if (getRes.ok) {
    const existing = await getRes.json();
    sha = existing.sha;
  } else if (getRes.status !== 404) {
    const err = await getRes.json().catch(() => ({}));
    throw new Error(err.message || `GitHub GET failed (${getRes.status})`);
  }

  const body = {
    message: `chore: update portfolio projects (${projects.length} items)`,
    content: toBase64Utf8(JSON.stringify(projects, null, 2)),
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
