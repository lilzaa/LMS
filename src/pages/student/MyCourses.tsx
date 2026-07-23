import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Play, Award, BookOpen, Clock } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { Card, Badge, EmptyState, Spinner } from '@/components/ui/Card';
import type { Enrollment } from '@/types';

export function MyCourses() {
  const { profile } = useAuth();
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;
    (async () => {
      const { data } = await supabase
        .from('enrollments')
        .select('*, course:courses(*)')
        .eq('student_id', profile.id)
        .order('enrolled_at', { ascending: false });
      setEnrollments((data as any) || []);
      setLoading(false);
    })();
  }, [profile]);

  if (loading) return <div className="h-64 flex items-center justify-center"><Spinner size="lg" /></div>;

  const inProgress = enrollments.filter((e) => !e.completed);
  const completed = enrollments.filter((e) => e.completed);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-extrabold text-ink-900">My Courses</h1>
        <p className="text-ink-500 mt-1">Continue where you left off</p>
      </div>

      {enrollments.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-8 w-8" />}
          title="No enrolled courses yet"
          description="Browse the catalog and start learning today!"
          action={<Link to="/app/catalog"><span className="px-4 py-2 rounded-xl bg-brand-600 text-white text-sm font-semibold">Browse Courses</span></Link>}
        />
      ) : (
        <>
          {inProgress.length > 0 && (
            <div>
              <h2 className="text-lg font-bold text-ink-900 mb-3">In Progress</h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {inProgress.map((e) => (
                  <Link key={e.id} to={`/app/learn/${e.course_id}`}>
                    <Card hover className="overflow-hidden">
                      <div className="h-32 gradient-brand relative">
                        {e.course?.thumbnail_url && <img src={e.course.thumbnail_url} alt="" className="h-full w-full object-cover" />}
                        <div className="absolute inset-0 bg-gradient-to-t from-ink-900/50 to-transparent" />
                        <div className="absolute bottom-3 left-3">
                          <Badge variant="brand" size="md">{e.course?.level}</Badge>
                        </div>
                      </div>
                      <div className="p-4">
                        <h3 className="font-bold text-ink-900 line-clamp-1">{e.course?.title}</h3>
                        <div className="mt-3">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs text-ink-400">Progress</span>
                            <span className="text-xs font-bold text-brand-600">{Math.round(e.progress)}%</span>
                          </div>
                          <div className="h-1.5 bg-ink-100 rounded-full overflow-hidden">
                            <div className="h-full gradient-brand rounded-full" style={{ width: `${e.progress}%` }} />
                          </div>
                        </div>
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {completed.length > 0 && (
            <div>
              <h2 className="text-lg font-bold text-ink-900 mb-3">Completed</h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {completed.map((e) => (
                  <Link key={e.id} to={`/app/learn/${e.course_id}`}>
                    <Card hover className="overflow-hidden">
                      <div className="h-32 gradient-mint relative">
                        {e.course?.thumbnail_url && <img src={e.course.thumbnail_url} alt="" className="h-full w-full object-cover" />}
                        <div className="absolute top-3 right-3">
                          <Badge variant="mint" size="md"><Award className="h-3 w-3 mr-1" /> Completed</Badge>
                        </div>
                      </div>
                      <div className="p-4">
                        <h3 className="font-bold text-ink-900 line-clamp-1">{e.course?.title}</h3>
                        <p className="text-sm text-mint-600 font-semibold mt-1">100% Complete</p>
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
