// Fictional Invented Academic Textbook Covers (No real brands, 100% original academic designs)

export interface FictionalCoverConfig {
  code: string;
  title: string;
  subtitle: string;
  edition: string;
  author: string;
  bgGradient: [string, string];
  accentColor: string;
  patternType: 'grid' | 'circles' | 'waves' | 'cubes' | 'dna' | 'network' | 'pillars' | 'finance';
}

export const FICTIONAL_COVERS: Record<string, FictionalCoverConfig> = {
  'MATH101': {
    code: 'MATH101',
    title: 'Calculus & Analytical Geometry',
    subtitle: 'Multivariable Functions & Vector Fields',
    edition: '9th International Edition',
    author: 'Prof. Alistair Vance, Ph.D.',
    bgGradient: ['#0B1220', '#182C4A'],
    accentColor: '#2FB57F',
    patternType: 'grid',
  },
  'CS201': {
    code: 'CS201',
    title: 'Data Structures & Algorithm Design',
    subtitle: 'Graph Theory, Trees & Complexity Analysis',
    edition: '4th Campus Edition',
    author: 'Dr. Elena Rostova & K. Chen',
    bgGradient: ['#0A192F', '#1B3A4B'],
    accentColor: '#CDEBDD',
    patternType: 'network',
  },
  'BIO110': {
    code: 'BIO110',
    title: 'Modern Molecular Genetics',
    subtitle: 'Cellular Pathways & Genomic Medicine',
    edition: '3rd Revised Edition',
    author: 'Dr. Marcus Thorne, FRS',
    bgGradient: ['#0F2D1F', '#1E4D36'],
    accentColor: '#2FB57F',
    patternType: 'dna',
  },
  'PHYS102': {
    code: 'PHYS102',
    title: 'Classical Mechanics & Wave Dynamics',
    subtitle: 'Harmonic Oscillations & Thermodynamics',
    edition: '2nd University Edition',
    author: 'Prof. Nathan Chen, MIT Press',
    bgGradient: ['#1C1E24', '#2C3E50'],
    accentColor: '#C9A24B',
    patternType: 'waves',
  },
  'CHEM101': {
    code: 'CHEM101',
    title: 'Principles of General Chemistry',
    subtitle: 'Atomic Structure, Bonding & Kinetics',
    edition: '5th Student Edition',
    author: 'Dr. Sarah Lin & A. Bennett',
    bgGradient: ['#112A32', '#1B4958'],
    accentColor: '#38EF7D',
    patternType: 'circles',
  },
  'ENG102': {
    code: 'ENG102',
    title: 'Academic Writing & Critical Discourse',
    subtitle: 'Rhetoric, Research & Thesis Synthesis',
    edition: '1st Official Edition',
    author: 'Prof. Clara Hayes, M.A.',
    bgGradient: ['#231B2A', '#3C2A4D'],
    accentColor: '#C9A24B',
    patternType: 'pillars',
  },
  'ECON101': {
    code: 'ECON101',
    title: 'Foundations of Microeconomics',
    subtitle: 'Market Equilibrium, Elasticity & Game Theory',
    edition: '6th Global Edition',
    author: 'Dr. Julian Rivera, Ph.D.',
    bgGradient: ['#1B2A22', '#284E3A'],
    accentColor: '#2FB57F',
    patternType: 'finance',
  },
  'LAW201': {
    code: 'LAW201',
    title: 'Constitutional Law & Civil Liberties',
    subtitle: 'Judicial Review & Fundamental Rights',
    edition: '2nd Faculty Edition',
    author: 'Prof. Somchai K., LL.M.',
    bgGradient: ['#241517', '#421E24'],
    accentColor: '#E8D7A5',
    patternType: 'pillars',
  },
  'MED105': {
    code: 'MED105',
    title: 'Fundamentals of Human Anatomy',
    subtitle: 'Systemic Atlas & Clinical Correlations',
    edition: '4th Clinical Edition',
    author: 'Dr. Arisara T., M.D.',
    bgGradient: ['#17252A', '#2B4C54'],
    accentColor: '#2FB57F',
    patternType: 'circles',
  },
  'BUS203': {
    code: 'BUS203',
    title: 'Corporate Finance & Investment',
    subtitle: 'Valuation, Capital Structure & Risk Hedging',
    edition: '3rd Academic Edition',
    author: 'Dr. Kevin Sterling, CFA',
    bgGradient: ['#0E1E2E', '#1B3954'],
    accentColor: '#C9A24B',
    patternType: 'cubes',
  },
  'AI302': {
    code: 'AI302',
    title: 'Deep Learning & Neural Architectures',
    subtitle: 'Transformers, Computer Vision & LLMs',
    edition: '2026 Special Edition',
    author: 'RSU Digital Innovation Lab',
    bgGradient: ['#0B1220', '#1E3A5F'],
    accentColor: '#2FB57F',
    patternType: 'network',
  },
  'DIT205': {
    code: 'DIT205',
    title: 'Database System Concepts & SQL',
    subtitle: 'Relational Design, Indexing & Transactions',
    edition: '7th University Edition',
    author: 'Prof. Nitthanet N. & DIT Faculty',
    bgGradient: ['#0E2319', '#1C4A34'],
    accentColor: '#CDEBDD',
    patternType: 'grid',
  },
};

export function generateCoverSvgUri(code: string): string {
  const cfg = FICTIONAL_COVERS[code] || FICTIONAL_COVERS['MATH101'];

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600" width="400" height="600">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${cfg.bgGradient[0]}" />
        <stop offset="100%" stop-color="${cfg.bgGradient[1]}" />
      </linearGradient>
      <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
        <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(205, 235, 221, 0.08)" stroke-width="1"/>
      </pattern>
    </defs>
    
    <!-- Background -->
    <rect width="400" height="600" fill="url(#bg)"/>
    <rect width="400" height="600" fill="url(#grid)"/>
    
    <!-- Spine Line -->
    <line x1="24" y1="0" x2="24" y2="600" stroke="rgba(255,255,255,0.12)" stroke-width="2"/>
    <line x1="28" y1="0" x2="28" y2="600" stroke="rgba(0,0,0,0.3)" stroke-width="1"/>

    <!-- Geometric Art Shape -->
    <g transform="translate(200, 240)">
      <circle r="90" fill="none" stroke="${cfg.accentColor}" stroke-width="2" stroke-dasharray="6,4" opacity="0.6"/>
      <circle r="60" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="1.5"/>
      <circle r="30" fill="${cfg.accentColor}" opacity="0.15"/>
      <rect x="-45" y="-45" width="90" height="90" fill="none" stroke="${cfg.accentColor}" stroke-width="1.5" transform="rotate(45)" opacity="0.5"/>
      <circle r="4" fill="${cfg.accentColor}"/>
    </g>

    <!-- Top Badge Header -->
    <g transform="translate(48, 54)">
      <rect width="90" height="26" rx="6" fill="${cfg.accentColor}" />
      <text x="45" y="17" fill="#0B1220" font-family="'Inter', sans-serif" font-weight="900" font-size="12" text-anchor="middle" letter-spacing="1">${cfg.code}</text>
      <text x="105" y="18" fill="rgba(255,255,255,0.7)" font-family="'Inter', sans-serif" font-size="10" font-weight="600" letter-spacing="1">CAMPUS TEXTBOOK</text>
    </g>

    <!-- Title & Subtitle -->
    <g transform="translate(48, 380)">
      <text fill="#FFFFFF" font-family="'Inter', sans-serif" font-weight="800" font-size="22" letter-spacing="-0.5">
        ${cfg.title.split('&')[0]}
      </text>
      <text y="28" fill="#FFFFFF" font-family="'Inter', sans-serif" font-weight="800" font-size="20" letter-spacing="-0.5">
        ${cfg.title.includes('&') ? '& ' + cfg.title.split('&')[1].trim() : ''}
      </text>
      <text y="58" fill="${cfg.accentColor}" font-family="'Inter', sans-serif" font-weight="500" font-size="12" letter-spacing="0.2">
        ${cfg.subtitle}
      </text>
    </g>

    <!-- Author & Edition Footer -->
    <g transform="translate(48, 530)">
      <line x1="0" y1="0" x2="304" y2="0" stroke="rgba(255,255,255,0.15)" stroke-width="1"/>
      <text y="26" fill="#FFFFFF" font-family="'Inter', sans-serif" font-weight="600" font-size="12">${cfg.author}</text>
      <text y="44" fill="rgba(255,255,255,0.6)" font-family="'Inter', sans-serif" font-weight="500" font-size="10">${cfg.edition}</text>
    </g>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

