import { useEffect, useState } from 'react';
import { DollarSign, TrendingUp, Wallet, ArrowDownToLine } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { Card, StatCard, Spinner, Badge } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export function EarningsPage() {
  const { profile } = useAuth();
  const [courses, setCourses] = useState<any[]>([]);
  const [enrollmentCounts, setEnrollmentCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;
    (async () => {
      const { data: crs } = await supabase.from('courses').select('*').eq('teacher_id', profile.id);
      setCourses(crs || []);

      const courseIds = (crs || []).map((c) => c.id);
      const counts: Record<string, number> = {};
      for (const cid of courseIds) {
        const { count } = await supabase.from('enrollments').select('*', { count: 'exact', head: true }).eq('course_id', cid);
        counts[cid] = count || 0;
      }
      setEnrollmentCounts(counts);
      setLoading(false);
    })();
  }, [profile]);

  if (loading) return <div className="h-64 flex items-center justify-center"><Spinner size="lg" /></div>;

  const totalRevenue = courses.reduce((sum, c) => sum + (c.price || 0) * (enrollmentCounts[c.id] || 0), 0);
  const platformFee = totalRevenue * 0.1;
  const netEarnings = totalRevenue - platformFee;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-extrabold text-ink-900">Earnings</h1>
        <p className="text-ink-500 mt-1">Track your revenue and payouts</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard label="Total Revenue" value={`$${totalRevenue.toFixed(2)}`} icon={<DollarSign className="h-5 w-5" />} color="mint" />
        <StatCard label="Platform Fee (10%)" value={`$${platformFee.toFixed(2)}`} icon={<TrendingUp className="h-5 w-5" />} color="accent" />
        <StatCard label="Net Earnings" value={`$${netEarnings.toFixed(2)}`} icon={<Wallet className="h-5 w-5" />} color="brand" />
      </div>

      {/* Withdrawal */}
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-ink-900">Available for Withdrawal</h2>
            <p className="text-3xl font-extrabold text-mint-600 mt-2">${netEarnings.toFixed(2)}</p>
          </div>
          <Button icon={<ArrowDownToLine className="h-5 w-5" />} disabled={netEarnings === 0}>Request Withdrawal</Button>
        </div>
      </Card>

      {/* Per-course breakdown */}
      <Card className="p-6">
        <h2 className="text-lg font-bold text-ink-900 mb-4">Revenue by Course</h2>
        {courses.length === 0 ? (
          <p className="text-sm text-ink-400">No courses yet.</p>
        ) : (
          <div className="space-y-3">
            {courses.map((c) => {
              const revenue = (c.price || 0) * (enrollmentCounts[c.id] || 0);
              const net = revenue * 0.9;
              return (
                <div key={c.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-ink-50">
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm text-ink-900 truncate">{c.title}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge>{enrollmentCounts[c.id] || 0} students</Badge>
                      <span className="text-xs text-ink-400">{c.price === 0 ? 'Free' : `$${c.price}`}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-ink-900">${revenue.toFixed(2)}</p>
                    <p className="text-xs text-mint-600">Net: ${net.toFixed(2)}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
