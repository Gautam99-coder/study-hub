import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import ResourceCard from '../components/ResourceCard';
import CommentSection from '../components/CommentSection';
import DiscussionChat from '../components/DiscussionChat';
import AddResourceModal from '../components/AddResourceModal';
import JoinGroupModal from '../components/JoinGroupModal';
import { FiUsers, FiPlus, FiLogOut, FiSettings, FiFileText, FiMessageSquare, FiInfo, FiLock } from 'react-icons/fi';
import toast from 'react-hot-toast';

const GroupDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [group, setGroup] = useState(null);
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('resources');
  
  const [showAddResource, setShowAddResource] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [activeCommentId, setActiveCommentId] = useState(null);

  const fetchGroup = async () => {
    try {
      const { data } = await api.get(`/groups/${id}`);
      setGroup(data);
    } catch {
      toast.error('Group not found');
      navigate('/groups');
    }
  };

  const fetchResources = async () => {
    try {
      const { data } = await api.get(`/resources/group/${id}`);
      setResources(data);
    } catch {
      // It will fail if user is not a member, that's fine.
      setResources([]);
    }
  };

  useEffect(() => {
    Promise.all([fetchGroup(), fetchResources()]).finally(() => setLoading(false));
    // eslint-disable-next-line
  }, [id, user]);

  if (loading) return <div className="loading-center" style={{ minHeight: '100vh' }}><div className="spinner" /></div>;
  if (!group) return null;

  const isMember = user ? group.members.some(m => m._id === user.id) : false;
  const isAdmin  = user && (group.admin._id === user.id || user.role === 'admin');

  const handleJoinClick = () => {
    if (!user) return navigate('/login');
    if (group.type === 'private') {
      setShowJoinModal(true);
    } else {
      // public group join immediately
      api.post(`/groups/${id}/join`).then(() => {
        toast.success(`Joined ${group.name}!`);
        fetchGroup(); fetchResources();
      }).catch(err => toast.error(err.response?.data?.msg || 'Could not join'));
    }
  };

  const handleLeave = async () => {
    if (!window.confirm('Are you sure you want to leave this group?')) return;
    try {
      await api.post(`/groups/${id}/leave`);
      toast.success('Left group');
      fetchGroup(); setResources([]); setActiveTab('about');
    } catch (err) {
      toast.error(err.response?.data?.msg || 'Could not leave');
    }
  };

  const handleDeleteGroup = async () => {
    if (!window.confirm('Are you ABSOLUTELY sure? This will delete all resources and messages. This cannot be undone.')) return;
    try {
      await api.delete(`/groups/${id}`);
      toast.success('Group deleted');
      navigate('/dashboard');
    } catch {
      toast.error('Could not delete group');
    }
  };

  const handleRemoveMember = async (userId) => {
    if (!window.confirm('Are you sure you want to remove this member?')) return;
    try {
      await api.post(`/groups/${id}/removeUser`, { userId });
      toast.success('Member removed');
      fetchGroup();
    } catch (err) {
      toast.error(err.response?.data?.msg || 'Could not remove member');
    }
  };

  const handleAcceptRequest = async (userId) => {
    try {
      await api.post(`/groups/${id}/acceptRequest`, { userId });
      toast.success('Request accepted');
      fetchGroup();
    } catch (err) {
      toast.error(err.response?.data?.msg || 'Could not accept');
    }
  };

  const handleRejectRequest = async (userId) => {
    try {
      await api.post(`/groups/${id}/rejectRequest`, { userId });
      toast.success('Request rejected');
      fetchGroup();
    } catch (err) {
      toast.error(err.response?.data?.msg || 'Could not reject');
    }
  };

  const initials = group.name[0].toUpperCase();
  const color = '#7c3aed';

  return (
    <div className="page" style={{ paddingBottom: 60 }}>
      {/* Header Cover */}
      <div style={{
        height: 240, position: 'relative',
        background: group.coverImage ? `url(${group.coverImage}) center/cover no-repeat` : `linear-gradient(135deg, ${color}33, ${color}11)`,
        borderBottom: '1px solid var(--border)'
      }}>
        {!group.coverImage && (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.1, fontSize: 140, fontWeight: 900 }}>
            {initials}
          </div>
        )}
      </div>

      <div className="container" style={{ position: 'relative', marginTop: -60 }}>
        {/* Info Card */}
        <div className="glass-card" style={{ padding: 24, display: 'flex', flexWrap: 'wrap', gap: 24, justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 24 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
              <h1 style={{ fontSize: '2rem', fontWeight: 800, lineHeight: 1.1 }}>{group.name}</h1>
              <span className={`badge ${group.type === 'private' ? 'badge-red' : 'badge-green'}`}>{group.type}</span>
            </div>
            {group.description && <p style={{ color: 'var(--text-secondary)', maxWidth: 600 }}>{group.description}</p>}
            
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 16, flexWrap: 'wrap', fontSize: '0.88rem' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)' }}>
                <FiUsers /> {group.members.length} member{group.members.length !== 1 ? 's' : ''}
              </span>
              {group.semester && (
                <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)' }}>
                  <span style={{ padding: '2px 8px', borderRadius: 4, background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)' }}>{group.semester}</span>
                </span>
              )}
              {group.tags.length > 0 && (
                <div style={{ display: 'flex', gap: 4 }}>
                  {group.tags.map(t => <span key={t} className="tag-chip">{t}</span>)}
                </div>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            {!isMember ? (
              group.isPending ? (
                <button className="btn" disabled style={{ background: 'rgba(255,255,255,0.1)', cursor: 'not-allowed' }}>Pending Approval</button>
              ) : (
                <button className="btn btn-primary" onClick={handleJoinClick}>Join Group</button>
              )
            ) : (
              isAdmin ? (
                <>
                  <button className="btn btn-ghost" onClick={() => navigate(`/groups/${id}/edit`)}>
                    <FiSettings /> Edit
                  </button>
                  <button className="btn btn-danger" onClick={handleDeleteGroup}>Delete</button>
                </>
              ) : (
                <button className="btn btn-ghost" onClick={handleLeave} style={{ color: '#f87171' }}>
                  <FiLogOut /> Leave
                </button>
              )
            )}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', alignItems: 'flex-start' }}>
          {/* Main Content */}
          <div style={{ flex: '1 1 600px', display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Tabs */}
            <div className="tabs" style={{ maxWidth: 400 }}>
              <div className={`tab ${activeTab === 'resources' ? 'active' : ''}`} onClick={() => setActiveTab('resources')}>
                <FiFileText /> Resources
              </div>
              <div className={`tab ${activeTab === 'chat' ? 'active' : ''}`} onClick={() => {
                if (!isMember) return toast.error('You must join to view chat');
                setActiveTab('chat');
              }}>
                <FiMessageSquare /> Chat
              </div>
              <div className={`tab ${activeTab === 'about' ? 'active' : ''}`} onClick={() => setActiveTab('about')}>
                <FiInfo /> About
              </div>
            </div>

            {/* Resources Tab */}
            {activeTab === 'resources' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {!isMember ? (
                  <div className="glass-card" style={{ padding: 40, textAlign: 'center' }}>
                    <FiLock size={40} style={{ color: 'var(--text-muted)', marginBottom: 16, opacity: 0.5 }} />
                    <h3 style={{ fontSize: '1.2rem', marginBottom: 8 }}>Members Only</h3>
                    <p style={{ color: 'var(--text-secondary)' }}>You must join the group to view its resources.</p>
                  </div>
                ) : (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h2 style={{ fontSize: '1.2rem', fontWeight: 600 }}>Shared Materials</h2>
                      <button className="btn btn-primary btn-sm" onClick={() => setShowAddResource(true)}>
                        <FiPlus /> Add Resource
                      </button>
                    </div>
                    {resources.length === 0 ? (
                      <div className="empty-state">No resources shared yet. Be the first!</div>
                    ) : (
                      resources.map(res => (
                        <div key={res._id}>
                          <ResourceCard 
                            resource={res} 
                            isAdmin={isAdmin} 
                            onLike={fetchResources} 
                            onPin={fetchResources} 
                            onDelete={fetchResources} 
                            onCommentOpen={(id) => setActiveCommentId(activeCommentId === id ? null : id)}
                          />
                          {activeCommentId === res._id && <CommentSection resourceId={res._id} />}
                        </div>
                      ))
                    )}
                  </>
                )}
              </div>
            )}

            {/* Chat Tab */}
            {activeTab === 'chat' && isMember && (
              <DiscussionChat groupId={group._id} />
            )}

            {/* About Tab */}
            {activeTab === 'about' && (
              <div className="glass-card" style={{ padding: 24 }}>
                <h3 style={{ fontSize: '1.1rem', marginBottom: 16 }}>Group Admin</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div className="avatar avatar-md">{group.admin.avatar ? <img src={group.admin.avatar} alt=""/> : group.admin.name[0]}</div>
                  <div>
                    <span style={{ fontWeight: 600, display: 'block' }}>{group.admin.name}</span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Creator</span>
                  </div>
                </div>

                {isAdmin && group.type === 'private' && (
                  <div style={{ marginTop: 24, padding: 16, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 12 }}>
                    <h4 style={{ color: '#f87171', fontSize: '0.9rem', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}><FiLock /> Private Group</h4>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 8 }}>This group is private. Users must request to join, and you can approve them in the sidebar.</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sidebar - Members */}
          <div style={{ flex: '1 1 300px', maxWidth: 400, display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Join Requests */}
            {isAdmin && group.joinRequests?.length > 0 && (
              <div className="glass-card" style={{ padding: 20, border: '1px solid rgba(239,68,68,0.3)' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8, color: '#f87171' }}>
                  <FiLock /> Pending Requests ({group.joinRequests.length})
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {group.joinRequests.map(r => (
                    <div key={r._id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px', background: 'rgba(255,255,255,0.02)', borderRadius: 8 }}>
                      <div className="avatar avatar-sm">{r.avatar ? <img src={r.avatar} alt=""/> : r.name[0]}</div>
                      <span style={{ fontSize: '0.95rem', fontWeight: 500, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.name}</span>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-primary btn-sm" style={{ padding: '2px 8px', fontSize: '0.7rem' }} onClick={() => handleAcceptRequest(r._id)}>Accept</button>
                        <button className="btn btn-ghost btn-sm" style={{ padding: '2px 8px', fontSize: '0.7rem', color: '#f87171' }} onClick={() => handleRejectRequest(r._id)}>Reject</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="glass-card" style={{ padding: 20 }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                <FiUsers /> Members ({group.members.length})
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxHeight: 400, overflowY: 'auto', paddingRight: 4 }}>
                {group.members.map(m => (
                  <div key={m._id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '6px 8px', borderRadius: 8, transition: 'background 0.2s' }}
                       onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
                       onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <div className="avatar avatar-sm">{m.avatar ? <img src={m.avatar} alt=""/> : m.name[0]}</div>
                    <span style={{ fontSize: '0.95rem', fontWeight: 500, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.name}</span>
                    {m._id === group.admin._id && <span className="badge badge-purple" style={{ fontSize: '0.6rem', padding: '2px 6px' }}>Admin</span>}
                    {isAdmin && m._id !== group.admin._id && (
                      <button 
                        className="btn btn-danger btn-sm" 
                        style={{ padding: '2px 6px', fontSize: '0.7rem' }}
                        onClick={() => handleRemoveMember(m._id)}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {showAddResource && <AddResourceModal groupId={group._id} onClose={() => setShowAddResource(false)} onAdded={fetchResources} />}
      {showJoinModal && <JoinGroupModal group={group} onClose={() => setShowJoinModal(false)} onRequested={fetchGroup} />}
    </div>
  );
};

export default GroupDetail;
