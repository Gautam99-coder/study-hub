import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiMail, FiKey, FiLock, FiCheckCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../api/axios';

const ForgotPassword = () => {
  const [step, setStep] = useState(1); // 1: Email, 2: OTP & Password, 3: Success
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      setErrors({ email: 'Email address is required' });
      return;
    }
    setErrors({});
    setLoading(true);
    try {
      await api.post('/users/forgot-password', { email });
      toast.success('OTP sent! Check your inbox.');
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.msg || "Could not send OTP.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!otp.trim()) newErrors.otp = 'OTP is required';
    if (!newPassword) newErrors.newPassword = 'New Password is required';
    else if (newPassword.length < 6) newErrors.newPassword = 'Password must be at least 6 characters';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setErrors({});
    
    setLoading(true);
    try {
      await api.post('/users/reset-password', { email, otp, newPassword });
      toast.success('Password changed successfully!');
      setStep(3);
    } catch (err) {
      toast.error(err.response?.data?.msg || "Invalid OTP.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '80vh' }}>
      <div className="glass-card" style={{ width: '100%', maxWidth: 450, padding: 40 }}>
        
        {step === 1 && (
          <>
            <div style={{ textAlign: 'center', marginBottom: 32 }}>
              <div style={{ width: 64, height: 64, background: 'rgba(124,58,237,0.1)', color: '#a78bfa', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', fontSize: 28 }}>
                <FiMail />
              </div>
              <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: 8 }}>Forgot Password</h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Enter your email address and we'll send you a 6-digit OTP to reset your password.</p>
            </div>
            <form onSubmit={handleRequestOtp} style={{ display: 'flex', flexDirection: 'column', gap: 20 }} noValidate>
              <div className="form-group">
                <label className="form-label">Email Address *</label>
                <input type="email" required className="input-field" placeholder="student@example.com" value={email} onChange={e=>{setEmail(e.target.value); setErrors({})}} style={{ borderColor: errors.email ? '#ef4444' : '' }} />
                {errors.email && <div style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: 4 }}>{errors.email}</div>}
              </div>
              <button type="submit" disabled={loading} className="btn btn-primary" style={{ padding: 14 }}>
                 {loading ? <div className="spinner" style={{width: 18, height: 18}}/> : 'Send OTP'}
              </button>
            </form>
            <div style={{ textAlign: 'center', marginTop: 24 }}>
              <Link to="/login" style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textDecoration: 'none' }}>Back to Login</Link>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <div style={{ textAlign: 'center', marginBottom: 32 }}>
              <div style={{ width: 64, height: 64, background: 'rgba(52,211,153,0.1)', color: '#34d399', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', fontSize: 28 }}>
                <FiKey />
              </div>
              <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: 8 }}>Enter OTP</h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>We sent a code to <strong>{email}</strong>.</p>
            </div>
            <form onSubmit={handleResetPassword} style={{ display: 'flex', flexDirection: 'column', gap: 20 }} noValidate>
              <div className="form-group">
                <label className="form-label">6-Digit OTP *</label>
                <input type="text" required maxLength={6} className="input-field" placeholder="123456" value={otp} onChange={e=>{setOtp(e.target.value); setErrors(err=>({...err, otp: ''}))}} style={{ letterSpacing: 8, fontSize: '1.2rem', textAlign: 'center', borderColor: errors.otp ? '#ef4444' : '' }} />
                {errors.otp && <div style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: 4 }}>{errors.otp}</div>}
              </div>
              <div className="form-group">
                <label className="form-label">New Password *</label>
                <div style={{ position: 'relative' }}>
                  <FiLock style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input type="password" required minLength={6} className="input-field" placeholder="Create new password" value={newPassword} onChange={e=>{setNewPassword(e.target.value); setErrors(err=>({...err, newPassword: ''}))}} style={{ paddingLeft: 44, borderColor: errors.newPassword ? '#ef4444' : '' }} />
                </div>
                {errors.newPassword && <div style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: 4 }}>{errors.newPassword}</div>}
              </div>
              <button type="submit" disabled={loading} className="btn btn-primary" style={{ padding: 14 }}>
                 {loading ? <div className="spinner" style={{width: 18, height: 18}}/> : 'Secure Password'}
              </button>
            </form>
            <div style={{ textAlign: 'center', marginTop: 24 }}>
              <button type="button" onClick={() => setStep(1)} className="btn-ghost" style={{ color: 'var(--text-muted)', fontSize: '0.9rem', background: 'none', border: 'none', cursor: 'pointer' }}>Wait, change email</button>
            </div>
          </>
        )}

        {step === 3 && (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <FiCheckCircle size={64} style={{ color: '#34d399', margin: '0 auto 24px' }} />
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: 12 }}>Secured!</h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 32 }}>Your password has been successfully updated. You can now securely log back in.</p>
            <button onClick={() => navigate('/login')} className="btn btn-primary" style={{ padding: '12px 32px' }}>
              Go to Login
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
export default ForgotPassword;
