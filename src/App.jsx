import { useState, useEffect, lazy, Suspense } from 'react'
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom'
import IOSToaster from './components/common/IOSToaster'
import FullPageLoader from './components/loaders/FullPageLoader'
import { AuthProvider } from './contexts/AuthContext'
import { StudentDataProvider } from './contexts/StudentDataContext'
import { ThemeProvider } from './contexts/ThemeContext'
import ProtectedRoute from './components/common/ProtectedRoute'
import PrivacyAlert from './components/common/PrivacyAlert'

// Lazy-loaded route bundles for fast initial page loads
const LandingPage = lazy(() => import('./views/LandingPage'))
const AuthPage = lazy(() => import('./views/AuthPage'))

// Student routes
const StudentDashboard = lazy(() => import('./views/StudentDashboard'))
const MyExams = lazy(() => import('./views/student/MyExams'))
const JoinExam = lazy(() => import('./views/student/JoinExam'))
const Profile = lazy(() => import('./views/student/Profile'))
const Settings = lazy(() => import('./views/student/Settings'))
const ExamPage = lazy(() => import('./views/student/ExamPage'))
const ExamResultPage = lazy(() => import('./views/student/ExamResultPage'))

// Teacher routes
const TeacherDashboardNew = lazy(() => import('./views/TeacherDashboardNew'))
const TeacherExams = lazy(() => import('./views/teacher/Exams'))
const TeacherResults = lazy(() => import('./views/teacher/Results'))
const TeacherViolations = lazy(() => import('./views/teacher/Violations'))
const TeacherProfile = lazy(() => import('./views/teacher/Profile'))

// Admin routes
const SuperAdminDashboard = lazy(() => import('./views/admin/SuperAdminDashboard'))
const UsersManagement = lazy(() => import('./views/admin/UsersManagement'))
const ExamsManagement = lazy(() => import('./views/admin/ExamsManagement'))
const BlogManagement = lazy(() => import('./views/admin/BlogManagement'))
const AdminProfile = lazy(() => import('./views/admin/AdminProfile'))

// Content, Legal, Syllabus, PYQ, CBSE routes
const BlogPage = lazy(() => import('./views/BlogPage'))
const PrivacyPolicy = lazy(() => import('./views/PrivacyPolicy'))
const TermsOfService = lazy(() => import('./views/TermsOfService'))
const CookiePolicy = lazy(() => import('./views/CookiePolicy'))
const GdprPage = lazy(() => import('./views/GdprPage'))
const ContactPage = lazy(() => import('./views/ContactPage'))
const NotFoundPage = lazy(() => import('./views/NotFoundPage'))

const SyllabusHome = lazy(() => import('./views/syllabus/SyllabusHome'))
const SemesterSelect = lazy(() => import('./views/syllabus/SemesterSelect'))
const SubjectsList = lazy(() => import('./views/syllabus/SubjectsList'))
const SubjectDetail = lazy(() => import('./views/syllabus/SubjectDetail'))

const PYQHome = lazy(() => import('./views/pyq/PYQHome'))
const PYQSemester = lazy(() => import('./views/pyq/PYQSemester'))
const PYQPapers = lazy(() => import('./views/pyq/PYQPapers'))

const CBSEHome = lazy(() => import('./views/cbse/CBSEHome'))
const CBSEClassHome = lazy(() => import('./views/cbse/CBSEClassHome'))
const CBSESubjects = lazy(() => import('./views/cbse/CBSESubjects'))
const CBSESubjectDetail = lazy(() => import('./views/cbse/CBSESubjectDetail'))
const CBSEPYQSubjects = lazy(() => import('./views/cbse/CBSEPYQSubjects'))
const CBSEPYQDetail = lazy(() => import('./views/cbse/CBSEPYQDetail'))

const EXACT_TITLES = {
  '/': 'Alice Exam Proctor — AI-Powered Online Proctoring',
  '/auth': 'Login & Sign Up — Alice Exam Proctor',
  '/blog': 'Blog — Alice Exam Proctor',
  '/privacy': 'Privacy Policy — Alice Exam Proctor',
  '/terms': 'Terms of Service — Alice Exam Proctor',
  '/cookies': 'Cookie Policy — Alice Exam Proctor',
  '/gdpr': 'GDPR Compliance — Alice Exam Proctor',
  '/contact': 'Contact Us — Alice Exam Proctor',
  '/student': 'Student Dashboard — Alice Exam Proctor',
  '/student/exams': 'My Exams — Student | Alice Exam Proctor',
  '/student/join': 'Join Exam — Student | Alice Exam Proctor',
  '/student/profile': 'Student Profile — Alice Exam Proctor',
  '/student/settings': 'Student Settings — Alice Exam Proctor',
  '/teacher': 'Teacher Dashboard — Alice Exam Proctor',
  '/teacher/exams': 'Manage Exams — Teacher | Alice Exam Proctor',
  '/teacher/results': 'Student Results — Teacher | Alice Exam Proctor',
  '/teacher/violations': 'Violation Monitor — Teacher | Alice Exam Proctor',
  '/teacher/profile': 'Teacher Profile — Alice Exam Proctor',
  '/admin': 'Admin Dashboard — Alice Exam Proctor',
  '/admin/users': 'Users Management — Admin | Alice Exam Proctor',
  '/admin/exams': 'Exams Management — Admin | Alice Exam Proctor',
  '/admin/blogs': 'Blog Management — Admin | Alice Exam Proctor',
  '/admin/profile': 'Admin Profile — Alice Exam Proctor',
}

function resolvePageTitle(pathname) {
  if (EXACT_TITLES[pathname]) return EXACT_TITLES[pathname]
  if (pathname.startsWith('/student/exam/') && pathname.endsWith('/result')) {
    return 'Exam Result — Student | Alice Exam Proctor'
  }
  if (pathname.startsWith('/student/exam/')) {
    return 'Live Exam — Student | Alice Exam Proctor'
  }
  if (pathname.startsWith('/syllabus')) return 'Syllabus — Alice Exam Proctor'
  if (pathname.startsWith('/pyq')) return 'Previous Year Papers — Alice Exam Proctor'
  if (pathname.startsWith('/cbse')) return 'CBSE Study Hub — Alice Exam Proctor'
  if (pathname.startsWith('/student')) return 'Student Dashboard — Alice Exam Proctor'
  if (pathname.startsWith('/teacher')) return 'Teacher Dashboard — Alice Exam Proctor'
  if (pathname.startsWith('/admin')) return 'Admin Dashboard — Alice Exam Proctor'
  return 'Page Not Found — Alice Exam Proctor'
}

function RouteTitleUpdater() {
  const { pathname } = useLocation()
  useEffect(() => {
    document.title = resolvePageTitle(pathname)
  }, [pathname])
  return null
}

function RouteFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#050507] text-zinc-400">
      <div className="flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-medium backdrop-blur-xl">
        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#0a84ff] border-t-transparent" />
        <span>Loading view...</span>
      </div>
    </div>
  )
}

function App() {
  const [initialLoading, setInitialLoading] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.location.pathname === '/' && !sessionStorage.getItem('alice_intro_seen')
  })

  const handleLoaderComplete = () => {
    try {
      sessionStorage.setItem('alice_intro_seen', '1')
    } catch {
      /* ignore storage errors */
    }
    setInitialLoading(false)
  }

  return (
    <ThemeProvider>
      <AuthProvider>
        <StudentDataProvider>
          {initialLoading && <FullPageLoader onComplete={handleLoaderComplete} />}
          <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <RouteTitleUpdater />
            <IOSToaster />
            <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/syllabus" element={<SyllabusHome />} />
              <Route path="/syllabus/:year" element={<SemesterSelect />} />
              <Route path="/syllabus/:year/:semester" element={<SubjectsList />} />
              <Route path="/syllabus/:year/:semester/:subjectId" element={<SubjectDetail />} />
              <Route path="/pyq" element={<PYQHome />} />
              <Route path="/pyq/:year" element={<PYQSemester />} />
              <Route path="/pyq/:year/:semester" element={<PYQPapers />} />
              <Route path="/cbse" element={<CBSEHome />} />
              <Route path="/cbse/:classKey" element={<CBSEClassHome />} />
              <Route path="/cbse/:classKey/syllabus" element={<CBSESubjects />} />
              <Route path="/cbse/:classKey/syllabus/:subjectKey" element={<CBSESubjectDetail />} />
              <Route path="/cbse/:classKey/pyq" element={<CBSEPYQSubjects />} />
              <Route path="/cbse/:classKey/pyq/:subjectKey" element={<CBSEPYQDetail />} />
              <Route path="/blog" element={<BlogPage />} />
              <Route path="/privacy" element={<PrivacyPolicy />} />
              <Route path="/terms" element={<TermsOfService />} />
              <Route path="/cookies" element={<CookiePolicy />} />
              <Route path="/gdpr" element={<GdprPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/auth" element={<AuthPage />} />

              {/* Student Routes */}
              <Route
                path="/student"
                element={
                  <ProtectedRoute role="student">
                    <StudentDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/exams"
                element={
                  <ProtectedRoute role="student">
                    <MyExams />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/join"
                element={
                  <ProtectedRoute role="student">
                    <JoinExam />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/profile"
                element={
                  <ProtectedRoute role="student">
                    <Profile />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/settings"
                element={
                  <ProtectedRoute role="student">
                    <Settings />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/exam/:examId"
                element={
                  <ProtectedRoute role="student">
                    <ExamPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/exam/:examId/result"
                element={
                  <ProtectedRoute role="student">
                    <ExamResultPage />
                  </ProtectedRoute>
                }
              />

              {/* Teacher Routes */}
              <Route
                path="/teacher"
                element={
                  <ProtectedRoute role="teacher">
                    <TeacherDashboardNew />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/teacher/exams"
                element={
                  <ProtectedRoute role="teacher">
                    <TeacherExams />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/teacher/results"
                element={
                  <ProtectedRoute role="teacher">
                    <TeacherResults />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/teacher/violations"
                element={
                  <ProtectedRoute role="teacher">
                    <TeacherViolations />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/teacher/profile"
                element={
                  <ProtectedRoute role="teacher">
                    <TeacherProfile />
                  </ProtectedRoute>
                }
              />

              {/* Super Admin Routes */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute role="admin">
                    <SuperAdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <ProtectedRoute role="admin">
                    <UsersManagement />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/exams"
                element={
                  <ProtectedRoute role="admin">
                    <ExamsManagement />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/blogs"
                element={
                  <ProtectedRoute role="admin">
                    <BlogManagement />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/profile"
                element={
                  <ProtectedRoute role="admin">
                    <AdminProfile />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
          <PrivacyAlert />
        </Router>
        </StudentDataProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
