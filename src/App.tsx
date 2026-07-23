import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { LandingPage } from '@/pages/LandingPage';
import { SignInPage } from '@/pages/SignInPage';
import { SignUpPage } from '@/pages/SignUpPage';
import { AppShell } from '@/components/AppShell';
import { ProfilePage } from '@/pages/ProfilePage';
import { StudentDashboard } from '@/pages/student/StudentDashboard';
import { CourseCatalog } from '@/pages/student/CourseCatalog';
import { CourseDetail } from '@/pages/student/CourseDetail';
import { LearningInterface } from '@/pages/student/LearningInterface';
import { MyCourses } from '@/pages/student/MyCourses';
import { StudentAssignments } from '@/pages/student/StudentAssignments';
import { Certificates } from '@/pages/student/Certificates';
import { TeacherDashboard } from '@/pages/teacher/TeacherDashboard';
import { TeacherCourses } from '@/pages/teacher/TeacherCourses';
import { GradingPage } from '@/pages/teacher/GradingPage';
import { EarningsPage } from '@/pages/teacher/EarningsPage';
import { AdminDashboard } from '@/pages/admin/AdminDashboard';
import { AdminUsers } from '@/pages/admin/AdminUsers';
import { AdminCourses } from '@/pages/admin/AdminCourses';
import { AdminCategories } from '@/pages/admin/AdminCategories';
import { Spinner } from '@/components/ui/Card';

function RoleDashboard() {
  const { profile } = useAuth();
  if (!profile) return null;
  if (profile.role === 'admin') return <AdminDashboard />;
  if (profile.role === 'teacher') return <TeacherDashboard />;
  return <StudentDashboard />;
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { session, loading } = useAuth();
  if (loading) return <div className="h-screen flex items-center justify-center"><Spinner size="lg" /></div>;
  if (!session) return <Navigate to="/signin" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/signin" element={<SignInPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route
            path="/app"
            element={
              <ProtectedRoute>
                <AppShell />
              </ProtectedRoute>
            }
          >
            <Route index element={<RoleDashboard />} />
            <Route path="catalog" element={<CourseCatalog />} />
            <Route path="course/:id" element={<CourseDetail />} />
            <Route path="learn/:id" element={<LearningInterface />} />
            <Route path="my-courses" element={<MyCourses />} />
            <Route path="assignments" element={<StudentAssignments />} />
            <Route path="certificates" element={<Certificates />} />
            <Route path="wishlist" element={<MyCourses />} />
            <Route path="students" element={<TeacherCourses />} />
            <Route path="grading" element={<GradingPage />} />
            <Route path="earnings" element={<EarningsPage />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="courses" element={<AdminCourses />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="analytics" element={<AdminDashboard />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
