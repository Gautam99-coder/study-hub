import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiMail, FiLock, FiUser, FiArrowRight, FiBook, FiUsers, FiDatabase } from 'react-icons/fi';
import toast from 'react-hot-toast';

const IllustrationPanel = () => (
  <div className="auth-illustration">
    <div style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: 440 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 56 }}>
        <div style={{ width: 42, height: 42, background: 'linear-gradient(135deg, #7c3aed, #2563eb)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 20px rgba(124,58,237,0.5)' }}>
          <FiBook style={{ color: 'white', fontSize: 20 }} />
        </div>
        <span style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 800, fontSize: '1.3rem', letterSpacing: '-0.03em' }}>
          Study<span className="gradient-text">Hub</span>
        </span>
      </div>

      <div style={{ position: 'relative', height: 240, marginBottom: 48 }}>
        <div className="float-anim" style={{ position: 'absolute', top: 0, left: '5%', background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.25)', borderRadius: 16, padding: '16px 20px', backdropFilter: 'blur(12px)' }}>
          <div style={{ fontSize: 28, marginBottom: 8 }}>🎓</div>
          <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)' }}>Ace Exams</div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: 2 }}>Study smarter</div>
        </div>
        <div className="float-anim-delay" style={{ position: 'absolute', top: 20, right: '5%', background: 'rgba(37,99,235,0.12)', border: '1px solid rgba(37,99,235,0.25)', borderRadius: 16, padding: '16px 20px', backdropFilter: 'blur(12px)' }}>
          <div style={{ fontSize: 28, marginBottom: 8 }}>📖</div>
          <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)' }}>Share Notes</div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: 2 }}>PDF, links & more</div>
        </div>
        <div className="float-anim-delay2" style={{ position: 'absolute', bottom: 10, left: '50%', transform: 'translateX(-50%)', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 16, padding: '16px 20px', backdropFilter: 'blur(12px)', whiteSpace: 'nowrap' }}>
          <div style={{ fontSize: 28, marginBottom: 8 }}>🤝</div>
          <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)' }}>Collaborate</div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: 2 }}>Grow together</div>
        </div>
      </div>

      <h2 style={{ fontFamily: "'Poppins', sans-serif", fontSize: '1.9rem', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.2, marginBottom: 16 }}>
        Your academic<br /><span className="gradient-text">community awaits.</span>
      </h2>
      <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, fontSize: '0.95rem', marginBottom: 36 }}>
        Connect with peers, share resources, and achieve more together. Free to join.
      </p>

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

const Register = () => {
  const [name, setName]         = useState('');
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors]     = useState({});
  const [loading, setLoading]   = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!name.trim()) newErrors.name = 'Full Name is required';
    if (!email.trim()) newErrors.email = 'Email address is required';
    if (!password) newErrors.password = 'Password is required';
    else if (password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    if (Object.keys(newErrors).length > 0) { setErrors(newErrors); return; }
    setErrors({});
    setLoading(true);
    try {
      await register(name, email, password);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.msg || 'Registration failed');
    } finally { setLoading(false); }
  };

  const inputIcon = () => ({ position: 'absolute', top: '50%', transform: 'translateY(-50%)', left: 14, color: 'var(--text-muted)', pointerEvents: 'none' });

  return (
    <div className="auth-layout" style={{ minHeight: '100vh' }}>
      <IllustrationPanel />

      <div className="auth-form-panel">
        <div style={{ width: '100%', maxWidth: 400, animation: 'fadeInUp 0.5s ease' }}>
          <div style={{ marginBottom: 32 }}>
            <div style={{ display: 'inline-block', background: 'rgba(52,211,153,0.1)', border: '1px solid rgba(52,211,153,0.25)', borderRadius: 99, padding: '4px 14px', fontSize: '0.78rem', fontWeight: 700, color: '#34d399', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 16 }}>
              Free to join ✨
            </div>
            <h1 style={{ fontFamily: "'Poppins', sans-serif", fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.04em', marginBottom: 8 }}>Join<br /><span className="gradient-text">StudyHub</span></h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.93rem' }}>Create your account and start learning</p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }} noValidate>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <div style={{ position: 'relative' }}>
                <FiUser style={inputIcon()} />
                <input className="input-field" placeholder="John Doe"
                  style={{ paddingLeft: 42, borderColor: errors.name ? '#ef4444' : '' }}
                  value={name} onChange={e => { setName(e.target.value); setErrors(err => ({...err, name: ''})); }} />
              </div>
              {errors.name && <div style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: 2 }}>⚠ {errors.name}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div style={{ position: 'relative' }}>
                <FiMail style={inputIcon()} />
                <input type="email" className="input-field" placeholder="you@example.com"
                  style={{ paddingLeft: 42, borderColor: errors.email ? '#ef4444' : '' }}
                  value={email} onChange={e => { setEmail(e.target.value); setErrors(err => ({...err, email: ''})); }} />
              </div>
              {errors.email && <div style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: 2 }}>⚠ {errors.email}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <FiLock style={inputIcon()} />
                <input type="password" className="input-field" placeholder="Min. 6 characters"
                  style={{ paddingLeft: 42, borderColor: errors.password ? '#ef4444' : '' }}
                  value={password} onChange={e => { setPassword(e.target.value); setErrors(err => ({...err, password: ''})); }} minLength={6} />
              </div>
              {errors.password && <div style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: 2 }}>⚠ {errors.password}</div>}
            </div>

            <button type="submit" className="btn btn-primary btn-lg" style={{ justifyContent: 'center', width: '100%', marginTop: 8 }} disabled={loading}>
              {loading ? <div className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }} /> : <><span>Create Account</span> <FiArrowRight /></>}
            </button>
          </form>

          <div style={{ position: 'relative', margin: '24px 0', textAlign: 'center' }}>
            <div style={{ height: 1, background: 'var(--border)', position: 'absolute', inset: 0, top: '50%' }} />
            <span style={{ position: 'relative', background: 'var(--bg-primary)', padding: '0 12px', color: 'var(--text-muted)', fontSize: '0.82rem' }}>or</span>
          </div>

          <p style={{ textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--accent-light)', fontWeight: 700 }}>
              Sign In <FiArrowRight style={{ verticalAlign: -2 }} />
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
