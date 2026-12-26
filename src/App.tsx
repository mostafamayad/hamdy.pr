import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Projects } from './components/Projects';
import { ContactSheet } from './components/ContactSheet';
import { AboutJourney } from './components/AboutJourney';
import { Services } from './components/Services';
import { ExperienceAndGear } from './components/ExperienceAndGear';
import { FooterContact } from './components/FooterContact';
import { CVModal } from './components/CVModal';
import { BookingModal } from './components/BookingModal';
import { CinemaHudDock } from './components/CinemaHudDock';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { CustomCursor } from './components/CustomCursor';
import { AdminPage } from './components/AdminPage';
import { PROFILE, PROJECTS, type ProjectItem } from './data/portfolio';
import { loadPortfolioProjects, type ProjectsSource } from './utils/projectsStore';
import { DEFAULT_CV, loadCVData, type CVSource, type FullCVData } from './utils/cvStore';

type IntroPhase = 'signing' | 'flying' | 'done';

const checkIsAdminHash = () =>
  window.location.hash.replace(/^#/, '').toLowerCase() === 'admin';

export function App() {
  const [isAdmin, setIsAdmin] = useState<boolean>(checkIsAdminHash);
  const [projects, setProjects] = useState<ProjectItem[]>(PROJECTS);
  const [projectsSource, setProjectsSource] = useState<ProjectsSource>('default');
  const [cvData, setCvData] = useState<FullCVData>(DEFAULT_CV);
  const [cvSource, setCvSource] = useState<CVSource>('default');

  const [cvOpen, setCvOpen] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [introPhase, setIntroPhase] = useState<IntroPhase>(() =>
    checkIsAdminHash() ? 'done' : 'signing'
  );
  const [flightTarget, setFlightTarget] = useState<{
    x: number;
    y: number;
    scale: number;
    rotate: number;
  } | null>(null);

  const heroSigRef = useRef<HTMLButtonElement>(null);
  const flySigRef = useRef<HTMLDivElement>(null);

  // Listen to hash changes so `#admin` opens cleanly on GitHub Pages / Vercel / localhost
  useEffect(() => {
    const onHash = () => {
      const adminMode = checkIsAdminHash();
      setIsAdmin(adminMode);
      if (adminMode) {
        setIntroPhase('done');
        document.body.style.overflow = '';
        window.scrollTo({ top: 0 });
      }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Load live projects & CV from local draft or `public/*.json`
  useEffect(() => {
    let active = true;
    loadPortfolioProjects().then(({ projects: loaded, source }) => {
      if (!active) return;
      setProjects(loaded);
      setProjectsSource(source);
    });
    loadCVData().then(({ cv, source }) => {
      if (!active) return;
      setCvData(cv);
      setCvSource(source);
    });
    return () => {
      active = false;
    };
  }, []);

  const computeTarget = useCallback(() => {
    const targetEl = heroSigRef.current;
    const flyEl = flySigRef.current;
    if (!targetEl || !flyEl) return null;

    const tRect = targetEl.getBoundingClientRect();
    const tCx = tRect.left + tRect.width / 2;
    const tCy = tRect.top + tRect.height / 2;
    const vCx = window.innerWidth / 2;
    const vCy = window.innerHeight / 2;

    const baseWidth = Math.max(1, flyEl.offsetWidth);
    const desiredScale = Math.min(1.0, Math.max(0.46, tRect.width / baseWidth));

    return {
      x: tCx - vCx,
      y: tCy - vCy,
      scale: desiredScale,
      rotate: -7,
    };
  }, []);

  useLayoutEffect(() => {
    if (isAdmin || introPhase !== 'signing') return;
    document.body.style.overflow = 'hidden';

    const tFly = window.setTimeout(() => {
      document.body.style.overflow = '';
      const target = computeTarget();
      if (target) {
        setFlightTarget(target);
        setIntroPhase('flying');
      } else {
        setIntroPhase('done');
      }
    }, 1550);

    return () => {
      window.clearTimeout(tFly);
      document.body.style.overflow = '';
    };
  }, [isAdmin, introPhase, computeTarget]);

  useEffect(() => {
    if (introPhase !== 'flying') return;
    const tDone = window.setTimeout(() => {
      setIntroPhase('done');
    }, 1050);
    return () => window.clearTimeout(tDone);
  }, [introPhase]);

  // Render full-page Admin Studio when visiting `#admin`
  if (isAdmin) {
    return (
      <>
        <AdminPage
          projects={projects}
          source={projectsSource}
          onProjectsChange={(next, src) => {
            setProjects(next);
            setProjectsSource(src);
          }}
          cv={cvData}
          cvSource={cvSource}
          onCVChange={(next, src) => {
            setCvData(next);
            setCvSource(src);
          }}
          onPreviewCV={() => setCvOpen(true)}
          onExit={() => {
            window.location.hash = 'home';
            setIsAdmin(false);
          }}
        />
        <CVModal open={cvOpen} onClose={() => setCvOpen(false)} cv={cvData} />
      </>
    );
  }

  return (
    <>
      <CustomCursor />

      {/* Centered Opening Signature -> Flies directly into Hero slot */}
      {introPhase !== 'done' && (
        <>
          <div
            className={`sig-intro-backdrop ${introPhase === 'flying' ? 'opening' : ''}`}
            aria-hidden="true"
            onClick={() => {
              const target = computeTarget();
              if (target) setFlightTarget(target);
              setIntroPhase('flying');
            }}
          >
            <div className="sig-intro-glow" />
            <span className="sig-intro-sub">PHOTOGRAPHER &amp; VIDEO EDITOR</span>
          </div>

          <div
            ref={flySigRef}
            className={`flying-signature ${introPhase === 'flying' ? 'in-flight' : 'centered'}`}
            style={
              introPhase === 'flying' && flightTarget
                ? {
                    transform: `translate(-50%, -50%) translate3d(${flightTarget.x}px, ${flightTarget.y}px, 0) scale(${flightTarget.scale}) rotate(${flightTarget.rotate}deg)`,
                  }
                : undefined
            }
            aria-hidden="true"
          >
            <span className="sig-ink-full intro-draw">{PROFILE.name}</span>
            <span className="sig-swash-line intro-swash" />
          </div>
        </>
      )}

      <Navbar onOpenContact={() => setBookingOpen(true)} />
      <main>
        <Hero
          onOpenCV={() => setCvOpen(true)}
          sigAnchorRef={heroSigRef}
          signatureLanded={introPhase === 'done'}
        />
        {introPhase === 'done' && (
          <>
            <Projects
              projects={projects}
              selectedProject={selectedProject}
              onSelectProject={setSelectedProject}
              onOpenBooking={() => setBookingOpen(true)}
            />
            <ContactSheet projects={projects} onSelectProject={setSelectedProject} />
            <AboutJourney onOpenCV={() => setCvOpen(true)} cv={cvData} />
            <Services projects={projects} onSelectProject={setSelectedProject} />
            <ExperienceAndGear
              projects={projects}
              cv={cvData}
              onOpenCV={() => setCvOpen(true)}
              onSelectProject={setSelectedProject}
            />
          </>
        )}
      </main>
      {introPhase === 'done' && (
        <>
          <FooterContact cv={cvData} />
          <CinemaHudDock onOpenBooking={() => setBookingOpen(true)} />
          <FloatingWhatsApp phone={cvData.phone} />
        </>
      )}
      <CVModal open={cvOpen} onClose={() => setCvOpen(false)} cv={cvData} />
      <BookingModal open={bookingOpen} onClose={() => setBookingOpen(false)} cv={cvData} />
    </>
  );
}

export default App;
