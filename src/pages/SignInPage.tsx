import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, Mail, Lock, ArrowRight } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export function SignInPage() {
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const { error } = await signIn(email, password);
    setLoading(false);
    if (error) {
      setError(error);
    } else {
      navigate('/app');
    }
  };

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
          <h1 className="text-4xl font-extrabold leading-tight">Welcome back<br />to learning</h1>
          <p className="mt-4 text-lg text-white/70">Pick up where you left off and continue your journey.</p>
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

          <h2 className="text-3xl font-extrabold text-ink-900">Sign in</h2>
          <p className="mt-2 text-ink-500">Welcome back! Let's continue learning.</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <Input label="Email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required icon={<Mail className="h-5 w-5" />} />
            <Input label="Password" type="password" placeholder="Your password" value={password} onChange={(e) => setPassword(e.target.value)} required icon={<Lock className="h-5 w-5" />} />

            {error && <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-600 font-medium">{error}</div>}

            <Button type="submit" size="lg" loading={loading} icon={<ArrowRight className="h-5 w-5" />} className="w-full">Sign In</Button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-500">
            Don't have an account? <Link to="/signup" className="font-bold text-brand-600 hover:text-brand-700">Sign up</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
