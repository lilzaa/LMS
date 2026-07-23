import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Download, Calendar } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { Card, EmptyState, Spinner, Badge } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import type { Certificate } from '@/types';

export function Certificates() {
  const { profile } = useAuth();
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;
    (async () => {
      const { data } = await supabase
        .from('certificates')
        .select('*, course:courses(*)')
        .eq('student_id', profile.id)
        .order('issued_at', { ascending: false });
      setCertificates((data as any) || []);
      setLoading(false);
    })();
  }, [profile]);

  if (loading) return <div className="h-64 flex items-center justify-center"><Spinner size="lg" /></div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-extrabold text-ink-900">Certificates</h1>
        <p className="text-ink-500 mt-1">Your achievements</p>
      </div>

      {certificates.length === 0 ? (
        <EmptyState icon={<Award className="h-8 w-8" />} title="No certificates yet" description="Complete courses to earn certificates!" />
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {certificates.map((cert) => (
            <Card key={cert.id} className="p-6 card-hover">
              <div className="flex items-start gap-4">
                <div className="p-4 rounded-2xl gradient-brand text-white shadow-lg shadow-brand-500/30">
                  <Award className="h-8 w-8" />
                </div>
                <div className="flex-1">
                  <Badge variant="brand">{cert.certificate_number}</Badge>
                  <h3 className="mt-2 font-bold text-ink-900">{cert.course?.title}</h3>
                  <p className="mt-1 text-xs text-ink-400 flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" /> Issued: {new Date(cert.issued_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <div className="mt-4 p-4 rounded-xl bg-gradient-to-br from-brand-50 to-accent-50 border border-brand-100">
                <div className="text-center">
                  <p className="text-xs text-ink-400 font-semibold uppercase tracking-wide">This certifies that</p>
                  <p className="text-lg font-extrabold text-ink-900 mt-1">{profile?.full_name}</p>
                  <p className="text-sm text-ink-500 mt-1">has successfully completed</p>
                  <p className="text-sm font-bold text-brand-700 mt-1">{cert.course?.title}</p>
                </div>
              </div>
              <Button variant="outline" size="sm" className="w-full mt-4" icon={<Download className="h-4 w-4" />}>
                Download Certificate
              </Button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
