import { useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import {
  FiExternalLink, FiHeart, FiMessageSquare, FiBookmark,
  FiFile, FiLink, FiYoutube, FiFileText, FiCode,
} from 'react-icons/fi';
import toast from 'react-hot-toast';

const typeIcon = (type) => {
  switch (type) {
    case 'video':  return <FiYoutube  style={{ color: '#f87171' }} />;
    case 'pdf':    return <FiFile     style={{ color: '#fb923c' }} />;
    case 'doc':    return <FiFileText style={{ color: '#60a5fa' }} />;
    case 'code':   return <FiCode     style={{ color: '#34d399' }} />;
    default:       return <FiLink     style={{ color: 'var(--accent-light)' }} />;
  }
};

const ResourceCard = ({ resource, onLike, isAdmin, onPin, onDelete, onCommentOpen, hideDelete }) => {
  const { user } = useAuth();
  const {
    _id, title, description, type = 'link', url,
    uploadedBy, likes = [], isPinned, tags = [],
  } = resource;

  const [likeCount, setLikeCount]   = useState(likes.length);
  const [liked, setLiked]           = useState(user ? likes.map(String).includes(user.id) : false);
  const [liking, setLiking]         = useState(false);

  const handleLike = async (e) => {
    e.preventDefault();
    if (!user) { toast.error('Login to like resources'); return; }
    setLiking(true);
    try {
      const { data } = await api.post(`/resources/${_id}/like`);
      setLikeCount(data.likes);
      setLiked(data.liked);
      onLike?.();
    } catch {
      toast.error('Failed to like');
    } finally { setLiking(false); }
  };

  const handlePin = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/resources/${_id}/pin`);
      toast.success(isPinned ? 'Unpinned' : 'Pinned!');
      onPin?.();
    } catch { toast.error('Cannot pin'); }
  };

  const handleDelete = async (e) => {
    e.preventDefault();
    if (!window.confirm('Delete this resource?')) return;
    try {
      await api.delete(`/resources/${_id}`);
      toast.success('Resource deleted');
      onDelete?.();
    } catch { toast.error('Cannot delete'); }
  };

  const initials = uploadedBy?.name?.[0]?.toUpperCase() ?? '?';

  return (
    <div className="glass-card" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: 10, animation: 'slideUp 0.3s ease' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
        <div style={{
          width: 40, height: 40, borderRadius: 10,
          background: 'rgba(124,58,237,0.1)',
          border: '1px solid rgba(124,58,237,0.2)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 18, flexShrink: 0,
        }}>
          {typeIcon(type)}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            {isPinned && (
              <span className="badge badge-purple" style={{ fontSize: '0.65rem' }}>
                <FiBookmark size={9} /> Pinned
              </span>
            )}
            <a href={url} target="_blank" rel="noreferrer"
              style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 4 }}
              onMouseEnter={e => e.currentTarget.style.color = 'var(--accent-light)'}
              onMouseLeave={e => e.currentTarget.style.color = 'var(--text-primary)'}
            >
              {title} <FiExternalLink size={12} style={{ opacity: 0.6 }} />
            </a>
          </div>
          {description && (
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 3, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
              {description}
            </p>
          )}
        </div>
      </div>

      {/* Tags */}
      {tags.length > 0 && (
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          {tags.map(t => <span key={t} className="tag-chip" style={{ fontSize: '0.68rem', padding: '1px 7px' }}>{t}</span>)}
        </div>
      )}

      {/* Footer */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 4, paddingTop: 10, borderTop: '1px solid var(--border)' }}>
        {/* Uploader */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div className="avatar avatar-sm" style={{ background: 'linear-gradient(135deg,#7c3aed,#2563eb)', fontSize: '0.65rem' }}>
            {uploadedBy?.avatar
              ? <img src={uploadedBy.avatar} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
              : initials}
          </div>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{uploadedBy?.name}</span>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          {/* Like */}
          <button className="btn btn-ghost btn-sm" onClick={handleLike} disabled={liking}
            style={{ gap: 5, color: liked ? '#f87171' : 'var(--text-muted)', borderColor: liked ? 'rgba(239,68,68,0.3)' : 'transparent', padding: '5px 10px' }}>
            <FiHeart style={{ fill: liked ? '#f87171' : 'none', stroke: liked ? '#f87171' : 'currentColor' }} size={14} />
            {likeCount}
          </button>

          {/* Comment */}
          {onCommentOpen && (
            <button className="btn btn-ghost btn-sm" onClick={() => onCommentOpen(_id)}
              style={{ color: 'var(--text-muted)', padding: '5px 10px' }}>
              <FiMessageSquare size={14} />
            </button>
          )}

          {/* Pin (admin) */}
          {isAdmin && (
            <button className="btn btn-ghost btn-sm" onClick={handlePin}
              style={{ color: isPinned ? 'var(--accent-light)' : 'var(--text-muted)', padding: '5px 10px' }}>
              <FiBookmark size={14} />
            </button>
          )}

          {/* Delete (owner or admin) */}
          {(!hideDelete && user && (uploadedBy?._id === user.id || isAdmin)) && (
            <button className="btn btn-danger btn-sm" onClick={handleDelete} style={{ padding: '5px 10px' }}>
              ×
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResourceCard;
