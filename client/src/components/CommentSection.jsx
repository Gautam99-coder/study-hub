import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { FiSend, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';

const CommentSection = ({ resourceId }) => {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    const fetchComments = async () => {
      try {
        const { data } = await api.get(`/comments/resource/${resourceId}`);
        setComments(data);
      } catch (err) {
        toast.error('Failed to load comments');
      } finally { setLoading(false); }
    };
    fetchComments();
  }, [resourceId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setPosting(true);
    try {
      const { data } = await api.post(`/comments/resource/${resourceId}`, { text });
      setComments([...comments, data]);
      setText('');
    } catch { toast.error('Failed to post comment'); }
    finally { setPosting(false); }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/comments/${id}`);
      setComments(comments.filter(c => c._id !== id));
      toast.success('Comment deleted');
    } catch { toast.error('Failed to delete comment'); }
  };

  if (loading) return <div className="spinner" style={{ margin: '20px auto', borderWidth: 2, width: 24, height: 24 }} />;

  return (
    <div style={{ padding: 16, background: 'rgba(0,0,0,0.1)', borderRadius: '0 0 var(--radius-lg) var(--radius-lg)' }}>
      {/* List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: comments.length ? 16 : 0, maxHeight: 300, overflowY: 'auto' }}>
        {comments.map(c => (
          <div key={c._id} style={{ display: 'flex', gap: 10 }}>
            <div className="avatar avatar-sm" style={{ flexShrink: 0 }}>
              {c.author?.avatar ? <img src={c.author.avatar} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} /> : (c.author?.name?.[0] || '?')}
            </div>
            <div style={{ flex: 1, background: 'var(--bg-card)', padding: '8px 12px', borderRadius: '0 12px 12px 12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>{c.author?.name}</span>
                {user?.id === c.author?._id && (
                  <button className="btn-icon btn-ghost" style={{ padding: 2, color: 'var(--text-muted)' }} onClick={() => handleDelete(c._id)}>
                    <FiTrash2 size={12} />
                  </button>
                )}
              </div>
              <p style={{ fontSize: '0.86rem', marginTop: 2, wordBreak: 'break-word' }}>{c.text}</p>
            </div>
          </div>
        ))}
        {comments.length === 0 && <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center' }}>No comments yet.</div>}
      </div>

      {/* Input */}
      {user ? (
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 8 }}>
          <input className="input-field" placeholder="Write a comment..." value={text} onChange={e => setText(e.target.value)}
            style={{ padding: '8px 12px', fontSize: '0.88rem', borderRadius: 'var(--radius-full)' }} />
          <button type="submit" className="btn btn-primary" disabled={posting || !text.trim()} style={{ borderRadius: 'var(--radius-full)', padding: '8px 14px' }}>
            <FiSend size={14} />
          </button>
        </form>
      ) : (
        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center' }}>Log in to comment.</div>
      )}
    </div>
  );
};

export default CommentSection;
