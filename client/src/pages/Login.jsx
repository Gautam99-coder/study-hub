import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiMail, FiLock, FiArrowRight, FiBook, FiUsers, FiDatabase } from 'react-icons/fi';
import toast from 'react-hot-toast';

const IllustrationPanel = () => (
  <div className="auth-illustration">
    <div style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: 440 }}>
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 56 }}>
        <div style={{ width: 42, height: 42, background: 'linear-gradient(135deg, #7c3aed, #2563eb)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 20px rgba(124,58,237,0.5)' }}>
          <FiBook style={{ color: 'white', fontSize: 20 }} />
        </div>
        <span style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 800, fontSize: '1.3rem', letterSpacing: '-0.03em' }}>
          Study<span className="gradient-text">Hub</span>
        </span>
      </div>

      {/* Main illustration — emoji art study scene */}
      <div style={{ textAlign: 'center', marginBottom: 48 }}>
        {/* Floating cards */}
        <div style={{ position: 'relative', height: 240 }}>
          <div className="float-anim" style={{ position: 'absolute', top: 0, left: '5%', background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.25)', borderRadius: 16, padding: '16px 20px', backdropFilter: 'blur(12px)' }}>
            <div style={{ fontSize: 28, marginBottom: 8 }}>📚</div>
            <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)' }}>Study Groups</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: 2 }}>Join & collaborate</div>
          </div>
          <div className="float-anim-delay" style={{ position: 'absolute', top: 20, right: '5%', background: 'rgba(37,99,235,0.12)', border: '1px solid rgba(37,99,235,0.25)', borderRadius: 16, padding: '16px 20px', backdropFilter: 'blur(12px)' }}>
            <div style={{ fontSize: 28, marginBottom: 8 }}>📝</div>
            <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)' }}>Resources</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: 2 }}>Share notes & PDFs</div>
          </div>
          <div className="float-anim-delay2" style={{ position: 'absolute', bottom: 10, left: '50%', transform: 'translateX(-50%)', background: 'rgba(6,182,212,0.1)', border: '1px solid rgba(6,182,212,0.2)', borderRadius: 16, padding: '16px 20px', backdropFilter: 'blur(12px)', whiteSpace: 'nowrap' }}>
            <div style={{ fontSize: 28, marginBottom: 8 }}>💬</div>
            <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)' }}>Live Discussions</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: 2 }}>Real-time chat</div>
          </div>
        </div>
      </div>

      <h2 style={{ fontFamily: "'Poppins', sans-serif", fontSize: '1.9rem', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.2, marginBottom: 16 }}>
        Learn better,<br /><span className="gradient-text">together.</span>
      </h2>
      <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, fontSize: '0.95rem', marginBottom: 36 }}>
        Join thousands of students sharing resources, forming study groups, and acing their exams together.
      </p>

      {/* Stats row */}
      <div style={{ display: 'flex', gap: 20 }}>
        {[
          { icon: <FiUsers size={16} />, num: '2K+', label: 'Students' },
          { icon: <FiBook size={16} />, num: '500+', label: 'Groups' },
          { icon: <FiDatabase size={16} />, num: '10K+', label: 'Resources' },
        ].map(s => (
          <div key={s.label} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, padding: '12px 16px', flex: 1 }}>
            <div style={{ color: 'var(--accent-light)', marginBottom: 4 }}>{s.icon}</div>
            <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>{s.num}</div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const Login = () => {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors]     = useState({});
  const [loading, setLoading]   = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!email.trim()) newErrors.email = 'Email address is required';
    if (!password) newErrors.password = 'Password is required';
    if (Object.keys(newErrors).length > 0) { setErrors(newErrors); return; }
    setErrors({});
    setLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.msg || 'Login failed');
    } finally { setLoading(false); }
  };

  const inputIcon = (icon) => ({ position: 'absolute', top: '50%', transform: 'translateY(-50%)', left: 14, color: 'var(--text-muted)', pointerEvents: 'none' });

  return (
    <div className="auth-layout" style={{ minHeight: '100vh' }}>
      <IllustrationPanel />

      <div className="auth-form-panel">
        <div style={{ width: '100%', maxWidth: 400, animation: 'fadeInUp 0.5s ease' }}>
          <div style={{ marginBottom: 36 }}>
            <div style={{ display: 'inline-block', background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.25)', borderRadius: 99, padding: '4px 14px', fontSize: '0.78rem', fontWeight: 700, color: 'var(--accent-light)', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 16 }}>
              Welcome back 👋
            </div>
            <h1 style={{ fontFamily: "'Poppins', sans-serif", fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.04em', marginBottom: 8 }}>Sign in to<br /><span className="gradient-text">StudyHub</span></h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.93rem' }}>Continue your learning journey</p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }} noValidate>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div style={{ position: 'relative' }}>
                <FiMail style={inputIcon()} />
                <input type="email" className="input-field" placeholder="you@example.com"
                  style={{ paddingLeft: 42, borderColor: errors.email ? '#ef4444' : '' }}
                  value={email} onChange={e => { setEmail(e.target.value); setErrors(err => ({...err, email: ''})); }} />
              </div>
              {errors.email && <div style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: 2, display: 'flex', alignItems: 'center', gap: 4 }}>⚠ {errors.email}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <FiLock style={inputIcon()} />
                <input type="password" className="input-field" placeholder="••••••••"
                  style={{ paddingLeft: 42, borderColor: errors.password ? '#ef4444' : '' }}
                  value={password} onChange={e => { setPassword(e.target.value); setErrors(err => ({...err, password: ''})); }} />
              </div>
              {errors.password && <div style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: 2, display: 'flex', alignItems: 'center', gap: 4 }}>⚠ {errors.password}</div>}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: -6 }}>
              <Link to="/forgot-password" style={{ color: 'var(--accent-light)', fontSize: '0.84rem', fontWeight: 600 }}>
                Forgot password?
              </Link>
            </div>

            <button type="submit" className="btn btn-primary btn-lg" style={{ justifyContent: 'center', width: '100%', marginTop: 4 }} disabled={loading}>
              {loading ? <div className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }} /> : <><span>Sign In</span> <FiArrowRight /></>}
            </button>
          </form>

          <div style={{ position: 'relative', margin: '24px 0', textAlign: 'center' }}>
            <div style={{ height: 1, background: 'var(--border)', position: 'absolute', inset: 0, top: '50%' }} />
            <span style={{ position: 'relative', background: 'var(--bg-primary)', padding: '0 12px', color: 'var(--text-muted)', fontSize: '0.82rem' }}>or</span>
          </div>

          <p style={{ textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Don't have an account?{' '}
            <Link to="/register" style={{ color: 'var(--accent-light)', fontWeight: 700 }}>
              Create one <FiArrowRight style={{ verticalAlign: -2 }} />
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
