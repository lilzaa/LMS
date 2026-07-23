import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Star, Clock, Users, Filter, BookOpen } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Card, Badge, EmptyState } from '@/components/ui/Card';
import { Input, Select } from '@/components/ui/Input';
import type { Course, Category } from '@/types';

export function CourseCatalog() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [levelFilter, setLevelFilter] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    (async () => {
      const { data: cats } = await supabase.from('categories').select('*').order('name');
      setCategories(cats || []);
      await loadCourses();
    })();
  }, []);

  const loadCourses = async () => {
    let query = supabase
      .from('courses')
      .select('*, teacher:profiles!courses_teacher_id_fkey(*), category:categories(*)')
      .eq('status', 'published');

    if (categoryFilter) query = query.eq('category_id', categoryFilter);
    if (levelFilter) query = query.eq('level', levelFilter);

    if (sortBy === 'newest') query = query.order('created_at', { ascending: false });
    else if (sortBy === 'price_low') query = query.order('price', { ascending: true });
    else if (sortBy === 'price_high') query = query.order('price', { ascending: false });

    const { data } = await query;
    setCourses((data as any) || []);
    setLoading(false);
  };

  useEffect(() => {
    loadCourses();
  }, [categoryFilter, levelFilter, sortBy]);

  const filtered = courses.filter((c) =>
    c.title.toLowerCase().includes(search.toLowerCase()) ||
    c.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-extrabold text-ink-900">Browse Courses</h1>
        <p className="text-ink-500 mt-1">Discover your next skill</p>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1">
            <Input placeholder="Search courses..." value={search} onChange={(e) => setSearch(e.target.value)} icon={<Search className="h-5 w-5" />} />
          </div>
          <Select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="md:w-48">
            <option value="">All Categories</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
          <Select value={levelFilter} onChange={(e) => setLevelFilter(e.target.value)} className="md:w-40">
            <option value="">All Levels</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </Select>
          <Select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="md:w-40">
            <option value="newest">Newest</option>
            <option value="price_low">Price: Low to High</option>
            <option value="price_high">Price: High to Low</option>
          </Select>
        </div>
      </Card>

      {/* Course grid */}
      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => <div key={i} className="h-72 rounded-2xl skeleton" />)}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState icon={<BookOpen className="h-8 w-8" />} title="No courses found" description="Try adjusting your filters or search terms." />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((course) => (
            <Link key={course.id} to={`/app/course/${course.id}`}>
              <Card hover className="overflow-hidden h-full">
                {/* Thumbnail */}
                <div className="h-40 gradient-brand relative">
                  {course.thumbnail_url && (
                    <img src={course.thumbnail_url} alt={course.title} className="h-full w-full object-cover" />
                  )}
                  <div className="absolute top-3 left-3 flex gap-2">
                    <Badge variant="brand" size="md">{course.level}</Badge>
                    {course.price === 0 && <Badge variant="mint" size="md">Free</Badge>}
                  </div>
                </div>
                {/* Content */}
                <div className="p-5">
                  <p className="text-xs font-semibold text-brand-600">{course.category?.name || 'General'}</p>
                  <h3 className="mt-1 font-bold text-ink-900 line-clamp-2">{course.title}</h3>
                  <p className="mt-1 text-sm text-ink-500 line-clamp-2">{course.description}</p>

                  <div className="mt-4 flex items-center gap-3 text-xs text-ink-400">
                    <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {course.teacher?.full_name || 'Instructor'}</span>
                    {course.duration_hours > 0 && <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {course.duration_hours}h</span>}
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-lg font-extrabold text-ink-900">{course.price === 0 ? 'Free' : `$${course.price}`}</span>
                    <div className="flex items-center gap-1 text-accent-500">
                      <Star className="h-4 w-4 fill-current" />
                      <span className="text-sm font-bold">4.8</span>
                    </div>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
