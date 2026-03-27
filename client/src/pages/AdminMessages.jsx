import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { FiMail, FiCheck, FiTrash2 } from 'react-icons/fi';

const AdminMessages = () => {
  const [msgs, setMsgs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchMsgs = async () => {
    try {
      const { data } = await api.get('/contacts');
      setMsgs(data);
    } catch {
      toast.error('Failed to load inbox');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchMsgs(); }, []);

  const handleResolve = async (id) => {
    try {
      await api.put(`/contacts/${id}/resolve`);
      fetchMsgs();
    } catch {
      toast.error('Could not resolve message');
    }
  };

  const handleDelete = async (id) => {
    if(!window.confirm('Delete message?')) return;
    try {
      await api.delete(`/contacts/${id}`);
      fetchMsgs();
    } catch {
      toast.error('Could not delete message');
    }
  };

  if (loading) return <div className="loading-center"><div className="spinner"/></div>;

  return (
    <div className="page container">
      <header className="page-header">
        <h1 className="page-title">Support Inbox</h1>
        <p className="page-subtitle">Messages submitted via the public footer form.</p>
      </header>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {msgs.map(m => (
          <div key={m._id} className="glass-card" style={{ padding: 24, borderLeft: m.resolved ? '4px solid #34d399' : '4px solid #60a5fa' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <FiMail style={{ color: m.resolved ? '#34d399' : '#60a5fa' }}/> {m.name}
                </h3>
                <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{m.email} &bull; {new Date(m.createdAt).toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className={`btn-icon ${m.resolved ? 'btn-ghost' : 'btn-primary'}`} style={{ width: 32, height: 32 }} onClick={() => handleResolve(m._id)} title="Mark Resolved">
                  <FiCheck />
                </button>
                <button className="btn-icon btn-ghost" style={{ width: 32, height: 32, color: '#f87171' }} onClick={() => handleDelete(m._id)} title="Delete">
                  <FiTrash2 />
                </button>
              </div>
            </div>
            <div style={{ padding: 16, background: 'rgba(255,255,255,0.03)', borderRadius: 8, whiteSpace: 'pre-wrap', color: 'var(--text-primary)' }}>
              {m.message}
            </div>
          </div>
        ))}
        {msgs.length === 0 && <div className="empty-state">Inbox is empty. You're all caught up!</div>}
      </div>
    </div>
  );
};
export default AdminMessages;
