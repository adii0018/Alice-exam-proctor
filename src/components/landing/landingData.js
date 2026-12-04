/**
 * Centralized content & configuration data for the Alice Exam Proctor landing page.
 * Keeps UI components focused on layout, interaction, and motion.
 */

export const NAV_ANCHOR_LINKS = [
  { label: 'Desk & Roles', href: '#roles' },
  { label: 'Craft Tools', href: '#features' },
  { label: 'Open Notebook', href: '#live-studio' },
]

export const RESOURCE_LINKS = [
  { label: 'Syllabus Hub', desc: 'University & semester guides', href: '/syllabus' },
  { label: 'CBSE Portal', desc: 'Class 10 & 12 study resources', href: '/cbse' },
  { label: 'Editorial Blog', desc: 'AI proctoring & exam insights', href: '/blog' },
  { label: 'Contact Team', desc: 'Institutional inquiries', href: '/contact' },
  { label: 'Privacy & GDPR', desc: 'On-device data commitments', href: '/privacy' },
]

export const SUBJECT_DESKS = [
  {
    id: 'math',
    tabLabel: 'Math Quiz',
    tabBg: '#F7F0D6',
    tabInk: '#876618',
    paperTitle: 'Calculus & Linear Algebra · Room 104',
    handwrittenNote: 'All 468 landmarks steady · compass & focus verified',
    questions: [
      { q: 'Q1. Eigenvalue trace identity', status: 'Checked' },
      { q: 'Q2. Definite integral bounds', status: 'In progress' },
      { q: 'Q3. Matrix rank proof', status: 'Queued' },
    ],
    stampText: 'FOCUS A+',
    stampSub: '99.7% ON-DEVICE',
    stickyNotes: [
      { title: 'Gaze Lock', val: 'On-paper ✓', bg: '#E4EDE5', ink: '#1F5C3E' },
      { title: 'Room Audio', val: 'Quiet · 28 dB', bg: '#EBE7F5', ink: '#57468B' },
    ],
  },
  {
    id: 'cs',
    tabLabel: 'CS Lab',
    tabBg: '#E2EDF7',
    tabInk: '#285A84',
    paperTitle: 'Data Structures Viva · Terminal B',
    handwrittenNote: 'Fullscreen locked · zero tab switches recorded',
    questions: [
      { q: 'Q1. Dijkstra shortest path', status: 'Checked' },
      { q: 'Q2. Balanced AVL rotation', status: 'Checked' },
      { q: 'Q3. Graph cycle test', status: 'In progress' },
    ],
    stampText: 'VERIFIED',
    stampSub: 'TAB GUARD ON',
    stickyNotes: [
      { title: 'Tab Guard', val: '0 Switches', bg: '#F7F0D6', ink: '#876618' },
      { title: 'Faces', val: '1 Student', bg: '#E4EDE5', ink: '#1F5C3E' },
    ],
  },
  {
    id: 'board',
    tabLabel: 'Board Prep',
    tabBg: '#F6E4E1',
    tabInk: '#9E4743',
    paperTitle: 'CBSE Class XII Mock · Hall 02',
    handwrittenNote: 'Local browser scan · zero raw video uploaded',
    questions: [
      { q: 'Sec A. Objective MCQs (1–16)', status: 'Checked' },
      { q: 'Sec B. Case Study Analysis', status: 'In progress' },
      { q: 'Sec C. Long Answer Proof', status: 'Queued' },
    ],
    stampText: 'FAIR EXAM',
    stampSub: 'AES-256 LOGS',
    stickyNotes: [
      { title: 'Privacy', val: 'Local Only', bg: '#E2EDF7', ink: '#285A84' },
      { title: 'WebSocket', val: '<50ms Sync', bg: '#F5EFE6', ink: '#825B34' },
    ],
  },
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

export const CLASSROOM_TOOLS = [
  {
    id: 'protractor',
    name: 'Gaze Protractor',
    shortLabel: 'Gaze · 468 pts',
    chalkTitle: '468-Point Gaze Mesh',
    chalkTag: 'CLIENT-SIDE VISION',
    chalkNote: 'Tracks eye & head angle right on the student desk—ignoring quick natural blinks.',
    metric: '468 landmarks',
    accent: '#9FD9B2',
  },
  {
    id: 'magnifier',
    name: 'Lens Guard',
    shortLabel: 'Multi-Face',
    chalkTitle: 'Multi-Face Bystander Scan',
    chalkTag: 'BLAZEFACE ENGINE',
    chalkNote: 'Spots when an extra face enters the frame and flags the teacher immediately.',
    metric: '99.9% precision',
    accent: '#F7E396',
  },
  {
    id: 'fountainPen',
    name: 'Rulebook Pen',
    shortLabel: 'Exam Rules',
    chalkTitle: 'Custom Teacher Thresholds',
    chalkTag: 'CONFIGURABLE RULES',
    chalkNote: 'Teachers ink their own limits for tab switches, fullscreen locks, and audio spikes.',
    metric: '3 active guards',
    accent: '#F4B9B2',
  },
  {
    id: 'bell',
    name: 'Alert Bell',
    shortLabel: '<50ms Alerts',
    chalkTitle: 'Live WebSocket Dispatch',
    chalkTag: 'INSTANT SYNC',
    chalkNote: 'Every rule trigger rings directly on the teacher’s live monitoring console.',
    metric: '<50ms latency',
    accent: '#C9BEF2',
  },
  {
    id: 'waxSeal',
    name: 'Privacy Seal',
    shortLabel: 'Zero Upload',
    chalkTitle: 'On-Device Encrypted Processing',
    chalkTag: 'AES-256 · TLS 1.2+',
    chalkNote: 'Raw webcam pixels never leave the student browser—only encrypted audit logs sync.',
    metric: '0 MB/s video',
    accent: '#A9D3F5',
  },
  {
    id: 'ruler',
    name: 'Grade Ruler',
    shortLabel: '96.4% Score',
    chalkTitle: 'Integrity Score Timeline',
    chalkTag: 'POST-EXAM AUDIT',
    chalkNote: 'Every session ends with a clean, exportable timeline for fair academic review.',
    metric: '96.4% baseline',
    accent: '#F7E396',
  },
]

export const NOTEBOOK_SCENARIOS = [
  {
    id: 'tab',
    stickyTitle: 'Tab Switched',
    stickyBg: '#F6E4E1',
    stickyInk: '#9E4743',
    studentEvent: 'Student clicked outside the fullscreen quiz window.',
    teacherNote:
      'Alice immediately records a timestamped visibility change and alerts the teacher console in under 50ms. Crossing 3 switches marks the paper for review.',
    stamp: 'FLAGGED · 3/3',
    stampColor: '#9E4743',
    stampBg: '#F6E4E1',
    score: 74,
  },
  {
    id: 'gaze',
    stickyTitle: 'Gaze Drifted',
    stickyBg: '#EBE7F5',
    stickyInk: '#57468B',
    studentEvent: 'Student looked away toward the left desk corner for 3.2s.',
    teacherNote:
      'Our 468-landmark face mesh checks temporal consistency first—ignoring natural blinks or brief stretches—so teachers only see genuine off-screen focus loss.',
    stamp: 'NOTED · 3.2s',
    stampColor: '#57468B',
    stampBg: '#EBE7F5',
    score: 88,
  },
  {
    id: 'friend',
    stickyTitle: 'Second Face',
    stickyBg: '#F7F0D6',
    stickyInk: '#876618',
    studentEvent: 'A second person walked behind the webcam frame.',
    teacherNote:
      'BlazeFace instantly spots 2 faces in-frame and logs a Multi-Face Alert with confidence metadata, while keeping all raw camera pixels strictly on the student device.',
    stamp: 'ALERT · 2 FACES',
    stampColor: '#876618',
    stampBg: '#F7F0D6',
    score: 62,
  },
  {
    id: 'clean',
    stickyTitle: 'Clean Focus',
    stickyBg: '#E4EDE5',
    stickyInk: '#1F5C3E',
    studentEvent: 'Single verified student, steady gaze, quiet study desk.',
    teacherNote:
      'Zero raw video is uploaded. Every check stays encrypted locally with TLS 1.2+ & AES-256 metadata logs, earning a clean integrity seal at submission.',
    stamp: 'CLEARED ✓',
    stampColor: '#1F5C3E',
    stampBg: '#E4EDE5',
    score: 100,
  },
]

export const POSTCARDS = [
  {
    quote:
      'Running face mesh and gaze checks directly in the browser eliminated bandwidth bottlenecks during 400-student midterms.',
    author: 'Dr. Meera Nair',
    role: 'Professor · Computer Science',
    bg: '#E4EDE5',
    tag: 'Faculty Note',
    tilt: -2,
    clipColor: '#9E4743',
  },
  {
    quote:
      'Camera calibration, rules acknowledgment, and exam launch took under two minutes. Students felt respected rather than intruded on.',
    author: 'Rohan Verma',
    role: 'Engineering Candidate',
    bg: '#F7F0D6',
    tag: 'Student Postcard',
    tilt: 1.6,
    clipColor: '#1F5C3E',
  },
  {
    quote:
      'Having structured WebSocket alerts alongside post-exam violation timelines gives our department clear, defensible audit records.',
    author: 'Linda Zhao',
    role: 'Academic Integrity Lead',
    bg: '#EBE7F5',
    tag: 'Department Memo',
    tilt: -1.4,
    clipColor: '#285A84',
  },
]

export const FOOTER_COLUMNS = [
  {
    heading: 'Platform',
    colSpan: 'lg:col-span-2',
    links: [
      { label: 'Desk & Roles', href: '#roles' },
      { label: 'Craft Tools', href: '#features' },
      { label: 'Open Notebook', href: '#live-studio' },
      { label: 'Sign in / Register', to: '/auth' },
    ],
  },
  {
    heading: 'Student Resources',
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
