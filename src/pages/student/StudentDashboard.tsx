import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Award, TrendingUp, Clock, Play, ChevronRight } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { Card, StatCard, EmptyState, Badge } from '@/components/ui/Card';
import type { Enrollment, Course } from '@/types';

export function StudentDashboard() {
  const { profile } = useAuth();
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [certificates, setCertificates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;
    (async () => {
      const { data: enrolls } = await supabase
        .from('enrollments')
        .select('*, course:courses(*)')
        .eq('student_id', profile.id)
        .order('enrolled_at', { ascending: false });
      setEnrollments((enrolls as any) || []);

      const { data: certs } = await supabase
        .from('certificates')
        .select('*, course:courses(*)')
        .eq('student_id', profile.id)
        .order('issued_at', { ascending: false });
      setCertificates(certs || []);
      setLoading(false);
    })();
  }, [profile]);

  if (loading) return <div className="h-64 flex items-center justify-center"><div className="animate-spin h-8 w-8 border-4 border-brand-500 border-t-transparent rounded-full" /></div>;
  if (!profile) return null;

  const inProgress = enrollments.filter((e) => !e.completed);
  const completed = enrollments.filter((e) => e.completed);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-extrabold text-ink-900">Dashboard</h1>
        <p className="text-ink-500 mt-1">Track your learning journey</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Enrolled Courses" value={enrollments.length} icon={<BookOpen className="h-5 w-5" />} color="brand" />
        <StatCard label="In Progress" value={inProgress.length} icon={<Clock className="h-5 w-5" />} color="accent" />
        <StatCard label="Completed" value={completed.length} icon={<TrendingUp className="h-5 w-5" />} color="mint" />
        <StatCard label="Certificates" value={certificates.length} icon={<Award className="h-5 w-5" />} color="rose" />
      </div>

      {/* Continue Learning */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-ink-900">Continue Learning</h2>
          <Link to="/app/my-courses"><Badge variant="brand">View all</Badge></Link>
        </div>

        {inProgress.length === 0 ? (
          <EmptyState
            icon={<BookOpen className="h-8 w-8" />}
            title="No courses in progress"
            description="Browse the catalog and enroll in your first course!"
            action={<Link to="/app/catalog"><span className="px-4 py-2 rounded-xl bg-brand-600 text-white text-sm font-semibold">Browse Courses</span></Link>}
          />
        ) : (
          <div className="space-y-3">
            {inProgress.slice(0, 4).map((e) => (
              <Link key={e.id} to={`/app/learn/${e.course_id}`} className="flex items-center gap-4 p-3 rounded-xl hover:bg-ink-50 transition-colors group">
                <div className="h-12 w-12 rounded-xl gradient-brand flex items-center justify-center text-white shrink-0">
                  <Play className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-ink-900 truncate">{e.course?.title}</p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="flex-1 h-2 bg-ink-100 rounded-full overflow-hidden max-w-xs">
                      <div className="h-full gradient-brand rounded-full transition-all" style={{ width: `${e.progress}%` }} />
                    </div>
                    <span className="text-xs font-semibold text-ink-500">{Math.round(e.progress)}%</span>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-ink-300 group-hover:text-ink-500 transition-colors" />
              </Link>
            ))}
          </div>
        )}
      </Card>

      {/* Recent Certificates */}
      {certificates.length > 0 && (
        <Card className="p-6">
          <h2 className="text-lg font-bold text-ink-900 mb-4">Recent Certificates</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {certificates.slice(0, 4).map((c) => (
              <div key={c.id} className="flex items-center gap-3 p-4 rounded-xl bg-gradient-to-br from-brand-50 to-accent-50 border border-brand-100">
                <div className="p-2.5 rounded-xl gradient-brand text-white">
                  <Award className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-ink-900 truncate text-sm">{c.course?.title}</p>
                  <p className="text-xs text-ink-400">{c.certificate_number}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
