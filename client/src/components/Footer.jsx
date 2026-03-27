import { useState } from 'react';
import { FiGithub, FiLinkedin, FiTwitter, FiSend } from 'react-icons/fi';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

const Footer = () => {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(true);
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = 'Name is required';
    if (!form.email.trim()) newErrors.email = 'Email is required';
    if (!form.message.trim()) newErrors.message = 'Message is required';
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setErrors(null);
    
    setLoading(true);
    try {
      await api.post('/contacts', form);
      toast.success('Message sent! We will get back to you soon.');
      setForm({ name: '', email: '', message: '' });
      setSubmitted(false);
    } catch {
      toast.error('Could not send message. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer style={{
      background: 'rgba(10,10,15,0.95)', borderTop: '1px solid rgba(255,255,255,0.05)',
      padding: '60px 0 30px', marginTop: 'auto'
    }}>
      <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 40, marginBottom: 40 }}>
        
        {/* Brand & About */}
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: 16 }}>
            Study<span className="gradient-text">Hub</span>
          </h2>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 20 }}>
            The ultimate collaborative platform for students to share resources, join peer groups, and excel in their academic journey.
          </p>
          <div style={{ display: 'flex', gap: 12 }}>
            <a href="https://github.com" target="_blank" rel="noreferrer" className="btn-icon btn-ghost" style={{ background: 'rgba(255,255,255,0.05)' }}><FiGithub /></a>
            <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="btn-icon btn-ghost" style={{ background: 'rgba(255,255,255,0.05)' }}><FiLinkedin /></a>
            <a href="https://twitter.com" target="_blank" rel="noreferrer" className="btn-icon btn-ghost" style={{ background: 'rgba(255,255,255,0.05)' }}><FiTwitter /></a>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 20 }}>Explore</h3>
          <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <li><Link to="/groups" style={{ color: 'var(--text-secondary)' }}>Browse Groups</Link></li>
            <li><a href="#" style={{ color: 'var(--text-secondary)' }}>Our Projects</a></li>
            <li><a href="#" style={{ color: 'var(--text-secondary)' }}>About Us</a></li>
            <li><a href="#" style={{ color: 'var(--text-secondary)' }}>Privacy Policy</a></li>
          </ul>
        </div>

        {/* Contact Form */}
        <div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 20 }}>Contact Us</h3>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }} noValidate>
            <div>
              <input 
                type="text" placeholder="Your Name" className="input-field" 
                value={form.name} onChange={e => { setForm({...form, name: e.target.value}); if (submitted) setErrors(err => ({...err, name: ''})); }}
                style={{ padding: '10px 14px', background: 'rgba(255,255,255,0.03)', borderColor: errors?.name ? '#ef4444' : '' }}
              />
              {errors?.name && <div style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: 4 }}>{errors.name}</div>}
            </div>
            <div>
              <input 
                type="email" placeholder="Email Address" className="input-field" 
                value={form.email} onChange={e => { setForm({...form, email: e.target.value}); if (submitted) setErrors(err => ({...err, email: ''})); }}
                style={{ padding: '10px 14px', background: 'rgba(255,255,255,0.03)', borderColor: errors?.email ? '#ef4444' : '' }}
              />
              {errors?.email && <div style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: 4 }}>{errors.email}</div>}
            </div>
            <div>
              <textarea 
                placeholder="How can we help?" className="input-field" rows="3"
                value={form.message} onChange={e => { setForm({...form, message: e.target.value}); if (submitted) setErrors(err => ({...err, message: ''})); }}
                style={{ padding: '10px 14px', background: 'rgba(255,255,255,0.03)', resize: 'none', borderColor: errors?.message ? '#ef4444' : '' }}
              />
              {errors?.message && <div style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: 4 }}>{errors.message}</div>}
            </div>
            <button type="submit" disabled={loading} className="btn btn-primary" style={{ display: 'flex', justifyContent: 'center', gap: 8 }}>
              {loading ? <div className="spinner" style={{ width: 16, height: 16 }} /> : <><FiSend /> Send Message</>}
            </button>
          </form>
        </div>
      </div>
      <div className="container" style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: 20 }}>
        &copy; {new Date().getFullYear()} StudyHub. All rights reserved.
      </div>
    </footer>
  );
};
export default Footer;
