import { Link } from 'react-router-dom';
import { FiUsers, FiLock, FiGlobe, FiArrowRight } from 'react-icons/fi';

const COLORS = ['#7c3aed','#2563eb','#059669','#d97706','#db2777'];
const colorFor = (str = '') => COLORS[str.charCodeAt(0) % COLORS.length];

const GroupCard = ({ group }) => {
  const { _id, name, description, type, members = [], tags = [], semester, admin, coverImage } = group;
  const color = colorFor(name);

  return (
    <Link to={`/groups/${_id}`} style={{ textDecoration: 'none', display: 'block' }}>
      <div className="glass-card" style={{ overflow: 'hidden', cursor: 'pointer', height: '100%', display: 'flex', flexDirection: 'column' }}>
        {/* Cover */}
        <div style={{
          height: 110,
          background: coverImage
            ? `url(${coverImage}) center/cover no-repeat`
            : `linear-gradient(135deg, ${color}33, ${color}11)`,
          position: 'relative',
          borderBottom: '1px solid var(--border)',
        }}>
          {/* Type badge */}
          <div style={{ position: 'absolute', top: 10, right: 10 }}>
            <span className={`badge ${type === 'private' ? 'badge-red' : 'badge-green'}`}>
              {type === 'private' ? <FiLock size={10} /> : <FiGlobe size={10} />}
              {type}
            </span>
          </div>
          {/* Gradient avatar letter */}
          {!coverImage && (
            <div style={{
              position: 'absolute', bottom: -20, left: 20,
              width: 44, height: 44, borderRadius: 12,
              background: `linear-gradient(135deg, ${color}, ${color}99)`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 800, fontSize: '1.1rem', color: 'white',
              border: '3px solid var(--bg-primary)',
              boxShadow: `0 4px 12px ${color}55`,
            }}>
              {name[0]?.toUpperCase()}
            </div>
          )}
        </div>

        <div style={{ padding: '28px 18px 18px', flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, lineHeight: 1.3 }}>{name}</h3>

          {description && (
            <p style={{
              fontSize: '0.83rem', color: 'var(--text-secondary)',
              display: '-webkit-box', WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical', overflow: 'hidden',
            }}>
              {description}
            </p>
          )}

          {/* Tags */}
          {tags.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 4 }}>
              {tags.slice(0, 3).map(t => (
                <span key={t} className="tag-chip" style={{ fontSize: '0.7rem', padding: '2px 8px' }}>{t}</span>
              ))}
              {tags.length > 3 && <span className="tag-chip" style={{ fontSize: '0.7rem', padding: '2px 8px' }}>+{tags.length - 3}</span>}
            </div>
          )}

          <div style={{ flex: 1 }} />

          {/* Footer */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 8, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)', fontSize: '0.78rem' }}>
              <FiUsers size={13} />
              <span>{members.length} member{members.length !== 1 ? 's' : ''}</span>
              {semester && (
                <>
                  <span style={{ opacity: 0.4 }}>·</span>
                  <span>{semester}</span>
                </>
              )}
            </div>
            <FiArrowRight style={{ color: 'var(--accent-light)', opacity: 0.7 }} />
          </div>
        </div>
      </div>
    </Link>
  );
};

export default GroupCard;
