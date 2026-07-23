import { useEffect, useState } from 'react';
import { Users, Search, Shield, CheckCircle2, XCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Card, Badge, Spinner, EmptyState, StatCard } from '@/components/ui/Card';
import { Input, Select } from '@/components/ui/Input';
import type { Profile } from '@/types';

export function AdminUsers() {
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
      setUsers((data as any) || []);
      setLoading(false);
    })();
  }, []);

  const toggleActive = async (user: Profile) => {
    const newActive = !user.is_active;
    await supabase.from('profiles').update({ is_active: newActive }).eq('id', user.id);
    setUsers(users.map((u) => u.id === user.id ? { ...u, is_active: newActive } : u));
  };

  if (loading) return <div className="h-64 flex items-center justify-center"><Spinner size="lg" /></div>;

  const filtered = users.filter((u) =>
    (u.full_name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase())) &&
    (!roleFilter || u.role === roleFilter)
  );

  const students = users.filter((u) => u.role === 'student').length;
  const teachers = users.filter((u) => u.role === 'teacher').length;
  const admins = users.filter((u) => u.role === 'admin').length;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-extrabold text-ink-900">User Management</h1>
        <p className="text-ink-500 mt-1">Manage all platform users</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <StatCard label="Students" value={students} icon={<Users className="h-5 w-5" />} color="brand" />
        <StatCard label="Teachers" value={teachers} icon={<Shield className="h-5 w-5" />} color="accent" />
        <StatCard label="Admins" value={admins} icon={<CheckCircle2 className="h-5 w-5" />} color="rose" />
      </div>

      <Card className="p-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1">
            <Input placeholder="Search users..." value={search} onChange={(e) => setSearch(e.target.value)} icon={<Search className="h-5 w-5" />} />
          </div>
          <Select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="md:w-48">
            <option value="">All Roles</option>
            <option value="student">Students</option>
            <option value="teacher">Teachers</option>
            <option value="admin">Admins</option>
          </Select>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState icon={<Users className="h-8 w-8" />} title="No users found" />
      ) : (
        <Card className="overflow-hidden">
          <table className="w-full">
            <thead className="bg-ink-50 border-b border-ink-100">
              <tr>
                <th className="text-left px-5 py-3 text-xs font-bold text-ink-500 uppercase">User</th>
                <th className="text-left px-5 py-3 text-xs font-bold text-ink-500 uppercase">Role</th>
                <th className="text-left px-5 py-3 text-xs font-bold text-ink-500 uppercase">Status</th>
                <th className="text-left px-5 py-3 text-xs font-bold text-ink-500 uppercase">Joined</th>
                <th className="text-right px-5 py-3 text-xs font-bold text-ink-500 uppercase">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-50">
              {filtered.map((u) => (
                <tr key={u.id} className="hover:bg-ink-50 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-full bg-brand-100 text-brand-600">
                        <Users className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="font-bold text-sm text-ink-900">{u.full_name || 'Unnamed'}</p>
                        <p className="text-xs text-ink-400">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <Badge variant={u.role === 'admin' ? 'rose' : u.role === 'teacher' ? 'accent' : 'brand'}>{u.role}</Badge>
                  </td>
                  <td className="px-5 py-4">
                    {u.is_active ? <Badge variant="mint">Active</Badge> : <Badge variant="rose">Inactive</Badge>}
                  </td>
                  <td className="px-5 py-4 text-sm text-ink-500">{new Date(u.created_at).toLocaleDateString()}</td>
                  <td className="px-5 py-4 text-right">
                    <button
                      onClick={() => toggleActive(u)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${u.is_active ? 'text-rose-600 hover:bg-rose-50' : 'text-mint-600 hover:bg-mint-50'}`}
                    >
                      {u.is_active ? <><XCircle className="h-4 w-4" /> Deactivate</> : <><CheckCircle2 className="h-4 w-4" /> Activate</>}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
