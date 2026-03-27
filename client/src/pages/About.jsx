import { FiBookOpen, FiUsers, FiShield } from 'react-icons/fi';

const About = () => {
  return (
    <div className="page pb-20">
      <div className="container" style={{ maxWidth: 800 }}>
        <header className="page-header text-center" style={{ marginBottom: 40 }}>
          <h1 className="page-title">About Study<span className="gradient-text">Hub</span></h1>
          <p className="page-subtitle">Empowering students through organized, collaborative networks.</p>
        </header>

        <div className="glass-card" style={{ padding: 40, marginBottom: 40, fontSize: '1.1rem', lineHeight: 1.8, color: 'var(--text-secondary)' }}>
          <p style={{ marginBottom: 20 }}>
            Study Hub was created with a singular mission: to eliminate the friction in academic collaboration. 
            We noticed that students often struggle to find centralized, reliable resources for their specific streams, 
            semesters, and classes. Study Hub solves this by providing dynamic, user-driven groups.
          </p>
          <p>
            Whether you're looking for high-quality mock exams, lecture notes, or just a community of peers to help you 
            through a tough curriculum, Study Hub is your digital campus.
          </p>
        </div>

        <div className="grid-3" style={{ gap: 24, textAlign: 'center' }}>
          <div className="glass-card" style={{ padding: 32 }}>
            <FiBookOpen size={40} style={{ color: '#a78bfa', marginBottom: 16 }} />
            <h3 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: 8 }}>Vast Resources</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Access thousands of categorized academic files uploaded by peers.</p>
          </div>
          <div className="glass-card" style={{ padding: 32 }}>
            <FiUsers size={40} style={{ color: '#60a5fa', marginBottom: 16 }} />
            <h3 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: 8 }}>Dynamic Groups</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Join secure private groups or explore public communities across networks.</p>
          </div>
          <div className="glass-card" style={{ padding: 32 }}>
            <FiShield size={40} style={{ color: '#34d399', marginBottom: 16 }} />
            <h3 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: 8 }}>Secure Ecosystem</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Moderated with state-of-the-art admin tools to keep the environment safe.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
export default About;
