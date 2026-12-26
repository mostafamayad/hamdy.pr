import { useEffect, useRef, useState } from 'react';
import {
  Check,
  CloudUpload,
  Copy,
  Download,
  FileText,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { compressImageToDataUrl } from '../utils/drive';
import {
  clearLocalDraftCV,
  DEFAULT_CV,
  downloadCVJson,
  publishCVToGithub,
  sanitizeCV,
  saveLocalDraftCV,
  type CVSource,
  type FullCVData,
} from '../utils/cvStore';
import { getGithubConfig } from '../utils/projectsStore';

export function AdminCVEditor({
  cv,
  source,
  onCVChange,
  onPreviewCV,
  showToast,
}: {
  cv: FullCVData;
  source: CVSource;
  onCVChange: (next: FullCVData, src: CVSource) => void;
  onPreviewCV: () => void;
  showToast: (text: string, type?: 'ok' | 'err') => void;
}) {
  const [form, setForm] = useState<FullCVData>(() => ({ ...cv }));
  const [softwareText, setSoftwareText] = useState(cv.software.join('\n'));
  const [equipmentText, setEquipmentText] = useState(cv.equipment.join('\n'));
  const [certsText, setCertsText] = useState(cv.certifications.join('\n'));
  const [exhibitionsText, setExhibitionsText] = useState(cv.exhibitions.join('\n'));
  const [languagesText, setLanguagesText] = useState(cv.languages.join('\n'));
  const [publishing, setPublishing] = useState(false);
  const [copied, setCopied] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const importRef = useRef<HTMLInputElement>(null);

  // Sync editor fields cleanly if `cv.json` finishes loading asynchronously
  useEffect(() => {
    setForm({ ...cv });
    setSoftwareText(cv.software.join('\n'));
    setEquipmentText(cv.equipment.join('\n'));
    setCertsText(cv.certifications.join('\n'));
    setExhibitionsText(cv.exhibitions.join('\n'));
    setLanguagesText(cv.languages.join('\n'));
  }, [cv]);

  const linesToArr = (text: string) =>
    text
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

  const buildCleaned = (): FullCVData => ({
    ...form,
    software: linesToArr(softwareText),
    equipment: linesToArr(equipmentText),
    certifications: linesToArr(certsText),
    exhibitions: linesToArr(exhibitionsText),
    languages: linesToArr(languagesText),
    experience: form.experience.map((e) => ({
      ...e,
      highlights: e.highlights.map((h) => h.trim()).filter(Boolean),
    })),
  });

  const handleSave = () => {
    const cleaned = buildCleaned();
    const ok = saveLocalDraftCV(cleaned);
    if (!ok) {
      showToast('ذاكرة المتصفح ممتلئة! جرّب إزالة صورة كبيرة أو استخدام رابط.', 'err');
      return;
    }
    onCVChange(cleaned, 'draft');
    showToast('تم حفظ جميع بيانات الـ CV وتحديث الموقع ✓');
  };

  const handlePublishCV = async () => {
    const cleaned = buildCleaned();
    saveLocalDraftCV(cleaned);
    onCVChange(cleaned, 'draft');
    const cfg = getGithubConfig();
    setPublishing(true);
    try {
      await publishCVToGithub(cleaned, cfg);
      clearLocalDraftCV();
      onCVChange(cleaned, 'remote');
      showToast('تم نشر public/cv.json على GitHub بنجاح ✓');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'فشل نشر cv.json على GitHub.', 'err');
    } finally {
      setPublishing(false);
    }
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(buildCleaned(), null, 2));
      setCopied(true);
      showToast('تم نسخ ملف cv.json ✓');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast('تعذّر النسخ، استخدم زر التحميل.', 'err');
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const merged = sanitizeCV(JSON.parse(await file.text()));
      if (!merged) throw new Error();
      setForm(merged);
      setSoftwareText(merged.software.join('\n'));
      setEquipmentText(merged.equipment.join('\n'));
      setCertsText(merged.certifications.join('\n'));
      setExhibitionsText(merged.exhibitions.join('\n'));
      setLanguagesText(merged.languages.join('\n'));
      if (!saveLocalDraftCV(merged)) {
        showToast('حجم ملف cv.json أكبر من مساحة حفظ المتصفح.', 'err');
        return;
      }
      onCVChange(merged, 'draft');
      showToast('تم استيراد cv.json بنجاح ✓');
    } catch {
      showToast('ملف cv.json غير صالح.', 'err');
    }
    e.target.value = '';
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file, 640, 0.85);
      setForm((p) => ({ ...p, photoUrl: dataUrl }));
      showToast('تم تحديث صورة الـ CV ✓');
    } catch {
      showToast('تعذّر قراءة الصورة.', 'err');
    }
    e.target.value = '';
  };

  const handleReset = () => {
    if (!window.confirm('هل تريد استرجاع بيانات الـ CV الافتراضية؟')) return;
    clearLocalDraftCV();
    setForm(DEFAULT_CV);
    setSoftwareText(DEFAULT_CV.software.join('\n'));
    setEquipmentText(DEFAULT_CV.equipment.join('\n'));
    setCertsText(DEFAULT_CV.certifications.join('\n'));
    setExhibitionsText(DEFAULT_CV.exhibitions.join('\n'));
    setLanguagesText(DEFAULT_CV.languages.join('\n'));
    onCVChange(DEFAULT_CV, 'default');
    showToast('تم استرجاع بيانات الـ CV الافتراضية.');
  };

  return (
    <div className="admin-publish-grid" style={{ maxWidth: 1080 }}>
      {/* Action Header */}
      <div className="admin-editor-head">
        <div>
          <span className="meta" style={{ color: 'var(--acid)' }}>
            FULL CV EDITOR · {source === 'draft' ? 'LOCAL DRAFT' : source === 'remote' ? 'SYNCED' : 'DEFAULT'}
          </span>
          <h2>تعديل جميع بيانات السيرة الذاتية (CV)</h2>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="pill"
            onClick={() => {
              const cleaned = buildCleaned();
              saveLocalDraftCV(cleaned);
              onCVChange(cleaned, 'draft');
              onPreviewCV();
            }}
          >
            <FileText size={14} />
            معاينة شكل الـ CV
          </button>
          <button type="button" className="pill pill-acid" onClick={handleSave}>
            <Save size={14} />
            حفظ التعديلات
          </button>
        </div>
      </div>

      {/* 1. Identity & Contact */}
      <div className="admin-panel-box highlight">
        <div className="panel-box-title">
          <FileText size={17} color="var(--acid)" />
          <div>
            <h3>البيانات الأساسية ووسائل التواصل</h3>
            <p>كل التعديلات تظهر فوراً في رأس الـ CV وعند طباعته كملف PDF.</p>
          </div>
        </div>

        <div className="ad-grid-2">
          <label className="ad-field">
            <span>الاسم الكامل (Full Name)</span>
            <input
              type="text"
              value={form.fullName}
              onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
            />
          </label>
          <label className="ad-field">
            <span>المسمى الوظيفي (Headline)</span>
            <input
              type="text"
              value={form.headline}
              onChange={(e) => setForm((p) => ({ ...p, headline: e.target.value }))}
            />
          </label>
          <label className="ad-field">
            <span>الموقع (Location)</span>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
            />
          </label>
          <label className="ad-field">
            <span>الإيميل (Email)</span>
            <input
              type="text"
              dir="ltr"
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
            />
          </label>
          <label className="ad-field">
            <span>الهاتف / واتساب</span>
            <input
              type="text"
              dir="ltr"
              value={form.phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
            />
          </label>
          <label className="ad-field">
            <span>حالة التوفر (Availability)</span>
            <input
              type="text"
              value={form.availability}
              onChange={(e) => setForm((p) => ({ ...p, availability: e.target.value }))}
            />
          </label>
          <label className="ad-field">
            <span>حساب Instagram</span>
            <input
              type="text"
              dir="ltr"
              value={form.instagram}
              onChange={(e) => setForm((p) => ({ ...p, instagram: e.target.value }))}
            />
          </label>
          <label className="ad-field">
            <span>حساب TikTok</span>
            <input
              type="text"
              dir="ltr"
              value={form.tiktok}
              onChange={(e) => setForm((p) => ({ ...p, tiktok: e.target.value }))}
            />
          </label>
          <label className="ad-field">
            <span>الموقع الإلكتروني</span>
            <input
              type="text"
              dir="ltr"
              value={form.website}
              onChange={(e) => setForm((p) => ({ ...p, website: e.target.value }))}
            />
          </label>
          <label className="ad-field">
            <span>سنة التحديث (Updated Year)</span>
            <input
              type="text"
              dir="ltr"
              value={form.updatedYear}
              onChange={(e) => setForm((p) => ({ ...p, updatedYear: e.target.value }))}
            />
          </label>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap', marginTop: 16 }}>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
            <input
              type="checkbox"
              checked={form.showPhoto}
              onChange={(e) => setForm((p) => ({ ...p, showPhoto: e.target.checked }))}
            />
            إظهار الصورة الشخصية (أبيض وأسود كلاسيكي) داخل الـ CV
          </label>
          <input ref={photoInputRef} type="file" accept="image/*" hidden onChange={handlePhotoUpload} />
          <button
            type="button"
            className="pill"
            style={{ height: 34, fontSize: 12 }}
            onClick={() => photoInputRef.current?.click()}
          >
            <Upload size={13} />
            تغيير صورة الـ CV
          </button>
        </div>

        <label className="ad-field" style={{ marginTop: 16 }}>
          <span>النبذة التعريفية (Profile Summary)</span>
          <textarea
            rows={3}
            value={form.summary}
            onChange={(e) => setForm((p) => ({ ...p, summary: e.target.value }))}
          />
        </label>
      </div>

      {/* 2. Experience */}
      <div className="admin-panel-box">
        <div className="admin-sidebar-head" style={{ marginBottom: 16 }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 16 }}>الخبرات العملية (Experience)</h3>
            <small style={{ color: 'rgba(255,255,255,0.55)' }}>أضف أو عدّل أو احذف أي خبرة أو نقاط إنجاز.</small>
          </div>
          <button
            type="button"
            className="pill pill-acid"
            style={{ height: 36, padding: '0 14px', fontSize: 12.5 }}
            onClick={() =>
              setForm((p) => ({
                ...p,
                experience: [
                  {
                    id: `exp-${Date.now()}`,
                    period: '2026 – PRESENT',
                    role: 'New Role',
                    company: 'Company / Studio',
                    location: 'Cairo, Egypt',
                    summary: '',
                    highlights: [],
                  },
                  ...p.experience,
                ],
              }))
            }
          >
            <Plus size={14} /> إضافة خبرة
          </button>
        </div>

        <div style={{ display: 'grid', gap: 14 }}>
          {form.experience.map((exp, idx) => (
            <div key={exp.id} className="cv-admin-card">
              <div className="ad-grid-2">
                <label className="ad-field">
                  <span>المسمى الوظيفي</span>
                  <input
                    type="text"
                    value={exp.role}
                    onChange={(e) => {
                      const next = [...form.experience];
                      next[idx] = { ...exp, role: e.target.value };
                      setForm((p) => ({ ...p, experience: next }));
                    }}
                  />
                </label>
                <label className="ad-field">
                  <span>الفترة الزمنية</span>
                  <input
                    type="text"
                    dir="ltr"
                    value={exp.period}
                    onChange={(e) => {
                      const next = [...form.experience];
                      next[idx] = { ...exp, period: e.target.value };
                      setForm((p) => ({ ...p, experience: next }));
                    }}
                  />
                </label>
                <label className="ad-field">
                  <span>الشركة / الاستوديو</span>
                  <input
                    type="text"
                    value={exp.company}
                    onChange={(e) => {
                      const next = [...form.experience];
                      next[idx] = { ...exp, company: e.target.value };
                      setForm((p) => ({ ...p, experience: next }));
                    }}
                  />
                </label>
                <label className="ad-field">
                  <span>المكان</span>
                  <input
                    type="text"
                    value={exp.location}
                    onChange={(e) => {
                      const next = [...form.experience];
                      next[idx] = { ...exp, location: e.target.value };
                      setForm((p) => ({ ...p, experience: next }));
                    }}
                  />
                </label>
              </div>
              <label className="ad-field" style={{ marginTop: 10 }}>
                <span>الوصف</span>
                <textarea
                  rows={2}
                  value={exp.summary}
                  onChange={(e) => {
                    const next = [...form.experience];
                    next[idx] = { ...exp, summary: e.target.value };
                    setForm((p) => ({ ...p, experience: next }));
                  }}
                />
              </label>
              <label className="ad-field" style={{ marginTop: 10 }}>
                <span>نقاط الإنجاز (كل نقطة في سطر منفصل)</span>
                <textarea
                  rows={2}
                  value={exp.highlights.join('\n')}
                  onChange={(e) => {
                    const next = [...form.experience];
                    next[idx] = { ...exp, highlights: e.target.value.split('\n') };
                    setForm((p) => ({ ...p, experience: next }));
                  }}
                />
              </label>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                <button
                  type="button"
                  className="pill"
                  style={{ height: 32, padding: '0 12px', fontSize: 11.5, color: '#ff7b6b', borderColor: 'rgba(227,100,82,0.4)' }}
                  onClick={() =>
                    setForm((p) => ({
                      ...p,
                      experience: p.experience.filter((x) => x.id !== exp.id),
                    }))
                  }
                >
                  <Trash2 size={12} /> حذف هذه الخبرة
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Education & Skills */}
      <div className="ad-grid-2">
        <div className="admin-panel-box">
          <div className="admin-sidebar-head">
            <h3 style={{ margin: 0, fontSize: 15 }}>التعليم (Education)</h3>
            <button
              type="button"
              className="pill"
              style={{ height: 32, padding: '0 12px', fontSize: 11.5 }}
              onClick={() =>
                setForm((p) => ({
                  ...p,
                  education: [
                    ...p.education,
                    { id: `edu-${Date.now()}`, degree: '', institution: '', period: '', note: '' },
                  ],
                }))
              }
            >
              <Plus size={12} /> إضافة
            </button>
          </div>
          <div style={{ display: 'grid', gap: 12 }}>
            {form.education.map((edu, idx) => (
              <div key={edu.id} className="cv-admin-card">
                <label className="ad-field">
                  <span>الدرجة / التخصص</span>
                  <input
                    type="text"
                    value={edu.degree}
                    onChange={(e) => {
                      const next = [...form.education];
                      next[idx] = { ...edu, degree: e.target.value };
                      setForm((p) => ({ ...p, education: next }));
                    }}
                  />
                </label>
                <div className="ad-grid-2" style={{ marginTop: 8 }}>
                  <label className="ad-field">
                    <span>الجامعة / المعهد</span>
                    <input
                      type="text"
                      value={edu.institution}
                      onChange={(e) => {
                        const next = [...form.education];
                        next[idx] = { ...edu, institution: e.target.value };
                        setForm((p) => ({ ...p, education: next }));
                      }}
                    />
                  </label>
                  <label className="ad-field">
                    <span>السنة</span>
                    <input
                      type="text"
                      dir="ltr"
                      value={edu.period}
                      onChange={(e) => {
                        const next = [...form.education];
                        next[idx] = { ...edu, period: e.target.value };
                        setForm((p) => ({ ...p, education: next }));
                      }}
                    />
                  </label>
                </div>
                <label className="ad-field" style={{ marginTop: 8 }}>
                  <span>ملاحظة</span>
                  <input
                    type="text"
                    value={edu.note}
                    onChange={(e) => {
                      const next = [...form.education];
                      next[idx] = { ...edu, note: e.target.value };
                      setForm((p) => ({ ...p, education: next }));
                    }}
                  />
                </label>
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                  <button
                    type="button"
                    className="pill"
                    style={{ height: 28, padding: '0 10px', fontSize: 11, color: '#ff7b6b' }}
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        education: p.education.filter((x) => x.id !== edu.id),
                      }))
                    }
                  >
                    حذف
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="admin-panel-box">
          <div className="admin-sidebar-head">
            <h3 style={{ margin: 0, fontSize: 15 }}>المهارات الأساسية (Skills)</h3>
            <button
              type="button"
              className="pill"
              style={{ height: 32, padding: '0 12px', fontSize: 11.5 }}
              onClick={() =>
                setForm((p) => ({
                  ...p,
                  skills: [...p.skills, { id: `sk-${Date.now()}`, label: '', items: '' }],
                }))
              }
            >
              <Plus size={12} /> إضافة
            </button>
          </div>
          <div style={{ display: 'grid', gap: 12 }}>
            {form.skills.map((sk, idx) => (
              <div key={sk.id} className="cv-admin-card">
                <label className="ad-field">
                  <span>اسم القسم</span>
                  <input
                    type="text"
                    value={sk.label}
                    onChange={(e) => {
                      const next = [...form.skills];
                      next[idx] = { ...sk, label: e.target.value };
                      setForm((p) => ({ ...p, skills: next }));
                    }}
                  />
                </label>
                <label className="ad-field" style={{ marginTop: 8 }}>
                  <span>المهارات</span>
                  <textarea
                    rows={2}
                    value={sk.items}
                    onChange={(e) => {
                      const next = [...form.skills];
                      next[idx] = { ...sk, items: e.target.value };
                      setForm((p) => ({ ...p, skills: next }));
                    }}
                  />
                </label>
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                  <button
                    type="button"
                    className="pill"
                    style={{ height: 28, padding: '0 10px', fontSize: 11, color: '#ff7b6b' }}
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        skills: p.skills.filter((x) => x.id !== sk.id),
                      }))
                    }
                  >
                    حذف
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4. Line-by-line Lists: Software, Kit, Certifications, Exhibitions, Languages */}
      <div className="admin-panel-box">
        <h3 style={{ margin: '0 0 14px', fontSize: 16 }}>
          القوائم الإضافية (كل عنصر في سطر منفصل)
        </h3>
        <div className="ad-grid-2">
          <label className="ad-field">
            <span>البرامج (Post-Production Suite)</span>
            <textarea rows={4} dir="ltr" value={softwareText} onChange={(e) => setSoftwareText(e.target.value)} />
          </label>
          <label className="ad-field">
            <span>المعدات والكاميرات (Primary Kit)</span>
            <textarea rows={4} dir="ltr" value={equipmentText} onChange={(e) => setEquipmentText(e.target.value)} />
          </label>
          <label className="ad-field">
            <span>الشهادات (Certifications)</span>
            <textarea rows={4} value={certsText} onChange={(e) => setCertsText(e.target.value)} />
          </label>
          <label className="ad-field">
            <span>المعارض والأعمال البارزة (Exhibitions)</span>
            <textarea rows={4} value={exhibitionsText} onChange={(e) => setExhibitionsText(e.target.value)} />
          </label>
        </div>
        <label className="ad-field" style={{ marginTop: 14 }}>
          <span>اللغات (Languages)</span>
          <textarea rows={2} value={languagesText} onChange={(e) => setLanguagesText(e.target.value)} />
        </label>
      </div>

      {/* 5. Export / Publish CV */}
      <div className="admin-panel-box">
        <div className="panel-box-title">
          <CloudUpload size={17} color="var(--acid)" />
          <div>
            <h3>حفظ ونشر ملف <code>public/cv.json</code> على GitHub</h3>
            <p>اضغط حفظ للمعاينة الفورية، أو حمّل/انشر الملف مباشرة على GitHub ليظهر الـ CV المحدّث لكل الزوار.</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="pill pill-acid" onClick={handleSave}>
            <Save size={14} /> حفظ محلياً
          </button>
          <button type="button" className="pill" onClick={() => downloadCVJson(buildCleaned())}>
            <Download size={14} /> تحميل cv.json
          </button>
          <button type="button" className="pill" onClick={handleCopyJson}>
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? 'تم النسخ!' : 'نسخ JSON'}
          </button>
          <input ref={importRef} type="file" accept=".json,application/json" hidden onChange={handleImport} />
          <button type="button" className="pill" onClick={() => importRef.current?.click()}>
            <Upload size={14} /> استيراد cv.json
          </button>
          <button type="button" className="pill" disabled={publishing} onClick={handlePublishCV}>
            <CloudUpload size={14} />
            {publishing ? 'جاري النشر...' : 'نشر cv.json على GitHub'}
          </button>
          <button type="button" className="pill" onClick={handleReset}>
            <RotateCcw size={14} /> استرجاع الافتراضي
          </button>
        </div>
      </div>
    </div>
  );
}
