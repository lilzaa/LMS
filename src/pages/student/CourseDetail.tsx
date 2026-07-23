import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Star, Clock, Users, Play, CheckCircle2, Lock, ArrowLeft, BookOpen, Award, Download, FileText } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/Button';
import { Card, Badge, Spinner } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Textarea } from '@/components/ui/Input';
import type { Course, Section, Review, Enrollment } from '@/types';

export function CourseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const [course, setCourse] = useState<Course | null>(null);
  const [sections, setSections] = useState<Section[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [loading, setLoading] = useState(true);
  const [openSection, setOpenSection] = useState<string | null>(null);
  const [reviewModal, setReviewModal] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  useEffect(() => {
    if (!id) return;
    (async () => {
      const { data: course } = await supabase
        .from('courses')
        .select('*, teacher:profiles!courses_teacher_id_fkey(*), category:categories(*)')
        .eq('id', id)
        .maybeSingle();
      setCourse(course as any);

      const { data: secs } = await supabase
        .from('sections')
        .select('*, lectures(*)')
        .eq('course_id', id)
        .order('position');
      setSections((secs as any) || []);

      const { data: revs } = await supabase
        .from('reviews')
        .select('*, student:profiles(*)')
        .eq('course_id', id)
        .order('created_at', { ascending: false });
      setReviews((revs as any) || []);

      if (profile) {
        const { data: en } = await supabase
          .from('enrollments')
          .select('*')
          .eq('course_id', id)
          .eq('student_id', profile.id)
          .maybeSingle();
        setEnrollment(en as any);
      }
      setLoading(false);
    })();
  }, [id, profile]);

  const handleEnroll = async () => {
    if (!profile || !id) return;
    await supabase.from('enrollments').insert({ student_id: profile.id, course_id: id });
    navigate(`/app/learn/${id}`);
  };

  const handleSubmitReview = async () => {
    if (!profile || !id) return;
    await supabase.from('reviews').insert({
      course_id: id,
      student_id: profile.id,
      rating,
      comment,
    });
    setReviewModal(false);
    setComment('');
    // Refresh reviews
    const { data: revs } = await supabase
      .from('reviews')
      .select('*, student:profiles(*)')
      .eq('course_id', id)
      .order('created_at', { ascending: false });
    setReviews((revs as any) || []);
  };

  if (loading) return <div className="h-64 flex items-center justify-center"><Spinner size="lg" /></div>;
  if (!course) return <div className="text-center py-20"><p className="text-ink-500">Course not found</p><Link to="/app/catalog"><Button className="mt-4">Back to Catalog</Button></Link></div>;

  const avgRating = reviews.length > 0 ? (reviews.reduce((a, r) => a + r.rating, 0) / reviews.length).toFixed(1) : 'N/A';
  const totalLectures = sections.reduce((a, s) => a + (s.lectures?.length || 0), 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <Link to="/app/catalog" className="inline-flex items-center gap-2 text-sm font-semibold text-ink-500 hover:text-ink-900">
        <ArrowLeft className="h-4 w-4" /> Back to Catalog
      </Link>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header */}
          <Card className="p-6">
            <div className="flex gap-2 mb-3">
              <Badge variant="brand">{course.level}</Badge>
              <Badge>{course.category?.name || 'General'}</Badge>
              {course.price === 0 && <Badge variant="mint">Free</Badge>}
            </div>
            <h1 className="text-3xl font-extrabold text-ink-900">{course.title}</h1>
            <p className="mt-3 text-ink-500 leading-relaxed">{course.description}</p>

            <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-ink-500">
              <span className="flex items-center gap-1.5"><Star className="h-4 w-4 fill-accent-400 text-accent-400" /> {avgRating} ({reviews.length} reviews)</span>
              <span className="flex items-center gap-1.5"><Users className="h-4 w-4" /> {course.teacher?.full_name}</span>
              <span className="flex items-center gap-1.5"><BookOpen className="h-4 w-4" /> {totalLectures} lectures</span>
              {course.duration_hours > 0 && <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" /> {course.duration_hours}h</span>}
            </div>
          </Card>

          {/* What you'll learn */}
          {course.what_you_learn && (
            <Card className="p-6">
              <h2 className="text-lg font-bold text-ink-900 mb-3">What you'll learn</h2>
              <div className="grid sm:grid-cols-2 gap-2">
                {course.what_you_learn.split('\n').filter(Boolean).map((item, i) => (
                  <div key={i} className="flex items-start gap-2 text-sm text-ink-600">
                    <CheckCircle2 className="h-4 w-4 text-mint-500 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Curriculum */}
          <Card className="p-6">
            <h2 className="text-lg font-bold text-ink-900 mb-4">Curriculum</h2>
            <div className="space-y-2">
              {sections.length === 0 && <p className="text-sm text-ink-400">No content available yet.</p>}
              {sections.map((section) => (
                <div key={section.id} className="border border-ink-100 rounded-xl overflow-hidden">
                  <button
                    onClick={() => setOpenSection(openSection === section.id ? null : section.id)}
                    className="w-full flex items-center justify-between p-4 hover:bg-ink-50 transition-colors"
                  >
                    <span className="font-bold text-ink-900 text-sm">{section.title}</span>
                    <span className="text-xs text-ink-400">{section.lectures?.length || 0} lectures</span>
                  </button>
                  {openSection === section.id && section.lectures && (
                    <div className="border-t border-ink-100">
                      {section.lectures.map((lec) => (
                        <div key={lec.id} className="flex items-center gap-3 p-3 pl-6 hover:bg-ink-50 transition-colors">
                          {enrollment || lec.is_preview ? (
                            <Play className="h-4 w-4 text-brand-500" />
                          ) : (
                            <Lock className="h-4 w-4 text-ink-300" />
                          )}
                          <span className="flex-1 text-sm text-ink-600">{lec.title}</span>
                          {lec.duration_minutes > 0 && <span className="text-xs text-ink-400">{lec.duration_minutes}m</span>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Card>

          {/* Reviews */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-ink-900">Reviews</h2>
              {enrollment && (
                <Button size="sm" variant="outline" onClick={() => setReviewModal(true)}>Write a Review</Button>
              )}
            </div>
            {reviews.length === 0 ? (
              <p className="text-sm text-ink-400">No reviews yet. Be the first to review!</p>
            ) : (
              <div className="space-y-4">
                {reviews.map((r) => (
                  <div key={r.id} className="p-4 rounded-xl bg-ink-50">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="p-2 rounded-full bg-brand-100 text-brand-600">
                        <Users className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-ink-900">{r.student?.full_name || 'Student'}</p>
                        <div className="flex gap-0.5">
                          {[...Array(5)].map((_, i) => <Star key={i} className={`h-3.5 w-3.5 ${i < r.rating ? 'fill-accent-400 text-accent-400' : 'text-ink-200'}`} />)}
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-ink-600">{r.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <Card className="p-6 sticky top-24">
            <div className="h-40 rounded-xl gradient-brand mb-4 flex items-center justify-center">
              {course.preview_url ? (
                <video src={course.preview_url} className="h-full w-full rounded-xl object-cover" />
              ) : (
                <Play className="h-10 w-10 text-white/80" />
              )}
            </div>
            <p className="text-3xl font-extrabold text-ink-900">{course.price === 0 ? 'Free' : `$${course.price}`}</p>
            {enrollment ? (
              <Link to={`/app/learn/${course.id}`}>
                <Button size="lg" className="w-full mt-4" icon={<Play className="h-5 w-5" />}>Continue Learning</Button>
              </Link>
            ) : (
              <Button size="lg" className="w-full mt-4" onClick={handleEnroll}>Enroll Now</Button>
            )}

            <div className="mt-6 space-y-3 text-sm">
              <div className="flex items-center justify-between text-ink-500">
                <span className="flex items-center gap-2"><Clock className="h-4 w-4" /> Duration</span>
                <span className="font-semibold text-ink-900">{course.duration_hours}h</span>
              </div>
              <div className="flex items-center justify-between text-ink-500">
                <span className="flex items-center gap-2"><BookOpen className="h-4 w-4" /> Lectures</span>
                <span className="font-semibold text-ink-900">{totalLectures}</span>
              </div>
              <div className="flex items-center justify-between text-ink-500">
                <span className="flex items-center gap-2"><Award className="h-4 w-4" /> Certificate</span>
                <span className="font-semibold text-ink-900">Yes</span>
              </div>
              <div className="flex items-center justify-between text-ink-500">
                <span className="flex items-center gap-2"><Users className="h-4 w-4" /> Level</span>
                <span className="font-semibold text-ink-900 capitalize">{course.level}</span>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Review Modal */}
      <Modal open={reviewModal} onClose={() => setReviewModal(false)} title="Write a Review">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-ink-700 mb-2">Rating</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} onClick={() => setRating(n)}>
                  <Star className={`h-8 w-8 ${n <= rating ? 'fill-accent-400 text-accent-400' : 'text-ink-200'}`} />
                </button>
              ))}
            </div>
          </div>
          <Textarea label="Comment" rows={4} placeholder="Share your experience..." value={comment} onChange={(e) => setComment(e.target.value)} />
          <Button onClick={handleSubmitReview} className="w-full">Submit Review</Button>
        </div>
      </Modal>
    </div>
  );
}
