import {
  CV_DATA,
  EXPERIENCE_LIST,
  GEAR_AND_AWARDS,
  PROFILE,
  SKILLS_LIST,
} from '../data/portfolio';
import { type GithubPublishConfig } from './projectsStore';

export interface CVExperienceEntry {
  id: string;
  period: string;
  role: string;
  company: string;
  location: string;
  summary: string;
  highlights: string[];
}

export interface CVEducationEntry {
  id: string;
  degree: string;
  institution: string;
  period: string;
  note: string;
}

export interface CVSkillGroup {
  id: string;
  label: string;
  items: string;
}

export interface FullCVData {
  fullName: string;
  headline: string;
  availability: string;
  location: string;
  email: string;
  phone: string;
  website: string;
  instagram: string;
  tiktok: string;
  showPhoto: boolean;
  photoUrl: string;
  summary: string;
  experience: CVExperienceEntry[];
  education: CVEducationEntry[];
  skills: CVSkillGroup[];
  software: string[];
  equipment: string[];
  certifications: string[];
  exhibitions: string[];
  languages: string[];
  updatedYear: string;
}

export type CVSource = 'draft' | 'remote' | 'default';

const CV_DRAFT_KEY = 'hamdy_portfolio_cv_draft_v1';

export const DEFAULT_CV: FullCVData = {
  fullName: CV_DATA.fullName,
  headline: CV_DATA.headline,
  availability: 'Available for commercial & editorial bookings',
  location: CV_DATA.location,
  email: CV_DATA.email,
  phone: CV_DATA.phone,
  website: CV_DATA.website,
  instagram: PROFILE.handle,
  tiktok: PROFILE.tiktokHandle,
  showPhoto: true,
  photoUrl: './images/portrait-hamdy.jpg',
  summary: CV_DATA.summary,
  experience: EXPERIENCE_LIST.map((e) => ({
    id: e.id,
    period: e.period,
    role: e.role,
    company: e.company.replace(/\s*·\s*Cairo$/i, ''),
    location: e.location,
    summary: e.description,
    highlights: e.credentials.map((c) => `${c.title} (${c.year})`),
  })),
  education: [
    {
      id: 'edu-1',
      degree: CV_DATA.education.degree,
      institution: CV_DATA.education.school,
      period: CV_DATA.education.year,
      note: CV_DATA.education.note,
    },
  ],
  skills: SKILLS_LIST.filter((s) => s.group !== 'Languages').map((s, i) => ({
    id: `sk-${i + 1}`,
    label: s.group,
    items: s.items,
  })),
  software: [
    'DaVinci Resolve Studio',
    'Adobe Premiere Pro',
    'After Effects',
    'Capture One Pro',
    'Lightroom Classic',
    'Photoshop',
  ],
  equipment: GEAR_AND_AWARDS[0].specs,
  certifications: CV_DATA.certificates,
  exhibitions: CV_DATA.exhibitions,
  languages: ['Arabic — Native', 'English — Professional Working Proficiency'],
  updatedYear: String(new Date().getFullYear()),
};

export function getLocalDraftCV(): FullCVData | null {
  try {
    const raw = localStorage.getItem(CV_DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && parsed.fullName) {
      return { ...DEFAULT_CV, ...parsed };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveLocalDraftCV(cv: FullCVData): void {
  localStorage.setItem(CV_DRAFT_KEY, JSON.stringify(cv));
}

export function clearLocalDraftCV(): void {
  localStorage.removeItem(CV_DRAFT_KEY);
}

export async function loadCVData(): Promise<{ cv: FullCVData; source: CVSource }> {
  const draft = getLocalDraftCV();
  if (draft) return { cv: draft, source: 'draft' };

  try {
    const base = import.meta.env.BASE_URL || '/';
    const res = await fetch(`${base}cv.json?v=${Date.now()}`, { cache: 'no-store' });
    if (res.ok) {
      const parsed = await res.json();
      if (parsed && typeof parsed === 'object' && parsed.fullName) {
        return { cv: { ...DEFAULT_CV, ...parsed }, source: 'remote' };
      }
    }
  } catch {
    // fallback cleanly
  }
  return { cv: DEFAULT_CV, source: 'default' };
}

export function downloadCVJson(cv: FullCVData): void {
  const blob = new Blob([JSON.stringify(cv, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'cv.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function toBase64Utf8(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export async function publishCVToGithub(
  cv: FullCVData,
  cfg: GithubPublishConfig
): Promise<{ commitUrl?: string }> {
  const repo = cfg.repo.trim().replace(/^https?:\/\/github\.com\//, '').replace(/\/$/, '');
  const branch = cfg.branch.trim() || 'main';
  const token = cfg.token.trim();
  const filePath = 'public/cv.json';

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

  let sha: string | undefined;
  const getRes = await fetch(`${endpoint}?ref=${encodeURIComponent(branch)}`, { headers });
  if (getRes.ok) {
    const existing = await getRes.json();
    sha = existing.sha;
  } else if (getRes.status !== 404) {
    const err = await getRes.json().catch(() => ({}));
    throw new Error(err.message || `GitHub GET failed (${getRes.status})`);
  }

  const putRes = await fetch(endpoint, {
    method: 'PUT',
    headers,
    body: JSON.stringify({
      message: `chore: update CV for ${cv.fullName}`,
      content: toBase64Utf8(JSON.stringify(cv, null, 2)),
      branch,
      ...(sha ? { sha } : {}),
    }),
  });

  if (!putRes.ok) {
    const err = await putRes.json().catch(() => ({}));
    throw new Error(err.message || `GitHub publish failed (${putRes.status})`);
  }

  const result = await putRes.json();
  return { commitUrl: result?.commit?.html_url };
}
