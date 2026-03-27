import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  FiBook, FiHome, FiUsers, FiGrid, FiUser,
  FiLogOut, FiLogIn, FiUserPlus, FiChevronDown, FiMenu, FiX, FiShield
} from 'react-icons/fi';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setDropdownOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    navigate('/');
  };

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : '?';

  const navLinks = [
    { to: '/', label: 'Home', icon: <FiHome size={15} /> },
    { to: '/groups', label: 'Groups', icon: <FiUsers size={15} /> },
    ...(user ? [{ to: '/dashboard', label: 'Dashboard', icon: <FiGrid size={15} /> }] : []),
    ...(user?.role === 'admin' ? [{ to: '/admin', label: 'Admin', icon: <FiShield size={15} /> }] : []),
  ];

  return (
    <>
      <nav
        className="navbar"
        style={{
          boxShadow: scrolled ? '0 4px 32px rgba(0,0,0,0.6)' : '0 2px 20px rgba(0,0,0,0.3)',
          background: scrolled ? 'rgba(7,7,15,0.97)' : 'rgba(7,7,15,0.88)',
        }}
      >
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>

          {/* Logo */}
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 11, flexShrink: 0 }}>
            <div style={{
              width: 38, height: 38,
              background: 'linear-gradient(135deg, #7c3aed, #2563eb)',
              borderRadius: 11,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 20px rgba(124,58,237,0.45)',
              position: 'relative', overflow: 'hidden',
            }}>
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(255,255,255,0.15), transparent)', borderRadius: 'inherit' }} />
              <FiBook style={{ color: 'white', fontSize: 18, position: 'relative' }} />
            </div>
            <span style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 800, fontSize: '1.12rem', letterSpacing: '-0.03em' }}>
              Study<span className="gradient-text">Hub</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="desktop-nav" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            {navLinks.map(({ to, label, icon }) => (
              <NavLink key={to} to={to}
                end={to === '/'}
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                {icon} {label}
              </NavLink>
            ))}
          </div>

          {/* Right section */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {user ? (
              <div style={{ position: 'relative' }} ref={dropdownRef}>
                <button
                  onClick={() => setDropdownOpen(v => !v)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 9,
                    padding: '6px 12px 6px 6px',
                    borderRadius: 12,
                    background: dropdownOpen ? 'rgba(124,58,237,0.15)' : 'rgba(255,255,255,0.05)',
                    border: `1px solid ${dropdownOpen ? 'rgba(124,58,237,0.35)' : 'rgba(255,255,255,0.09)'}`,
                    color: 'var(--text-primary)', cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                >
                  <div className="avatar avatar-sm" style={{ background: 'linear-gradient(135deg, #7c3aed, #2563eb)', fontSize: '0.65rem', boxShadow: '0 2px 8px rgba(124,58,237,0.4)' }}>
                    {user.avatar
                      ? <img src={user.avatar} alt="avatar" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                      : initials}
                  </div>
                  <span style={{ fontSize: '0.87rem', fontWeight: 600, maxWidth: 100, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {user.name}
                  </span>
                  <FiChevronDown style={{ fontSize: 13, opacity: 0.6, transform: dropdownOpen ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform 0.25s' }} />
                </button>

                {dropdownOpen && (
                  <div style={{
                    position: 'absolute', right: 0, top: 'calc(100% + 10px)',
                    background: '#10101e',
                    border: '1px solid rgba(124,58,237,0.2)',
                    borderRadius: 16, padding: 6,
                    minWidth: 190,
                    boxShadow: '0 12px 40px rgba(0,0,0,0.6), 0 0 30px rgba(124,58,237,0.1)',
                    animation: 'slideDown 0.2s ease',
                    zIndex: 300,
                  }}>
                    <div style={{ padding: '10px 14px', borderBottom: '1px solid rgba(255,255,255,0.06)', marginBottom: 4 }}>
                      <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 2 }}>{user.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.email}</div>
                    </div>
                    {[
                      { to: '/profile', icon: <FiUser size={14} />, label: 'My Profile' },
                    ].map(item => (
                      <Link key={item.to} to={item.to} onClick={() => setDropdownOpen(false)}
                        style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', borderRadius: 10, color: 'var(--text-primary)', fontSize: '0.88rem', transition: 'background 0.15s' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      >
                        <span style={{ opacity: 0.7 }}>{item.icon}</span> {item.label}
                      </Link>
                    ))}
                    <div style={{ height: 1, background: 'rgba(255,255,255,0.07)', margin: '4px 0' }} />
                    <button onClick={handleLogout}
                      style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', borderRadius: 10, color: '#f87171', fontSize: '0.88rem', width: '100%', transition: 'background 0.15s' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.08)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      <FiLogOut size={14} style={{ opacity: 0.7 }} /> Log out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ display: 'flex', gap: 8 }} className="desktop-nav">
                <Link to="/login" className="btn btn-ghost btn-sm"><FiLogIn size={14} /> Login</Link>
                <Link to="/register" className="btn btn-primary btn-sm"><FiUserPlus size={14} /> Sign Up</Link>
              </div>
            )}

            {/* Mobile hamburger */}
            <button
              id="mobile-menu-btn"
              className="btn-icon btn-ghost"
              onClick={() => setMobileOpen(v => !v)}
              style={{ display: 'none' }}
            >
              {mobileOpen ? <FiX size={20} /> : <FiMenu size={20} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="mobile-drawer" style={{ display: 'flex' }}>
          {navLinks.map(({ to, label, icon }) => (
            <NavLink key={to} to={to} end={to === '/'}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              style={{ width: '100%', justifyContent: 'flex-start' }}
            >
              {icon} {label}
            </NavLink>
          ))}
          <div style={{ height: 1, background: 'var(--border)', margin: '8px 0' }} />
          {user ? (
            <>
              <Link to="/profile" className="nav-link" style={{ width: '100%', justifyContent: 'flex-start' }}>
                <FiUser size={15} /> Profile
              </Link>
              <button onClick={handleLogout} className="nav-link" style={{ width: '100%', justifyContent: 'flex-start', color: '#f87171' }}>
                <FiLogOut size={15} /> Log out
              </button>
            </>
          ) : (
            <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
              <Link to="/login" className="btn btn-ghost btn-sm" style={{ flex: 1, justifyContent: 'center' }}><FiLogIn size={14} /> Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm" style={{ flex: 1, justifyContent: 'center' }}><FiUserPlus size={14} /> Sign Up</Link>
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default Navbar;
