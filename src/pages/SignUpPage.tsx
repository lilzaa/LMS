import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, Mail, Lock, User, ArrowRight, Shield, Users, BookOpen } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import type { UserRole } from '@/types';

export function SignUpPage() {
  const navigate = useNavigate();
  const { signUp } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('student');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    const { error } = await signUp(email, password, fullName, role);
    setLoading(false);
    if (error) {
      setError(error);
    } else {
      navigate('/app');
    }
  };

  const roles: { value: UserRole; label: string; icon: React.ReactNode; desc: string }[] = [
    { value: 'student', label: 'Student', icon: <BookOpen className="h-5 w-5" />, desc: 'Learn & grow' },
    { value: 'teacher', label: 'Teacher', icon: <Users className="h-5 w-5" />, desc: 'Create & teach' },
    { value: 'admin', label: 'Admin', icon: <Shield className="h-5 w-5" />, desc: 'Manage platform' },
  ];

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 relative gradient-brand items-center justify-center p-12 overflow-hidden">
        <div className="absolute top-20 left-20 w-72 h-72 bg-white/10 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-accent-400/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }} />
        <div className="relative text-white max-w-md">
          <Link to="/" className="inline-flex items-center gap-2.5 mb-12">
            <div className="p-2 rounded-xl bg-white/20 backdrop-blur-sm">
              <GraduationCap className="h-7 w-7" />
            </div>
            <span className="text-2xl font-extrabold">Learnify</span>
          </Link>
          <h1 className="text-4xl font-extrabold leading-tight">Start your<br />learning journey today</h1>
          <p className="mt-4 text-lg text-white/70">Join thousands of learners and educators on the most modern LMS platform.</p>
          <div className="mt-8 space-y-3">
            {['Access 5,000+ courses', 'Earn verified certificates', 'Track your progress', 'Learn at your pace'].map((f) => (
              <div key={f} className="flex items-center gap-3 text-white/90">
                <div className="p-1 rounded-full bg-white/20">
                  <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <path d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <span className="font-medium">{f}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6 bg-ink-50">
        <div className="w-full max-w-md">
          <Link to="/" className="lg:hidden flex items-center gap-2.5 mb-8 justify-center">
            <div className="p-2 rounded-xl gradient-brand text-white">
              <GraduationCap className="h-6 w-6" />
            </div>
            <span className="text-xl font-extrabold">Learnify</span>
          </Link>

          <h2 className="text-3xl font-extrabold text-ink-900">Create account</h2>
          <p className="mt-2 text-ink-500">Choose your role and get started</p>

          {/* Role selector */}
          <div className="mt-6 grid grid-cols-3 gap-3">
            {roles.map((r) => (
              <button
                key={r.value}
                onClick={() => setRole(r.value)}
                className={`p-4 rounded-xl border-2 text-center transition-all ${role === r.value ? 'border-brand-500 bg-brand-50' : 'border-ink-200 hover:border-ink-300'}`}
              >
                <div className={`inline-flex p-2 rounded-lg mb-2 ${role === r.value ? 'bg-brand-500 text-white' : 'bg-ink-100 text-ink-400'}`}>
                  {r.icon}
                </div>
                <p className={`text-sm font-bold ${role === r.value ? 'text-brand-700' : 'text-ink-600'}`}>{r.label}</p>
                <p className="text-xs text-ink-400 mt-0.5">{r.desc}</p>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <Input label="Full Name" placeholder="John Doe" value={fullName} onChange={(e) => setFullName(e.target.value)} required icon={<User className="h-5 w-5" />} />
            <Input label="Email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required icon={<Mail className="h-5 w-5" />} />
            <Input label="Password" type="password" placeholder="Min 6 characters" value={password} onChange={(e) => setPassword(e.target.value)} required icon={<Lock className="h-5 w-5" />} />

            {error && <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-600 font-medium">{error}</div>}

            <Button type="submit" size="lg" loading={loading} icon={<ArrowRight className="h-5 w-5" />} className="w-full">Create Account</Button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-500">
            Already have an account? <Link to="/signin" className="font-bold text-brand-600 hover:text-brand-700">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
