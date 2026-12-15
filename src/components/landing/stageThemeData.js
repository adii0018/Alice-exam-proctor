/**
 * Centralized theme presets & structured copy for the Alice Exam Proctor
 * scroll-choreographed stage landing architecture.
 */

export const ACCENT_PRESETS = [
  {
    id: 'jade',
    label: 'Jade',
    subtitle: 'Aurora green',
    swatch: '#52e5ab',
    base: '#030806',
    mid: '#073526',
    glow: '#0d674e',
    accent: '#52e5ab',
    streak: '#6ff0c2',
  },
  {
    id: 'amethyst',
    label: 'Amethyst',
    subtitle: 'Alice violet',
    swatch: '#a855f7',
    base: '#06040b',
    mid: '#271247',
    glow: '#58219a',
    accent: '#a855f7',
    streak: '#c084fc',
  },
  {
    id: 'ember',
    label: 'Ember',
    subtitle: 'Warm orange',
    swatch: '#ff8a4c',
    base: '#0a0503',
    mid: '#431807',
    glow: '#8a3412',
    accent: '#ff8a4c',
    streak: '#fb923c',
  },
  {
    id: 'sky',
    label: 'Sky',
    subtitle: 'Night blue',
    swatch: '#5c9dff',
    base: '#03070d',
    mid: '#0a2547',
    glow: '#184e94',
    accent: '#5c9dff',
    streak: '#7db4ff',
  },
  {
    id: 'graphite',
    label: 'Graphite',
    subtitle: 'No hue at all',
    swatch: '#cfcfcb',
    base: '#070707',
    mid: '#222222',
    glow: '#424242',
    accent: '#cfcfcb',
    streak: '#e4e4e7',
  },
]

export const MENU_SECTION_LINKS = [
  { label: 'Workspace', href: '#product' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Ecosystem', href: '#integrations' },
  { label: 'Privacy', href: '#privacy' },
  { label: 'Campuses', href: '#customers' },
  { label: 'Plans', href: '#pricing' },
  { label: 'Questions', href: '#faq' },
]

export const MENU_PORTAL_LINKS = [
  { label: 'Syllabus Hub', to: '/syllabus' },
  { label: 'PYQ Archive', to: '/pyq' },
  { label: 'CBSE Portal', to: '/cbse' },
  { label: 'Editorial Blog', to: '/blog' },
]

export const INSTITUTION_MARKS = [
  { name: 'IITB Labs', shape: 'diamond' },
  { name: 'NIT Portal', shape: 'rings' },
  { name: 'CBSE Prep', shape: 'grid' },
  { name: 'Symbiosis', shape: 'arc' },
  { name: 'Vellore Tech', shape: 'bars' },
  { name: 'Delhi North', shape: 'Hex' },
]

export const PRODUCT_FEATURES = [
  {
    id: 'vision',
    num: '1',
    title: 'Track 468 points in the browser',
    body: 'WASM FaceMesh maps subtle head yaw, pitch, and presence directly on the student device—zero raw video leaves.',
  },
  {
    id: 'bystander',
    num: '2',
    title: 'Catch bystanders without false alerts',
    body: 'BlazeFace multi-face detection runs through a 3.0-second temporal buffer so brief glances never penalize calm students.',
  },
  {
    id: 'audio',
    num: '3',
    title: 'Calibrate every room before question one',
    body: 'Pre-flight WebAudio baseline profiling filters out steady ceiling fans and street hum automatically.',
  },
  {
    id: 'sync',
    num: '4',
    title: 'Dispatch signed alerts in under 50ms',
    body: 'Only lightweight AES-256 encrypted JSON telemetry reaches the faculty console over live WebSockets.',
  },
]

export const HOW_IT_WORKS_STEPS = [
  {
    num: '1',
    title: 'Launch a 2-minute desk check',
    body: 'Students join with a room code, confirm webcam framing, calibrate room audio, and lock into fullscreen.',
  },
  {
    num: '2',
    title: 'Analyze frames purely in memory',
    body: 'FaceMesh and BlazeFace evaluate each frame locally in browser RAM—pixels are purged immediately after scoring.',
  },
  {
    num: '3',
    title: 'Review defensible audit timelines',
    body: 'Educators receive <50ms WebSocket flags paired with timestamped integrity scores instead of hours of video.',
  },
]

export const PRIVACY_PILLARS = [
  {
    id: 'local',
    icon: 'HardDrive',
    title: 'Processed where students sit',
    body: 'All 468-point facial inference and audio checks run inside browser WASM—raw video stays strictly on the device.',
  },
  {
    id: 'notrain',
    icon: 'EyeOff',
    title: 'Never recorded or stored',
    body: 'Zero MP4 files, zero cloud buckets, and zero biometric databases. Nothing is ever uploaded for model training.',
  },
  {
    id: 'encrypted',
    icon: 'Key',
    title: 'Minimal AES-256 payloads',
    body: 'Only compact, encrypted telemetry metadata crosses the wire—keeping campus Wi-Fi fast during large exams.',
  },
  {
    id: 'controls',
    icon: 'ScrollText',
    title: 'Faculty stay in control',
    body: 'Configure gaze buffers, tab-switch limits, and bystander alerts per exam with transparent student logs.',
  },
]

export const STAGE_VOICES = [
  {
    quote:
      'Running face mesh checks inside the student browser removed our bandwidth bottlenecks across 400-student midterms.',
    author: 'Dr. Meera Nair',
    org: 'CS Department',
    initials: 'MN',
  },
  {
    quote:
      'Camera calibration and exam launch took under two minutes. Students felt trusted rather than spied on.',
    author: 'Rohan Verma',
    org: 'Engineering Batch',
    initials: 'RV',
  },
  {
    quote:
      'Live WebSocket flags paired with clean timestamped integrity scores give faculty fast, defensible exam records.',
    author: 'Linda Zhao',
    org: 'Academic Integrity',
    initials: 'LZ',
  },
  {
    quote:
      'Because no raw video streams leave campus desks, even hostel Wi-Fi handles simultaneous finals effortlessly.',
    author: 'Prof. Arjun Sen',
    org: 'University Dean',
    initials: 'AS',
  },
]

export const STAGE_METRICS = [
  { value: '468', label: 'facial landmarks tracked locally per frame' },
  { value: '<50ms', label: 'median WebSocket sync to faculty console' },
  { value: '0 MB', label: 'raw webcam video uploaded to any server' },
  { value: '99.9%', label: 'bystander detection recall after 3.0s filter' },
]

export const PRICING_TIERS = [
  {
    id: 'student',
    name: 'Student & Portals',
    desc: 'Join proctored rooms and browse built-in study archives.',
    yearly: '$0',
    monthly: '$0',
    unit: 'free for students always',
    cta: 'Launch Exam Room',
    to: '/auth',
    featured: false,
    items: [
      'Guided 2-minute desk check',
      'On-device camera privacy guarantee',
      'Full Syllabus & PYQ Archive access',
      'CBSE Class 10 & 12 study portal',
    ],
  },
  {
    id: 'campus',
    name: 'Campus Pro',
    badge: 'Most popular',
    desc: 'Built for faculty running live quizzes, labs, and midterms.',
    yearly: '$19',
    monthly: '$24',
    unit: 'per instructor, a month',
    cta: 'Open Teacher Studio',
    to: '/auth',
    featured: true,
    items: [
      'Unlimited concurrent student desks',
      'Live <50ms WebSocket alert console',
      'Configurable 3.0s gaze & tab guards',
      'AES-256 exportable audit timelines',
      'Smart ambient room calibration',
    ],
  },
  {
    id: 'university',
    name: 'University Scale',
    desc: 'Institution-wide proctoring with custom retention and SSO.',
    yearly: '$49',
    monthly: '$59',
    unit: 'per department, a month',
    cta: 'Talk to Team Alice',
    to: '/contact',
    featured: false,
    items: [
      'Everything in Campus Pro',
      'Dedicated multi-department rooms',
      'Custom exam rule presets',
      'GDPR & zero-storage audit reports',
      'Priority institutional onboarding',
    ],
  },
]

export const STAGE_FAQS = [
  {
    q: 'Does Alice record or upload student webcam video?',
    a: 'No. FaceMesh (468 landmarks) and BlazeFace run inside the student browser via WASM/WebGL. Raw video frames never leave the computer—only encrypted JSON event flags under 50ms reach the faculty console.',
    source: 'Zero-Upload Architecture',
  },
  {
    q: 'How do you avoid false alerts from natural blinks or room fans?',
    a: 'Every detector routes through a 3.0-second temporal consistency buffer alongside pre-flight room audio calibration. Normal blinks, quick stretches, and steady fan noise are ignored automatically.',
    source: '3.0s Temporal Filter',
  },
  {
    q: 'Can hundreds of candidates write exams on standard campus Wi-Fi?',
    a: 'Yes. Because computer vision executes locally on each candidate device instead of streaming HD video feeds to cloud servers, network usage stays limited to tiny WebSocket text packets.',
    source: 'Bandwidth Benchmark',
  },
  {
    q: 'What happens if a second face enters the camera view?',
    a: 'BlazeFace immediately triggers a confidence-scored MULTI_FACE alert over WebSockets while preserving raw frame privacy on the student desk, logging the event on the teacher timeline.',
    source: 'BlazeFace Guard',
  },
  {
    q: 'Are Syllabus, PYQ, and CBSE resources available without faculty setup?',
    a: 'Yes. The University Syllabus Hub, Previous Year Question (PYQ) archive, and CBSE Class 10 & 12 portals are openly accessible directly from the header menu and footer.',
    source: 'Student Portals',
  },
  {
    q: 'How fast can faculty create and launch a new proctored quiz?',
    a: 'Under two minutes. Instructors sign in, create a room with their desired tab-switch and gaze thresholds, share the room code, and monitor live student desks immediately.',
    source: 'Instructor Onboarding',
  },
]

export const STAGE_FOOTER_COLS = [
  {
    heading: 'Product',
    links: [
      { label: 'Workspace', href: '#product' },
      { label: 'How it works', href: '#how-it-works' },
      { label: 'Ecosystem', href: '#integrations' },
      { label: 'Privacy', href: '#privacy' },
    ],
  },
  {
    heading: 'Portals',
    links: [
      { label: 'Exam Login', to: '/auth' },
      { label: 'Syllabus Hub', to: '/syllabus' },
      { label: 'PYQ Archive', to: '/pyq' },
      { label: 'CBSE Portal', to: '/cbse' },
    ],
  },
  {
    heading: 'Resources',
    links: [
      { label: 'Plans', href: '#pricing' },
      { label: 'FAQ', href: '#faq' },
      { label: 'Editorial Blog', to: '/blog' },
      { label: 'Contact Us', to: '/contact' },
    ],
  },
  {
    heading: 'Trust & Legal',
    links: [
      { label: 'Privacy Policy', to: '/privacy' },
      { label: 'Terms of Service', to: '/terms' },
      { label: 'Cookie Policy', to: '/cookies' },
      { label: 'GDPR', to: '/gdpr' },
    ],
  },
]
