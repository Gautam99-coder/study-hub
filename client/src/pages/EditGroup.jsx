import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { FiSettings, FiGlobe, FiLock } from 'react-icons/fi';

const SEMESTERS = ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4', 'Sem 5', 'Sem 6', 'Sem 7', 'Sem 8', 'Other'];

const EditGroup = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchGroup = async () => {
      try {
        const { data } = await api.get(`/groups/${id}`);
        setForm({
          name: data.name,
          description: data.description || '',
          type: data.type,
          tags: data.tags.join(', '),
          semester: data.semester || '',
          coverImage: data.coverImage || ''
        });
      } catch (err) {
        toast.error('Group not found');
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchGroup();
  }, [id, navigate]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Group name is required');

    setSaving(true);
    try {
      await api.put(`/groups/${id}`, {
        ...form,
        tags: form.tags.split(',').map(t => t.trim()).filter(Boolean)
      });
      toast.success('Group updated successfully! ✨');
      navigate(`/groups/${id}`);
    } catch (err) {
      toast.error('Failed to update group');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div className="page container pb-20">
      <header className="page-header text-center" style={{ maxWidth: 600, margin: '0 auto' }}>
        <div style={{ width: 56, height: 56, background: 'linear-gradient(135deg, rgba(124,58,237,0.2), rgba(37,99,235,0.2))', border: '1px solid var(--border-accent)', color: 'var(--text-primary)', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', fontSize: 24 }}>
          <FiSettings />
        </div>
        <h1 className="page-title">Edit Group</h1>
        <p className="page-subtitle">Update your group settings and privacy.</p>
      </header>

      <div className="glass-card" style={{ maxWidth: 600, margin: '0 auto', padding: 32 }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          
          <div className="form-group">
            <label className="form-label">Group Name *</label>
            <input className="input-field" value={form.name} onChange={e => set('name', e.target.value)} />
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="input-field" rows={3} value={form.description} onChange={e => set('description', e.target.value)} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div className="form-group">
              <label className="form-label">Semester / Year</label>
              <select className="input-field" value={form.semester} onChange={e => set('semester', e.target.value)}>
                <option value="">Select...</option>
                {SEMESTERS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            
            <div className="form-group">
              <label className="form-label">Tags (comma-separated)</label>
              <input className="input-field" value={form.tags} onChange={e => set('tags', e.target.value)} />
            </div>
          </div>

          <div className="form-group">
             <label className="form-label">Cover Image URL</label>
             <input className="input-field" value={form.coverImage} onChange={e => set('coverImage', e.target.value)} />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 }}>
            <button type="button" className="btn btn-ghost" onClick={() => navigate(`/groups/${id}`)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? <div className="spinner" style={{ width: 14, height: 14 }} /> : 'Save Changes'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default EditGroup;
