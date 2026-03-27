import { useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { FiX, FiUserPlus, FiLock } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';

const JoinGroupModal = ({ group, onClose }) => {
  const [code, setCode]       = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleJoin = async () => {
    setLoading(true);
    try {
      await api.post(`/groups/${group._id}/join`, { accessCode: code });
      toast.success(`Joined "${group.name}"! 🎉`);
      onClose();
      navigate(`/groups/${group._id}`);
    } catch (err) {
      toast.error(err.response?.data?.msg || 'Failed to join');
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
          <h2 className="modal-title" style={{ margin: 0 }}>Join Group</h2>
          <button onClick={onClose} className="btn-icon btn-ghost"><FiX /></button>
        </div>

        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 24 }}>
          You're joining <strong style={{ color: 'var(--text-primary)' }}>{group.name}</strong>
        </p>

        {group.type === 'private' && (
          <div className="form-group" style={{ marginBottom: 24 }}>
            <label className="form-label">
              <FiLock style={{ display: 'inline', marginRight: 6 }} />
              Access Code
            </label>
            <input
              className="input-field"
              placeholder="Enter the group access code"
              value={code}
              onChange={e => setCode(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleJoin()}
            />
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>
              This is a private group. Ask the group admin for the access code.
            </p>
          </div>
        )}

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleJoin} disabled={loading || (group.type === 'private' && !code.trim())}>
            <FiUserPlus />
            {loading ? 'Joining…' : 'Join Group'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default JoinGroupModal;
