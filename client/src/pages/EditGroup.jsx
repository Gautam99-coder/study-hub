import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { FiSettings, FiUpload } from 'react-icons/fi';
import { SEMESTERS } from '../utils/constants';

const EditGroup = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [categories, setCategories] = useState([]);
  const fileInputRef = useRef(null);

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
          streamCategory: data.streamCategory || '',
          subCategory: data.subCategory || '',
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
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = 'Group name is required';
    if (!form.streamCategory) newErrors.streamCategory = 'Stream Category is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setErrors({});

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
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 24 }} noValidate>
          
          <div className="form-group">
            <label className="form-label">Group Name *</label>
            <input className="input-field" value={form.name} onChange={e => { set('name', e.target.value); setErrors(err => ({...err, name: ''})) }} required style={{ borderColor: errors.name ? '#ef4444' : '' }} />
            {errors.name && <div style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: 4 }}>{errors.name}</div>}
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="input-field" rows={3} value={form.description} onChange={e => set('description', e.target.value)} />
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
              <label className="form-label">Tags (comma-separated)</label>
              <input className="input-field" value={form.tags} onChange={e => set('tags', e.target.value)} />
            </div>
          </div>

          <div className="form-group">
             <label className="form-label">Cover Image</label>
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
