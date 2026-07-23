import { useEffect, useState } from 'react';
import { FolderTree, Plus, Trash2, Edit3 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Card, Badge, Spinner, EmptyState } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input, Textarea } from '@/components/ui/Input';
import type { Category } from '@/types';

export function AdminCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('#6366f1');
  const [icon, setIcon] = useState('BookOpen');

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    const { data } = await supabase.from('categories').select('*').order('name');
    setCategories(data || []);
    setLoading(false);
  };

  const handleSave = async () => {
    if (editing) {
      await supabase.from('categories').update({ name, slug, description, color, icon }).eq('id', editing.id);
    } else {
      await supabase.from('categories').insert({ name, slug: slug || name.toLowerCase().replace(/\s+/g, '-'), description, color, icon });
    }
    setShowModal(false);
    resetForm();
    loadCategories();
  };

  const resetForm = () => {
    setName(''); setSlug(''); setDescription(''); setColor('#6366f1'); setIcon('BookOpen');
    setEditing(null);
  };

  const handleEdit = (c: Category) => {
    setEditing(c);
    setName(c.name); setSlug(c.slug); setDescription(c.description); setColor(c.color); setIcon(c.icon);
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this category?')) return;
    await supabase.from('categories').delete().eq('id', id);
    loadCategories();
  };

  if (loading) return <div className="h-64 flex items-center justify-center"><Spinner size="lg" /></div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-ink-900">Categories</h1>
          <p className="text-ink-500 mt-1">Organize courses into categories</p>
        </div>
        <Button icon={<Plus className="h-5 w-5" />} onClick={() => { resetForm(); setShowModal(true); }}>Add Category</Button>
      </div>

      {categories.length === 0 ? (
        <EmptyState icon={<FolderTree className="h-8 w-8" />} title="No categories yet" description="Create categories to organize your courses." action={<Button onClick={() => { resetForm(); setShowModal(true); }} icon={<Plus className="h-4 w-4" />}>Add Category</Button>} />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((c) => (
            <Card key={c.id} className="p-5 card-hover">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-xl" style={{ backgroundColor: c.color + '20', color: c.color }}>
                    <FolderTree className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-ink-900">{c.name}</h3>
                    <Badge>{c.slug}</Badge>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => handleEdit(c)} className="p-2 rounded-lg hover:bg-ink-100 text-ink-400"><Edit3 className="h-4 w-4" /></button>
                  <button onClick={() => handleDelete(c.id)} className="p-2 rounded-lg hover:bg-rose-50 text-ink-400 hover:text-rose-500"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
              {c.description && <p className="mt-3 text-sm text-ink-500">{c.description}</p>}
            </Card>
          ))}
        </div>
      )}

      <Modal open={showModal} onClose={() => setShowModal(false)} title={editing ? 'Edit Category' : 'Add Category'}>
        <div className="space-y-4">
          <Input label="Name" placeholder="e.g. Web Development" value={name} onChange={(e) => setName(e.target.value)} />
          <Input label="Slug" placeholder="web-development" value={slug} onChange={(e) => setSlug(e.target.value)} />
          <Textarea label="Description" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
          <div>
            <label className="block text-sm font-semibold text-ink-700 mb-1.5">Color</label>
            <div className="flex gap-2">
              {['#6366f1', '#f97316', '#10b981', '#f43f5e', '#fbbf24', '#0ea5e9'].map((c) => (
                <button key={c} onClick={() => setColor(c)} className={`h-9 w-9 rounded-lg transition-all ${color === c ? 'ring-2 ring-offset-2 ring-ink-400' : ''}`} style={{ backgroundColor: c }} />
              ))}
            </div>
          </div>
          <Button onClick={handleSave} className="w-full">{editing ? 'Save Changes' : 'Create Category'}</Button>
        </div>
      </Modal>
    </div>
  );
}
