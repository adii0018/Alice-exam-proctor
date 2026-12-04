import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import FullPageLoader from './components/loaders/FullPageLoader'
import PremiumLandingPage from './views/GithubLandingPage'
import AuthPage from './views/AuthPage'
import StudentDashboard from './views/StudentDashboard'
import TeacherDashboardNew from './views/TeacherDashboardNew'
import MyExams from './views/student/MyExams'
import JoinExam from './views/student/JoinExam'
import Violations from './views/student/Violations'
import Profile from './views/student/Profile'
import Settings from './views/student/Settings'
import TeacherExams from './views/teacher/Exams'
import TeacherResults from './views/teacher/Results'
import TeacherViolations from './views/teacher/Violations'
import TeacherSettings from './views/teacher/Settings'
import TeacherProfile from './views/teacher/Profile'
import ExamPage from './views/student/ExamPage'
import ExamResultPage from './views/student/ExamResultPage'
import SuperAdminDashboard from './views/admin/SuperAdminDashboard'
import UsersManagement from './views/admin/UsersManagement'
import ExamsManagement from './views/admin/ExamsManagement'
import ViolationsManagement from './views/admin/ViolationsManagement'
import AuditLogs from './views/admin/AuditLogs'
import SystemSettings from './views/admin/SystemSettings'
import BlogManagement from './views/admin/BlogManagement'
import AvatarTest from './views/AvatarTest'
import BlogPage from './views/BlogPage'
import PrivacyPolicy from './views/PrivacyPolicy'
import TermsOfService from './views/TermsOfService'
import CookiePolicy from './views/CookiePolicy'
import GdprPage from './views/GdprPage'
import ContactPage from './views/ContactPage'
import NotFoundPage from './views/NotFoundPage'
import SyllabusHome from './views/syllabus/SyllabusHome'
import SemesterSelect from './views/syllabus/SemesterSelect'
import SubjectsList from './views/syllabus/SubjectsList'
import SubjectDetail from './views/syllabus/SubjectDetail'
import PYQHome from './views/pyq/PYQHome'
import PYQSemester from './views/pyq/PYQSemester'
import PYQPapers from './views/pyq/PYQPapers'
import CBSEHome from './views/cbse/CBSEHome'
import CBSEClassHome from './views/cbse/CBSEClassHome'
import CBSESubjects from './views/cbse/CBSESubjects'
import CBSESubjectDetail from './views/cbse/CBSESubjectDetail'
import CBSEPYQSubjects from './views/cbse/CBSEPYQSubjects'
import CBSEPYQDetail from './views/cbse/CBSEPYQDetail'
import { AuthProvider } from './contexts/AuthContext'
import { ThemeProvider } from './contexts/ThemeContext'
import ProtectedRoute from './components/common/ProtectedRoute'
import PrivacyAlert from './components/common/PrivacyAlert'

function App() {
  const [initialLoading, setInitialLoading] = useState(true);

  if (initialLoading) {
    return <FullPageLoader onComplete={() => setInitialLoading(false)} />;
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
