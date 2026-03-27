import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import GroupCard from '../components/GroupCard';
import { FiPlus, FiGrid, FiUsers } from 'react-icons/fi';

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

  return (
    <div className="page">
      <div className="container">
        <header className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 20 }}>
          <div>
            <h1 className="page-title">Welcome back, {user?.name?.split(' ')[0] || 'Student'} 👋</h1>
            <p className="page-subtitle">Here's what's happening in your study groups today.</p>
          </div>
          <Link to="/groups/create" className="btn btn-primary">
            <FiPlus /> Create Group
          </Link>
        </header>

        <section style={{ marginTop: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24, paddingBottom: 16, borderBottom: '1px solid var(--border)' }}>
            <div style={{ padding: 8, background: 'rgba(37,99,235,0.1)', color: '#60a5fa', borderRadius: 8 }}>
              <FiGrid size={20} />
            </div>
            <h2 style={{ fontSize: '1.3rem', fontWeight: 600 }}>My Groups</h2>
            <span className="badge badge-gray" style={{ marginLeft: 'auto' }}>
              {groups.length} total
            </span>
          </div>

          {loading ? (
             <div className="loading-center"><div className="spinner" /></div>
          ) : groups.length > 0 ? (
            <div className="grid-2">
              {groups.map(g => <GroupCard key={g._id} group={g} />)}
            </div>
          ) : (
            <div className="glass-card" style={{ padding: 60, textAlign: 'center', borderStyle: 'dashed' }}>
              <div style={{ width: 64, height: 64, background: 'rgba(124,58,237,0.1)', color: 'var(--accent-light)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: 28 }}>
                <FiUsers />
              </div>
              <h3 style={{ fontSize: '1.2rem', marginBottom: 8, fontWeight: 600 }}>No groups yet</h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 24, maxWidth: 400, margin: '0 auto 24px' }}>
                You haven't joined any study groups. Create your own or browse existing groups to get started.
              </p>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
                <Link to="/groups" className="btn btn-ghost">Browse Groups</Link>
                <Link to="/groups/create" className="btn btn-primary"><FiPlus /> Create One</Link>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
