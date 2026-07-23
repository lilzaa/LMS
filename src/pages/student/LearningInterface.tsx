import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Play, CheckCircle2, Circle, ChevronDown, ChevronRight, Download, FileText, Award, ArrowLeft, Lock, Menu, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/Button';
import { Card, Badge, Spinner } from '@/components/ui/Card';
import type { Section, LectureProgress } from '@/types';

export function LearningInterface() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const [sections, setSections] = useState<Section[]>([]);
  const [activeLecture, setActiveLecture] = useState<string | null>(null);
  const [progress, setProgress] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!id || !profile) return;
    (async () => {
      const { data: secs } = await supabase
        .from('sections')
        .select('*, lectures(*)')
        .eq('course_id', id)
        .order('position');
      const sectionsData = (secs as any) || [];
      setSections(sectionsData);

      const { data: prog } = await supabase
        .from('lecture_progress')
        .select('*')
        .eq('student_id', profile.id)
        .in('lecture_id', sectionsData.flatMap((s: any) => (s.lectures || []).map((l: any) => l.id)));
      const progMap: Record<string, boolean> = {};
      (prog || []).forEach((p: LectureProgress) => { progMap[p.lecture_id] = p.is_completed; });
      setProgress(progMap);

      const firstLecture = sectionsData[0]?.lectures?.[0];
      if (firstLecture) setActiveLecture(firstLecture.id);
      setLoading(false);
    })();
  }, [id, profile]);

  const currentLecture = sections.flatMap((s) => s.lectures || []).find((l: any) => l.id === activeLecture);
  const totalLectures = sections.reduce((a, s) => a + (s.lectures?.length || 0), 0);
  const completedCount = Object.values(progress).filter(Boolean).length;
  const completionPct = totalLectures > 0 ? Math.round((completedCount / totalLectures) * 100) : 0;

  const toggleComplete = async (lectureId: string) => {
    if (!profile) return;
    const isCompleted = !progress[lectureId];
    const existing = await supabase
      .from('lecture_progress')
      .select('id')
      .eq('student_id', profile.id)
      .eq('lecture_id', lectureId)
      .maybeSingle();

    if (existing.data) {
      await supabase.from('lecture_progress').update({ is_completed: isCompleted, updated_at: new Date().toISOString() }).eq('id', existing.data.id);
    } else {
      await supabase.from('lecture_progress').insert({ student_id: profile.id, lecture_id: lectureId, is_completed: isCompleted });
    }

    setProgress({ ...progress, [lectureId]: isCompleted });

    // Update enrollment progress
    if (id) {
      const newPct = totalLectures > 0 ? Math.round(((completedCount + (isCompleted ? 1 : -1)) / totalLectures) * 100) : 0;
      await supabase.from('enrollments').update({
        progress: newPct,
        completed: newPct === 100,
        completed_at: newPct === 100 ? new Date().toISOString() : null,
      }).eq('course_id', id).eq('student_id', profile.id);

      // Auto-issue certificate on 100%
      if (newPct === 100) {
        const { data: existingCert } = await supabase.from('certificates').select('id').eq('course_id', id).eq('student_id', profile.id).maybeSingle();
        if (!existingCert) {
          const certNum = `CERT-${Date.now().toString(36).toUpperCase()}`;
          await supabase.from('certificates').insert({
            course_id: id,
            student_id: profile.id,
            certificate_number: certNum,
          });
        }
      }
    }
  };

  if (loading) return <div className="h-64 flex items-center justify-center"><Spinner size="lg" /></div>;

  return (
    <div className="flex h-[calc(100vh-80px)] -m-6 overflow-hidden">
      {/* Sidebar - Curriculum */}
      <aside className={`fixed lg:relative z-40 w-80 h-full bg-white border-r border-ink-100 overflow-y-auto transition-transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="p-4 border-b border-ink-100 flex items-center justify-between">
          <h2 className="font-bold text-ink-900">Course Content</h2>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden"><X className="h-5 w-5 text-ink-500" /></button>
        </div>

        {/* Progress bar */}
        <div className="p-4 border-b border-ink-100">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold text-ink-700">Progress</span>
            <span className="text-sm font-bold text-brand-600">{completionPct}%</span>
          </div>
          <div className="h-2 bg-ink-100 rounded-full overflow-hidden">
            <div className="h-full gradient-brand rounded-full transition-all" style={{ width: `${completionPct}%` }} />
          </div>
          {completionPct === 100 && (
            <Link to="/app/certificates">
              <Badge variant="mint" size="md"><Award className="h-3 w-3 mr-1" /> Certificate earned!</Badge>
            </Link>
          )}
        </div>

        {/* Sections */}
        <div className="p-2">
          {sections.map((section) => (
            <SectionAccordion
              key={section.id}
              section={section}
              activeLecture={activeLecture}
              progress={progress}
              onSelect={(lecId) => { setActiveLecture(lecId); setSidebarOpen(false); }}
            />
          ))}
        </div>
      </aside>

      {sidebarOpen && <div className="fixed inset-0 bg-ink-950/30 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Main content - Video player */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="p-4 border-b border-ink-100 flex items-center gap-3">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-lg hover:bg-ink-100"><Menu className="h-5 w-5" /></button>
          <Link to="/app/my-courses" className="inline-flex items-center gap-2 text-sm font-semibold text-ink-500 hover:text-ink-900">
            <ArrowLeft className="h-4 w-4" /> Back to My Courses
          </Link>
        </div>

        {currentLecture ? (
          <div className="flex-1 overflow-y-auto p-6">
            {/* Video player */}
            <div className="aspect-video max-w-4xl mx-auto rounded-2xl overflow-hidden bg-ink-900 flex items-center justify-center">
              {currentLecture.video_url ? (
                <video src={currentLecture.video_url} controls className="w-full h-full" />
              ) : (
                <div className="text-center text-white/60">
                  <Play className="h-16 w-16 mx-auto mb-4" />
                  <p className="text-lg font-semibold">No video available</p>
                  <p className="text-sm">The instructor hasn't uploaded a video for this lecture yet.</p>
                </div>
              )}
            </div>

            {/* Lecture info */}
            <div className="max-w-4xl mx-auto mt-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-extrabold text-ink-900">{currentLecture.title}</h1>
                  {currentLecture.description && <p className="mt-2 text-ink-500">{currentLecture.description}</p>}
                </div>
                <Button
                  variant={progress[currentLecture.id] ? 'success' : 'primary'}
                  onClick={() => toggleComplete(currentLecture.id)}
                  icon={progress[currentLecture.id] ? <CheckCircle2 className="h-5 w-5" /> : <Circle className="h-5 w-5" />}
                >
                  {progress[currentLecture.id] ? 'Completed' : 'Mark Complete'}
                </Button>
              </div>

              {/* Content */}
              {currentLecture.content && (
                <Card className="p-6 mt-6">
                  <h3 className="font-bold text-ink-900 mb-2">Lecture Notes</h3>
                  <div className="prose prose-sm max-w-none text-ink-600 whitespace-pre-wrap">{currentLecture.content}</div>
                </Card>
              )}

              {/* Resources */}
              {currentLecture.resources && currentLecture.resources.length > 0 && (
                <Card className="p-6 mt-6">
                  <h3 className="font-bold text-ink-900 mb-3">Resources</h3>
                  <div className="space-y-2">
                    {currentLecture.resources.map((r: any, i: number) => (
                      <a key={i} href={r.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 rounded-xl hover:bg-ink-50 transition-colors">
                        <FileText className="h-5 w-5 text-brand-500" />
                        <span className="flex-1 text-sm font-semibold text-ink-700">{r.name}</span>
                        <Download className="h-4 w-4 text-ink-400" />
                      </a>
                    ))}
                  </div>
                </Card>
              )}
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center text-ink-400">
            <div className="text-center">
              <Play className="h-12 w-12 mx-auto mb-3" />
              <p>Select a lecture to start learning</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function SectionAccordion({ section, activeLecture, progress, onSelect }: {
  section: Section;
  activeLecture: string | null;
  progress: Record<string, boolean>;
  onSelect: (id: string) => void;
}) {
  const [open, setOpen] = useState(true);
  return (
    <div className="mb-2">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center gap-2 p-3 rounded-xl hover:bg-ink-50 transition-colors text-left">
        {open ? <ChevronDown className="h-4 w-4 text-ink-400" /> : <ChevronRight className="h-4 w-4 text-ink-400" />}
        <span className="font-bold text-sm text-ink-900 flex-1">{section.title}</span>
        <span className="text-xs text-ink-400">{section.lectures?.length || 0}</span>
      </button>
      {open && section.lectures && (
        <div className="ml-2 mt-1 space-y-0.5">
          {section.lectures.map((lec: any) => (
            <button
              key={lec.id}
              onClick={() => onSelect(lec.id)}
              className={`w-full flex items-center gap-3 p-2.5 pl-4 rounded-lg text-left transition-colors ${activeLecture === lec.id ? 'bg-brand-50 text-brand-700' : 'hover:bg-ink-50 text-ink-600'}`}
            >
              {progress[lec.id] ? <CheckCircle2 className="h-4 w-4 text-mint-500 shrink-0" /> : <Circle className="h-4 w-4 text-ink-300 shrink-0" />}
              <span className="flex-1 text-sm font-medium truncate">{lec.title}</span>
              {lec.duration_minutes > 0 && <span className="text-xs text-ink-400">{lec.duration_minutes}m</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
