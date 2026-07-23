import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, Clock, CheckCircle2, AlertCircle, FileText } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { Card, Badge, EmptyState, Spinner } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Textarea } from '@/components/ui/Input';
import type { Assignment, Submission } from '@/types';

export function StudentAssignments() {
  const { profile } = useAuth();
  const [assignments, setAssignments] = useState<(Assignment & { course?: any })[]>([]);
  const [submissions, setSubmissions] = useState<Record<string, Submission>>({});
  const [loading, setLoading] = useState(true);
  const [submitModal, setSubmitModal] = useState<Assignment | null>(null);
  const [content, setContent] = useState('');
  const [fileUrl, setFileUrl] = useState('');

  useEffect(() => {
    if (!profile) return;
    (async () => {
      // Get enrolled courses
      const { data: enrolls } = await supabase
        .from('enrollments')
        .select('course_id')
        .eq('student_id', profile.id);
      const courseIds = (enrolls || []).map((e: any) => e.course_id);

      if (courseIds.length === 0) { setLoading(false); return; }

      const { data: assigns } = await supabase
        .from('assignments')
        .select('*, course:courses(*)')
        .in('course_id', courseIds)
        .order('deadline', { ascending: false });
      setAssignments((assigns as any) || []);

      const { data: subs } = await supabase
        .from('submissions')
        .select('*')
        .eq('student_id', profile.id);
      const subMap: Record<string, Submission> = {};
      (subs || []).forEach((s: any) => { subMap[s.assignment_id] = s; });
      setSubmissions(subMap);
      setLoading(false);
    })();
  }, [profile]);

  const handleSubmit = async () => {
    if (!profile || !submitModal) return;
    const existing = submissions[submitModal.id];
    if (existing) {
      await supabase.from('submissions').update({
        content, file_url: fileUrl, submitted_at: new Date().toISOString(), status: 'pending',
      }).eq('id', existing.id);
    } else {
      await supabase.from('submissions').insert({
        assignment_id: submitModal.id,
        student_id: profile.id,
        content,
        file_url: fileUrl,
      });
    }
    setSubmitModal(null);
    setContent('');
    setFileUrl('');
    // Refresh
    const { data: subs } = await supabase.from('submissions').select('*').eq('student_id', profile.id);
    const subMap: Record<string, Submission> = {};
    (subs || []).forEach((s: any) => { subMap[s.assignment_id] = s; });
    setSubmissions(subMap);
  };

  if (loading) return <div className="h-64 flex items-center justify-center"><Spinner size="lg" /></div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-extrabold text-ink-900">Assignments</h1>
        <p className="text-ink-500 mt-1">Submit and track your assignments</p>
      </div>

      {assignments.length === 0 ? (
        <EmptyState icon={<ClipboardList className="h-8 w-8" />} title="No assignments yet" description="Enroll in courses to see assignments." />
      ) : (
        <div className="space-y-4">
          {assignments.map((a) => {
            const sub = submissions[a.id];
            const overdue = a.deadline && new Date(a.deadline) < new Date() && (!sub || sub.status === 'pending');
            return (
              <Card key={a.id} className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-ink-900">{a.title}</h3>
                      {sub?.status === 'graded' && <Badge variant="mint"><CheckCircle2 className="h-3 w-3 mr-1" /> Graded</Badge>}
                      {sub?.status === 'pending' && <Badge variant="warning">Pending Review</Badge>}
                      {overdue && <Badge variant="rose"><AlertCircle className="h-3 w-3 mr-1" /> Overdue</Badge>}
                      {!sub && <Badge variant="brand">Not Submitted</Badge>}
                    </div>
                    <p className="text-sm text-ink-500">{a.course?.title}</p>
                    {a.instructions && <p className="mt-2 text-sm text-ink-600">{a.instructions}</p>}
                    {a.deadline && (
                      <p className="mt-2 text-xs text-ink-400 flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" /> Due: {new Date(a.deadline).toLocaleDateString()}
                      </p>
                    )}
                    {sub?.grade != null && (
                      <div className="mt-3 p-3 rounded-xl bg-mint-50 border border-mint-100">
                        <p className="text-sm font-bold text-mint-700">Grade: {sub.grade}/{a.max_score}</p>
                        {sub.feedback && <p className="text-sm text-ink-600 mt-1">Feedback: {sub.feedback}</p>}
                      </div>
                    )}
                  </div>
                  <Button size="sm" variant={sub ? 'outline' : 'primary'} onClick={() => {
                    setSubmitModal(a);
                    setContent(sub?.content || '');
                    setFileUrl(sub?.file_url || '');
                  }}>
                    {sub ? 'Edit' : 'Submit'}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal open={!!submitModal} onClose={() => setSubmitModal(null)} title={submitModal?.title}>
        <div className="space-y-4">
          {submitModal?.instructions && <p className="text-sm text-ink-600">{submitModal.instructions}</p>}
          <Textarea label="Your Answer" rows={6} placeholder="Write your submission here..." value={content} onChange={(e) => setContent(e.target.value)} />
          <div>
            <label className="block text-sm font-semibold text-ink-700 mb-1.5">File URL (optional)</label>
            <input type="url" placeholder="https://..." value={fileUrl} onChange={(e) => setFileUrl(e.target.value)}
              className="w-full px-4 py-3 bg-ink-50 border border-ink-200 rounded-xl text-ink-900 placeholder:text-ink-400 focus:outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-500/10 transition-all" />
          </div>
          <Button onClick={handleSubmit} className="w-full">Submit Assignment</Button>
        </div>
      </Modal>
    </div>
  );
}
