import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  CloudUpload,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Film,
  FolderGit2,
  Image as ImageIcon,
  Lock,
  Plus,
  RotateCcw,
  Save,
  Settings,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { PROJECTS, type ProjectItem } from '../data/portfolio';
import {
  compressImageToDataUrl,
  extractDriveFileId,
  getDriveFallbackThumbUrl,
  getDrivePreviewUrl,
  getDriveThumbnailUrl,
  getDriveViewUrl,
  getImageFallback,
  resolveCoverUrl,
} from '../utils/drive';
import {
  clearGithubToken,
  clearLocalDraftProjects,
  downloadProjectsJson,
  getGithubConfig,
  publishProjectsToGithub,
  sanitizeProjectsList,
  saveGithubConfig,
  saveLocalDraftProjects,
  setAdminPassword,
  verifyAdminPassword,
  type GithubPublishConfig,
  type ProjectsSource,
} from '../utils/projectsStore';
import { safeGetStorage, safeSetStorage, sanitizeUrl } from '../utils/security';
import { type CVSource, type FullCVData } from '../utils/cvStore';
import { AdminCVEditor } from './AdminCVEditor';

function createEmptyProject(nextNum: number): ProjectItem {
  const code = String(nextNum).padStart(2, '0');
  const year = String(new Date().getFullYear());
  return {
    id: `project-${Date.now()}`,
    code,
    category: 'VIDEO · COMMERCIAL REEL',
    year,
    badge: `New Video · ${year}`,
    title: '',
    summary: '',
    description: [''],
    client: '',
    role: 'Photographer & Video Editor',
    deliverables: '1× 4K Master + Reels',
    duration: '01:00',
    cover: '',
    videoUrl: '',
    tools: ['DaVinci Resolve', 'Premiere Pro'],
    gear: ['Sony FX3'],
    rawFilter: 'saturate(0.45) contrast(0.76) brightness(0.95)',
    gradedFilter: 'saturate(1.12) contrast(1.06)',
    gradeLabel: 'Kodak 2383 Warm',
    gallery: [],
  };
}

export function AdminPage({
  projects,
  source,
  onProjectsChange,
  cv,
  cvSource,
  onCVChange,
  onPreviewCV,
  onExit,
}: {
  projects: ProjectItem[];
  source: ProjectsSource;
  onProjectsChange: (next: ProjectItem[], newSource: ProjectsSource) => void;
  cv: FullCVData;
  cvSource: CVSource;
  onCVChange: (next: FullCVData, src: CVSource) => void;
  onPreviewCV: () => void;
  onExit: () => void;
}) {
  const [unlocked, setUnlocked] = useState(
    () => safeGetStorage('session', 'hamdy_admin_unlocked') === '1'
  );
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState(0);

  const [tab, setTab] = useState<'editor' | 'cv' | 'publish'>('editor');
  const [selectedId, setSelectedId] = useState<string>(projects[0]?.id || '');
  const [form, setForm] = useState<ProjectItem>(() =>
    projects[0] ? { ...projects[0] } : createEmptyProject(1)
  );
  const [isNew, setIsNew] = useState(false);
  const [toast, setToast] = useState<{ text: string; type: 'ok' | 'err' } | null>(null);
  const [coverUrlDraft, setCoverUrlDraft] = useState(form.cover);
  const [toolsText, setToolsText] = useState((form.tools || []).join(', '));
  const [gearText, setGearText] = useState((form.gear || []).join(', '));
  const [previewVideoOpen, setPreviewVideoOpen] = useState(false);

  // GitHub Publish & Settings state
  const [ghConfig, setGhConfig] = useState<GithubPublishConfig>(() => getGithubConfig());
  const [publishing, setPublishing] = useState(false);
  const [newPin, setNewPin] = useState('');
  const [copiedJson, setCopiedJson] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  const showToast = (text: string, type: 'ok' | 'err' = 'ok') => {
    setToast({ text, type });
    window.setTimeout(() => setToast(null), 3400);
  };

  // Sync editor form when selecting another project
  const loadIntoForm = (item: ProjectItem, creating = false) => {
    setIsNew(creating);
    setSelectedId(creating ? '__new__' : item.id);
    setForm({
      ...item,
      description: item.description?.length ? [...item.description] : [item.summary || ''],
      tools: item.tools ? [...item.tools] : [],
      gear: item.gear ? [...item.gear] : [],
      gallery: item.gallery ? [...item.gallery] : [],
    });
    setCoverUrlDraft(item.cover || '');
    setToolsText((item.tools || []).join(', '));
    setGearText((item.gear || []).join(', '));
    setPreviewVideoOpen(false);
  };

  useEffect(() => {
    if (!isNew && projects.length > 0 && !projects.some((p) => p.id === selectedId)) {
      loadIntoForm(projects[0], false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projects]);

  // Smart Google Drive detection on video URL
  const videoDriveId = useMemo(() => extractDriveFileId(form.videoUrl), [form.videoUrl]);
  const autoDriveThumb = videoDriveId ? getDriveThumbnailUrl(videoDriveId, 1200) : '';
  const autoDriveFallback = videoDriveId ? getDriveFallbackThumbUrl(videoDriveId, 1200) : '';

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (Date.now() < lockedUntil) {
      const secs = Math.ceil((lockedUntil - Date.now()) / 1000);
      setPinError(`محاولات كثيرة خاطئة — حاول بعد ${secs} ثانية.`);
      return;
    }
    try {
      const ok = await verifyAdminPassword(pinInput);
      if (ok) {
        safeSetStorage('session', 'hamdy_admin_unlocked', '1');
        setUnlocked(true);
        setPinError('');
        setFailedAttempts(0);
      } else {
        const nextFails = failedAttempts + 1;
        setFailedAttempts(nextFails);
        if (nextFails >= 5) {
          setLockedUntil(Date.now() + 30_000);
          setFailedAttempts(0);
          setPinError('تم إيقاف المحاولات مؤقتاً لمدة 30 ثانية للحماية.');
        } else {
          setPinError(`كلمة المرور غير صحيحة (${nextFails}/5).`);
        }
      }
    } catch {
      setPinError('تعذّر التحقق من كلمة المرور في هذا المتصفح.');
    }
  };

  const handleUseDriveThumb = () => {
    if (!autoDriveThumb) return;
    setForm((prev) => ({ ...prev, cover: autoDriveThumb }));
    setCoverUrlDraft(autoDriveThumb);
    showToast('تم سحب غلاف الفيديو تلقائياً من Google Drive ✓');
  };

  const handleApplyCoverUrl = (raw: string) => {
    setCoverUrlDraft(raw);
    const resolved = resolveCoverUrl(raw, 1200);
    setForm((prev) => ({ ...prev, cover: resolved }));
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file, 800, 0.72);
      setForm((prev) => ({ ...prev, cover: dataUrl }));
      setCoverUrlDraft('');
      showToast('تم رفع وضغط صورة الغلاف بنجاح ✓');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'تعذّر قراءة الصورة. جرّب صورة JPG أو PNG أخرى.',
        'err'
      );
    }
    e.target.value = '';
  };

  const handleSaveProject = () => {
    if (!form.title.trim()) {
      showToast('من فضلك اكتب اسم المشروع أو الفيديو أولاً.', 'err');
      return;
    }

    const finalCover =
      sanitizeUrl(form.cover.trim(), { allowDataImage: true }) ||
      autoDriveThumb ||
      './images/project-automotive.jpg';
    const safeVid = sanitizeUrl(form.videoUrl) || undefined;
    if (form.videoUrl?.trim() && !safeVid) {
      showToast('رابط الفيديو غير آمن أو غير صالح (استخدم رابط https://).', 'err');
      return;
    }
    const tools = toolsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const gear = gearText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const descClean = form.description.map((d) => d.trim()).filter(Boolean);
    const cleaned: ProjectItem = {
      ...form,
      id: isNew
        ? `${form.title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '') || 'project'}-${Date.now().toString(36)}`
        : form.id,
      title: form.title.trim(),
      summary: form.summary.trim() || descClean[0] || form.title.trim(),
      description: descClean.length ? descClean : [form.summary.trim() || form.title.trim()],
      cover: finalCover,
      videoUrl: safeVid,
      tools: tools.length ? tools : ['DaVinci Resolve'],
      gear: gear.length ? gear : ['Sony FX3'],
      gallery: [
        {
          label: 'Cover',
          caption: `${form.title.trim()} · Main frame`,
          image: finalCover,
        },
        {
          label: 'LOG preview',
          caption: 'Pre-grade flat profile',
          image: finalCover,
          filter: form.rawFilter || 'saturate(0.45) contrast(0.76) brightness(0.95)',
        },
        {
          label: 'Monochrome',
          caption: 'B&W cinema frame',
          image: finalCover,
          filter: 'grayscale(1) contrast(1.22)',
        },
        {
          label: 'Amber grade',
          caption: 'Warm Kodak study',
          image: finalCover,
          filter: 'sepia(0.26) saturate(1.18) contrast(1.06)',
        },
      ],
    };

    const updated = isNew
      ? [cleaned, ...projects].map((p, idx) => ({ ...p, code: String(idx + 1).padStart(2, '0') }))
      : projects.map((p) => (p.id === cleaned.id ? cleaned : p));

    // Always update live app state so user can preview, download JSON, or publish to GitHub even if browser storage is full
    onProjectsChange(updated, 'draft');
    setIsNew(false);
    setSelectedId(cleaned.id);
    setForm(updated.find((p) => p.id === cleaned.id) || cleaned);

    const saved = saveLocalDraftProjects(updated);
    if (!saved) {
      showToast(
        'تم الحفظ مؤقتاً في الجلسة (مساحة المتصفح امتلأت) — اضغط "نشر على GitHub" أو "تحميل projects.json" لحفظه نهائياً.',
        'err'
      );
      return;
    }
    showToast(isNew ? 'تمت إضافة المشروع وحفظه محلياً ✓' : 'تم حفظ التعديلات بنجاح ✓');
  };

  const handleDelete = (id: string) => {
    if (projects.length <= 1) {
      showToast('يجب الإبقاء على مشروع واحد على الأقل.', 'err');
      return;
    }
    if (!window.confirm('هل أنت متأكد من حذف هذا المشروع؟')) return;
    const next = projects
      .filter((p) => p.id !== id)
      .map((p, idx) => ({ ...p, code: String(idx + 1).padStart(2, '0') }));
    saveLocalDraftProjects(next);
    onProjectsChange(next, 'draft');
    if (next[0]) loadIntoForm(next[0], false);
    showToast('تم حذف المشروع.');
  };

  const handleMove = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= projects.length) return;
    const copy = [...projects];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    const reindexed = copy.map((p, i) => ({ ...p, code: String(i + 1).padStart(2, '0') }));
    saveLocalDraftProjects(reindexed);
    onProjectsChange(reindexed, 'draft');
    const updatedSel = reindexed.find((p) => p.id === selectedId);
    if (updatedSel) setForm((prev) => ({ ...prev, code: updatedSel.code }));
  };

  const handleDuplicate = (item: ProjectItem) => {
    const dup: ProjectItem = {
      ...item,
      id: `${item.id}-copy-${Date.now().toString(36)}`,
      title: `${item.title} (Copy)`,
    };
    const next = [dup, ...projects].map((p, i) => ({ ...p, code: String(i + 1).padStart(2, '0') }));
    saveLocalDraftProjects(next);
    onProjectsChange(next, 'draft');
    loadIntoForm(dup, false);
    showToast('تم نسخ المشروع.');
  };

  const handleCopyJson = async () => {
    try {
      const compacted = projects.map((p) => ({
        ...p,
        gallery: (p.gallery || []).map((f) => (f.image === p.cover ? { ...f, image: '@cover' } : f)),
      }));
      await navigator.clipboard.writeText(JSON.stringify(compacted, null, 2));
      setCopiedJson(true);
      showToast('تم نسخ ملف projects.json ✓');
      window.setTimeout(() => setCopiedJson(false), 1800);
    } catch {
      showToast('تعذّر النسخ، استخدم زر التحميل.', 'err');
    }
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = sanitizeProjectsList(JSON.parse(text));
      if (!parsed) throw new Error();
      const saved = saveLocalDraftProjects(parsed);
      if (!saved) {
        showToast('حجم الملف أكبر من مساحة حفظ المتصفح المحلية.', 'err');
        return;
      }
      onProjectsChange(parsed, 'draft');
      loadIntoForm(parsed[0], false);
      showToast(`تم استيراد ${parsed.length} مشروع بنجاح ✓`);
    } catch {
      showToast('ملف JSON غير صالح.', 'err');
    }
    e.target.value = '';
  };

  const handlePublishGithub = async () => {
    setPublishing(true);
    saveGithubConfig(ghConfig);
    try {
      const { commitUrl } = await publishProjectsToGithub(projects, ghConfig);
      clearLocalDraftProjects();
      onProjectsChange(projects, 'remote');
      showToast(
        commitUrl
          ? 'تم النشر على GitHub مباشرة بنجاح ✓ الموقع سيتحدث للجميع!'
          : 'تم رفع projects.json على GitHub ✓'
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'فشل النشر على GitHub.', 'err');
    } finally {
      setPublishing(false);
    }
  };

  const handleResetDefaults = () => {
    if (!window.confirm('هل تريد استرجاع المشاريع الافتراضية وحذف المسودة المحلية؟')) return;
    clearLocalDraftProjects();
    onProjectsChange(PROJECTS, 'default');
    loadIntoForm(PROJECTS[0], false);
    showToast('تم استرجاع البيانات الافتراضية.');
  };

  const handleImgFallback = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    if (img.dataset.fbApplied) return;
    const fb = getImageFallback(img.src);
    if (fb) {
      img.dataset.fbApplied = '1';
      img.src = fb;
    }
  };

  // ---------------- PIN LOCK SCREEN ----------------
  if (!unlocked) {
    return (
      <div className="admin-lock-screen" dir="rtl">
        <div className="admin-lock-card">
          <div className="admin-lock-icon">
            <Lock size={24} />
          </div>
          <h1>لوحة تحكم Hamdy Fayed</h1>
          <p>
            أدخل رمز الدخول للتحكم في المشاريع، صور الغلاف، وروابط فيديوهات Google Drive.
          </p>
          <form onSubmit={handleUnlock} className="admin-lock-form">
            <input
              type="password"
              autoComplete="current-password"
              placeholder="أدخل كلمة المرور"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              autoFocus
            />
            {pinError && <span className="admin-err">{pinError}</span>}
            <button type="submit" className="pill pill-acid" style={{ width: '100%' }}>
              دخول للوحة التحكم
            </button>
          </form>
          <button type="button" className="admin-back-link" onClick={onExit}>
            ← الرجوع للموقع
          </button>
        </div>
      </div>
    );
  }

  // ---------------- MAIN DASHBOARD ----------------
  return (
    <div className="admin-shell" dir="rtl">
      {toast && (
        <div className={`admin-toast ${toast.type === 'err' ? 'err' : ''}`}>
          {toast.text}
        </div>
      )}

      {/* Top Sticky Bar */}
      <header className="admin-topbar">
        <div className="admin-brand">
          <button type="button" className="pill" onClick={onExit} style={{ height: 40, padding: '0 16px' }}>
            <ArrowLeft size={15} />
            عرض الموقع
          </button>
          <div>
            <strong>H.F Admin Studio</strong>
            <span className={`source-badge ${source}`}>
              {source === 'draft' ? 'مسودة محلية غير منشورة' : source === 'remote' ? 'متزامن مع projects.json' : 'بيانات افتراضية'}
            </span>
          </div>
        </div>

        <div className="admin-top-actions">
          <div className="admin-tabs">
            <button
              type="button"
              className={tab === 'editor' ? 'active' : ''}
              onClick={() => setTab('editor')}
            >
              <Film size={14} />
              المشاريع والفيديوهات
            </button>
            <button
              type="button"
              className={tab === 'cv' ? 'active' : ''}
              onClick={() => setTab('cv')}
            >
              <FileText size={14} />
              بيانات الـ CV
            </button>
            <button
              type="button"
              className={tab === 'publish' ? 'active' : ''}
              onClick={() => setTab('publish')}
            >
              <FolderGit2 size={14} />
              النشر على GitHub والإعدادات
            </button>
          </div>

          <button
            type="button"
            className="pill pill-acid"
            style={{ height: 40, padding: '0 18px', fontSize: 13 }}
            onClick={() => downloadProjectsJson(projects)}
          >
            <Download size={14} />
            تحميل projects.json
          </button>
        </div>
      </header>

      {tab === 'cv' ? (
        <AdminCVEditor
          cv={cv}
          source={cvSource}
          onCVChange={onCVChange}
          onPreviewCV={onPreviewCV}
          showToast={showToast}
        />
      ) : tab === 'editor' ? (
        <div className="admin-layout">
          {/* Sidebar: Projects List */}
          <aside className="admin-sidebar">
            <div className="admin-sidebar-head">
              <h2>الأعمال ({projects.length})</h2>
              <button
                type="button"
                className="pill pill-acid"
                style={{ height: 36, padding: '0 14px', fontSize: 12.5 }}
                onClick={() => loadIntoForm(createEmptyProject(projects.length + 1), true)}
              >
                <Plus size={14} />
                إضافة فيديو / مشروع
              </button>
            </div>

            <div className="admin-list">
              {projects.map((item, idx) => {
                const hasVid = Boolean(item.videoUrl && item.videoUrl.trim());
                return (
                  <div
                    key={item.id}
                    className={`admin-item ${selectedId === item.id && !isNew ? 'active' : ''}`}
                    onClick={() => loadIntoForm(item, false)}
                  >
                    <img
                      src={item.cover}
                      alt={item.title}
                      onError={handleImgFallback}
                    />
                    <div className="admin-item-info">
                      <span className="admin-item-code">
                        #{item.code} {hasVid ? '· 🎬 Drive Video' : '· 📷 Photo'}
                      </span>
                      <strong>{item.title}</strong>
                      <small>{item.client || item.category}</small>
                    </div>
                    <div className="admin-item-actions" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        title="أعلى"
                        disabled={idx === 0}
                        onClick={() => handleMove(idx, -1)}
                      >
                        <ArrowUp size={13} />
                      </button>
                      <button
                        type="button"
                        title="أسفل"
                        disabled={idx === projects.length - 1}
                        onClick={() => handleMove(idx, 1)}
                      >
                        <ArrowDown size={13} />
                      </button>
                      <button
                        type="button"
                        title="نسخ"
                        onClick={() => handleDuplicate(item)}
                      >
                        <Copy size={13} />
                      </button>
                      <button
                        type="button"
                        title="حذف"
                        className="danger"
                        onClick={() => handleDelete(item.id)}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </aside>

          {/* Main Editor */}
          <section className="admin-editor">
            <div className="admin-editor-head">
              <div>
                <span className="meta" style={{ color: 'var(--acid)' }}>
                  {isNew ? 'NEW ENTRY' : `EDITING #${form.code}`}
                </span>
                <h2>{isNew ? 'إضافة فيديو أو مشروع جديد' : `تعديل: ${form.title || 'مشروع'}`}</h2>
              </div>

              <button type="button" className="pill pill-acid" onClick={handleSaveProject}>
                <Save size={15} />
                {isNew ? 'حفظ وإضافة للموقع' : 'حفظ التعديلات'}
              </button>
            </div>

            {/* GOOGLE DRIVE VIDEO BOX */}
            <div className="admin-panel-box highlight">
              <div className="panel-box-title">
                <Film size={17} color="var(--acid)" />
                <div>
                  <h3>رابط الفيديو (Google Drive)</h3>
                  <p>
                    الصق رابط الفيديو من Google Drive (تأكد إنه مضبوط على: <strong>Anyone with the link · Viewer</strong>).
                  </p>
                </div>
              </div>

              <div className="admin-row-inline">
                <input
                  type="url"
                  dir="ltr"
                  placeholder="https://drive.google.com/file/d/FILE_ID/view?usp=sharing"
                  value={form.videoUrl || ''}
                  onChange={(e) => setForm((p) => ({ ...p, videoUrl: e.target.value }))}
                />
                {videoDriveId && (
                  <button
                    type="button"
                    className="pill"
                    style={{ height: 44 }}
                    onClick={() => setPreviewVideoOpen((v) => !v)}
                  >
                    {previewVideoOpen ? 'إخفاء المعاينة' : 'معاينة الفيديو'}
                  </button>
                )}
              </div>

              {videoDriveId && (
                <div className="drive-detected-bar">
                  <span className="drive-ok">
                    <Check size={14} /> تم التعرف على رابط Drive بنجاح — ID: <code>{videoDriveId}</code>
                  </span>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="pill pill-acid"
                      style={{ height: 34, padding: '0 14px', fontSize: 12 }}
                      onClick={handleUseDriveThumb}
                    >
                      <Sparkles size={13} />
                      استخدام غلاف الفيديو تلقائياً
                    </button>
                    <a
                      href={getDriveViewUrl(videoDriveId)}
                      target="_blank"
                      rel="noreferrer"
                      className="pill"
                      style={{ height: 34, padding: '0 12px', fontSize: 12 }}
                    >
                      فتح في Drive <ExternalLink size={12} />
                    </a>
                  </div>
                </div>
              )}

              {videoDriveId && autoDriveThumb && (
                <div className="drive-auto-preview">
                  <img
                    src={autoDriveThumb}
                    alt="Auto Drive Thumbnail"
                    onError={(e) => {
                      const img = e.currentTarget;
                      if (!img.dataset.fb) {
                        img.dataset.fb = '1';
                        img.src = autoDriveFallback;
                      }
                    }}
                  />
                  <span>معاينة الغلاف المسحوب تلقائياً من فيديو Drive (لو مش ظاهر تأكد إن المشاركة Public)</span>
                </div>
              )}

              {previewVideoOpen && videoDriveId && (
                <div className="drive-iframe-wrap">
                  <iframe
                    src={getDrivePreviewUrl(videoDriveId)}
                    title="Drive Preview"
                    allow="autoplay; fullscreen"
                    allowFullScreen
                  />
                </div>
              )}
            </div>

            {/* COVER IMAGE PICKER */}
            <div className="admin-panel-box">
              <div className="panel-box-title">
                <ImageIcon size={17} color="var(--acid)" />
                <div>
                  <h3>صورة الغلاف (Cover Image)</h3>
                  <p>ارفع غلاف من جهازك (يُضغط تلقائياً)، أو الصق رابط صورة، أو استخدم غلاف فيديو Drive.</p>
                </div>
              </div>

              <div className="cover-picker-grid">
                <div className="cover-live-box">
                  {form.cover ? (
                    <img src={form.cover} alt="Cover preview" onError={handleImgFallback} />
                  ) : (
                    <div className="cover-empty">لا توجد صورة غلاف</div>
                  )}
                </div>

                <div className="cover-controls">
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={handleCoverUpload}
                    />
                    <button
                      type="button"
                      className="pill pill-acid"
                      style={{ height: 40, fontSize: 13 }}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Upload size={14} />
                      رفع صورة من الجهاز
                    </button>
                    {videoDriveId && (
                      <button
                        type="button"
                        className="pill"
                        style={{ height: 40, fontSize: 13 }}
                        onClick={handleUseDriveThumb}
                      >
                        <Sparkles size={14} />
                        غلاف Drive التلقائي
                      </button>
                    )}
                  </div>

                  <label className="ad-field">
                    <span>أو الصق رابط صورة مباشر / رابط صورة من Drive</span>
                    <input
                      type="text"
                      dir="ltr"
                      placeholder="https://... أو /images/project-automotive.jpg"
                      value={coverUrlDraft}
                      onChange={(e) => handleApplyCoverUrl(e.target.value)}
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* METADATA FIELDS */}
            <div className="admin-panel-box">
              <div className="ad-grid-2">
                <label className="ad-field">
                  <span>اسم المشروع / الفيديو *</span>
                  <input
                    type="text"
                    placeholder="مثال: Wedding Highlight 2026"
                    value={form.title}
                    onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                  />
                </label>

                <label className="ad-field">
                  <span>التصنيف (يفيد الفلاتر في الموقع)</span>
                  <input
                    type="text"
                    dir="ltr"
                    placeholder="COMMERCIAL FILM / FASHION / MUSIC VIDEO"
                    value={form.category}
                    onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                  />
                </label>

                <label className="ad-field">
                  <span>العميل (Client)</span>
                  <input
                    type="text"
                    placeholder="اسم العميل أو البراند"
                    value={form.client}
                    onChange={(e) => setForm((p) => ({ ...p, client: e.target.value }))}
                  />
                </label>

                <label className="ad-field">
                  <span>السنة والشارة (Badge)</span>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      type="text"
                      style={{ width: 92 }}
                      dir="ltr"
                      value={form.year}
                      onChange={(e) => setForm((p) => ({ ...p, year: e.target.value }))}
                    />
                    <input
                      type="text"
                      placeholder="Featured · 2026"
                      value={form.badge}
                      onChange={(e) => setForm((p) => ({ ...p, badge: e.target.value }))}
                    />
                  </div>
                </label>

                <label className="ad-field">
                  <span>مدة الفيديو (Duration)</span>
                  <input
                    type="text"
                    dir="ltr"
                    placeholder="01:24"
                    value={form.duration || ''}
                    onChange={(e) => setForm((p) => ({ ...p, duration: e.target.value }))}
                  />
                </label>

                <label className="ad-field">
                  <span>الدور (Role)</span>
                  <input
                    type="text"
                    value={form.role}
                    onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
                  />
                </label>

                <label className="ad-field">
                  <span>المخرجات (Deliverables)</span>
                  <input
                    type="text"
                    placeholder="60s Film + 3× Reels"
                    value={form.deliverables}
                    onChange={(e) => setForm((p) => ({ ...p, deliverables: e.target.value }))}
                  />
                </label>

                <label className="ad-field">
                  <span>اسم التلوين (Grade Label)</span>
                  <input
                    type="text"
                    dir="ltr"
                    placeholder="Kodak 2383 Warm"
                    value={form.gradeLabel}
                    onChange={(e) => setForm((p) => ({ ...p, gradeLabel: e.target.value }))}
                  />
                </label>
              </div>

              <label className="ad-field" style={{ marginTop: 14 }}>
                <span>وصف مختصر يظهر على الكارت</span>
                <textarea
                  rows={2}
                  value={form.summary}
                  onChange={(e) => setForm((p) => ({ ...p, summary: e.target.value }))}
                />
              </label>

              <label className="ad-field" style={{ marginTop: 14 }}>
                <span>الوصف التفصيلي عند فتح المشروع (افصل الفقرات بسطر فارغ)</span>
                <textarea
                  rows={4}
                  value={form.description.join('\n\n')}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      description: e.target.value.split(/\n{2,}/),
                    }))
                  }
                />
              </label>

              <div className="ad-grid-2" style={{ marginTop: 14 }}>
                <label className="ad-field">
                  <span>البرامج المستخدمة (مفصولة بفاصلة)</span>
                  <input
                    type="text"
                    dir="ltr"
                    placeholder="DaVinci Resolve, Premiere Pro"
                    value={toolsText}
                    onChange={(e) => setToolsText(e.target.value)}
                  />
                </label>
                <label className="ad-field">
                  <span>الكاميرا والعدسات (مفصولة بفاصلة)</span>
                  <input
                    type="text"
                    dir="ltr"
                    placeholder="Sony FX3, 35mm f/1.4"
                    value={gearText}
                    onChange={(e) => setGearText(e.target.value)}
                  />
                </label>
              </div>
            </div>
          </section>
        </div>
      ) : (
        /* ---------------- PUBLISH & SETTINGS TAB ---------------- */
        <div className="admin-publish-grid">
          {/* Option 1: Simple Manual Upload to GitHub */}
          <div className="admin-panel-box highlight">
            <div className="panel-box-title">
              <Download size={18} color="var(--acid)" />
              <div>
                <h3>الطريقة الأولى (الأسهل والأضمن): ملف projects.json</h3>
                <p>لأن الموقع مرفوع على GitHub بدون سيرفر، كل تعديلاتك بتتحفظ هنا فورياً لمعاينتها — وعشان تظهر لكل الزوار:</p>
              </div>
            </div>
            <ol className="admin-steps">
              <li>اضغط <strong>تحميل projects.json</strong> من هنا أو من الشريط العلوي.</li>
              <li>ادخل على الريبو بتاعك على GitHub → افتح مجلد <code>public/</code>.</li>
              <li>ارفع الملف الجديد واستبدل <code>public/projects.json</code> واعمل <strong>Commit</strong>.</li>
              <li>خلال ثواني كل الناس هتشوف مشاريعك وفيديوهات Drive الجديدة!</li>
            </ol>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14 }}>
              <button
                type="button"
                className="pill pill-acid"
                onClick={() => downloadProjectsJson(projects)}
              >
                <Download size={15} />
                تحميل projects.json
              </button>
              <button type="button" className="pill" onClick={handleCopyJson}>
                {copiedJson ? <Check size={15} /> : <Copy size={15} />}
                {copiedJson ? 'تم النسخ!' : 'نسخ محتوى JSON'}
              </button>
              <input
                ref={importInputRef}
                type="file"
                accept=".json,application/json"
                hidden
                onChange={handleImportJson}
              />
              <button
                type="button"
                className="pill"
                onClick={() => importInputRef.current?.click()}
              >
                <Upload size={15} />
                استيراد ملف JSON
              </button>
            </div>
          </div>

          {/* Option 2: Direct 1-Click GitHub API Publish */}
          <div className="admin-panel-box">
            <div className="panel-box-title">
              <CloudUpload size={18} color="var(--acid)" />
              <div>
                <h3>الطريقة الثانية: النشر التلقائي مباشرة على GitHub</h3>
                <p>
                  اربط الريبو بتاعك بـ Fine-grained GitHub Token (صلاحية <code>Contents: Read & write</code>) واضغط نشر من غير ما تفتح GitHub! الـ Token بيتحفظ في متصفحك فقط.
                </p>
              </div>
            </div>

            <div className="ad-grid-2">
              <label className="ad-field">
                <span>اسم الريبو (username/repo)</span>
                <input
                  type="text"
                  dir="ltr"
                  placeholder="hamdyfayed/portfolio"
                  value={ghConfig.repo}
                  onChange={(e) => setGhConfig((c) => ({ ...c, repo: e.target.value }))}
                />
              </label>
              <label className="ad-field">
                <span>الـ Branch</span>
                <input
                  type="text"
                  dir="ltr"
                  value={ghConfig.branch}
                  onChange={(e) => setGhConfig((c) => ({ ...c, branch: e.target.value }))}
                />
              </label>
              <label className="ad-field">
                <span>مسار الملف داخل الريبو</span>
                <input
                  type="text"
                  dir="ltr"
                  value={ghConfig.path}
                  onChange={(e) => setGhConfig((c) => ({ ...c, path: e.target.value }))}
                />
              </label>
              <label className="ad-field">
                <span>GitHub Personal Access Token</span>
                <input
                  type="password"
                  dir="ltr"
                  placeholder="github_pat_..."
                  value={ghConfig.token}
                  onChange={(e) => setGhConfig((c) => ({ ...c, token: e.target.value }))}
                />
              </label>
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14, alignItems: 'center' }}>
              <button
                type="button"
                className="pill pill-acid"
                disabled={publishing}
                onClick={handlePublishGithub}
              >
                <CloudUpload size={15} />
                {publishing ? 'جاري النشر على GitHub...' : 'نشر التعديلات الآن على GitHub'}
              </button>
              <button
                type="button"
                className="pill"
                onClick={() => {
                  saveGithubConfig(ghConfig);
                  showToast(
                    ghConfig.rememberToken
                      ? 'تم حفظ الإعدادات والتوكن على هذا الجهاز.'
                      : 'تم حفظ التوكن للجلسة الحالية فقط (أكثر أماناً).'
                  );
                }}
              >
                حفظ الإعدادات
              </button>
              {ghConfig.token && (
                <button
                  type="button"
                  className="pill"
                  style={{ color: '#ff7b6b', borderColor: 'rgba(227,100,82,0.4)' }}
                  onClick={() => {
                    clearGithubToken();
                    setGhConfig((c) => ({ ...c, token: '', rememberToken: false }));
                    showToast('تم مسح التوكن من المتصفح بأمان ✓');
                  }}
                >
                  مسح التوكن
                </button>
              )}
            </div>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'rgba(255,255,255,0.65)', marginTop: 12 }}>
              <input
                type="checkbox"
                checked={Boolean(ghConfig.rememberToken)}
                onChange={(e) => setGhConfig((c) => ({ ...c, rememberToken: e.target.checked }))}
              />
              تذكّر الـ Token على هذا الجهاز (يُنصح بإبقائه مغلقاً للأجهزة المشتركة)
            </label>
          </div>

          {/* Security & Reset */}
          <div className="admin-panel-box">
            <div className="panel-box-title">
              <Settings size={18} color="var(--acid)" />
              <div>
                <h3>الأمان وإعادة الضبط</h3>
                <p>الرمز الحالي يحمي الواجهة محلياً (ملاحظة: في المواقع الثابتة على GitHub الحماية الفعلية للنشر هي GitHub Token).</p>
              </div>
            </div>

            <div className="admin-row-inline" style={{ marginBottom: 14 }}>
              <input
                type="password"
                autoComplete="new-password"
                placeholder="غيّر كلمة مرور الدخول (6 أحرف على الأقل)"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value)}
              />
              <button
                type="button"
                className="pill"
                onClick={async () => {
                  if (newPin.trim().length < 6) {
                    showToast('اكتب كلمة مرور من 6 أحرف/أرقام على الأقل.', 'err');
                    return;
                  }
                  const ok = await setAdminPassword(newPin);
                  if (!ok) {
                    showToast('تعذّر حفظ كلمة المرور في المتصفح.', 'err');
                    return;
                  }
                  setNewPin('');
                  showToast('تم تغيير كلمة المرور محلياً بنجاح ✓');
                }}
              >
                تحديث كلمة المرور
              </button>
            </div>

            <button type="button" className="pill" onClick={handleResetDefaults}>
              <RotateCcw size={14} />
              استرجاع المشاريع الافتراضية وحذف المسودة
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
