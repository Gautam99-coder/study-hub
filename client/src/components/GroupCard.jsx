import { Link } from 'react-router-dom';
import { FiUsers, FiLock, FiGlobe, FiArrowRight, FiCalendar } from 'react-icons/fi';

const GRADIENTS = [
  'linear-gradient(135deg, #7c3aed44, #2563eb22)',
  'linear-gradient(135deg, #059669aa, #06b6d422)',
  'linear-gradient(135deg, #d9770644, #ef444422)',
  'linear-gradient(135deg, #db277744, #7c3aed22)',
  'linear-gradient(135deg, #2563eb44, #06b6d422)',
];
const ACCENT_COLORS = ['#7c3aed', '#059669', '#d97706', '#db2777', '#2563eb'];

const colorIdx = (str = '') => str.charCodeAt(0) % 5;

const GroupCard = ({ group }) => {
  const { _id, name, description, type, members = [], tags = [], semester, streamCategory, coverImage } = group;
  const idx = colorIdx(name);
  const gradient = GRADIENTS[idx];
  const accent = ACCENT_COLORS[idx];

  return (
    <Link to={`/groups/${_id}`} style={{ textDecoration: 'none', display: 'block', height: '100%' }}>
      <div
        className="glass-card"
        style={{
          overflow: 'hidden',
          cursor: 'pointer',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          transition: 'all 0.3s cubic-bezier(0.4,0,0.2,1)',
        }}
        onMouseEnter={e => {
          e.currentTarget.style.transform = 'translateY(-6px)';
          e.currentTarget.style.boxShadow = `0 16px 48px rgba(0,0,0,0.5), 0 0 30px ${accent}33`;
          e.currentTarget.style.borderColor = `${accent}44`;
        }}
        onMouseLeave={e => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '';
          e.currentTarget.style.borderColor = '';
        }}
      >
        {/* Cover */}
        <div style={{
          height: 120,
          background: coverImage ? `url(${coverImage}) center/cover no-repeat` : gradient,
          position: 'relative',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
        }}>
          {/* Mesh overlay for non-cover groups */}
          {!coverImage && (
            <div style={{
              position: 'absolute', inset: 0,
              background: `radial-gradient(circle at 30% 50%, ${accent}22 0%, transparent 70%)`,
            }} />
          )}

          {/* Type badge */}
          <div style={{ position: 'absolute', top: 10, right: 10 }}>
            <span className={`badge ${type === 'private' ? 'badge-red' : 'badge-green'}`}>
              {type === 'private' ? <FiLock size={9} /> : <FiGlobe size={9} />}
              {type}
            </span>
          </div>

          {/* Category chip */}
          {streamCategory && (
            <div style={{ position: 'absolute', bottom: 10, left: 12 }}>
              <span style={{ fontSize: '0.7rem', fontWeight: 600, background: 'rgba(0,0,0,0.5)', color: 'rgba(255,255,255,0.8)', padding: '2px 8px', borderRadius: 99, backdropFilter: 'blur(4px)', border: '1px solid rgba(255,255,255,0.1)' }}>
                {streamCategory}
              </span>
            </div>
          )}

          {/* Avatar letter */}
          {!coverImage && (
            <div style={{
              position: 'absolute', bottom: -22, left: 18,
              width: 46, height: 46, borderRadius: 13,
              background: `linear-gradient(135deg, ${accent}, ${accent}aa)`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 800, fontSize: '1.15rem', color: 'white',
              border: '3px solid var(--bg-primary)',
              boxShadow: `0 4px 16px ${accent}66`,
            }}>
              {name[0]?.toUpperCase()}
            </div>
          )}
        </div>

        {/* Body */}
        <div style={{ padding: coverImage ? '18px' : '30px 18px 18px', flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <h3 style={{ fontSize: '1.02rem', fontWeight: 700, lineHeight: 1.3, letterSpacing: '-0.01em' }}>{name}</h3>

          {description && (
            <p style={{
              fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.55,
              display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
            }}>
              {description}
            </p>
          )}

          {/* Tags */}
          {tags.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 4 }}>
              {tags.slice(0, 3).map(t => (
                <span key={t} className="tag-chip" style={{ fontSize: '0.69rem', padding: '2px 8px' }}>{t}</span>
              ))}
              {tags.length > 3 && <span className="tag-chip" style={{ fontSize: '0.69rem', padding: '2px 8px' }}>+{tags.length - 3}</span>}
            </div>
          )}

          <div style={{ flex: 1 }} />

          {/* Footer */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10, paddingTop: 12, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                <FiUsers size={12} />
                <span>{members.length} member{members.length !== 1 ? 's' : ''}</span>
              </div>
              {semester && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                  <span style={{ opacity: 0.3 }}>·</span>
                  <FiCalendar size={12} />
                  <span>{semester}</span>
                </div>
              )}
            </div>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: `${accent}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }}>
              <FiArrowRight size={14} style={{ color: accent }} />
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default GroupCard;
