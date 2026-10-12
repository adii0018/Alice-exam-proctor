import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import FullPageLoader from './components/loaders/FullPageLoader'
import PremiumLandingPage from './pages/GithubLandingPage'
import AuthPage from './pages/AuthPage'
import StudentDashboard from './pages/StudentDashboard'
import TeacherDashboardNew from './pages/TeacherDashboardNew'
import MyExams from './pages/student/MyExams'
import JoinExam from './pages/student/JoinExam'
import Violations from './pages/student/Violations'
import Profile from './pages/student/Profile'
import Settings from './pages/student/Settings'
import TeacherExams from './pages/teacher/Exams'
import TeacherResults from './pages/teacher/Results'
import TeacherViolations from './pages/teacher/Violations'
import TeacherSettings from './pages/teacher/Settings'
import TeacherProfile from './pages/teacher/Profile'
import ExamPage from './pages/student/ExamPage'
import ExamResultPage from './pages/student/ExamResultPage'
import SuperAdminDashboard from './pages/admin/SuperAdminDashboard'
import UsersManagement from './pages/admin/UsersManagement'
import ExamsManagement from './pages/admin/ExamsManagement'
import ViolationsManagement from './pages/admin/ViolationsManagement'
import AuditLogs from './pages/admin/AuditLogs'
import SystemSettings from './pages/admin/SystemSettings'
import BlogManagement from './pages/admin/BlogManagement'
import AvatarTest from './pages/AvatarTest'
import BlogPage from './pages/BlogPage'
import PrivacyPolicy from './pages/PrivacyPolicy'
import TermsOfService from './pages/TermsOfService'
import CookiePolicy from './pages/CookiePolicy'
import GdprPage from './pages/GdprPage'
import ContactPage from './pages/ContactPage'
import NotFoundPage from './pages/NotFoundPage'
import SyllabusHome from './pages/syllabus/SyllabusHome'
import SemesterSelect from './pages/syllabus/SemesterSelect'
import SubjectsList from './pages/syllabus/SubjectsList'
import SubjectDetail from './pages/syllabus/SubjectDetail'
import PYQHome from './pages/pyq/PYQHome'
import PYQSemester from './pages/pyq/PYQSemester'
import PYQPapers from './pages/pyq/PYQPapers'
import CBSEHome from './pages/cbse/CBSEHome'
import CBSEClassHome from './pages/cbse/CBSEClassHome'
import CBSESubjects from './pages/cbse/CBSESubjects'
import CBSESubjectDetail from './pages/cbse/CBSESubjectDetail'
import CBSEPYQSubjects from './pages/cbse/CBSEPYQSubjects'
import CBSEPYQDetail from './pages/cbse/CBSEPYQDetail'
import { AuthProvider } from './contexts/AuthContext'
import { ThemeProvider } from './contexts/ThemeContext'
import ProtectedRoute from './components/common/ProtectedRoute'
import PrivacyAlert from './components/common/PrivacyAlert'

function App() {
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    // Simulate initial app loading for 1.5 seconds
    const timer = setTimeout(() => {
      setInitialLoading(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  if (initialLoading) {
    return <FullPageLoader />;
  }


  return (
    <ThemeProvider>
      <AuthProvider>
        <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <Toaster position="top-right" />
          <Routes>
            <Route path="/" element={<PremiumLandingPage />} />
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
            <Route path="/avatar-test" element={<AvatarTest />} />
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
              path="/student/violations"
              element={
                <ProtectedRoute role="student">
                  <Violations />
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
              path="/teacher/settings"
              element={
                <ProtectedRoute role="teacher">
                  <TeacherSettings />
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
              path="/admin/violations"
              element={
                <ProtectedRoute role="admin">
                  <ViolationsManagement />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/audit"
              element={
                <ProtectedRoute role="admin">
                  <AuditLogs />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/settings"
              element={
                <ProtectedRoute role="admin">
                  <SystemSettings />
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

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
          <PrivacyAlert />
        </Router>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
