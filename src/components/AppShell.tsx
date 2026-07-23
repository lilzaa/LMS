import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  GraduationCap, LayoutDashboard, BookOpen, Award, Users, Settings,
  LogOut, Menu, X, Bell, BarChart3, DollarSign, FolderTree, ClipboardList,
  FileText, ShoppingBag, User as UserIcon, ChevronRight
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export function AppShell() {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!profile) return null;

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const navItems = getNavItems(profile.role);

  const roleLabels = {
    admin: { label: 'Admin', color: 'bg-rose-100 text-rose-700' },
    teacher: { label: 'Teacher', color: 'bg-accent-100 text-accent-700' },
    student: { label: 'Student', color: 'bg-brand-100 text-brand-700' },
  };

  return (
    <div className="min-h-screen bg-ink-50 flex">
      {/* Sidebar */}
      <aside className={`fixed lg:sticky top-0 left-0 h-screen w-64 bg-white border-r border-ink-100 z-40 transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="flex items-center justify-between p-5 border-b border-ink-100">
          <NavLink to="/app" className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl gradient-brand text-white shadow-lg shadow-brand-500/30">
              <GraduationCap className="h-5 w-5" />
            </div>
            <span className="text-lg font-extrabold tracking-tight">Learnify</span>
          </NavLink>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1.5 rounded-lg hover:bg-ink-100">
            <X className="h-5 w-5 text-ink-500" />
          </button>
        </div>

        <nav className="p-3 space-y-1 overflow-y-auto h-[calc(100vh-200px)]">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.exact}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-ink-500 hover:bg-ink-50 hover:text-ink-900'
                }`
              }
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-3 border-t border-ink-100 bg-white">
          <div className="flex items-center gap-3 p-2">
            <div className="p-2 rounded-full bg-brand-100 text-brand-600">
              <UserIcon className="h-5 w-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-ink-900 truncate">{profile.full_name || profile.email}</p>
              <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${roleLabels[profile.role].color}`}>
                {roleLabels[profile.role].label}
              </span>
            </div>
            <button onClick={handleSignOut} className="p-2 rounded-lg hover:bg-rose-50 text-ink-400 hover:text-rose-500 transition-colors">
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && <div className="fixed inset-0 bg-ink-950/30 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Main content */}
      <div className="flex-1 min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-20 glass border-b border-white/20">
          <div className="flex items-center justify-between px-6 py-4">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-lg hover:bg-ink-100">
              <Menu className="h-5 w-5 text-ink-600" />
            </button>
            <div className="hidden lg:block">
              <p className="text-sm text-ink-400">Welcome back,</p>
              <p className="text-lg font-bold text-ink-900">{profile.full_name || 'Learner'} 👋</p>
            </div>
            <div className="flex items-center gap-3">
              <button className="relative p-2.5 rounded-xl hover:bg-ink-100 transition-colors">
                <Bell className="h-5 w-5 text-ink-500" />
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500" />
              </button>
              <NavLink to="/app/profile" className="p-2.5 rounded-xl hover:bg-ink-100 transition-colors">
                <Settings className="h-5 w-5 text-ink-500" />
              </NavLink>
            </div>
          </div>
        </header>

        <main className="p-6 max-w-7xl mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function getNavItems(role: string) {
  const student = [
    { path: '/app', label: 'Dashboard', icon: <LayoutDashboard className="h-5 w-5" />, exact: true },
    { path: '/app/catalog', label: 'Browse Courses', icon: <BookOpen className="h-5 w-5" /> },
    { path: '/app/my-courses', label: 'My Courses', icon: <ShoppingBag className="h-5 w-5" /> },
    { path: '/app/assignments', label: 'Assignments', icon: <ClipboardList className="h-5 w-5" /> },
    { path: '/app/certificates', label: 'Certificates', icon: <Award className="h-5 w-5" /> },
    { path: '/app/wishlist', label: 'Wishlist', icon: <BookOpen className="h-5 w-5" /> },
  ];

  const teacher = [
    { path: '/app', label: 'Dashboard', icon: <LayoutDashboard className="h-5 w-5" />, exact: true },
    { path: '/app/my-courses', label: 'My Courses', icon: <BookOpen className="h-5 w-5" /> },
    { path: '/app/students', label: 'Students', icon: <Users className="h-5 w-5" /> },
    { path: '/app/grading', label: 'Grading', icon: <ClipboardList className="h-5 w-5" /> },
    { path: '/app/earnings', label: 'Earnings', icon: <DollarSign className="h-5 w-5" /> },
    { path: '/app/analytics', label: 'Analytics', icon: <BarChart3 className="h-5 w-5" /> },
  ];

  const admin = [
    { path: '/app', label: 'Dashboard', icon: <LayoutDashboard className="h-5 w-5" />, exact: true },
    { path: '/app/users', label: 'Users', icon: <Users className="h-5 w-5" /> },
    { path: '/app/courses', label: 'Courses', icon: <BookOpen className="h-5 w-5" /> },
    { path: '/app/categories', label: 'Categories', icon: <FolderTree className="h-5 w-5" /> },
    { path: '/app/analytics', label: 'Analytics', icon: <BarChart3 className="h-5 w-5" /> },
    { path: '/app/certificates', label: 'Certificates', icon: <Award className="h-5 w-5" /> },
  ];

  if (role === 'teacher') return teacher;
  if (role === 'admin') return admin;
  return student;
}
