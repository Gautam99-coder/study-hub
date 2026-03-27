import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { FiUsers, FiGlobe, FiLock } from 'react-icons/fi';

const SEMESTERS = ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4', 'Sem 5', 'Sem 6', 'Sem 7', 'Sem 8', 'Other'];

const CreateGroup = () => {
  const [form, setForm] = useState({
    name: '', description: '', type: 'public',
    tags: '', semester: '', accessCode: '', coverImage: ''
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Group name is required');
    if (form.type === 'private' && !form.accessCode.trim()) return toast.error('Access code is required for private groups');

    setLoading(true);
    try {
      const { data } = await api.post('/groups', {
        ...form,
        tags: form.tags.split(',').map(t => t.trim()).filter(Boolean)
      });
      toast.success('Group created successfully! 🎉');
      navigate(`/groups/${data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.msg || 'Failed to create group');
    } finally { setLoading(false); }
  };

  return (
    <div className="page container pb-20">
      <header className="page-header text-center" style={{ maxWidth: 600, margin: '0 auto' }}>
        <div style={{ width: 56, height: 56, background: 'linear-gradient(135deg, rgba(124,58,237,0.2), rgba(37,99,235,0.2))', border: '1px solid var(--border-accent)', color: 'var(--text-primary)', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', fontSize: 24 }}>
          <FiUsers />
        </div>
        <h1 className="page-title">Create a Study Group</h1>
        <p className="page-subtitle">Set up a space for you and your peers to share resources and collaborate.</p>
      </header>

      <div className="glass-card" style={{ maxWidth: 600, margin: '0 auto', padding: 32 }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          
          <div className="form-group">
            <label className="form-label">Group Name *</label>
            <input className="input-field" placeholder="e.g. Advanced Operating Systems" 
              value={form.name} onChange={e => set('name', e.target.value)} />
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="input-field" rows={3} placeholder="What is this group about?"
              value={form.description} onChange={e => set('description', e.target.value)} />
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
              <input className="input-field" placeholder="java, exams, project"
                value={form.tags} onChange={e => set('tags', e.target.value)} />
            </div>
          </div>

          <div className="form-group">
             <label className="form-label">Cover Image URL (optional)</label>
             <input className="input-field" placeholder="https://..."
                value={form.coverImage} onChange={e => set('coverImage', e.target.value)} />
          </div>

          <div className="divider" />

          <div className="form-group">
            <label className="form-label" style={{ marginBottom: 12 }}>Privacy Setting</label>
            <div style={{ display: 'flex', gap: 16 }}>
              <button type="button" 
                onClick={() => set('type', 'public')}
                style={{ 
                  flex: 1, padding: 16, borderRadius: 'var(--radius-md)', 
                  border: `2px solid ${form.type === 'public' ? 'var(--accent-purple)' : 'var(--border)'}`,
                  background: form.type === 'public' ? 'rgba(124,58,237,0.1)' : 'var(--bg-card)',
                  color: 'var(--text-primary)', transition: 'all 0.2s',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8
                }}>
                <FiGlobe size={24} style={{ color: form.type === 'public' ? 'var(--accent-light)' : 'var(--text-muted)' }} />
                <span style={{ fontWeight: 600 }}>Public</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Anyone can find and join</span>
              </button>

              <button type="button" 
                onClick={() => { set('type', 'private'); }}
                style={{ 
                  flex: 1, padding: 16, borderRadius: 'var(--radius-md)', 
                  border: `2px solid ${form.type === 'private' ? '#f87171' : 'var(--border)'}`,
                  background: form.type === 'private' ? 'rgba(239,68,68,0.1)' : 'var(--bg-card)',
                  color: 'var(--text-primary)', transition: 'all 0.2s',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8
                }}>
                <FiLock size={24} style={{ color: form.type === 'private' ? '#f87171' : 'var(--text-muted)' }} />
                <span style={{ fontWeight: 600 }}>Private</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Requires an access code</span>
              </button>
            </div>
          </div>

          {form.type === 'private' && (
            <div className="form-group" style={{ animation: 'slideUp 0.3s ease' }}>
              <label className="form-label" style={{ color: '#f87171' }}>Access Code *</label>
              <input className="input-field" placeholder="Create a code (e.g., CS101-2023)"
                value={form.accessCode} onChange={e => set('accessCode', e.target.value)}
                style={{ borderColor: 'rgba(239,68,68,0.3)' }} />
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 6 }}>
                Share this code with the people you want to join the group.
              </p>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
            <button type="submit" className="btn btn-primary" disabled={loading} style={{ padding: '12px 32px' }}>
              {loading ? <div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> : 'Create Group'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default CreateGroup;
