import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { useEffect } from 'react';
import { FiUsers, FiGlobe, FiLock, FiUpload } from 'react-icons/fi';
import { SEMESTERS } from '../utils/constants';

const CreateGroup = () => {
  const [form, setForm] = useState({
    name: '', description: '', type: 'public',
    tags: '', semester: '', streamCategory: '', subCategory: '', coverImage: ''
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [uploadingImage, setUploadingImage] = useState(false);
  const [categories, setCategories] = useState([]);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/categories').then(res => setCategories(res.data)).catch(console.error);
  }, []);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      return toast.error('Image must be less than 5MB');
    }

    setUploadingImage(true);
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onloadend = () => {
      setForm(f => ({ ...f, coverImage: reader.result }));
      setUploadingImage(false);
      toast.success('Cover image attached!');
    };
    reader.onerror = () => {
      setUploadingImage(false);
      toast.error('Failed to read file');
    };
  };

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = 'Group name is required';
    if (!form.streamCategory) newErrors.streamCategory = 'Stream Category is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setErrors({});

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
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 24 }} noValidate>
          
          <div className="form-group">
            <label className="form-label">Group Name *</label>
            <input className="input-field" placeholder="e.g. Advanced Operating Systems" 
              value={form.name}
              onChange={e => { set('name', e.target.value); setErrors(err => ({...err, name: ''})); }}
              style={{ borderColor: errors.name ? '#ef4444' : '' }} />
            {errors.name && <div style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: 4 }}>{errors.name}</div>}
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="input-field" rows={3} placeholder="What is this group about?"
              value={form.description} onChange={e => set('description', e.target.value)} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div className="form-group">
              <label className="form-label">Stream Category</label>
              <select className="input-field" value={form.streamCategory} onChange={e => { set('streamCategory', e.target.value); set('subCategory', ''); setErrors(err => ({...err, streamCategory: ''})) }} required style={{ borderColor: errors.streamCategory ? '#ef4444' : '' }}>
                <option value="">Select Category...</option>
                {categories.map(c => <option key={c._id} value={c.name}>{c.name}</option>)}
              </select>
              {errors.streamCategory && <div style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: 4 }}>{errors.streamCategory}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">Sub-Category</label>
              <select className="input-field" value={form.subCategory} onChange={e => set('subCategory', e.target.value)} disabled={!form.streamCategory}>
                <option value="">Select Sub-Category...</option>
                {form.streamCategory && categories.find(c => c.name === form.streamCategory)?.subCategories.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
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
              <label className="form-label">Tags</label>
              <input className="input-field" placeholder="java, exams"
                value={form.tags} onChange={e => set('tags', e.target.value)} />
            </div>
          </div>

          <div className="form-group">
             <label className="form-label">Cover Image (optional)</label>
             <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <input 
                  type="file" 
                  accept="image/*" 
                  ref={fileInputRef} 
                  style={{ display: 'none' }} 
                  onChange={handleImageUpload} 
                />
                <button 
                  type="button" 
                  className="btn btn-ghost" 
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingImage}
                >
                  <FiUpload /> {uploadingImage ? 'Loading...' : 'Upload Cover Image'}
                </button>
                {uploadingImage && <div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />}
                {form.coverImage && form.coverImage.length > 200 && <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Image loaded (Base64)</span>}
              </div>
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
            <div className="form-group" style={{ animation: 'slideUp 0.3s ease', padding: 16, background: 'rgba(239,68,68,0.05)', borderRadius: 8, border: '1px solid rgba(239,68,68,0.2)' }}>
              <h4 style={{ color: '#f87171', fontSize: '0.9rem', marginBottom: 4 }}>Private Group</h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Users will need to request to join, and you will manually accept or reject their requests.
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
