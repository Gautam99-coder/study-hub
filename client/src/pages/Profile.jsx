import { useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { FiEdit3, FiUser, FiInfo, FiBookOpen, FiImage, FiSave } from 'react-icons/fi';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, updateLocalUser } = useAuth();
  
  const [form, setForm] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    semester: user?.semester || '',
    avatar: user?.avatar || ''
  });
  
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Name is required');
    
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
        semester: data.semester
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

          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label"><FiUser style={{ display: 'inline', marginRight: 6 }}/>Full Name *</label>
                <input className="input-field" value={form.name} onChange={e => set('name', e.target.value)} />
              </div>

              <div className="form-group">
                <label className="form-label"><FiBookOpen style={{ display: 'inline', marginRight: 6 }}/>Semester / Year</label>
                <input className="input-field" placeholder="e.g. Sem 6" value={form.semester} onChange={e => set('semester', e.target.value)} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label"><FiInfo style={{ display: 'inline', marginRight: 6 }}/>Bio</label>
              <textarea className="input-field" rows={3} placeholder="Tell others a bit about your studies..."
                value={form.bio} onChange={e => set('bio', e.target.value)} />
            </div>

            <div className="form-group">
              <label className="form-label"><FiImage style={{ display: 'inline', marginRight: 6 }}/>Avatar URL</label>
              <input className="input-field" placeholder="https://..." value={form.avatar} onChange={e => set('avatar', e.target.value)} />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
              <button className="btn btn-primary" type="submit" disabled={loading} style={{ padding: '12px 32px' }}>
                <FiSave /> {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
