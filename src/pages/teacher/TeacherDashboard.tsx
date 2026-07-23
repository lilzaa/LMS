import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Users, DollarSign, TrendingUp, Plus, Star } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { Card, StatCard, Badge, EmptyState, Spinner } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export function TeacherDashboard() {
  const { profile } = useAuth();
  const [courses, setCourses] = useState<any[]>([]);
  const [totalStudents, setTotalStudents] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;
    (async () => {
      const { data: crs } = await supabase
        .from('courses')
        .select('*')
        .eq('teacher_id', profile.id)
        .order('created_at', { ascending: false });
      setCourses(crs || []);

      const courseIds = (crs || []).map((c) => c.id);
      if (courseIds.length > 0) {
        const { count } = await supabase.from('enrollments').select('*', { count: 'exact', head: true }).in('course_id', courseIds);
        setTotalStudents(count || 0);

        const revenue = (crs || []).reduce((sum, c) => sum + (c.price || 0), 0);
        setTotalRevenue(revenue * (totalStudents || 1) * 0.001);
      }
      setLoading(false);
    })();
  }, [profile]);

  if (loading) return <div className="h-64 flex items-center justify-center"><Spinner size="lg" /></div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-ink-900">Teacher Dashboard</h1>
          <p className="text-ink-500 mt-1">Manage your courses and track performance</p>
        </div>
        <Link to="/app/my-courses"><Button icon={<Plus className="h-5 w-5" />}>New Course</Button></Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Courses" value={courses.length} icon={<BookOpen className="h-5 w-5" />} color="brand" />
        <StatCard label="Total Students" value={totalStudents} icon={<Users className="h-5 w-5" />} color="accent" />
        <StatCard label="Est. Revenue" value={`$${totalRevenue.toFixed(0)}`} icon={<DollarSign className="h-5 w-5" />} color="mint" />
        <StatCard label="Avg Rating" value="4.8" icon={<Star className="h-5 w-5" />} color="rose" />
      </div>

      {/* Courses list */}
      <Card className="p-6">
        <h2 className="text-lg font-bold text-ink-900 mb-4">Your Courses</h2>
        {courses.length === 0 ? (
          <EmptyState icon={<BookOpen className="h-8 w-8" />} title="No courses yet" description="Create your first course to get started!" action={<Link to="/app/my-courses"><Button icon={<Plus className="h-4 w-4" />}>Create Course</Button></Link>} />
        ) : (
          <div className="space-y-3">
            {courses.map((c) => (
              <Link key={c.id} to={`/app/course/${c.id}`} className="flex items-center gap-4 p-4 rounded-xl hover:bg-ink-50 transition-colors group">
                <div className="h-14 w-20 rounded-xl gradient-brand shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-ink-900 truncate">{c.title}</p>
                  <div className="flex items-center gap-3 mt-1">
                    <Badge variant={c.status === 'published' ? 'mint' : 'default'}>{c.status}</Badge>
                    <span className="text-xs text-ink-400">{c.price === 0 ? 'Free' : `$${c.price}`}</span>
                    <span className="text-xs text-ink-400 capitalize">{c.level}</span>
                  </div>
                </div>
                {c.is_featured && <Badge variant="accent">Featured</Badge>}
              </Link>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
