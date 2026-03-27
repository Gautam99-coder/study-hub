import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import GroupCard from '../components/GroupCard';
import { FiPlus, FiGrid, FiUsers, FiBook, FiArrowRight, FiBookOpen, FiDatabase } from 'react-icons/fi';

const SkeletonCard = () => (
  <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 18, overflow: 'hidden' }}>
    <div className="skeleton" style={{ height: 120, borderRadius: 0 }} />
    <div style={{ padding: 20 }}>
      <div className="skeleton-line" style={{ width: '70%', height: 16, marginBottom: 10 }} />
      <div className="skeleton-line" style={{ width: '100%' }} />
      <div className="skeleton-line" style={{ width: '85%' }} />
    </div>
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyGroups = async () => {
      try {
        const { data } = await api.get('/groups/my');
        setGroups(data);
      } catch (err) {
        console.error('Failed to load my groups');
      } finally {
        setLoading(false);
      }
    };
    fetchMyGroups();
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const firstName = user?.name?.split(' ')[0] || 'Student';

  return (
    <div className="page pb-20">
      <div className="container">

        {/* ── Hero Welcome Banner ── */}
        <div style={{
          marginTop: 28,
          marginBottom: 36,
          background: 'linear-gradient(135deg, rgba(124,58,237,0.12) 0%, rgba(37,99,235,0.08) 50%, rgba(6,182,212,0.05) 100%)',
          border: '1px solid rgba(124,58,237,0.2)',
          borderRadius: 24,
          padding: 'clamp(24px, 4vw, 40px)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          flexWrap: 'wrap', gap: 24,
          position: 'relative', overflow: 'hidden',
          animation: 'fadeInUp 0.45s ease',
        }}>
          {/* Background decoration */}
          <div style={{ position: 'absolute', top: -40, right: -40, width: 200, height: 200, background: 'radial-gradient(circle, rgba(124,58,237,0.12) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />
          <div className="float-anim" style={{ position: 'absolute', bottom: 12, right: 120, fontSize: 32, opacity: 0.15, pointerEvents: 'none' }}>📚</div>
          <div className="float-anim-delay" style={{ position: 'absolute', top: 14, right: 60, fontSize: 24, opacity: 0.12, pointerEvents: 'none' }}>✨</div>

          <div style={{ position: 'relative' }}>
            <p style={{ color: 'var(--accent-light)', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6, letterSpacing: '0.02em' }}>
              {greeting} 👋
            </p>
            <h1 style={{ fontFamily: "'Poppins', sans-serif", fontSize: 'clamp(1.5rem, 3vw, 2rem)', fontWeight: 800, letterSpacing: '-0.04em', marginBottom: 8 }}>
              Welcome back, <span className="gradient-text">{firstName}!</span>
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', maxWidth: 400 }}>
              Here's what's happening in your study groups today.
            </p>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', position: 'relative' }}>
            <Link to="/groups/create" className="btn btn-primary">
              <FiPlus /> Create Group
            </Link>
            <Link to="/groups" className="btn btn-ghost">
              <FiUsers size={15} /> Browse All
            </Link>
          </div>
        </div>

        {/* ── Quick Stats ── */}
        <div className="grid-3" style={{ marginBottom: 36, animation: 'fadeInUp 0.45s ease 0.05s both' }}>
          {[
            { icon: <FiGrid size={20} />, label: 'My Groups', value: groups.length, color: '#a78bfa', bg: 'rgba(124,58,237,0.1)' },
            { icon: <FiBookOpen size={20} />, label: 'Studying', value: user?.streamCategory || 'All Streams', color: '#60a5fa', bg: 'rgba(37,99,235,0.1)', isText: true },
            { icon: <FiDatabase size={20} />, label: 'Semester', value: user?.semester || 'Not set', color: '#34d399', bg: 'rgba(16,185,129,0.1)', isText: true },
          ].map(s => (
            <div key={s.label} className="stat-card">
              <div style={{ width: 48, height: 48, borderRadius: 14, background: s.bg, color: s.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                {s.icon}
              </div>
              <div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 4 }}>{s.label}</div>
                <div style={{ fontSize: s.isText ? '0.95rem' : '1.6rem', fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--text-primary)' }}>{s.value}</div>
              </div>
            </div>
          ))}
        </div>

        {/* ── My Groups ── */}
        <section style={{ animation: 'fadeInUp 0.5s ease 0.1s both' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 22, paddingBottom: 14, borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ padding: 8, background: 'rgba(37,99,235,0.1)', color: '#60a5fa', borderRadius: 10, display: 'flex' }}>
              <FiGrid size={18} />
            </div>
            <h2 style={{ fontSize: '1.3rem', fontWeight: 700, letterSpacing: '-0.02em' }}>My Groups</h2>
            {!loading && (
              <span className="badge badge-gray" style={{ marginLeft: 'auto' }}>
                {groups.length} {groups.length === 1 ? 'group' : 'groups'}
              </span>
            )}
          </div>

          {loading ? (
            <div className="grid-2">
              {[1,2].map(i => <SkeletonCard key={i} />)}
            </div>
          ) : groups.length > 0 ? (
            <div className="grid-2">
              {groups.map(g => <GroupCard key={g._id} group={g} />)}
            </div>
          ) : (
            <div style={{
              padding: 'clamp(40px, 8vw, 70px) 40px',
              textAlign: 'center',
              background: 'rgba(255,255,255,0.02)',
              border: '1px dashed rgba(255,255,255,0.08)',
              borderRadius: 20,
            }}>
              <div style={{ fontSize: 52, marginBottom: 16 }}>🎓</div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 8 }}>No groups yet</h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 28, maxWidth: 380, margin: '0 auto 28px' }}>
                You haven't joined any study groups yet. Create your own or browse existing ones to get started.
              </p>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
                <Link to="/groups" className="btn btn-ghost"><FiUsers size={14} /> Browse Groups</Link>
                <Link to="/groups/create" className="btn btn-primary"><FiPlus /> Create Group</Link>
              </div>
            </div>
          )}
        </section>

        {/* Quick Actions */}
        {!loading && groups.length > 0 && (
          <section style={{ marginTop: 40, animation: 'fadeInUp 0.5s ease 0.15s both' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 16, color: 'var(--text-secondary)' }}>Quick Actions</h2>
            <div className="grid-4">
              {[
                { to: '/groups/create', icon: '➕', label: 'Create Group', color: '#a78bfa', bg: 'rgba(124,58,237,0.1)' },
                { to: '/groups', icon: '🔍', label: 'Discover Groups', color: '#60a5fa', bg: 'rgba(37,99,235,0.1)' },
                { to: '/profile', icon: '👤', label: 'Edit Profile', color: '#34d399', bg: 'rgba(16,185,129,0.1)' },
                { to: '/', icon: '📚', label: 'Browse Resources', color: '#fb923c', bg: 'rgba(249,115,22,0.1)' },
              ].map(a => (
                <Link key={a.to} to={a.to} style={{ textDecoration: 'none' }}>
                  <div style={{
                    background: a.bg, border: `1px solid ${a.color}22`,
                    borderRadius: 16, padding: '18px 20px',
                    display: 'flex', alignItems: 'center', gap: 12,
                    transition: 'all 0.2s', cursor: 'pointer',
                  }}
                    onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.borderColor = `${a.color}55`; }}
                    onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.borderColor = `${a.color}22`; }}
                  >
                    <span style={{ fontSize: 22 }}>{a.icon}</span>
                    <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>{a.label}</span>
                    <FiArrowRight size={14} style={{ marginLeft: 'auto', color: a.color, opacity: 0.7 }} />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
