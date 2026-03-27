import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { FiEdit3, FiUser, FiInfo, FiBookOpen, FiImage, FiSave, FiUpload, FiLock } from 'react-icons/fi';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, updateLocalUser } = useAuth();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
  
  useEffect(() => {
    api.get('/categories').then(res => setCategories(res.data)).catch(console.error);
  }, []);
  
  const [form, setForm] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    semester: user?.semester || '',
    streamCategory: user?.streamCategory || '',
    avatar: user?.avatar || ''
  });
  
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef(null);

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
      set('avatar', reader.result);
      setUploadingImage(false);
      toast.success('Image attached! (Save to apply)');
    };
    reader.onerror = () => {
      setUploadingImage(false);
      toast.error('Failed to read file');
    };
  };

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = 'Full Name is required';
    if (form.bio && form.bio.length > 200) newErrors.bio = 'Bio must be under 200 characters';
    if (!form.streamCategory) newErrors.streamCategory = 'Please select your stream category';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setErrors({});
    
    setLoading(true);
    try {
      const { data } = await api.put('/users/profile', form);
      // Data returns updated user without password
      updateLocalUser({
        id: data._id,
        name: data.name,
        email: data.email,
        avatar: data.avatar,
        bio: data.bio,
        semester: data.semester,
        streamCategory: data.streamCategory
      });
      toast.success('Profile updated! ✨');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const initials = user?.name[0].toUpperCase() || '?';

  return (
    <div className="page pb-20">
      <div className="container" style={{ maxWidth: 800 }}>
        <header className="page-header" style={{ borderBottom: '1px solid var(--border)', marginBottom: 32 }}>
          <h1 className="page-title">Your Profile</h1>
          <p className="page-subtitle">Manage your personal information and preferences.</p>
        </header>

        <div className="glass-card" style={{ padding: 40 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginBottom: 40 }}>
            <div className="avatar avatar-xl" style={{ fontSize: '2.5rem', border: '2px solid var(--border-accent)', boxShadow: 'var(--shadow-glow)' }}>
              {form.avatar ? <img src={form.avatar} alt="avatar" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} /> : initials}
            </div>
            <div>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>{user?.email}</h2>
              <p style={{ color: 'var(--text-secondary)' }}>Joined recently</p>
            </div>
          </div>

          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 24 }} noValidate>
            
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label"><FiUser style={{ display: 'inline', marginRight: 6 }}/>Full Name *</label>
                <input className="input-field" value={form.name} onChange={e => { set('name', e.target.value); setErrors(err => ({...err, name: ''})) }} required style={{ borderColor: errors.name ? '#ef4444' : '' }} />
                {errors.name && <div style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: 4 }}>{errors.name}</div>}
              </div>

              <div className="form-group">
                <label className="form-label"><FiBookOpen style={{ display: 'inline', marginRight: 6 }}/>Semester / Year</label>
                <input className="input-field" placeholder="e.g. Sem 6" value={form.semester} onChange={e => set('semester', e.target.value)} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label"><FiInfo style={{ display: 'inline', marginRight: 6 }}/>Bio</label>
              <textarea className="input-field" rows={3} placeholder="Tell others a bit about your studies..."
                value={form.bio} onChange={e => { set('bio', e.target.value); setErrors(err => ({...err, bio: ''})); }}
                style={{ borderColor: errors.bio ? '#ef4444' : '' }} />
              {errors.bio && <div style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: 4 }}>{errors.bio}</div>}
              <div style={{ color: form.bio?.length > 200 ? '#ef4444' : 'var(--text-muted)', fontSize: '0.75rem', marginTop: 4, textAlign: 'right' }}>{form.bio?.length || 0}/200</div>
            </div>

            <div className="form-group">
              <label className="form-label"><FiBookOpen style={{ display: 'inline', marginRight: 6 }}/>Stream Category *</label>
              <select className="input-field" value={form.streamCategory} onChange={e => { set('streamCategory', e.target.value); setErrors(err => ({...err, streamCategory: ''})); }} style={{ borderColor: errors.streamCategory ? '#ef4444' : '' }}>
                <option value="">Select Category...</option>
                {categories.map(c => <option key={c._id} value={c.name}>{c.name}</option>)}
              </select>
              {errors.streamCategory && <div style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: 4 }}>{errors.streamCategory}</div>}
            </div>

            <div className="form-group">
              <label className="form-label"><FiImage style={{ display: 'inline', marginRight: 6 }}/>Profile Image</label>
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
                  <FiUpload /> {uploadingImage ? 'Loading...' : 'Upload Image'}
                </button>
                {uploadingImage && <div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />}
                {form.avatar && form.avatar.length > 200 && <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Image loaded</span>}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
              <button className="btn btn-primary" type="submit" disabled={loading} style={{ padding: '12px 32px' }}>
                <FiSave /> {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>

        <div className="glass-card" style={{ padding: 40, marginTop: 32 }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}><FiLock /> Security Settings</h2>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', background: 'rgba(255,255,255,0.03)', borderRadius: 8, border: '1px solid rgba(255,255,255,0.05)' }}>
            <div>
              <h3 style={{ fontSize: '1rem', fontWeight: 500, marginBottom: 4 }}>Account Password</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Securely change your password using an email verification code (OTP).</p>
            </div>
            <button onClick={() => navigate('/forgot-password')} className="btn btn-ghost" style={{ border: '1px solid var(--border)' }}>
              Change Password
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
