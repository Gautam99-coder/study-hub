import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiLogOut, FiUsers, FiLayers, FiMessageSquare, FiShield } from 'react-icons/fi';

const AdminNavbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navLinks = [
    { to: '/admin', label: 'Overview & Users', icon: <FiUsers /> },
    { to: '/admin/categories', label: 'Categories', icon: <FiLayers /> },
    { to: '/admin/messages', label: 'Inbox', icon: <FiMessageSquare /> },
  ];

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 100,
      background: 'rgba(10,10,15,0.95)',
      borderBottom: '1px solid rgba(124,58,237,0.3)',
      boxShadow: '0 4px 20px rgba(124,58,237,0.15)',
    }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 60 }}>
        <Link to="/admin" style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#a78bfa', fontWeight: 700 }}>
          <FiShield size={20} />
          <span>Admin<span style={{ color: 'white' }}>Portal</span></span>
        </Link>

        <div style={{ display: 'flex', gap: 8 }}>
          {navLinks.map(({ to, label, icon }) => (
            <NavLink key={to} to={to} end={to === '/admin'}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '6px 14px', borderRadius: 8,
                fontSize: '0.88rem', fontWeight: 600,
                color: isActive ? 'white' : 'var(--text-secondary)',
                background: isActive ? 'rgba(124,58,237,0.2)' : 'transparent',
                transition: 'all 0.2s',
              })}>
              {icon} {label}
            </NavLink>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{user?.name}</span>
          <button onClick={handleLogout} className="btn-icon btn-ghost" style={{ color: '#f87171' }} title="Logout">
            <FiLogOut />
          </button>
        </div>
      </div>
    </nav>
  );
};
export default AdminNavbar;
