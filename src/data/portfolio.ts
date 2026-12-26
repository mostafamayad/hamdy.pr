export interface ProjectFrame {
  label: string;
  caption: string;
  image: string;
  filter?: string;
}

export interface ProjectItem {
  id: string;
  code: string;
  category: string;
  year: string;
  badge: string;
  title: string;
  summary: string;
  description: string[];
  client: string;
  role: string;
  deliverables: string;
  duration?: string;
  cover: string;
  tools: string[];
  gear: string[];
  videoUrl?: string;
  rawFilter: string;
  gradedFilter: string;
  gradeLabel: string;
  gallery: ProjectFrame[];
}

export interface ExperienceCredential {
  issuer: string;
  title: string;
  year: string;
  type: string;
  summary: string;
  details: string[];
}

export interface ExperienceItem {
  id: string;
  period: string;
  role: string;
  company: string;
  location: string;
  description: string;
  credentialsCount: string;
  credentials: ExperienceCredential[];
}

export interface GearHighlight {
  id: string;
  meta: string;
  title: string;
  actionLabel: string;
  category: 'gear' | 'award' | 'pack';
  details: string;
  specs: string[];
  projectId?: string;
}

export const PROFILE = {
  name: 'Hamdy Fayed',
  firstName: 'Hamdy',
  monogram: 'H',
  roleLeft: 'Photographer',
  roleRight: 'Video Editor',
  location: 'Cairo, Egypt',
  availability: 'Available for freelance & commercial bookings · 2026',
  email: 'hamdy.fayed@studio.com',
  phone: '+20 104 190 5960',
  handle: '@shootsbyhamdy',
  tiktokHandle: '@shoots.by.hamdy',
  /** Place a custom audio file at `public/audio/theme.mp3` (attenuated to 30% in the file itself for iOS Safari) */
  audioUrl: './audio/theme.mp3?v=30',
  audioVolume: 1,
  yearsExp: '5+ Years',
  projectsCompleted: '140+ Shoots & Cuts',
  bioLead:
    'I craft bold visual stories through photography and rhythmic video editing — based in',
  bioParagraphs: [
    'From high-contrast editorial stills to fast-paced commercial edits, reels, and music videos, my work lives at the intersection of light, motion, and emotion.',
    'Every frame is shot with purpose and finished with cinema-grade color, clean sound design, and pacing built to hold attention from the very first second.',
  ],
  socials: [
    { id: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/shootsbyhamdy?bqrl=Nmxxb3J4M2VsbWVv&utm_source=qr' },
    { id: 'tiktok', label: 'TikTok', href: 'https://www.tiktok.com/@shoots.by.hamdy?_r=1&_t=ZS-9CYuoPTcLiP' },
    { id: 'facebook', label: 'Facebook', href: 'https://www.facebook.com/share/1CcRfMjwRF/?mibextid=wwXIfr' },
  ],
};

export const PROJECTS: ProjectItem[] = [
  {
    id: 'midnight-velocity',
    code: '01',
    category: 'AUTOMOTIVE · COMMERCIAL FILM',
    year: '2026',
    badge: 'Featured project · 2026',
    title: 'Midnight Velocity',
    summary:
      'High-octane nocturnal automotive commercial shot on anamorphic glass and finished with emerald-lime neon grading.',
    description: [
      'Directed, filmed, and edited a 60-second launch spot and three vertical 9:16 social cutdowns on wet downtown streets after midnight.',
      'Combined speed-ramped gimbal runs, custom engine sound layering, and selective wet-asphalt reflection grading in DaVinci Resolve to give the coupe a sculptural cinema feel.',
    ],
    client: 'Apex Motors Cairo',
    role: 'Director of Photography & Lead Editor',
    deliverables: '60s Hero Film + 3× Reels + 24 Stills',
    duration: '01:04',
    cover: './images/project-automotive.jpg',
    tools: ['DaVinci Resolve', 'Premiere Pro', 'After Effects', 'Lightroom'],
    gear: ['Sony FX3', '35mm Anamorphic', 'DJI RS4 Pro'],
    rawFilter: 'saturate(0.45) contrast(0.76) brightness(0.95) sepia(0.08)',
    gradedFilter: 'saturate(1.16) contrast(1.08) brightness(1.02)',
    gradeLabel: 'Kodak 2383 + Emerald Split',
    gallery: [
      {
        label: 'Hero frame',
        caption: 'Hero frame · Wet asphalt wide',
        image: './images/project-automotive.jpg',
      },
      {
        label: 'LOG preview',
        caption: 'S-Log3 flat profile · Pre-grade',
        image: './images/project-automotive.jpg',
        filter: 'saturate(0.42) contrast(0.74) brightness(0.96)',
      },
      {
        label: 'Noir cut',
        caption: 'Monochrome director cut',
        image: './images/project-automotive.jpg',
        filter: 'grayscale(1) contrast(1.22) brightness(0.94)',
      },
      {
        label: 'Anamorphic warmth',
        caption: 'Alternate golden streetlight LUT',
        image: './images/project-automotive.jpg',
        filter: 'sepia(0.28) saturate(1.2) contrast(1.06)',
      },
    ],
  },
  {
    id: 'obsidian-couture',
    code: '02',
    category: 'FASHION · EDITORIAL STILL SERIES',
    year: '2026',
    badge: 'Campaign · 2026',
    title: 'Obsidian Couture',
    summary:
      'Chiaroscuro studio fashion lookbook built on sculpted hard-key lighting, deep shadows, and sharp editorial retouching.',
    description: [
      'Shot an 18-look autumn/winter campaign featuring minimalist dark tailoring, focusing on fabric texture and strong architectural silhouettes.',
      'Delivered high-resolution print spreads alongside a moody 30-second behind-the-scenes motion reel cut to minimalist percussion.',
    ],
    client: 'Noir Atelier',
    role: 'Photographer & Retoucher',
    deliverables: '36 Retouched Stills + 30s BTS Reel',
    duration: '00:32',
    cover: './images/project-fashion.jpg',
    tools: ['Capture One', 'Photoshop', 'Lightroom', 'Premiere Pro'],
    gear: ['Sony A7R V', '85mm f/1.4 GM', 'Profoto B10X'],
    rawFilter: 'saturate(0.55) contrast(0.78) brightness(0.98)',
    gradedFilter: 'contrast(1.12) saturate(1.04) brightness(0.98)',
    gradeLabel: 'Sculpted Charcoal Print',
    gallery: [
      {
        label: 'Look 01',
        caption: 'Editorial portrait · Hard beam key',
        image: './images/project-fashion.jpg',
      },
      {
        label: 'Unretouched',
        caption: 'Flat studio capture · Before contrast',
        image: './images/project-fashion.jpg',
        filter: 'saturate(0.5) contrast(0.76) brightness(1.04)',
      },
      {
        label: 'Silver plate',
        caption: 'High-contrast B&W spread',
        image: './images/project-fashion.jpg',
        filter: 'grayscale(1) contrast(1.3) brightness(0.92)',
      },
      {
        label: 'Cool matte',
        caption: 'Subtle lifted blacks magazine grade',
        image: './images/project-fashion.jpg',
        filter: 'contrast(0.94) brightness(1.06) hue-rotate(-8deg)',
      },
    ],
  },
  {
    id: 'golden-cairo',
    code: '03',
    category: 'DOCUMENTARY · STREET CINEMA',
    year: '2025',
    badge: 'Short film · 2025',
    title: 'Golden Hour Cairo',
    summary:
      'Atmospheric visual essay capturing dust, warm sunlight shafts, and quiet street rhythms across historic Cairo.',
    description: [
      'A personal documentary short filmed over four sunrises in Old Cairo, blending handheld observational cinematography with natural street ambiance.',
      'Colored with custom halation and film-grain emulation to preserve the warmth of golden stone and deep architectural shadows.',
    ],
    client: 'Personal Essay & Festival Selection',
    role: 'Filmmaker, Photographer & Colorist',
    deliverables: '4-Min Short Film + Photo Zine',
    duration: '04:12',
    cover: './images/project-documentary.jpg',
    tools: ['DaVinci Resolve', 'Lightroom', 'Premiere Pro'],
    gear: ['Sony FX3', '24–70mm f/2.8 GM II', '1/4 Black Mist'],
    rawFilter: 'saturate(0.4) contrast(0.75) brightness(0.97)',
    gradedFilter: 'saturate(1.18) contrast(1.07) sepia(0.1)',
    gradeLabel: 'Warm Halation 16mm',
    gallery: [
      {
        label: 'Main still',
        caption: 'Sun shafts over historic alleyway',
        image: './images/project-documentary.jpg',
      },
      {
        label: 'S-Log3 flat',
        caption: 'Original camera dynamic range',
        image: './images/project-documentary.jpg',
        filter: 'saturate(0.38) contrast(0.72) brightness(1.0)',
      },
      {
        label: 'Amber push',
        caption: 'Sunset warmth color study',
        image: './images/project-documentary.jpg',
        filter: 'sepia(0.35) saturate(1.25) contrast(1.08)',
      },
      {
        label: 'Documentary B&W',
        caption: 'Archival street print edition',
        image: './images/project-documentary.jpg',
        filter: 'grayscale(1) contrast(1.18)',
      },
    ],
  },
  {
    id: 'echoes-live',
    code: '04',
    category: 'MUSIC VIDEO · LIVE VISUALS',
    year: '2025',
    badge: 'Music video · 2025',
    title: 'Echoes After Dark',
    summary:
      'Beat-synced concert film & music video cut featuring volumetric stage haze, strobe pacing, and violet lens flares.',
    description: [
      'Captured multi-angle live stage performance and edited a kinetic 3-minute music video driven by frame-accurate beat cuts, whip-pans, and subtle optical overlays.',
      'Delivered horizontal YouTube master, Spotify canvas loops, and teaser reels optimized for retention across Instagram and TikTok.',
    ],
    client: 'Pulse Records',
    role: 'Camera Operator & Lead Video Editor',
    deliverables: '3-Min Music Video + 5× Loops',
    duration: '03:18',
    cover: './images/project-music.jpg',
    tools: ['Premiere Pro', 'After Effects', 'DaVinci Resolve'],
    gear: ['Sony FX3', '70–200mm f/2.8 GM II', 'Anamorphic Filter'],
    rawFilter: 'saturate(0.42) contrast(0.75) brightness(0.95)',
    gradedFilter: 'saturate(1.22) contrast(1.12)',
    gradeLabel: 'Stage Violet Flare',
    gallery: [
      {
        label: 'Stage wide',
        caption: 'Silhouette inside volumetric beams',
        image: './images/project-music.jpg',
      },
      {
        label: 'Flat raw',
        caption: 'Pre-grade live stage feed',
        image: './images/project-music.jpg',
        filter: 'saturate(0.4) contrast(0.72) brightness(1.02)',
      },
      {
        label: 'Lime strobe',
        caption: 'Alternate acid-lime visual loop',
        image: './images/project-music.jpg',
        filter: 'hue-rotate(-140deg) saturate(1.15) contrast(1.1)',
      },
      {
        label: 'Grain mono',
        caption: 'Spotify Canvas black & white',
        image: './images/project-music.jpg',
        filter: 'grayscale(1) contrast(1.25)',
      },
    ],
  },
  {
    id: 'velvet-oud',
    code: '05',
    category: 'PRODUCT · LUXURY COMMERCIAL',
    year: '2026',
    badge: 'Product · 2026',
    title: 'Velvet Oud',
    summary:
      'Macro product photography and dark studio tabletop spot with suspended water droplets on wet obsidian stone.',
    description: [
      'Built a controlled dark-field tabletop setup using edge strip-boxes and practical mist to sculpt glass reflections without harsh glare.',
      'Combined macro stills for e-commerce and billboard campaigns with a crisp 20-second vertical launch reel featuring foley water/glass sound design.',
    ],
    client: 'Maison Kayan',
    role: 'Product Photographer & Motion Editor',
    deliverables: '20s Launch Film + 16 Macro Stills',
    duration: '00:22',
    cover: './images/project-product.jpg',
    tools: ['Photoshop', 'Lightroom', 'After Effects', 'DaVinci Resolve'],
    gear: ['Sony A7R V', '90mm f/2.8 Macro', 'Aputure 300d II'],
    rawFilter: 'saturate(0.45) contrast(0.76) brightness(0.95)',
    gradedFilter: 'contrast(1.16) saturate(1.1)',
    gradeLabel: 'Obsidian Gloss Grade',
    gallery: [
      {
        label: 'Macro hero',
        caption: 'Bottle on wet volcanic stone',
        image: './images/project-product.jpg',
      },
      {
        label: 'Before retouch',
        caption: 'Flat raw capture · Pre-cleanup',
        image: './images/project-product.jpg',
        filter: 'saturate(0.4) contrast(0.74) brightness(1.04)',
      },
      {
        label: 'Emerald sheen',
        caption: 'Campaign alternate color key',
        image: './images/project-product.jpg',
        filter: 'hue-rotate(50deg) saturate(1.18) contrast(1.12)',
      },
      {
        label: 'High key mono',
        caption: 'Print advert silhouette',
        image: './images/project-product.jpg',
        filter: 'grayscale(1) contrast(1.32)',
      },
    ],
  },
];

export const JOURNEY_STOPS = [
  { id: 'about', label: 'About me', index: '01' },
  { id: 'content', label: 'Content', index: '02' },
  { id: 'skills', label: 'Skills', index: '03' },
  { id: 'education', label: 'Education', index: '04' },
  { id: 'certs', label: 'Certificates', index: '05' },
  { id: 'events', label: 'Exhibitions', index: '06' },
];

export const SKILLS_LIST = [
  {
    group: 'Video Editing',
    items: 'Premiere Pro, DaVinci Resolve, After Effects, pacing, sound design & reels retention editing',
  },
  {
    group: 'Photography',
    items: 'Editorial portraits, commercial product, automotive, events, studio & natural light direction',
  },
  {
    group: 'Color & Retouch',
    items: 'S-Log3 / RAW grading, custom LUT building, skin & product retouching, Lightroom & Capture One',
  },
  {
    group: 'Languages',
    items: 'Arabic (native) and English (fluent working proficiency)',
  },
];

export const EXPERIENCE_LIST: ExperienceItem[] = [
  {
    id: 'exp-1',
    period: '2024 – PRESENT',
    role: 'Freelance Photographer & Lead Video Editor',
    company: 'Independent Studio · Cairo',
    location: 'Cairo, Egypt',
    description:
      'Partnering with fashion labels, automotive brands, hospitality venues, and creators to direct full-cycle productions — from moodboards and on-set lighting to final edits, sound design, and color grading.',
    credentialsCount: '3 highlights',
    credentials: [
      {
        issuer: 'Commercial',
        title: 'Automotive & Luxury Campaign Direction',
        year: '2026',
        type: 'Production',
        summary: 'Led end-to-end shooting and multi-format delivery for high-speed automotive and perfume launch spots.',
        details: ['60s Hero Commercials', 'Vertical 9:16 Social Cutdowns', 'On-Set Lighting & Grading'],
      },
      {
        issuer: 'Social Growth',
        title: 'High-Retention Reels & Short-Form Systems',
        year: '2025',
        type: 'Editing',
        summary: 'Built repeatable rhythmic editing frameworks for creators and brands across Instagram Reels & TikTok.',
        details: ['Hook Pacing & Sound Design', 'Dynamic Motion Captions', 'Color-Matched Feeds'],
      },
      {
        issuer: 'Post-Production',
        title: 'Custom Film Emulation & LUT Pipeline',
        year: '2025',
        type: 'Color Grading',
        summary: 'Developed reusable DaVinci Resolve node trees delivering consistent filmic looks across mixed cameras.',
        details: ['S-Log3 to Rec.709', 'Halation & Grain Emulation', 'Client Delivery Templates'],
      },
    ],
  },
  {
    id: 'exp-2',
    period: '2023 – 2024',
    role: 'Senior Video Editor & Colorist',
    company: 'Framehouse Creative Agency',
    location: 'Cairo, Egypt',
    description:
      'Owned post-production for 40+ commercial campaigns and music visuals. Mentored junior editors on narrative pacing, audio mixing, and efficient multi-cam proxy workflows.',
    credentialsCount: '2 highlights',
    credentials: [
      {
        issuer: 'Agency',
        title: '40+ Delivered Brand Campaigns',
        year: '2024',
        type: 'Portfolio',
        summary: 'Managed fast-turnaround campaign edits for regional retail, lifestyle, and beverage clients.',
        details: ['Multi-cam Offline/Online Edits', 'Sound FX & Mastering', 'Frame.io Review Cycles'],
      },
      {
        issuer: 'Mentorship',
        title: 'Post-Production Workflow Standardization',
        year: '2023',
        type: 'Leadership',
        summary: 'Created shared folder structures, proxy presets, and LUT packs cutting turnaround time by 30%.',
        details: ['DaVinci Color Pipeline', 'Asset Archival Rules', 'QC Checklists'],
      },
    ],
  },
  {
    id: 'exp-3',
    period: '2022 – 2023',
    role: 'Studio & Event Photographer',
    company: 'LensLab Productions',
    location: 'Alexandria & Cairo',
    description:
      'Shot corporate summits, live concerts, editorial portraits, and product catalogs under tight live-event deadlines with same-day select deliveries.',
    credentialsCount: '2 highlights',
    credentials: [
      {
        issuer: 'Live Events',
        title: 'Same-Day Press & Social Delivery',
        year: '2023',
        type: 'Workflow',
        summary: 'Delivered curated, graded photo selects within 2 hours of keynotes and stage sets.',
        details: ['Tethered Capture One Setup', 'Wireless Select Culling', 'High-ISO Stage Mastery'],
      },
      {
        issuer: 'Studio',
        title: 'Product & Portrait Lighting Design',
        year: '2022',
        type: 'Photography',
        summary: 'Designed crisp soft-box and hard-beam lighting setups tailored to brand identities.',
        details: ['Profoto Strobe Control', 'Color-Accurate Calibrations', 'Composite Retouching'],
      },
    ],
  },
  {
    id: 'exp-4',
    period: '2021 – 2022',
    role: 'Junior Editor & Camera Assistant',
    company: 'Independent Productions',
    location: 'Egypt',
    description:
      'Supported directors on set with lens swaps, gimbal calibration, lighting stands, and assembled rough cuts, social teasers, and color-prepped timelines.',
    credentialsCount: '1 highlight',
    credentials: [
      {
        issuer: 'Foundation',
        title: 'On-Set Camera & Rigging Operations',
        year: '2022',
        type: 'Training',
        summary: 'Hands-on mastery of cinema rigs, focus pulling, wireless video feeds, and DIT backups.',
        details: ['Gimbal Balancing', 'Dual-Backup DIT', 'Timecode Syncing'],
      },
    ],
  },
];

export const GEAR_AND_AWARDS: GearHighlight[] = [
  {
    id: 'gear-cinema',
    meta: 'KIT · CAMERA & OPTICS',
    title: 'Sony FX3 & A7R V Hybrid Cinema Rig',
    actionLabel: 'Inspect kit details →',
    category: 'gear',
    details:
      'A lightweight, full-frame cinema and high-resolution stills setup built for rapid commercial turnarounds — moving seamlessly from moody handheld night shoots to crisp 61MP billboard portraits.',
    specs: [
      'Sony FX3 Cinema Line (4K 120fps / 10-bit 4:2:2)',
      'Sony A7R V (61MP Stills / AI Subject Tracking)',
      'FE 24–70mm f/2.8 GM II · 70–200mm f/2.8 GM II',
      '85mm f/1.4 GM · 90mm f/2.8 Macro · 35mm Anamorphic',
      'DJI RS4 Pro Gimbal · 1/4 Black Mist & VND Filters',
    ],
  },
  {
    id: 'gear-suite',
    meta: 'POST · COLOR & EDIT SUITE',
    title: 'Calibrated Editing, VFX & DaVinci Color Suite',
    actionLabel: 'View workflow →',
    category: 'pack',
    details:
      'Color-calibrated 4K mastering pipeline optimized for fast narrative cutting, seamless motion graphics, clean audio mixing, and cinema-grade color delivery across web, broadcast, and print.',
    specs: [
      'DaVinci Resolve Studio (Primary & Film Emulation)',
      'Adobe Premiere Pro & After Effects CC',
      'Capture One Pro · Lightroom Classic · Photoshop',
      'Frame.io Review & Instant Multi-Aspect Exports',
      'Custom Sound Design & Foley Library',
    ],
    projectId: 'midnight-velocity',
  },
];

export const CV_DATA = {
  fullName: 'Hamdy Fayed',
  headline: 'Photographer · Cinematographer · Video Editor',
  location: 'Cairo, Egypt',
  email: 'hamdy.fayed@studio.com',
  phone: '+20 104 190 5960',
  website: 'hamdyfayed.studio',
  summary:
    'Detail-obsessed visual storyteller with 5+ years of experience shooting high-contrast commercial photography and editing high-retention films, reels, and music visuals. Combines on-set lighting discipline with DaVinci Resolve film emulation and rhythmic sound design.',
  stats: [
    { value: '5+', label: 'Years Experience' },
    { value: '140+', label: 'Projects Delivered' },
    { value: '35+', label: 'Brand Clients' },
    { value: '4K', label: 'Cinema Pipeline' },
  ],
  education: {
    degree: 'B.A. in Mass Communication & Visual Media',
    school: 'Cairo University',
    year: '2020 – 2024',
    note: 'Focused on Cinematography, Digital Editing, Lighting Direction & Visual Storytelling.',
  },
  certificates: [
    'DaVinci Resolve Certified Colorist — Fundamentals (2025)',
    'Commercial Studio Lighting Masterclass (2024)',
    'Sound Design & Rhythm Editing Workshop (2024)',
    'Adobe Premiere Pro & After Effects Intensive (2023)',
  ],
  exhibitions: [
    'Cairo Visual Frame Exhibition · 2025',
    'Egypt Youth Photography Salon · 2024',
    'Downtown Street Cinema Night · 2024',
    'Creative Industry Summit Showcase · 2023',
  ],
};
