import {
  CV_DATA,
  EXPERIENCE_LIST,
  GEAR_AND_AWARDS,
  PROFILE,
  SKILLS_LIST,
} from '../data/portfolio';
import { type GithubPublishConfig } from './projectsStore';
import {
  isValidGithubRepo,
  safeGetStorage,
  safeRemoveStorage,
  safeSetStorage,
  sanitizeUrl,
} from './security';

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

export function sanitizeCV(raw: unknown): FullCVData | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  const str = (v: unknown, fb: string) => (typeof v === 'string' ? v : fb);
  const strArr = (v: unknown, fb: string[]) =>
    Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : fb;

  const fullName = str(o.fullName, '').trim();
  if (!fullName) return null;

  const experience = Array.isArray(o.experience)
    ? o.experience
        .filter((x): x is Record<string, unknown> => Boolean(x && typeof x === 'object'))
        .map((e, i) => ({
          id: str(e.id, `exp-${i + 1}`),
          period: str(e.period, ''),
          role: str(e.role, 'Role'),
          company: str(e.company, ''),
          location: str(e.location, ''),
          summary: str(e.summary, ''),
          highlights: strArr(e.highlights, []),
        }))
    : DEFAULT_CV.experience;

  const education = Array.isArray(o.education)
    ? o.education
        .filter((x): x is Record<string, unknown> => Boolean(x && typeof x === 'object'))
        .map((ed, i) => ({
          id: str(ed.id, `edu-${i + 1}`),
          degree: str(ed.degree, ''),
          institution: str(ed.institution, ''),
          period: str(ed.period, ''),
          note: str(ed.note, ''),
        }))
    : DEFAULT_CV.education;

  const skills = Array.isArray(o.skills)
    ? o.skills
        .filter((x): x is Record<string, unknown> => Boolean(x && typeof x === 'object'))
        .map((sk, i) => ({
          id: str(sk.id, `sk-${i + 1}`),
          label: str(sk.label, ''),
          items: str(sk.items, ''),
        }))
    : DEFAULT_CV.skills;

  return {
    fullName,
    headline: str(o.headline, DEFAULT_CV.headline),
    availability: str(o.availability, DEFAULT_CV.availability),
    location: str(o.location, DEFAULT_CV.location),
    email: str(o.email, DEFAULT_CV.email),
    phone: str(o.phone, DEFAULT_CV.phone),
    website: str(o.website, DEFAULT_CV.website),
    instagram: str(o.instagram, DEFAULT_CV.instagram),
    tiktok: str(o.tiktok, DEFAULT_CV.tiktok),
    showPhoto: typeof o.showPhoto === 'boolean' ? o.showPhoto : DEFAULT_CV.showPhoto,
    photoUrl:
      sanitizeUrl(str(o.photoUrl, DEFAULT_CV.photoUrl), { allowDataImage: true }) ||
      DEFAULT_CV.photoUrl,
    summary: str(o.summary, DEFAULT_CV.summary),
    experience,
    education,
    skills,
    software: strArr(o.software, DEFAULT_CV.software),
    equipment: strArr(o.equipment, DEFAULT_CV.equipment),
    certifications: strArr(o.certifications, DEFAULT_CV.certifications),
    exhibitions: strArr(o.exhibitions, DEFAULT_CV.exhibitions),
    languages: strArr(o.languages, DEFAULT_CV.languages),
    updatedYear: str(o.updatedYear, DEFAULT_CV.updatedYear),
  };
}

export function getLocalDraftCV(): FullCVData | null {
  try {
    const raw = safeGetStorage('local', CV_DRAFT_KEY);
    if (!raw) return null;
    return sanitizeCV(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function saveLocalDraftCV(cv: FullCVData): boolean {
  return safeSetStorage('local', CV_DRAFT_KEY, JSON.stringify(cv));
}

export function clearLocalDraftCV(): void {
  safeRemoveStorage('local', CV_DRAFT_KEY);
}

export async function loadCVData(): Promise<{ cv: FullCVData; source: CVSource }> {
  const draft = getLocalDraftCV();
  if (draft) return { cv: draft, source: 'draft' };

  try {
    const base = import.meta.env.BASE_URL || '/';
    const res = await fetch(`${base}cv.json?v=${Date.now()}`, { cache: 'no-store' });
    if (res.ok) {
      const cleaned = sanitizeCV(await res.json());
      if (cleaned) return { cv: cleaned, source: 'remote' };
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
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export async function publishCVToGithub(
  cv: FullCVData,
  cfg: GithubPublishConfig
): Promise<{ commitUrl?: string }> {
  const repo = cfg.repo.trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\/$/, '');
  const branch = cfg.branch.trim() || 'main';
  const token = cfg.token.trim();
  const filePath = 'public/cv.json';

  if (!isValidGithubRepo(repo)) {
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
