import { useEffect, useState } from 'react';
import { BookOpen, Search, Star, Eye, EyeOff, Trash2, CheckCircle2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Card, Badge, Spinner, EmptyState, StatCard } from '@/components/ui/Card';
import { Input, Select } from '@/components/ui/Input';
import type { Course } from '@/types';

export function AdminCourses() {
  const [courses, setCourses] = useState<(Course & { teacher?: any, category?: any })[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('courses')
        .select('*, teacher:profiles!courses_teacher_id_fkey(*), category:categories(*)')
        .order('created_at', { ascending: false });
      setCourses((data as any) || []);
      setLoading(false);
    })();
  }, []);

  const updateStatus = async (id: string, status: string) => {
    await supabase.from('courses').update({ status }).eq('id', id);
    setCourses(courses.map((c) => c.id === id ? { ...c, status: status as any } : c));
  };

  const toggleFeatured = async (c: Course) => {
    await supabase.from('courses').update({ is_featured: !c.is_featured }).eq('id', c.id);
    setCourses(courses.map((course) => course.id === c.id ? { ...course, is_featured: !c.is_featured } : course));
  };

  const deleteCourse = async (id: string) => {
    if (!confirm('Delete this course? This cannot be undone.')) return;
    await supabase.from('courses').delete().eq('id', id);
    setCourses(courses.filter((c) => c.id !== id));
  };

  if (loading) return <div className="h-64 flex items-center justify-center"><Spinner size="lg" /></div>;

  const filtered = courses.filter((c) =>
    c.title.toLowerCase().includes(search.toLowerCase()) &&
    (!statusFilter || c.status === statusFilter)
  );

  const published = courses.filter((c) => c.status === 'published').length;
  const pending = courses.filter((c) => c.status === 'pending').length;
  const featured = courses.filter((c) => c.is_featured).length;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-extrabold text-ink-900">Course Management</h1>
        <p className="text-ink-500 mt-1">Approve, feature, and manage all courses</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <StatCard label="Published" value={published} icon={<CheckCircle2 className="h-5 w-5" />} color="mint" />
        <StatCard label="Pending" value={pending} icon={<BookOpen className="h-5 w-5" />} color="accent" />
        <StatCard label="Featured" value={featured} icon={<Star className="h-5 w-5" />} color="rose" />
      </div>

      <Card className="p-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1">
            <Input placeholder="Search courses..." value={search} onChange={(e) => setSearch(e.target.value)} icon={<Search className="h-5 w-5" />} />
          </div>
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="md:w-48">
            <option value="">All Status</option>
            <option value="draft">Draft</option>
            <option value="pending">Pending</option>
            <option value="published">Published</option>
            <option value="rejected">Rejected</option>
            <option value="hidden">Hidden</option>
          </Select>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState icon={<BookOpen className="h-8 w-8" />} title="No courses found" />
      ) : (
        <div className="space-y-3">
          {filtered.map((c) => (
            <Card key={c.id} className="p-5">
              <div className="flex items-start gap-4">
                <div className="h-16 w-24 rounded-xl gradient-brand shrink-0 overflow-hidden">
                  {c.thumbnail_url && <img src={c.thumbnail_url} alt="" className="h-full w-full object-cover" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-bold text-ink-900">{c.title}</h3>
                    <Badge variant={c.status === 'published' ? 'mint' : c.status === 'pending' ? 'warning' : 'default'}>{c.status}</Badge>
                    {c.is_featured && <Badge variant="accent"><Star className="h-3 w-3 mr-1" /> Featured</Badge>}
                  </div>
                  <p className="text-sm text-ink-500 mt-1">By {c.teacher?.full_name || 'Unknown'} · {c.category?.name || 'General'}</p>
                  <p className="text-sm text-ink-400 mt-1">{c.price === 0 ? 'Free' : `$${c.price}`} · <span className="capitalize">{c.level}</span></p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {c.status === 'pending' && (
                    <button onClick={() => updateStatus(c.id, 'published')} className="px-3 py-1.5 rounded-lg text-sm font-semibold text-mint-600 hover:bg-mint-50">Approve</button>
                  )}
                  {c.status === 'published' && (
                    <button onClick={() => updateStatus(c.id, 'hidden')} className="p-2 rounded-lg hover:bg-ink-100 text-ink-400"><EyeOff className="h-4 w-4" /></button>
                  )}
                  {c.status === 'hidden' && (
                    <button onClick={() => updateStatus(c.id, 'published')} className="p-2 rounded-lg hover:bg-ink-100 text-ink-400"><Eye className="h-4 w-4" /></button>
                  )}
                  <button onClick={() => toggleFeatured(c)} className={`p-2 rounded-lg hover:bg-ink-100 ${c.is_featured ? 'text-accent-500' : 'text-ink-400'}`}>
                    <Star className="h-4 w-4" />
                  </button>
                  <button onClick={() => deleteCourse(c.id)} className="p-2 rounded-lg hover:bg-rose-50 text-ink-400 hover:text-rose-500">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
