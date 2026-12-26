import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ExternalLink,
  Film,
  LayoutGrid,
  Layers,
  Maximize2,
  Pause,
  Play,
  Sparkles,
  X,
} from 'lucide-react';
import { type ProjectItem } from '../data/portfolio';
import {
  extractDriveFileId,
  getDrivePreviewUrl,
  getDriveViewUrl,
  getImageFallback,
} from '../utils/drive';
import { sanitizeUrl } from '../utils/security';

type FilterCat = 'all' | 'commercial' | 'photo' | 'film';

const FILTER_TABS: { id: FilterCat; label: string }[] = [
  { id: 'all', label: 'All Works' },
  { id: 'commercial', label: 'Commercial' },
  { id: 'photo', label: 'Photography' },
  { id: 'film', label: 'Film & Music' },
];

const matchesFilter = (p: ProjectItem, cat: FilterCat) => {
  if (cat === 'all') return true;
  const hay = p.category.toLowerCase();
  if (cat === 'commercial') return hay.includes('commercial') || hay.includes('product') || hay.includes('automotive');
  if (cat === 'photo') return hay.includes('fashion') || hay.includes('still') || hay.includes('product');
  return hay.includes('documentary') || hay.includes('music') || hay.includes('cinema');
};

const PROJECT_GLOWS: Record<string, string> = {
  'midnight-velocity': 'rgba(232, 168, 72, 0.24)',
  'obsidian-couture': 'rgba(220, 225, 235, 0.2)',
  'golden-cairo': 'rgba(245, 166, 35, 0.24)',
  'echoes-live': 'rgba(100, 181, 198, 0.26)',
  'velvet-oud': 'rgba(94, 234, 194, 0.22)',
};

export function Projects({
  projects,
  selectedProject,
  onSelectProject,
  onOpenBooking,
}: {
  projects: ProjectItem[];
  selectedProject: ProjectItem | null;
  onSelectProject: (p: ProjectItem | null) => void;
  onOpenBooking?: () => void;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [filter, setFilter] = useState<FilterCat>('all');
  const [viewMode, setViewMode] = useState<'deck' | 'grid'>('deck');
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const pointerStartX = useRef<number | null>(null);

  const filtered = projects.filter((p) => matchesFilter(p, filter));
  const listForView = filtered.length > 0 ? filtered : projects;
  const count = Math.max(1, listForView.length);
  const safeIdx = activeIndex % count;
  const activeProject = listForView[safeIdx] || projects[0];
  const goPrev = () => setActiveIndex((i) => (i - 1 + count) % count);
  const goNext = () => setActiveIndex((i) => (i + 1) % count);

  const handleImgError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    if (img.dataset.fbApplied) return;
    const fb = getImageFallback(img.src);
    if (fb) {
      img.dataset.fbApplied = '1';
      img.src = fb;
    }
  };

  const getPositionClass = (idx: number) => {
    if (count === 1) return 'active';
    const diff = (idx - safeIdx + count) % count;
    if (diff === 0) return 'active';
    if (diff === 1) return 'next';
    if (diff === count - 1) return 'prev';
    if (diff <= count / 2) return 'hidden-right';
    return 'hidden-left';
  };

  const onPointerDown = (e: React.PointerEvent) => {
    pointerStartX.current = e.clientX;
  };

  const onPointerUp = (e: React.PointerEvent) => {
    if (pointerStartX.current === null) return;
    const dx = e.clientX - pointerStartX.current;
    pointerStartX.current = null;
    if (Math.abs(dx) > 48) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  const handleActiveTilt = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 4.5, ry: nx * 5.5 });
  };

  return (
    <section id="projects" className="projects-section">
      {/* Shared SVG concave film-frame mask matching reference aesthetic */}
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <defs>
          <clipPath id="card-concave-clip" clipPathUnits="objectBoundingBox">
            <path d="M 0,0 L 1,0 L 1,0.92 Q 0.5,1.02 0,0.92 Z" />
          </clipPath>
        </defs>
      </svg>

      {/* Dynamic project-tinted ambient glow */}
      <div
        className="projects-ambient-glow"
        style={{
          background: `radial-gradient(circle at 50% 54%, ${
            PROJECT_GLOWS[activeProject.id] || 'rgba(232, 168, 72,0.2)'
          } 0%, transparent 58%)`,
        }}
        aria-hidden="true"
      />

      <div className="container" style={{ position: 'relative', zIndex: 2 }}>
        <div className="projects-header">
          <div>
            <span className="eyebrow-script">Selected</span>
            <h2 className="section-heading">
              Projects<span className="dot">.</span>
            </h2>
          </div>

          <div className="projects-header-right">
            <button
              type="button"
              onClick={onOpenBooking}
              className="pill"
              data-cursor="BOOK"
            >
              Book a shoot
              <span className="arrow arrow-ur">
                <ArrowUpRight size={15} />
              </span>
            </button>
          </div>
        </div>

        {/* Original Filter Pills + 3D Deck / Gallery Grid View Toggle */}
        <div className="projects-toolbar">
          <div className="filter-pills" role="tablist" aria-label="Filter projects">
            {FILTER_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={filter === t.id}
                className={`filter-pill ${filter === t.id ? 'active' : ''}`}
                onClick={() => {
                  setFilter(t.id);
                  setActiveIndex(0);
                }}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="view-toggle">
            <button
              type="button"
              className={viewMode === 'deck' ? 'active' : ''}
              onClick={() => setViewMode('deck')}
              aria-label="3D Deck View"
            >
              <Layers size={14} />
              3D Deck
            </button>
            <button
              type="button"
              className={viewMode === 'grid' ? 'active' : ''}
              onClick={() => setViewMode('grid')}
              aria-label="Gallery Grid View"
            >
              <LayoutGrid size={14} />
              Grid
            </button>
          </div>
        </div>

        {viewMode === 'deck' ? (
          <>
            <div
              className="carousel-stage"
              onPointerDown={onPointerDown}
              onPointerUp={onPointerUp}
              data-cursor="DRAG"
            >
              {listForView.map((project, idx) => {
                const pos = getPositionClass(idx);
                const isActive = pos === 'active';
                return (
                  <article
                    key={project.id}
                    className={`carousel-card ${pos}`}
                    style={
                      isActive
                        ? {
                            transform: `translateX(0) perspective(1200px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(1)`,
                          }
                        : undefined
                    }
                    onPointerMove={isActive ? handleActiveTilt : undefined}
                    onPointerLeave={isActive ? () => setTilt({ rx: 0, ry: 0 }) : undefined}
                    onClick={() => {
                      if (isActive) onSelectProject(project);
                      else setActiveIndex(idx);
                    }}
                    data-cursor={isActive ? 'OPEN' : 'VIEW'}
                  >
                    <div className="card-media-clipped">
                      <img
                        src={project.cover}
                        alt={project.title}
                        draggable={false}
                        loading="eager"
                        onError={handleImgError}
                      />
                      <div className="card-media-sheen" aria-hidden="true" />
                      {project.duration && (
                        <span className="card-duration-tag">
                          <Film size={12} />
                          {project.duration} · 4K
                        </span>
                      )}
                      <span className="card-arrow-btn" aria-hidden="true">
                        <ArrowUpRight size={18} />
                      </span>
                    </div>

                    <div className="card-body">
                      <div className="card-meta-row">
                        <span className="card-badge">
                          <Sparkles size={12} />
                          {project.badge}
                        </span>
                        <span className="meta" style={{ fontSize: 10.5, color: 'rgba(255,255,255,0.45)' }}>
                          {project.code} · {project.client}
                        </span>
                      </div>
                      <h3 className="card-title">{project.title}</h3>
                      <p className="card-summary">{project.summary}</p>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="carousel-controls">
              <span className="drag-hint">↔ Drag or click cards to explore</span>

              <div className="carousel-nav-group">
                <button type="button" className="circle-btn" onClick={goPrev} aria-label="Previous project">
                  <ArrowLeft size={18} />
                </button>

                <div className="carousel-dots">
                  {listForView.map((p, idx) => (
                    <button
                      key={p.id}
                      type="button"
                      className={`carousel-dot ${idx === safeIdx ? 'active' : ''}`}
                      aria-label={`View ${p.title}`}
                      onClick={() => setActiveIndex(idx)}
                    />
                  ))}
                </div>

                <button type="button" className="circle-btn" onClick={goNext} aria-label="Next project">
                  <ArrowRight size={18} />
                </button>

                <span className="carousel-counter">
                  {String(safeIdx + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
                </span>
              </div>
            </div>
          </>
        ) : (
          <div className="editorial-grid">
            {listForView.map((project) => (
              <article
                key={project.id}
                className="editorial-grid-card"
                onClick={() => onSelectProject(project)}
                data-cursor="OPEN"
              >
                <div className="eg-img-wrap">
                  <img
                    src={project.cover}
                    alt={project.title}
                    loading="lazy"
                    onError={handleImgError}
                  />
                  <span className="card-duration-tag">
                    <Film size={12} />
                    {project.duration}
                  </span>
                </div>
                <div className="eg-body">
                  <span className="meta" style={{ fontSize: 10.5, color: 'var(--acid)' }}>
                    {project.code} · {project.category}
                  </span>
                  <h3>{project.title}</h3>
                  <p>{project.summary}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {selectedProject && (
        <ProjectDetailModal
          projects={projects}
          project={selectedProject}
          onClose={() => onSelectProject(null)}
          onNavigate={(dir) => {
            const cur = projects.findIndex((p) => p.id === selectedProject.id);
            const next = (cur + dir + projects.length) % projects.length;
            onSelectProject(projects[next]);
            setActiveIndex(next);
          }}
        />
      )}
    </section>
  );
}

function ProjectDetailModal({
  projects,
  project,
  onClose,
  onNavigate,
}: {
  projects: ProjectItem[];
  project: ProjectItem;
  onClose: () => void;
  onNavigate: (dir: 1 | -1) => void;
}) {
  const safeVideoUrl = sanitizeUrl(project.videoUrl);
  const driveId = extractDriveFileId(safeVideoUrl);
  const hasVideo = Boolean(safeVideoUrl);
  const [mode, setMode] = useState<'video' | 'compare' | 'reel' | 'gallery'>(
    hasVideo ? 'video' : 'compare'
  );
  const [split, setSplit] = useState(50);
  const [frameIdx, setFrameIdx] = useState(0);
  const [reelPlaying, setReelPlaying] = useState(true);
  const [reelProg, setReelProg] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const draggingSplit = useRef(false);

  const safeGallery =
    project.gallery && project.gallery.length > 0
      ? project.gallery
      : [{ label: 'Cover', caption: project.title, image: project.cover }];

  // Reset viewer state ONLY when switching to a DIFFERENT project (never when toggling lightbox!)
  useEffect(() => {
    setFrameIdx(0);
    setSplit(50);
    setReelProg(0);
    setLightbox(false);
    setMode(Boolean(sanitizeUrl(project.videoUrl)) ? 'video' : 'compare');
  }, [project.id, project.videoUrl]);

  // Separate effect for body scroll lock & keyboard shortcuts
  const onCloseRef = useRef(onClose);
  const onNavRef = useRef(onNavigate);
  onCloseRef.current = onClose;
  onNavRef.current = onNavigate;

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightbox) setLightbox(false);
        else onCloseRef.current();
      }
      if (e.key === 'ArrowRight') onNavRef.current(1);
      if (e.key === 'ArrowLeft') onNavRef.current(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [lightbox]);

  // Simulated Showreel playback loop
  useEffect(() => {
    if (mode !== 'reel' || !reelPlaying) return;
    const id = window.setInterval(() => {
      setReelProg((p) => {
        const next = p + 0.9;
        if (next >= 100) return 0;
        const autoFrame = Math.floor((next / 100) * safeGallery.length);
        if (autoFrame !== frameIdx) setFrameIdx(autoFrame % safeGallery.length);
        return next;
      });
    }, 65);
    return () => window.clearInterval(id);
  }, [mode, reelPlaying, safeGallery.length, frameIdx]);

  const updateSplit = (clientX: number, rect: DOMRect) => {
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplit(Math.min(96, Math.max(4, pct)));
  };

  const currentIdx = Math.max(0, projects.findIndex((p) => p.id === project.id));
  const activeFrame = safeGallery[frameIdx] || safeGallery[0];
  const fakeSec = Math.floor((reelProg / 100) * 64);
  const fakeFrames = Math.floor(((reelProg * 24) % 24));
  const timecode = `00:00:${String(fakeSec).padStart(2, '0')}:${String(fakeFrames).padStart(2, '0')}`;
  const externalVideoHref = driveId ? getDriveViewUrl(driveId) : safeVideoUrl;

  const handleModalImgError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    if (img.dataset.fbApplied) return;
    const fb = getImageFallback(img.src);
    if (fb) {
      img.dataset.fbApplied = '1';
      img.src = fb;
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={project.title}>
      <div className="modal-topbar">
        <button type="button" className="pill" onClick={onClose}>
          <X size={16} />
          Close
        </button>

        <span className="meta" style={{ color: 'rgba(255,255,255,0.75)' }}>
          {String(currentIdx + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')} · {project.year}
        </span>

        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="circle-btn" onClick={() => onNavigate(-1)} aria-label="Previous project">
            <ArrowLeft size={16} />
          </button>
          <button type="button" className="circle-btn" onClick={() => onNavigate(1)} aria-label="Next project">
            <ArrowRight size={16} />
          </button>
        </div>
      </div>

      <div className="modal-grid">
        <div>
          <div className="mode-switch">
            {hasVideo && (
              <button
                type="button"
                className={mode === 'video' ? 'active' : ''}
                onClick={() => setMode('video')}
              >
                ▶ Watch Video
              </button>
            )}
            <button
              type="button"
              className={mode === 'compare' ? 'active' : ''}
              onClick={() => setMode('compare')}
            >
              Before / After Grade
            </button>
            <button
              type="button"
              className={mode === 'reel' ? 'active' : ''}
              onClick={() => setMode('reel')}
            >
              Showreel Sim
            </button>
            <button
              type="button"
              className={mode === 'gallery' ? 'active' : ''}
              onClick={() => setMode('gallery')}
            >
              Stills ({safeGallery.length})
            </button>
          </div>

          {mode === 'video' && hasVideo && (
            <div className="grade-viewer drive-video-frame">
              {driveId ? (
                <iframe
                  src={getDrivePreviewUrl(driveId)}
                  title={`${project.title} video`}
                  allow="autoplay; fullscreen"
                  allowFullScreen
                  referrerPolicy="no-referrer"
                  sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
                  style={{ width: '100%', height: '100%', border: 0, background: '#050505' }}
                />
              ) : (
                <video
                  src={safeVideoUrl}
                  poster={project.cover}
                  controls
                  playsInline
                  style={{ width: '100%', height: '100%', objectFit: 'contain', background: '#050505' }}
                />
              )}
            </div>
          )}

          {mode === 'compare' && (
            <div
              className="grade-viewer"
              style={{ cursor: 'ew-resize' }}
              data-cursor="GRADE"
              onPointerDown={(e) => {
                draggingSplit.current = true;
                (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                updateSplit(e.clientX, e.currentTarget.getBoundingClientRect());
              }}
              onPointerMove={(e) => {
                if (!draggingSplit.current) return;
                updateSplit(e.clientX, e.currentTarget.getBoundingClientRect());
              }}
              onPointerUp={() => {
                draggingSplit.current = false;
              }}
            >
              <img
                src={project.cover}
                alt={`${project.title} graded`}
                style={{ filter: project.gradedFilter }}
              />
              <img
                src={project.cover}
                alt={`${project.title} raw`}
                style={{
                  filter: project.rawFilter,
                  clipPath: `inset(0 ${100 - split}% 0 0)`,
                }}
              />
              <div className="grade-handle" style={{ left: `${split}%` }}>
                <div className="grade-knob">↔</div>
              </div>
              <span className="grade-tag left">RAW / S-Log3</span>
              <span className="grade-tag right">{project.gradeLabel}</span>
            </div>
          )}

          {mode === 'reel' && (
            <div className="grade-viewer reel-cinema-frame">
              <img
                src={activeFrame.image}
                alt={activeFrame.caption}
                className={reelPlaying ? 'ken-burns' : ''}
                style={{ filter: activeFrame.filter || project.gradedFilter }}
              />
              <div className="cinema-bar top" />
              <div className="cinema-bar bottom" />
              <div className="reel-hud-top">
                <span className="meta" style={{ color: 'var(--acid)' }}>● PLAYBACK · 24FPS</span>
                <span className="meta" style={{ color: '#fff' }}>{timecode}</span>
              </div>
              <div className="reel-hud-bottom">
                <button
                  type="button"
                  className="reel-play-btn"
                  onClick={() => setReelPlaying((v) => !v)}
                  aria-label={reelPlaying ? 'Pause' : 'Play'}
                >
                  {reelPlaying ? <Pause size={14} /> : <Play size={14} />}
                </button>
                <div
                  className="reel-scrub"
                  onClick={(e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    const pct = Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100));
                    setReelProg(pct);
                    setFrameIdx(Math.floor((pct / 100) * project.gallery.length) % project.gallery.length);
                  }}
                >
                  <div className="reel-scrub-fill" style={{ width: `${reelProg}%` }} />
                </div>
                <span className="meta" style={{ fontSize: 10, color: '#ddd' }}>{activeFrame.label}</span>
              </div>
            </div>
          )}

          {mode === 'gallery' && (
            <div className="grade-viewer">
              <img
                src={activeFrame.image}
                alt={activeFrame.caption}
                style={{ filter: activeFrame.filter || project.gradedFilter }}
              />
              <span className="grade-tag left">{activeFrame.caption}</span>
              <button
                type="button"
                className="lightbox-trigger"
                onClick={() => setLightbox(true)}
                aria-label="Zoom fullscreen"
              >
                <Maximize2 size={15} />
              </button>
            </div>
          )}

          <div className="thumb-strip">
            {safeGallery.map((frame, i) => (
              <button
                key={`${frame.label}-${i}`}
                type="button"
                className={`thumb-item ${frameIdx === i && mode !== 'compare' && mode !== 'video' ? 'active' : ''}`}
                onClick={() => {
                  if (mode === 'compare' || mode === 'video') setMode('gallery');
                  setFrameIdx(i);
                }}
              >
                <img
                  src={frame.image}
                  alt={frame.label}
                  onError={handleModalImgError}
                  style={{ filter: frame.filter || project.gradedFilter }}
                />
                <span>{frame.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="modal-info">
          <span className="meta" style={{ color: 'var(--acid)' }}>
            {project.category} · {project.year}
          </span>
          <h3>{project.title}</h3>
          {project.description.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}

          <div className="spec-grid">
            <div className="spec-item">
              <label>Client</label>
              <strong>{project.client}</strong>
            </div>
            <div className="spec-item">
              <label>Role</label>
              <strong>{project.role}</strong>
            </div>
            <div className="spec-item">
              <label>Deliverables</label>
              <strong>{project.deliverables}</strong>
            </div>
            <div className="spec-item">
              <label>Runtime / Format</label>
              <strong>{project.duration || 'Stills Series'} · 4K</strong>
            </div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <span className="meta" style={{ color: 'var(--muted)', fontSize: 10.5 }}>
              Post-production software
            </span>
            <div className="pill-tags">
              {project.tools.map((t) => (
                <small key={t}>{t}</small>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: 28 }}>
            <span className="meta" style={{ color: 'var(--muted)', fontSize: 10.5 }}>
              Camera &amp; optics
            </span>
            <div className="pill-tags">
              {project.gear.map((g) => (
                <small key={g} className="gear-chip">
                  {g}
                </small>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {externalVideoHref && (
              <a
                href={externalVideoHref}
                target="_blank"
                rel="noopener noreferrer"
                className="pill pill-acid"
              >
                <ExternalLink size={16} />
                {driveId ? 'Open on Google Drive' : 'Watch full video'}
              </a>
            )}
            <a
              href="#contact"
              className={externalVideoHref ? 'pill pill-lg' : 'pill pill-acid'}
              onClick={onClose}
            >
              Request similar shoot
              <ArrowUpRight size={16} />
            </a>
          </div>
        </div>
      </div>

      {lightbox && (
        <div className="lightbox-overlay" onClick={() => setLightbox(false)}>
          <img
            src={activeFrame.image}
            alt={activeFrame.caption}
            style={{ filter: activeFrame.filter || project.gradedFilter }}
          />
          <button type="button" className="pill lightbox-close" onClick={() => setLightbox(false)}>
            <X size={16} /> Close zoom
          </button>
        </div>
      )}
    </div>
  );
}
