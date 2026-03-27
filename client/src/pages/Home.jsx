import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import ResourceCard from '../components/ResourceCard';
import GroupCard from '../components/GroupCard';
import { FiArrowRight, FiActivity, FiUsers } from 'react-icons/fi';

const Home = () => {
  const { user } = useAuth();
  const [resources, setResources] = useState([]);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);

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
      {/* Hero */}
      <div style={{
        position: 'relative', overflow: 'hidden',
        padding: '80px 20px', textAlign: 'center',
        borderBottom: '1px solid var(--border)',
        background: 'radial-gradient(circle at top, rgba(124,58,237,0.1) 0%, transparent 70%)'
      }}>
        <h1 style={{ fontSize: 'clamp(2.5rem, 6vw, 4rem)', fontWeight: 800, lineHeight: 1.1, letterSpacing: '-0.04em', margin: '0 auto', maxWidth: 800 }}>
          Study Together,
          <br />
          <span className="gradient-text">Learn Faster.</span>
        </h1>
        <p style={{
          color: 'var(--text-secondary)', fontSize: '1.1rem', maxWidth: 600,
          margin: '24px auto 32px', lineHeight: 1.6
        }}>
          Join study groups, share valuable resources, and collaborate with your peers in real-time.
        </p>
        <div style={{ display: 'flex', gap: 16, justifyContent: 'center' }}>
          {user ? (
            <Link to="/dashboard" className="btn btn-primary" style={{ padding: '12px 28px', fontSize: '1rem' }}>
              Go to Dashboard <FiArrowRight />
            </Link>
          ) : (
            <Link to="/register" className="btn btn-primary" style={{ padding: '12px 28px', fontSize: '1rem' }}>
              Get Started for Free <FiArrowRight />
            </Link>
          )}
          <Link to="/groups" className="btn btn-ghost" style={{ padding: '12px 28px', fontSize: '1rem' }}>
            Browse Groups
          </Link>
        </div>
      </div>

      <div className="container" style={{ marginTop: 60 }}>
        {loading ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 60 }}>

            {/* Public Resources Feed */}
            <section>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 24 }}>
                <div>
                  <h2 style={{ fontSize: '1.6rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 10 }}>
                    <FiActivity className="gradient-text" /> Recent Public Resources
                  </h2>
                  <p style={{ color: 'var(--text-secondary)', marginTop: 4 }}>The latest learning materials shared by the community.</p>
                </div>
              </div>
              
              <div className="grid-3">
                {resources.map(res => (
                  <ResourceCard key={res._id} resource={res} />
                ))}
              </div>
              {resources.length === 0 && <div className="empty-state">No public resources found.</div>}
            </section>

            {/* Discover Groups */}
            <section>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 24 }}>
                <div>
                  <h2 style={{ fontSize: '1.6rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 10 }}>
                    <FiUsers className="gradient-text" /> Discover Groups
                  </h2>
                  <p style={{ color: 'var(--text-secondary)', marginTop: 4 }}>Find a study group that matches your courses.</p>
                </div>
                <Link to="/groups" className="btn btn-ghost btn-sm">See All</Link>
              </div>

              <div className="grid-2">
                {groups.map(grp => (
                  <GroupCard key={grp._id} group={grp} />
                ))}
              </div>
              {groups.length === 0 && <div className="empty-state">No public groups found.</div>}
            </section>

          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
