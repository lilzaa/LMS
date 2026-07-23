import { useEffect, useState } from 'react';
import { ClipboardList, CheckCircle2, Clock } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { Card, Badge, EmptyState, Spinner } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Textarea, Input } from '@/components/ui/Input';
import type { Submission, Assignment } from '@/types';

export function GradingPage() {
  const { profile } = useAuth();
  const [submissions, setSubmissions] = useState<(Submission & { student?: any, assignment?: any })[]>([]);
  const [loading, setLoading] = useState(true);
  const [gradeModal, setGradeModal] = useState<Submission | null>(null);
  const [grade, setGrade] = useState('');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (!profile) return;
    (async () => {
      // Get teacher's courses
      const { data: courses } = await supabase.from('courses').select('id').eq('teacher_id', profile.id);
      const courseIds = (courses || []).map((c) => c.id);
      if (courseIds.length === 0) { setLoading(false); return; }

      const { data: assigns } = await supabase.from('assignments').select('*').in('course_id', courseIds);
      const assignmentIds = (assigns || []).map((a) => a.id);
      if (assignmentIds.length === 0) { setLoading(false); return; }

      const { data: subs } = await supabase
        .from('submissions')
        .select('*, student:profiles(*), assignment:assignments(*)')
        .in('assignment_id', assignmentIds)
        .order('submitted_at', { ascending: false });
      setSubmissions((subs as any) || []);
      setLoading(false);
    })();
  }, [profile]);

  const handleGrade = async () => {
    if (!gradeModal) return;
    await supabase.from('submissions').update({
      grade: parseInt(grade),
      feedback,
      status: 'graded',
      graded_at: new Date().toISOString(),
    }).eq('id', gradeModal.id);
    setGradeModal(null);
    setGrade(''); setFeedback('');
    // Refresh
    const { data: subs } = await supabase
      .from('submissions')
      .select('*, student:profiles(*), assignment:assignments(*)')
      .eq('id', gradeModal.id);
    if (subs && subs.length > 0) {
      setSubmissions(submissions.map((s) => s.id === gradeModal.id ? subs[0] as any : s));
    }
  };

  if (loading) return <div className="h-64 flex items-center justify-center"><Spinner size="lg" /></div>;

  const pending = submissions.filter((s) => s.status === 'pending');
  const graded = submissions.filter((s) => s.status === 'graded');

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-extrabold text-ink-900">Grading</h1>
        <p className="text-ink-500 mt-1">Review and grade student submissions</p>
      </div>

      {submissions.length === 0 ? (
        <EmptyState icon={<ClipboardList className="h-8 w-8" />} title="No submissions yet" description="Student submissions will appear here." />
      ) : (
        <>
          {pending.length > 0 && (
            <div>
              <h2 className="text-lg font-bold text-ink-900 mb-3 flex items-center gap-2">
                <Clock className="h-5 w-5 text-accent-500" /> Pending Review ({pending.length})
              </h2>
              <div className="space-y-3">
                {pending.map((s) => (
                  <Card key={s.id} className="p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <h3 className="font-bold text-ink-900">{s.assignment?.title}</h3>
                        <p className="text-sm text-ink-500 mt-1">By {s.student?.full_name || s.student?.email}</p>
                        {s.content && <p className="mt-2 text-sm text-ink-600 line-clamp-3">{s.content}</p>}
                        {s.file_url && <a href={s.file_url} target="_blank" rel="noopener" className="mt-2 inline-flex items-center gap-1 text-sm text-brand-600 font-semibold">View submission file →</a>}
                        <p className="mt-2 text-xs text-ink-400">Submitted: {new Date(s.submitted_at).toLocaleString()}</p>
                      </div>
                      <Button size="sm" onClick={() => { setGradeModal(s); setGrade(''); setFeedback(''); }}>Grade</Button>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {graded.length > 0 && (
            <div>
              <h2 className="text-lg font-bold text-ink-900 mb-3 flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-mint-500" /> Graded ({graded.length})
              </h2>
              <div className="space-y-3">
                {graded.map((s) => (
                  <Card key={s.id} className="p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <h3 className="font-bold text-ink-900">{s.assignment?.title}</h3>
                        <p className="text-sm text-ink-500 mt-1">By {s.student?.full_name || s.student?.email}</p>
                        <div className="mt-2 flex items-center gap-3">
                          <Badge variant="mint">Grade: {s.grade}/{s.assignment?.max_score}</Badge>
                          {s.feedback && <span className="text-sm text-ink-500">"{s.feedback}"</span>}
                        </div>
                      </div>
                      <Button size="sm" variant="outline" onClick={() => { setGradeModal(s); setGrade(String(s.grade || '')); setFeedback(s.feedback || ''); }}>Edit</Button>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      <Modal open={!!gradeModal} onClose={() => setGradeModal(null)} title="Grade Submission">
        {gradeModal && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-ink-50">
              <p className="font-bold text-sm text-ink-900">{gradeModal.assignment?.title}</p>
              <p className="text-sm text-ink-500 mt-1">By {gradeModal.student?.full_name}</p>
              {gradeModal.content && <p className="mt-3 text-sm text-ink-600">{gradeModal.content}</p>}
            </div>
            <Input label={`Grade (out of ${gradeModal.assignment?.max_score})`} type="number" value={grade} onChange={(e) => setGrade(e.target.value)} />
            <Textarea label="Feedback" rows={4} placeholder="Provide feedback to the student..." value={feedback} onChange={(e) => setFeedback(e.target.value)} />
            <Button onClick={handleGrade} className="w-full">Submit Grade</Button>
          </div>
        )}
      </Modal>
    </div>
  );
}
