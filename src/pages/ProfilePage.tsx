import { useState } from 'react';
import { User as UserIcon, Mail, Briefcase, FileText, Save } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { Card, Badge, Spinner } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';

export function ProfilePage() {
  const { profile, refreshProfile } = useAuth();
  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [headline, setHeadline] = useState(profile?.headline || '');
  const [bio, setBio] = useState(profile?.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url || '');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  if (!profile) return <div className="h-64 flex items-center justify-center"><Spinner size="lg" /></div>;

  const handleSave = async () => {
    setSaving(true);
    await supabase.from('profiles').update({
      full_name: fullName, headline, bio, avatar_url: avatarUrl,
    }).eq('id', profile.id);
    await refreshProfile();
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const roleBadge = {
    admin: { variant: 'rose' as const, label: 'Admin' },
    teacher: { variant: 'accent' as const, label: 'Teacher' },
    student: { variant: 'brand' as const, label: 'Student' },
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl">
      <div>
        <h1 className="text-3xl font-extrabold text-ink-900">Profile</h1>
        <p className="text-ink-500 mt-1">Manage your account information</p>
      </div>

      {/* Profile header */}
      <Card className="p-6">
        <div className="flex items-center gap-4">
          <div className="h-20 w-20 rounded-full gradient-brand flex items-center justify-center text-white text-2xl font-extrabold">
            {(fullName || profile.email)[0].toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-ink-900">{fullName || 'Unnamed User'}</h2>
            <p className="text-sm text-ink-500">{profile.email}</p>
            <div className="mt-2 flex items-center gap-2">
              <Badge variant={roleBadge[profile.role].variant}>{roleBadge[profile.role].label}</Badge>
              {profile.is_active ? <Badge variant="mint">Active</Badge> : <Badge variant="rose">Inactive</Badge>}
            </div>
          </div>
        </div>
      </Card>

      {/* Edit form */}
      <Card className="p-6 space-y-4">
        <h3 className="text-lg font-bold text-ink-900">Edit Profile</h3>
        <Input label="Full Name" icon={<UserIcon className="h-5 w-5" />} value={fullName} onChange={(e) => setFullName(e.target.value)} />
        <Input label="Email" icon={<Mail className="h-5 w-5" />} value={profile.email} disabled />
        <Input label="Headline" icon={<Briefcase className="h-5 w-5" />} placeholder="e.g. Full Stack Developer" value={headline} onChange={(e) => setHeadline(e.target.value)} />
        <Textarea label="Bio" rows={4} placeholder="Tell us about yourself..." value={bio} onChange={(e) => setBio(e.target.value)} />
        <Input label="Avatar URL" icon={<FileText className="h-5 w-5" />} placeholder="https://..." value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} />

        <div className="flex items-center gap-3">
          <Button onClick={handleSave} loading={saving} icon={<Save className="h-4 w-4" />}>Save Changes</Button>
          {saved && <span className="text-sm font-semibold text-mint-600">Saved successfully!</span>}
        </div>
      </Card>
    </div>
  );
}
