import { Link } from 'react-router-dom';
import { GraduationCap, Sparkles, Users, Video, Award, Zap, ArrowRight, Star, CheckCircle2, PlayCircle, BookOpen, TrendingUp, Shield } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export function LandingPage() {
  return (
    <div className="min-h-screen bg-ink-50 noise-bg">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-40 glass border-b border-white/20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl gradient-brand text-white shadow-lg shadow-brand-500/30">
              <GraduationCap className="h-6 w-6" />
            </div>
            <span className="text-xl font-extrabold tracking-tight text-ink-900">Learnify</span>
          </Link>
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm font-semibold text-ink-600 hover:text-ink-900 transition-colors">Features</a>
            <a href="#roles" className="text-sm font-semibold text-ink-600 hover:text-ink-900 transition-colors">For Everyone</a>
            <a href="#stats" className="text-sm font-semibold text-ink-600 hover:text-ink-900 transition-colors">Why Us</a>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/signin"><Button variant="ghost" size="sm">Sign In</Button></Link>
            <Link to="/signup"><Button size="sm">Get Started</Button></Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-24 overflow-hidden">
        <div className="absolute top-20 left-10 w-72 h-72 bg-brand-400/20 rounded-full blur-3xl animate-float" />
        <div className="absolute top-40 right-10 w-96 h-96 bg-accent-400/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }} />
        <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-mint-400/15 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />

        <div className="relative max-w-7xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-8 animate-fade-up">
            <Sparkles className="h-4 w-4 text-accent-500" />
            <span className="text-sm font-semibold text-ink-700">The future of learning is here</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-ink-900 leading-[1.05] animate-fade-up" style={{ animationDelay: '0.1s' }}>
            Learn without<br />
            <span className="gradient-text">limits</span>
          </h1>

          <p className="mt-6 text-lg md:text-xl text-ink-500 max-w-2xl mx-auto animate-fade-up" style={{ animationDelay: '0.2s' }}>
            A modern learning platform built for students, teachers, and admins.
            Master skills with interactive courses, real-time quizzes, and certificates that matter.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-up" style={{ animationDelay: '0.3s' }}>
            <Link to="/signup">
              <Button size="lg" icon={<ArrowRight className="h-5 w-5" />}>Start Learning Free</Button>
            </Link>
            <Link to="/signin">
              <Button variant="outline" size="lg" icon={<PlayCircle className="h-5 w-5" />}>Sign In</Button>
            </Link>
          </div>

          <div className="mt-16 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 animate-fade-up" style={{ animationDelay: '0.4s' }}>
            {[
              { icon: <Video className="h-5 w-5" />, text: 'Video Lectures' },
              { icon: <Award className="h-5 w-5" />, text: 'Certificates' },
              { icon: <Zap className="h-5 w-5" />, text: 'Live Quizzes' },
              { icon: <TrendingUp className="h-5 w-5" />, text: 'Progress Tracking' },
            ].map((f) => (
              <div key={f.text} className="flex items-center gap-2 text-ink-500">
                <span className="text-brand-500">{f.icon}</span>
                <span className="text-sm font-semibold">{f.text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section id="stats" className="py-16 bg-white border-y border-ink-100">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { value: '50K+', label: 'Active Students' },
            { value: '1,200+', label: 'Expert Teachers' },
            { value: '5,000+', label: 'Courses' },
            { value: '98%', label: 'Satisfaction Rate' },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <p className="text-4xl md:text-5xl font-extrabold gradient-text">{s.value}</p>
              <p className="mt-2 text-sm font-semibold text-ink-500">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-extrabold text-ink-900">Everything you need to <span className="gradient-text">level up</span></h2>
            <p className="mt-4 text-lg text-ink-500 max-w-2xl mx-auto">From video lectures to automated certificates, we've got your entire learning journey covered.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: <Video className="h-6 w-6" />, title: 'Video Lectures', desc: 'Stream HD video content with progress tracking, notes, and downloadable resources.', color: 'brand' },
              { icon: <Zap className="h-6 w-6" />, title: 'Quiz Engine', desc: 'Timed quizzes with multiple choice, true/false, and short answer questions.', color: 'accent' },
              { icon: <BookOpen className="h-6 w-6" />, title: 'Assignments', desc: 'Submit text and file-based assignments with teacher feedback and grading.', color: 'mint' },
              { icon: <Award className="h-6 w-6" />, title: 'Certificates', desc: 'Auto-generated certificates upon 100% course completion. Download and share.', color: 'rose' },
              { icon: <TrendingUp className="h-6 w-6" />, title: 'Analytics', desc: 'Track progress, completion rates, earnings, and platform-wide insights.', color: 'brand' },
              { icon: <Shield className="h-6 w-6" />, title: 'Role-Based Access', desc: 'Secure multi-role system for admins, teachers, and students.', color: 'accent' },
            ].map((f) => (
              <div key={f.title} className="group p-6 bg-white rounded-2xl border border-ink-100 card-hover">
                <div className={`p-3 rounded-xl bg-${f.color}-100 text-${f.color}-600 inline-flex mb-4 group-hover:scale-110 transition-transform`}>
                  {f.icon}
                </div>
                <h3 className="text-lg font-bold text-ink-900">{f.title}</h3>
                <p className="mt-2 text-sm text-ink-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Roles */}
      <section id="roles" className="py-24 bg-ink-900 text-white relative overflow-hidden">
        <div className="absolute top-0 left-0 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-accent-500/10 rounded-full blur-3xl" />
        <div className="relative max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-extrabold">Built for <span className="gradient-text">everyone</span></h2>
            <p className="mt-4 text-lg text-ink-300 max-w-2xl mx-auto">Three powerful experiences, one unified platform.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: <GraduationCap className="h-7 w-7" />, title: 'Students', desc: 'Browse courses, watch lectures, take quizzes, submit assignments, and earn certificates.', features: ['Course catalog & search', 'Video player with notes', 'Quiz & assignment engine', 'Certificates & wishlist'], color: 'brand' },
              { icon: <Users className="h-7 w-7" />, title: 'Teachers', desc: 'Create courses, upload content, grade assignments, and track your earnings.', features: ['Course builder', 'Assignment grading', 'Quiz creator', 'Earnings dashboard'], color: 'accent' },
              { icon: <Shield className="h-7 w-7" />, title: 'Admins', desc: 'Manage the entire platform — users, courses, categories, revenue, and analytics.', features: ['Platform analytics', 'User management', 'Course oversight', 'Revenue reports'], color: 'mint' },
            ].map((r) => (
              <div key={r.title} className="p-8 rounded-2xl glass-dark card-hover">
                <div className={`p-3 rounded-xl bg-${r.color}-500/20 text-${r.color}-400 inline-flex mb-4`}>
                  {r.icon}
                </div>
                <h3 className="text-xl font-bold">{r.title}</h3>
                <p className="mt-2 text-sm text-ink-300">{r.desc}</p>
                <ul className="mt-4 space-y-2">
                  {r.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-ink-200">
                      <CheckCircle2 className="h-4 w-4 text-mint-400" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-extrabold text-ink-900">Loved by <span className="gradient-text">learners</span></h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { name: 'Aisha K.', role: 'CS Student', text: 'The video player and quiz system are so smooth. I earned 3 certificates already!', avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=200' },
              { name: 'Marcus T.', role: 'Instructor', text: 'Course builder is intuitive. I uploaded my content and started earning in days.', avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=200' },
              { name: 'Priya S.', role: 'Platform Admin', text: 'The admin dashboard gives me everything I need — revenue, users, and analytics.', avatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=200' },
            ].map((t) => (
              <div key={t.name} className="p-6 bg-white rounded-2xl border border-ink-100 card-hover">
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => <Star key={i} className="h-4 w-4 fill-accent-400 text-accent-400" />)}
                </div>
                <p className="text-ink-600 leading-relaxed">"{t.text}"</p>
                <div className="mt-4 flex items-center gap-3">
                  <img src={t.avatar} alt={t.name} className="h-10 w-10 rounded-full object-cover" />
                  <div>
                    <p className="font-bold text-ink-900 text-sm">{t.name}</p>
                    <p className="text-xs text-ink-400">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24">
        <div className="max-w-5xl mx-auto px-6">
          <div className="relative p-12 md:p-16 rounded-3xl gradient-brand text-white text-center overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent-400/20 rounded-full blur-3xl" />
            <div className="relative">
              <h2 className="text-4xl md:text-5xl font-extrabold">Ready to start learning?</h2>
              <p className="mt-4 text-lg text-white/80 max-w-xl mx-auto">Join thousands of students and teachers on the most modern learning platform.</p>
              <Link to="/signup" className="inline-block mt-8">
                <Button variant="secondary" size="lg" icon={<ArrowRight className="h-5 w-5" />}>Create Free Account</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-ink-900 text-ink-400">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl gradient-brand text-white">
              <GraduationCap className="h-5 w-5" />
            </div>
            <span className="text-lg font-extrabold text-white">Learnify</span>
          </div>
          <p className="text-sm">All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
