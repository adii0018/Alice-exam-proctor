/**
 * Centralized structured data for the Alice Exam Proctor landing page.
 */

export const NAV_ANCHOR_LINKS = [
  { label: 'Architecture', href: '#architecture' },
  { label: 'Engine', href: '#engine' },
  { label: 'Roles', href: '#roles' },
  { label: 'FAQ', href: '#faq' },
]

export const RESOURCE_LINKS = [
  { label: 'Syllabus Hub', desc: 'University & semester guides', href: '/syllabus' },
  { label: 'PYQ Archive', desc: 'Previous year question papers', href: '/pyq' },
  { label: 'CBSE Portal', desc: 'Class 10 & 12 study resources', href: '/cbse' },
  { label: 'Editorial Blog', desc: 'AI proctoring & exam insights', href: '/blog' },
  { label: 'Contact Team', desc: 'Institutional inquiries', href: '/contact' },
  { label: 'Privacy & GDPR', desc: 'On-device data commitments', href: '/privacy' },
]

export const HERO_3D_LENSES = [
  {
    id: 'focus',
    index: '01',
    label: 'Gaze Mesh',
    telemetry: '468 LANDMARKS · 30 FPS LOCAL INFERENCE',
  },
  {
    id: 'gaze',
    index: '02',
    label: 'Multi-Face',
    telemetry: 'BLAZEFACE BYSTANDER SCAN · <50MS DISPATCH',
  },
  {
    id: 'privacy',
    index: '03',
    label: 'Zero-Upload',
    telemetry: '0 BYTES VIDEO STORED · AES-256 LOGS',
  },
]

export const HERO_METRICS = [
  { value: 468, suffix: '', label: 'Facial Landmarks', detail: 'Tracked locally' },
  { value: 50, prefix: '<', suffix: 'ms', label: 'WebSocket Sync', detail: 'Faculty dispatch' },
  { value: 0, suffix: ' MB', label: 'Video Uploaded', detail: 'Zero cloud egress' },
  { value: 99.9, decimalPlaces: 1, suffix: '%', label: 'Bystander Recall', detail: 'Temporal filter' },
]

export const MARQUEE_PILLARS = [
  '468-Point FaceMesh',
  'Zero Video Upload',
  '<50ms WebSocket',
  'BlazeFace Guard',
  'AES-256 Logs',
]

export const STUDENT_CHECKS = [
  { id: 'cam', label: 'Webcam & single-face framing', tag: 'Local Browser' },
  { id: 'mic', label: 'Quiet room audio calibration', tag: 'On-Device' },
  { id: 'full', label: 'Distraction-free fullscreen lock', tag: 'Verified' },
]

export const TEACHER_RULES = [
  { id: 'gaze', label: '468-Point Gaze Guard', detail: '3.0s temporal buffer' },
  { id: 'tab', label: 'Tab-Switch Counter', detail: 'Auto-flag at 3 switches' },
  { id: 'multi', label: 'Multi-Face Bystander Alert', detail: 'WebSocket <50ms' },
]

export const AUDIT_SCENARIOS = [
  {
    id: 'tab',
    title: 'Tab Switched',
    tag: 'FLAGGED · 3/3',
    accent: '#F87171',
    studentEvent: 'Exited fullscreen quiz viewport.',
    teacherNote: 'Logs timestamped exit in <50ms; 3 exits flag the session.',
    score: 74,
    payload: '{ event: "VISIBILITY_EXIT", count: 3, latencyMs: 31, encryption: "AES-256" }',
  },
  {
    id: 'gaze',
    title: 'Gaze Drift',
    tag: 'BUFFER · 3.2s',
    accent: '#60A5FA',
    studentEvent: 'Off-screen gaze past 3.0s buffer.',
    teacherNote: 'Ignores natural blinks—records only sustained off-screen drift.',
    score: 88,
    payload: '{ event: "GAZE_DRIFT", yawDeg: -21.4, durationSec: 3.2, status: "LOGGED" }',
  },
  {
    id: 'friend',
    title: 'Second Face',
    tag: 'ALERT · 2 FACES',
    accent: '#FBBF24',
    studentEvent: 'Second face detected in frame.',
    teacherNote: 'BlazeFace dispatches a confidence flag while pixels stay local.',
    score: 62,
    payload: '{ event: "MULTI_FACE", faces: 2, confidence: 0.994, rawVideoSent: false }',
  },
  {
    id: 'clean',
    title: 'Verified Session',
    tag: 'CLEARED',
    accent: '#34D399',
    studentEvent: 'Single face, steady gaze, quiet room.',
    teacherNote: 'Zero raw video stored; clears AES-256 integrity timeline.',
    score: 100,
    payload: '{ event: "SESSION_VERIFIED", integrityScore: 100, videoUploadBytes: 0 }',
  },
]

export const TESTIMONIALS = [
  {
    quote: 'Browser-native face mesh removed bandwidth spikes across 400-student midterms.',
    author: 'Dr. Meera Nair',
    role: 'CS Professor',
    metric: '400+ desks',
  },
  {
    quote: 'Calibration and exam launch took under two minutes—calm and non-intrusive.',
    author: 'Rohan Verma',
    role: 'Engineering Candidate',
    metric: '<2 min setup',
  },
  {
    quote: 'Live WebSocket alerts and AES-256 timelines give our faculty clear audit records.',
    author: 'Linda Zhao',
    role: 'Integrity Lead',
    metric: 'AES-256 logs',
  },
]

export const FAQ_ITEMS = [
  {
    q: 'Does Alice upload student webcam video?',
    a: 'No. FaceMesh and BlazeFace run locally via WASM—only AES-256 event JSON leaves the browser.',
  },
  {
    q: 'How are natural blinks or stretches ignored?',
    a: 'A 3.0-second temporal buffer and room audio baseline filter out brief glances and fan noise.',
  },
  {
    q: 'Can large batches run on standard campus Wi-Fi?',
    a: 'Yes. Zero video streams over the network; only <50ms WebSocket metadata syncs.',
  },
  {
    q: 'Are Syllabus, PYQ, and CBSE portals included?',
    a: 'Yes. Direct links to the Syllabus Hub, PYQ Archive, and CBSE Class 10 & 12 portals are built in.',
  },
]

export const FOOTER_COLUMNS = [
  {
    heading: 'Platform',
    colSpan: 'lg:col-span-2',
    links: [
      { label: 'Architecture', href: '#architecture' },
      { label: 'Engine', href: '#engine' },
      { label: 'Roles & Studio', href: '#roles' },
      { label: 'Sign in / Register', to: '/auth' },
    ],
  },
  {
    heading: 'Student Portals',
    colSpan: 'lg:col-span-3',
    links: [
      { label: 'Syllabus Hub', to: '/syllabus' },
      { label: 'PYQ Archive', to: '/pyq' },
      { label: 'CBSE Portal', to: '/cbse' },
      { label: 'Editorial Blog', to: '/blog' },
    ],
  },
  {
    heading: 'Trust & Legal',
    colSpan: 'lg:col-span-3',
    links: [
      { label: 'Privacy Policy', to: '/privacy' },
      { label: 'Terms of Service', to: '/terms' },
      { label: 'Cookie Policy', to: '/cookies' },
      { label: 'GDPR Compliance', to: '/gdpr' },
      { label: 'Contact Us', to: '/contact' },
    ],
  },
]
