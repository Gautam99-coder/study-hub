import { useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { FiX, FiUserPlus, FiLock } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';

const JoinGroupModal = ({ group, onClose, onRequested }) => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleJoin = async () => {
    setLoading(true);
    try {
      if (group.type === 'private') {
        await api.post(`/groups/${group._id}/requestJoin`);
        toast.success(`Request sent to join "${group.name}"!`);
        if (onRequested) onRequested();
      } else {
        await api.post(`/groups/${group._id}/join`);
        toast.success(`Joined "${group.name}"! 🎉`);
      }
      onClose();
      if (group.type !== 'private') navigate(`/groups/${group._id}`);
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
          <div style={{ marginBottom: 24, padding: 16, background: 'rgba(239,68,68,0.1)', borderRadius: 8, border: '1px solid rgba(239,68,68,0.3)' }}>
            <h4 style={{ color: '#f87171', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}><FiLock /> Private Group</h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              This is a private group. Your request must be approved by the admin before you can view resources and chat.
            </p>
          </div>
        )}

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleJoin} disabled={loading}>
            <FiUserPlus />
            {loading ? 'Processing…' : (group.type === 'private' ? 'Request to Join' : 'Join Group')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default JoinGroupModal;
