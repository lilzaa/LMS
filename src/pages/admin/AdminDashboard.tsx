import { useEffect, useState } from 'react';
import { Users, BookOpen, DollarSign, TrendingUp, GraduationCap, Award } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Card, StatCard, Spinner, Badge } from '@/components/ui/Card';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area, CartesianGrid } from 'recharts';

export function AdminDashboard() {
  const [stats, setStats] = useState({ students: 0, teachers: 0, courses: 0, revenue: 0, enrollments: 0, certificates: 0 });
  const [courseStatusData, setCourseStatusData] = useState<{ name: string; value: number }[]>([]);
  const [enrollmentTrend, setEnrollmentTrend] = useState<{ name: string; value: number }[]>([]);
  const [topCourses, setTopCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { count: students } = await supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'student');
      const { count: teachers } = await supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'teacher');
      const { count: courses } = await supabase.from('courses').select('*', { count: 'exact', head: true });
      const { count: enrollments } = await supabase.from('enrollments').select('*', { count: 'exact', head: true });
      const { count: certificates } = await supabase.from('certificates').select('*', { count: 'exact', head: true });

      const { data: allCourses } = await supabase.from('courses').select('price, status');
      const revenue = (allCourses || []).reduce((sum, c) => sum + (c.price || 0), 0);

      setStats({
        students: students || 0, teachers: teachers || 0, courses: courses || 0,
        revenue: revenue * (enrollments || 0) * 0.1, enrollments: enrollments || 0,
        certificates: certificates || 0,
      });

      // Course status distribution
      const statusCounts: Record<string, number> = {};
      (allCourses || []).forEach((c) => { statusCounts[c.status] = (statusCounts[c.status] || 0) + 1; });
      setCourseStatusData(Object.entries(statusCounts).map(([name, value]) => ({ name, value })));

      // Mock enrollment trend (last 7 months)
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'];
      setEnrollmentTrend(months.map((m, i) => ({ name: m, value: Math.floor((enrollments || 10) * (0.3 + i * 0.12)) })));

      // Top courses by enrollment
      const { data: top } = await supabase
        .from('courses')
        .select('*, enrollments(count)')
        .order('created_at', { ascending: false })
        .limit(5);
      setTopCourses(top || []);
      setLoading(false);
    })();
  }, []);

  if (loading) return <div className="h-64 flex items-center justify-center"><Spinner size="lg" /></div>;

  const pieColors = ['#6366f1', '#10b981', '#f97316', '#f43f5e', '#fbbf24'];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-extrabold text-ink-900">Admin Dashboard</h1>
        <p className="text-ink-500 mt-1">Platform overview and analytics</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard label="Students" value={stats.students} icon={<GraduationCap className="h-5 w-5" />} color="brand" />
        <StatCard label="Teachers" value={stats.teachers} icon={<Users className="h-5 w-5" />} color="accent" />
        <StatCard label="Courses" value={stats.courses} icon={<BookOpen className="h-5 w-5" />} color="mint" />
        <StatCard label="Enrollments" value={stats.enrollments} icon={<TrendingUp className="h-5 w-5" />} color="rose" />
        <StatCard label="Revenue" value={`$${stats.revenue.toFixed(0)}`} icon={<DollarSign className="h-5 w-5" />} color="brand" />
        <StatCard label="Certificates" value={stats.certificates} icon={<Award className="h-5 w-5" />} color="accent" />
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Enrollment trend */}
        <Card className="p-6">
          <h2 className="text-lg font-bold text-ink-900 mb-4">Enrollment Trend</h2>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={enrollmentTrend}>
              <defs>
                <linearGradient id="colorEnroll" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#eceef2" />
              <XAxis dataKey="name" stroke="#8590a8" fontSize={12} />
              <YAxis stroke="#8590a8" fontSize={12} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #eceef2' }} />
              <Area type="monotone" dataKey="value" stroke="#6366f1" strokeWidth={2} fill="url(#colorEnroll)" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        {/* Course status */}
        <Card className="p-6">
          <h2 className="text-lg font-bold text-ink-900 mb-4">Course Status Distribution</h2>
          {courseStatusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={courseStatusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={(e) => `${e.name}: ${e.value}`}>
                  {courseStatusData.map((_, i) => <Cell key={i} fill={pieColors[i % pieColors.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #eceef2' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[250px] flex items-center justify-center text-ink-400 text-sm">No data available</div>
          )}
        </Card>
      </div>

      {/* Top courses */}
      <Card className="p-6">
        <h2 className="text-lg font-bold text-ink-900 mb-4">Recent Courses</h2>
        {topCourses.length === 0 ? (
          <p className="text-sm text-ink-400">No courses yet.</p>
        ) : (
          <div className="space-y-3">
            {topCourses.map((c) => (
              <div key={c.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-ink-50">
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm text-ink-900 truncate">{c.title}</p>
                  <span className="text-xs text-ink-400 capitalize">{c.level} · {c.price === 0 ? 'Free' : `$${c.price}`}</span>
                </div>
                <Badge variant={c.status === 'published' ? 'mint' : 'default'}>{c.status}</Badge>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
