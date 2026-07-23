import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, BookOpen, Edit3, Trash2, GripVertical, FileVideo, FileText, ListChecks, Users } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { Card, Badge, EmptyState, Spinner } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input, Textarea, Select } from '@/components/ui/Input';
import type { Course, Section, Category } from '@/types';

export function TeacherCourses() {
  const { profile } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [showSectionModal, setShowSectionModal] = useState(false);
  const [activeCourseId, setActiveCourseId] = useState<string | null>(null);
  const [expandedCourse, setExpandedCourse] = useState<string | null>(null);
  const [sections, setSections] = useState<Section[]>([]);

  // Course form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('0');
  const [level, setLevel] = useState('beginner');
  const [categoryId, setCategoryId] = useState('');
  const [whatYouLearn, setWhatYouLearn] = useState('');
  const [thumbnail, setThumbnail] = useState('');

  // Section form
  const [sectionTitle, setSectionTitle] = useState('');

  useEffect(() => {
    if (!profile) return;
    (async () => {
      const { data: crs } = await supabase.from('courses').select('*').eq('teacher_id', profile.id).order('created_at', { ascending: false });
      setCourses(crs || []);
      const { data: cats } = await supabase.from('categories').select('*').order('name');
      setCategories(cats || []);
      setLoading(false);
    })();
  }, [profile]);

  const loadSections = async (courseId: string) => {
    const { data } = await supabase.from('sections').select('*, lectures(*)').eq('course_id', courseId).order('position');
    setSections((data as any) || []);
  };

  const handleSaveCourse = async () => {
    if (!profile) return;
    if (editingCourse) {
      await supabase.from('courses').update({
        title, description, price: parseFloat(price), level,
        category_id: categoryId || null, what_you_learn: whatYouLearn, thumbnail_url: thumbnail,
        updated_at: new Date().toISOString(),
      }).eq('id', editingCourse.id);
    } else {
      const { data } = await supabase.from('courses').insert({
        title, description, price: parseFloat(price), level,
        category_id: categoryId || null, what_you_learn: whatYouLearn,
        thumbnail_url: thumbnail, teacher_id: profile.id, status: 'draft',
      }).select().single();
      if (data) {
        setCourses([data, ...courses]);
      }
    }
    setShowCourseModal(false);
    resetForm();
    // Refresh
    const { data: crs } = await supabase.from('courses').select('*').eq('teacher_id', profile.id).order('created_at', { ascending: false });
    setCourses(crs || []);
  };

  const resetForm = () => {
    setTitle(''); setDescription(''); setPrice('0'); setLevel('beginner');
    setCategoryId(''); setWhatYouLearn(''); setThumbnail('');
    setEditingCourse(null);
  };

  const handleEditCourse = (c: Course) => {
    setEditingCourse(c);
    setTitle(c.title); setDescription(c.description); setPrice(String(c.price));
    setLevel(c.level); setCategoryId(c.category_id || ''); setWhatYouLearn(c.what_you_learn);
    setThumbnail(c.thumbnail_url);
    setShowCourseModal(true);
  };

  const handleDeleteCourse = async (id: string) => {
    if (!confirm('Delete this course? This cannot be undone.')) return;
    await supabase.from('courses').delete().eq('id', id);
    setCourses(courses.filter((c) => c.id !== id));
  };

  const handleAddSection = async () => {
    if (!activeCourseId) return;
    const { data } = await supabase.from('sections').insert({
      course_id: activeCourseId, title: sectionTitle, position: sections.length,
    }).select().single();
    if (data) {
      setSections([...sections, { ...data, lectures: [] }]);
    }
    setShowSectionModal(false);
    setSectionTitle('');
  };

  const handlePublish = async (id: string) => {
    await supabase.from('courses').update({ status: 'published' }).eq('id', id);
    setCourses(courses.map((c) => c.id === id ? { ...c, status: 'published' } : c));
  };

  if (loading) return <div className="h-64 flex items-center justify-center"><Spinner size="lg" /></div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-ink-900">My Courses</h1>
          <p className="text-ink-500 mt-1">Create and manage your courses</p>
        </div>
        <Button icon={<Plus className="h-5 w-5" />} onClick={() => { resetForm(); setShowCourseModal(true); }}>New Course</Button>
      </div>

      {courses.length === 0 ? (
        <EmptyState icon={<BookOpen className="h-8 w-8" />} title="No courses yet" description="Create your first course to get started!" action={<Button onClick={() => { resetForm(); setShowCourseModal(true); }} icon={<Plus className="h-4 w-4" />}>Create Course</Button>} />
      ) : (
        <div className="space-y-4">
          {courses.map((c) => (
            <Card key={c.id} className="overflow-hidden">
              <div className="p-5">
                <div className="flex items-start gap-4">
                  <div className="h-20 w-32 rounded-xl gradient-brand shrink-0 overflow-hidden">
                    {c.thumbnail_url && <img src={c.thumbnail_url} alt="" className="h-full w-full object-cover" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-ink-900">{c.title}</h3>
                      <Badge variant={c.status === 'published' ? 'mint' : c.status === 'draft' ? 'default' : 'warning'}>{c.status}</Badge>
                      {c.is_featured && <Badge variant="accent">Featured</Badge>}
                    </div>
                    <p className="text-sm text-ink-500 line-clamp-1">{c.description}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-ink-400">
                      <span>{c.price === 0 ? 'Free' : `$${c.price}`}</span>
                      <span className="capitalize">{c.level}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="outline" icon={<Edit3 className="h-4 w-4" />} onClick={() => handleEditCourse(c)}>Edit</Button>
                    {c.status === 'draft' && <Button size="sm" variant="success" onClick={() => handlePublish(c.id)}>Publish</Button>}
                    <button onClick={() => handleDeleteCourse(c.id)} className="p-2 rounded-lg hover:bg-rose-50 text-ink-400 hover:text-rose-500"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>

                <button
                  onClick={() => {
                    if (expandedCourse === c.id) { setExpandedCourse(null); }
                    else { setExpandedCourse(c.id); setActiveCourseId(c.id); loadSections(c.id); }
                  }}
                  className="mt-4 text-sm font-semibold text-brand-600 hover:text-brand-700"
                >
                  {expandedCourse === c.id ? 'Hide curriculum' : 'Manage curriculum →'}
                </button>
              </div>

              {expandedCourse === c.id && (
                <div className="border-t border-ink-100 p-5 bg-ink-50">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-bold text-ink-900 text-sm">Sections & Lectures</h4>
                    <Button size="sm" variant="outline" icon={<Plus className="h-4 w-4" />} onClick={() => { setActiveCourseId(c.id); setShowSectionModal(true); }}>Add Section</Button>
                  </div>
                  <div className="space-y-2">
                    {sections.length === 0 && <p className="text-sm text-ink-400">No sections yet. Add one to start building your curriculum.</p>}
                    {sections.map((s) => (
                      <div key={s.id} className="p-3 bg-white rounded-xl border border-ink-100">
                        <div className="flex items-center gap-2">
                          <GripVertical className="h-4 w-4 text-ink-300" />
                          <span className="font-semibold text-sm text-ink-900">{s.title}</span>
                          <span className="text-xs text-ink-400">({s.lectures?.length || 0} lectures)</span>
                        </div>
                        {s.lectures && s.lectures.length > 0 && (
                          <div className="mt-2 ml-6 space-y-1">
                            {s.lectures.map((l: any) => (
                              <div key={l.id} className="flex items-center gap-2 text-sm text-ink-500">
                                <FileVideo className="h-3.5 w-3.5 text-brand-400" />
                                <span>{l.title}</span>
                                <span className="text-xs text-ink-400">{l.duration_minutes}m</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Course Modal */}
      <Modal open={showCourseModal} onClose={() => setShowCourseModal(false)} title={editingCourse ? 'Edit Course' : 'Create Course'} size="lg">
        <div className="space-y-4">
          <Input label="Course Title" placeholder="e.g. Introduction to Web Development" value={title} onChange={(e) => setTitle(e.target.value)} />
          <Textarea label="Description" rows={3} placeholder="What is this course about?" value={description} onChange={(e) => setDescription(e.target.value)} />
          <Textarea label="What You'll Learn" rows={4} placeholder="One item per line" value={whatYouLearn} onChange={(e) => setWhatYouLearn(e.target.value)} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Price ($)" type="number" value={price} onChange={(e) => setPrice(e.target.value)} />
            <Select label="Level" value={level} onChange={(e) => setLevel(e.target.value)}>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </Select>
          </div>
          <Select label="Category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            <option value="">Select category</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
          <Input label="Thumbnail URL" placeholder="https://..." value={thumbnail} onChange={(e) => setThumbnail(e.target.value)} />
          <Button onClick={handleSaveCourse} className="w-full">{editingCourse ? 'Save Changes' : 'Create Course'}</Button>
        </div>
      </Modal>

      {/* Section Modal */}
      <Modal open={showSectionModal} onClose={() => setShowSectionModal(false)} title="Add Section">
        <div className="space-y-4">
          <Input label="Section Title" placeholder="e.g. Getting Started" value={sectionTitle} onChange={(e) => setSectionTitle(e.target.value)} />
          <Button onClick={handleAddSection} className="w-full">Add Section</Button>
        </div>
      </Modal>
    </div>
  );
}
