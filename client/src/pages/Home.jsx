import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import ResourceCard from '../components/ResourceCard';
import GroupCard from '../components/GroupCard';
import CommentSection from '../components/CommentSection';
import { FiArrowRight, FiActivity, FiUsers, FiBook, FiDatabase, FiZap } from 'react-icons/fi';
import bg1 from '../assets/bg1.png';
import bg2 from '../assets/bg2.png';
import bg3 from '../assets/bg3.png';

const SkeletonCard = () => (
  <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 18, overflow: 'hidden' }}>
    <div className="skeleton" style={{ height: 120, borderRadius: 0 }} />
    <div style={{ padding: 18 }}>
      <div className="skeleton-line" style={{ width: '70%', height: 16 }} />
      <div className="skeleton-line" style={{ width: '100%' }} />
      <div className="skeleton-line" style={{ width: '85%' }} />
    </div>
  </div>
);

const SectionHeader = ({ icon, title, subtitle, link, linkLabel }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 24, paddingBottom: 16, borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
        <div style={{ padding: 8, background: 'rgba(124,58,237,0.12)', color: 'var(--accent-light)', borderRadius: 10, display: 'flex' }}>
          {icon}
        </div>
        <h2 style={{ fontSize: '1.45rem', fontWeight: 700, letterSpacing: '-0.02em' }}>{title}</h2>
      </div>
      {subtitle && <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginLeft: 46 }}>{subtitle}</p>}
    </div>
    {link && (
      <Link to={link} className="btn btn-ghost btn-sm" style={{ gap: 6 }}>
        {linkLabel} <FiArrowRight size={13} />
      </Link>
    )}
  </div>
);

const Home = () => {
  const { user } = useAuth();
  const [resources, setResources] = useState([]);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCommentId, setActiveCommentId] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resParams, grpParams] = await Promise.all([
          api.get('/resources?limit=6'),
          api.get('/groups?limit=4'),
        ]);
        setResources(resParams.data);
        setGroups(grpParams.data);
      } catch (err) {
        console.error('Failed to load home data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="page pb-20">
      {/* ── Hero ── */}
      <div style={{
        position: 'relative', overflow: 'hidden',
        padding: 'clamp(60px, 10vw, 100px) 20px',
        textAlign: 'center',
        background: `
          radial-gradient(ellipse at top center, rgba(124,58,237,0.14) 0%, transparent 55%),
          radial-gradient(ellipse at bottom right, rgba(37,99,235,0.07) 0%, transparent 60%)
        `,
        borderBottom: '1px solid rgba(255,255,255,0.05)',
      }}>

        {/* Decorative background images */}
        <img src={bg1} alt="" className="float-anim" style={{ position: 'absolute', top: '5%', left: '-2%', width: '15%', minWidth: '120px', maxWidth: '200px', opacity: 0.5, pointerEvents: 'none', zIndex: 0 }} />
        <img src={bg2} alt="" className="float-anim-delay" style={{ position: 'absolute', top: '10%', right: '-2%', width: '18%', minWidth: '140px', maxWidth: '220px', opacity: 0.5, pointerEvents: 'none', zIndex: 0 }} />
        <img src={bg3} alt="" className="float-anim-delay2" style={{ position: 'absolute', bottom: '-20%', left: 0, right: 0, margin: '0 auto', width: '22%', minWidth: '160px', maxWidth: '300px', opacity: 0.25, pointerEvents: 'none', zIndex: 0 }} />

        {/* Content wrapper to keep text above images */}
        <div style={{ position: 'relative', zIndex: 1 }}>

        {/* Decorative floating blobs */}
        <div className="float-anim" style={{ position: 'absolute', top: '15%', left: '8%', fontSize: 48, opacity: 0.12, filter: 'blur(1px)' }}>📚</div>
        <div className="float-anim-delay" style={{ position: 'absolute', top: '20%', right: '10%', fontSize: 40, opacity: 0.1, filter: 'blur(1px)' }}>🎓</div>
        <div className="float-anim-delay2" style={{ position: 'absolute', bottom: '20%', left: '12%', fontSize: 36, opacity: 0.09, filter: 'blur(1px)' }}>💡</div>
        <div className="float-anim" style={{ position: 'absolute', bottom: '15%', right: '8%', fontSize: 44, opacity: 0.11, filter: 'blur(1px)', animationDelay: '3s' }}>🤝</div>

        {/* Pill badge */}
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.25)', borderRadius: 99, padding: '5px 14px', fontSize: '0.78rem', fontWeight: 700, color: 'var(--accent-light)', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 24, animation: 'fadeInUp 0.4s ease' }}>
          <FiZap size={12} /> Free for all students
        </div>

        <h1 className="hero-title" style={{ margin: '0 auto', maxWidth: 800, animation: 'fadeInUp 0.5s ease 0.05s both' }}>
          Study Together,<br />
          <span className="gradient-text">Learn Faster.</span>
        </h1>

        <p style={{ color: 'var(--text-secondary)', fontSize: 'clamp(0.95rem, 2vw, 1.12rem)', maxWidth: 550, margin: '24px auto 36px', lineHeight: 1.7, animation: 'fadeInUp 0.5s ease 0.1s both' }}>
          Join peer groups, share resources, and collaborate with classmates in real-time. Your academic community starts here.
        </p>

        <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap', animation: 'fadeInUp 0.5s ease 0.15s both' }}>
          {user ? (
            <Link to="/dashboard" className="btn btn-primary btn-lg">
              My Dashboard <FiArrowRight />
            </Link>
          ) : (
            <Link to="/register" className="btn btn-primary btn-lg">
              Get Started Free <FiArrowRight />
            </Link>
          )}
          <Link to="/groups" className="btn btn-ghost btn-lg">
            <FiUsers /> Browse Groups
          </Link>
        </div>

        </div>
      </div>

      {/* ── Content ── */}
      <div className="container" style={{ marginTop: 64 }}>
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 60 }}>
            <div>
              <div className="skeleton-line" style={{ width: 200, height: 20, marginBottom: 8 }} />
              <div className="skeleton-line" style={{ width: 320, marginBottom: 24 }} />
              <div className="grid-3">{[1, 2, 3].map(i => <SkeletonCard key={i} />)}</div>
            </div>
            <div>
              <div className="skeleton-line" style={{ width: 200, height: 20, marginBottom: 8 }} />
              <div className="skeleton-line" style={{ width: 320, marginBottom: 24 }} />
              <div className="grid-2">{[1, 2].map(i => <SkeletonCard key={i} />)}</div>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 64 }}>

            {/* Resources */}
            <section style={{ animation: 'fadeInUp 0.5s ease' }}>
              <SectionHeader
                icon={<FiActivity size={18} />}
                title="Recent Public Resources"
                subtitle="Latest learning materials shared by the community"
              />
              <div className="grid-3">
                {resources.map(res => (
                  <div key={res._id}>
                    <ResourceCard
                      resource={res}
                      hideDelete={user?.role !== 'admin'}
                      isAdmin={user?.role === 'admin'}
                      onCommentOpen={(id) => setActiveCommentId(activeCommentId === id ? null : id)}
                    />
                    {activeCommentId === res._id && <CommentSection resourceId={res._id} />}
                  </div>
                ))}
              </div>
              {resources.length === 0 && (
                <div className="empty-state">
                  <div style={{ fontSize: 48, marginBottom: 16 }}>📭</div>
                  <h3 style={{ marginBottom: 8, color: 'var(--text-secondary)' }}>No resources yet</h3>
                  <p>Be the first to share a learning resource!</p>
                </div>
              )}
            </section>

            {/* Groups */}
            <section style={{ animation: 'fadeInUp 0.5s ease 0.1s both' }}>
              <SectionHeader
                icon={<FiUsers size={18} />}
                title="Discover Study Groups"
                subtitle="Find groups matching your courses and interests"
                link="/groups"
                linkLabel="See All Groups"
              />
              <div className="grid-2">
                {groups.map(grp => <GroupCard key={grp._id} group={grp} />)}
              </div>
              {groups.length === 0 && (
                <div className="empty-state">
                  <div style={{ fontSize: 48, marginBottom: 16 }}>👥</div>
                  <h3 style={{ marginBottom: 8, color: 'var(--text-secondary)' }}>No groups yet</h3>
                  <p>Create the first study group and invite your classmates!</p>
                </div>
              )}
            </section>

          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
