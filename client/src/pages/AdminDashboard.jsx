import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  FiUsers, FiDatabase, FiLayers, FiTrash2, FiShield,
  FiUserMinus, FiLock, FiUnlock, FiKey, FiEye, FiRefreshCw, FiEdit2, FiSave, FiX
} from 'react-icons/fi';

const TAB = { OVERVIEW: 'overview', USERS: 'users', GROUPS: 'groups', RESOURCES: 'resources' };

/* ── Reusable Modal Shell ── */
const Modal = ({ title, onClose, onSave, children }) => (
  <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
    <div className="glass-card" style={{ padding: 32, width: '100%', maxWidth: 480 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h3 style={{ fontWeight: 700, fontSize: '1.1rem' }}>{title}</h3>
        <button className="btn-icon btn-ghost" onClick={onClose}><FiX /></button>
      </div>
      {children}
      <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
        <button className="btn btn-ghost" style={{ flex: 1 }} onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" style={{ flex: 1 }} onClick={onSave}><FiSave size={14} /> Save</button>
      </div>
    </div>
  </div>
);

const AdminDashboard = () => {
  const { user } = useAuth();
  const [tab, setTab] = useState(TAB.OVERVIEW);
  const [stats, setStats] = useState({ users: 0, groups: 0, resources: 0 });
  const [users, setUsers] = useState([]);
  const [groups, setGroups] = useState([]);
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);

  // Password reset modal
  const [resetModal, setResetModal] = useState({ open: false, userId: null, userName: '' });
  const [newPass, setNewPass] = useState('');
  const [passError, setPassError] = useState('');

  // Group edit modal
  const [groupModal, setGroupModal] = useState({ open: false, group: null });
  const [groupForm, setGroupForm] = useState({ name: '', description: '', streamCategory: '', type: 'public' });
  const [groupErrors, setGroupErrors] = useState({});

  // Resource edit modal
  const [resourceModal, setResourceModal] = useState({ open: false, resource: null });
  const [resourceForm, setResourceForm] = useState({ title: '', url: '', type: 'link', description: '' });
  const [resourceErrors, setResourceErrors] = useState({});

  if (user?.role !== 'admin') return <Navigate to="/" replace />;

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, groupsRes, resourcesRes] = await Promise.all([
        api.get('/users/admin/stats'),
        api.get('/users/admin/all'),
        api.get('/users/admin/groups'),
        api.get('/users/admin/resources'),
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data);
      setGroups(groupsRes.data);
      setResources(resourcesRes.data);
    } catch { toast.error('Failed to load admin data'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, []);

  /* ── USER ACTIONS ── */
  const handleDeleteUser = async (id) => {
    if (!window.confirm('Delete this user permanently?')) return;
    try { await api.delete(`/users/admin/${id}`); toast.success('User deleted'); fetchAll(); }
    catch (err) { toast.error(err.response?.data?.msg || 'Error'); }
  };

  const handleUpdateRole = async (id, role) => {
    if (!window.confirm(`Make this user ${role}?`)) return;
    try { await api.put(`/users/admin/${id}/role`, { role }); toast.success('Role updated'); fetchAll(); }
    catch (err) { toast.error(err.response?.data?.msg || 'Error'); }
  };

  const handleBan = async (id, isBanned) => {
    if (!window.confirm(`${isBanned ? 'Unban' : 'Ban'} this user?`)) return;
    try { const r = await api.put(`/users/admin/${id}/ban`); toast.success(r.data.msg); fetchAll(); }
    catch (err) { toast.error(err.response?.data?.msg || 'Error'); }
  };

  const handleAdminResetPassword = async () => {
    if (!newPass || newPass.length < 6) { setPassError('Min 6 characters'); return; }
    try {
      await api.put(`/users/admin/${resetModal.userId}/reset-password`, { newPassword: newPass });
      toast.success(`Password updated for ${resetModal.userName}`);
      setResetModal({ open: false });
    } catch (err) { toast.error(err.response?.data?.msg || 'Error'); }
  };

  /* ── GROUP ACTIONS ── */
  const openGroupEdit = (g) => {
    setGroupForm({ name: g.name, description: g.description || '', streamCategory: g.streamCategory || '', type: g.type });
    setGroupErrors({});
    setGroupModal({ open: true, group: g });
  };

  const handleGroupSave = async () => {
    const errs = {};
    if (!groupForm.name.trim()) errs.name = 'Group name is required';
    if (Object.keys(errs).length) { setGroupErrors(errs); return; }
    try {
      await api.put(`/groups/${groupModal.group._id}`, groupForm);
      toast.success('Group updated!');
      setGroupModal({ open: false });
      fetchAll();
    } catch (err) { toast.error(err.response?.data?.msg || 'Error'); }
  };

  const handleDeleteGroup = async (id) => {
    if (!window.confirm('Delete this group permanently?')) return;
    try { await api.delete(`/users/admin/groups/${id}`); toast.success('Group deleted'); fetchAll(); }
    catch (err) { toast.error(err.response?.data?.msg || 'Error'); }
  };

  /* ── RESOURCE ACTIONS ── */
  const openResourceEdit = (r) => {
    setResourceForm({ title: r.title, url: r.url || '', type: r.type || 'link', description: r.description || '' });
    setResourceErrors({});
    setResourceModal({ open: true, resource: r });
  };

  const handleResourceSave = async () => {
    const errs = {};
    if (!resourceForm.title.trim()) errs.title = 'Title is required';
    if (Object.keys(errs).length) { setResourceErrors(errs); return; }
    try {
      await api.put(`/resources/${resourceModal.resource._id}`, resourceForm);
      toast.success('Resource updated!');
      setResourceModal({ open: false });
      fetchAll();
    } catch (err) { toast.error(err.response?.data?.msg || 'Error'); }
  };

  const handleDeleteResource = async (id) => {
    if (!window.confirm('Delete this resource permanently?')) return;
    try { await api.delete(`/users/admin/resources/${id}`); toast.success('Resource deleted'); fetchAll(); }
    catch (err) { toast.error(err.response?.data?.msg || 'Error'); }
  };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  const tabStyle = (t) => ({
    padding: '10px 20px', borderRadius: 8, fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer', transition: 'all 0.2s',
    background: tab === t ? 'linear-gradient(135deg, rgba(124,58,237,0.3), rgba(37,99,235,0.3))' : 'transparent',
    border: `1px solid ${tab === t ? 'var(--border-accent)' : 'transparent'}`,
    color: tab === t ? 'var(--text-primary)' : 'var(--text-secondary)',
  });

  const thStyle = { padding: '12px 16px', color: 'var(--text-secondary)', fontWeight: 500, fontSize: '0.85rem', borderBottom: '1px solid rgba(255,255,255,0.1)' };
  const tdStyle = { padding: '12px 16px', fontSize: '0.9rem', borderBottom: '1px solid rgba(255,255,255,0.05)' };
  const inputStyle = { marginBottom: 12, borderColor: '' };

  return (
    <div className="page container pb-20">
      <header className="page-header">
        <h1 className="page-title">⚙️ Admin Center</h1>
        <p className="page-subtitle">Full platform oversight — users, groups, resources.</p>
      </header>

      {/* Tab Nav */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 28, flexWrap: 'wrap' }}>
        {Object.values(TAB).map(t => (
          <button key={t} style={tabStyle(t)} onClick={() => setTab(t)}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
        <button onClick={fetchAll} className="btn btn-ghost" style={{ marginLeft: 'auto', gap: 6 }}>
          <FiRefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* ── OVERVIEW ── */}
      {tab === TAB.OVERVIEW && (
        <div className="grid-3">
          {[
            { label: 'Total Users', value: stats.users, icon: <FiUsers />, color: '#34d399', bg: 'rgba(52,211,153,0.1)' },
            { label: 'Total Groups', value: stats.groups, icon: <FiLayers />, color: '#60a5fa', bg: 'rgba(96,165,250,0.1)' },
            { label: 'Total Resources', value: stats.resources, icon: <FiDatabase />, color: '#a78bfa', bg: 'rgba(167,139,250,0.1)' },
          ].map(s => (
            <div key={s.label} className="glass-card" style={{ padding: 28, display: 'flex', alignItems: 'center', gap: 20 }}>
              <div style={{ padding: 18, background: s.bg, color: s.color, borderRadius: 14, fontSize: 26 }}>{s.icon}</div>
              <div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 4 }}>{s.label}</div>
                <div style={{ fontSize: '2rem', fontWeight: 800 }}>{s.value}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── USERS ── */}
      {tab === TAB.USERS && (
        <div className="glass-card" style={{ padding: 24 }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 16 }}><FiUsers style={{ display: 'inline', marginRight: 8 }} />Manage Users ({users.length})</h2>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
              <thead><tr>{['User', 'Email', 'Role', 'Status', 'Joined', 'Actions'].map(h => <th key={h} style={thStyle}>{h}</th>)}</tr></thead>
              <tbody>
                {users.map(u => (
                  <tr key={u._id} style={{ opacity: u.isBanned ? 0.5 : 1 }}>
                    <td style={tdStyle}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="avatar avatar-sm">{u.avatar ? <img src={u.avatar} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} /> : u.name[0]}</div>
                        <span style={{ fontWeight: 500 }}>{u.name}</span>
                      </div>
                    </td>
                    <td style={{ ...tdStyle, color: 'var(--text-secondary)' }}>{u.email}</td>
                    <td style={tdStyle}><span className={`badge ${u.role === 'admin' ? 'badge-purple' : 'badge-green'}`}>{u.role || 'user'}</span></td>
                    <td style={tdStyle}>
                      <span style={{ fontSize: '0.78rem', padding: '2px 8px', borderRadius: 99, background: u.isBanned ? 'rgba(239,68,68,0.15)' : 'rgba(52,211,153,0.1)', color: u.isBanned ? '#f87171' : '#34d399', fontWeight: 600 }}>
                        {u.isBanned ? 'Banned' : 'Active'}
                      </span>
                    </td>
                    <td style={{ ...tdStyle, color: 'var(--text-secondary)', fontSize: '0.82rem' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td style={tdStyle}>
                      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                        {u._id !== user.id && (u.role !== 'admin'
                          ? <button className="btn-icon btn-ghost" style={{ color: '#60a5fa' }} onClick={() => handleUpdateRole(u._id, 'admin')} title="Make Admin"><FiShield /></button>
                          : <button className="btn-icon btn-ghost" style={{ color: '#a78bfa' }} onClick={() => handleUpdateRole(u._id, 'user')} title="Remove Admin"><FiUserMinus /></button>
                        )}
                        {u._id !== user.id && <button className="btn-icon btn-ghost" style={{ color: u.isBanned ? '#34d399' : '#f59e0b' }} onClick={() => handleBan(u._id, u.isBanned)} title={u.isBanned ? 'Unban' : 'Ban'}>{u.isBanned ? <FiUnlock /> : <FiLock />}</button>}
                        {u._id !== user.id && <button className="btn-icon btn-ghost" style={{ color: '#a78bfa' }} onClick={() => { setResetModal({ open: true, userId: u._id, userName: u.name }); setNewPass(''); setPassError(''); }} title="Reset Password"><FiKey /></button>}
                        {u._id !== user.id && <button className="btn-icon btn-ghost" style={{ color: '#f87171' }} onClick={() => handleDeleteUser(u._id)} title="Delete User"><FiTrash2 /></button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── GROUPS ── */}
      {tab === TAB.GROUPS && (
        <div className="glass-card" style={{ padding: 24 }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 16 }}><FiLayers style={{ display: 'inline', marginRight: 8 }} />All Groups ({groups.length})</h2>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
              <thead><tr>{['Group', 'Category', 'Type', 'Members', 'Admin', 'Created', 'Actions'].map(h => <th key={h} style={thStyle}>{h}</th>)}</tr></thead>
              <tbody>
                {groups.map(g => (
                  <tr key={g._id}>
                    <td style={tdStyle}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        {g.coverImage
                          ? <img src={g.coverImage} alt="" style={{ width: 36, height: 36, borderRadius: 8, objectFit: 'cover' }} />
                          : <div style={{ width: 36, height: 36, borderRadius: 8, background: 'rgba(124,58,237,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>📚</div>}
                        <span style={{ fontWeight: 500 }}>{g.name}</span>
                      </div>
                    </td>
                    <td style={{ ...tdStyle, color: 'var(--text-secondary)' }}>{g.streamCategory || '—'}</td>
                    <td style={tdStyle}>
                      <span style={{ fontSize: '0.78rem', padding: '2px 8px', borderRadius: 99, background: g.type === 'private' ? 'rgba(239,68,68,0.1)' : 'rgba(52,211,153,0.1)', color: g.type === 'private' ? '#f87171' : '#34d399', fontWeight: 600 }}>{g.type}</span>
                    </td>
                    <td style={{ ...tdStyle, color: 'var(--text-secondary)' }}>{g.members?.length || 0}</td>
                    <td style={{ ...tdStyle, color: 'var(--text-secondary)' }}>{g.admin?.name || '—'}</td>
                    <td style={{ ...tdStyle, color: 'var(--text-secondary)', fontSize: '0.82rem' }}>{new Date(g.createdAt).toLocaleDateString()}</td>
                    <td style={tdStyle}>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button className="btn-icon btn-ghost" style={{ color: '#60a5fa' }} onClick={() => openGroupEdit(g)} title="Edit Group"><FiEdit2 /></button>
                        <button className="btn-icon btn-ghost" style={{ color: '#f87171' }} onClick={() => handleDeleteGroup(g._id)} title="Delete Group"><FiTrash2 /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── RESOURCES ── */}
      {tab === TAB.RESOURCES && (
        <div className="glass-card" style={{ padding: 24 }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 16 }}><FiDatabase style={{ display: 'inline', marginRight: 8 }} />All Resources ({resources.length})</h2>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
              <thead><tr>{['Title', 'Type', 'Group', 'Uploaded By', 'Date', 'Actions'].map(h => <th key={h} style={thStyle}>{h}</th>)}</tr></thead>
              <tbody>
                {resources.map(r => (
                  <tr key={r._id}>
                    <td style={tdStyle}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: 18 }}>{r.type === 'link' ? '🔗' : r.type === 'pdf' ? '📄' : '📁'}</span>
                        <span style={{ fontWeight: 500 }}>{r.title}</span>
                      </div>
                    </td>
                    <td style={tdStyle}><span style={{ fontSize: '0.78rem', padding: '2px 8px', borderRadius: 99, background: 'rgba(167,139,250,0.1)', color: '#a78bfa', fontWeight: 600 }}>{r.type || 'file'}</span></td>
                    <td style={{ ...tdStyle, color: 'var(--text-secondary)' }}>{r.group?.name || '—'}</td>
                    <td style={{ ...tdStyle, color: 'var(--text-secondary)' }}>{r.uploadedBy?.name || '—'}</td>
                    <td style={{ ...tdStyle, color: 'var(--text-secondary)', fontSize: '0.82rem' }}>{new Date(r.createdAt).toLocaleDateString()}</td>
                    <td style={tdStyle}>
                      <div style={{ display: 'flex', gap: 4 }}>
                        {r.url && <a href={r.url} target="_blank" rel="noreferrer" className="btn-icon btn-ghost" style={{ color: '#60a5fa' }} title="View Resource"><FiEye /></a>}
                        <button className="btn-icon btn-ghost" style={{ color: '#34d399' }} onClick={() => openResourceEdit(r)} title="Edit Resource"><FiEdit2 /></button>
                        <button className="btn-icon btn-ghost" style={{ color: '#f87171' }} onClick={() => handleDeleteResource(r._id)} title="Delete Resource"><FiTrash2 /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── PASSWORD RESET MODAL ── */}
      {resetModal.open && (
        <Modal title="Reset Password" onClose={() => setResetModal({ open: false })} onSave={handleAdminResetPassword}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 16 }}>Set a new password for <strong>{resetModal.userName}</strong></p>
          <div className="form-group">
            <label className="form-label">New Password *</label>
            <input type="password" className="input-field" placeholder="Min 6 characters" value={newPass}
              onChange={e => { setNewPass(e.target.value); setPassError(''); }}
              style={{ borderColor: passError ? '#ef4444' : '' }} autoFocus />
            {passError && <div style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: 4 }}>{passError}</div>}
          </div>
        </Modal>
      )}

      {/* ── GROUP EDIT MODAL ── */}
      {groupModal.open && (
        <Modal title="Edit Group" onClose={() => setGroupModal({ open: false })} onSave={handleGroupSave}>
          <div className="form-group" style={{ marginBottom: 14 }}>
            <label className="form-label">Group Name *</label>
            <input className="input-field" value={groupForm.name}
              onChange={e => { setGroupForm(f => ({ ...f, name: e.target.value })); setGroupErrors(err => ({ ...err, name: '' })); }}
              style={{ borderColor: groupErrors.name ? '#ef4444' : '' }} />
            {groupErrors.name && <div style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: 4 }}>{groupErrors.name}</div>}
          </div>
          <div className="form-group" style={{ marginBottom: 14 }}>
            <label className="form-label">Description</label>
            <textarea className="input-field" rows={3} value={groupForm.description}
              onChange={e => setGroupForm(f => ({ ...f, description: e.target.value }))} />
          </div>
          <div className="form-group" style={{ marginBottom: 14 }}>
            <label className="form-label">Stream Category</label>
            <input className="input-field" value={groupForm.streamCategory}
              onChange={e => setGroupForm(f => ({ ...f, streamCategory: e.target.value }))} />
          </div>
          <div className="form-group">
            <label className="form-label">Type</label>
            <select className="input-field" value={groupForm.type} onChange={e => setGroupForm(f => ({ ...f, type: e.target.value }))}>
              <option value="public">Public</option>
              <option value="private">Private</option>
            </select>
          </div>
        </Modal>
      )}

      {/* ── RESOURCE EDIT MODAL ── */}
      {resourceModal.open && (
        <Modal title="Edit Resource" onClose={() => setResourceModal({ open: false })} onSave={handleResourceSave}>
          <div className="form-group" style={{ marginBottom: 14 }}>
            <label className="form-label">Title *</label>
            <input className="input-field" value={resourceForm.title}
              onChange={e => { setResourceForm(f => ({ ...f, title: e.target.value })); setResourceErrors(err => ({ ...err, title: '' })); }}
              style={{ borderColor: resourceErrors.title ? '#ef4444' : '' }} />
            {resourceErrors.title && <div style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: 4 }}>{resourceErrors.title}</div>}
          </div>
          <div className="form-group" style={{ marginBottom: 14 }}>
            <label className="form-label">URL</label>
            <input className="input-field" value={resourceForm.url} placeholder="https://..."
              onChange={e => setResourceForm(f => ({ ...f, url: e.target.value }))} />
          </div>
          <div className="form-group" style={{ marginBottom: 14 }}>
            <label className="form-label">Type</label>
            <select className="input-field" value={resourceForm.type} onChange={e => setResourceForm(f => ({ ...f, type: e.target.value }))}>
              <option value="link">Link</option>
              <option value="pdf">PDF</option>
              <option value="video">Video</option>
              <option value="note">Note</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="input-field" rows={2} value={resourceForm.description}
              onChange={e => setResourceForm(f => ({ ...f, description: e.target.value }))} />
          </div>
        </Modal>
      )}
    </div>
  );
};

export default AdminDashboard;
