import { Link } from 'react-router-dom';

export default function StudentCard({ profile }) {
  const { id, name, college, branch, year, bio, user_skills = [] } = profile;

  return (
    <Link to={`/profile/${id}`} style={{ textDecoration: 'none' }}>
      <div className="card">
        <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Avatar + Info */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{
              width: 52, height: 52, borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--terracotta-bg) 0%, var(--parchment-dark) 100%)',
              border: '2px solid var(--terracotta)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.1rem', fontWeight: 700, color: 'var(--terracotta)',
              fontFamily: 'var(--font-display)', flexShrink: 0
            }}>
              {name?.slice(0, 2).toUpperCase()}
            </div>
            <div style={{ minWidth: 0 }}>
              <h3 style={{ fontSize: '1rem', marginBottom: 2 }}>{name}</h3>
              <p style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {[college, branch, year ? `Year ${year}` : null].filter(Boolean).join(' · ')}
              </p>
            </div>
          </div>

          {/* Bio */}
          {bio && (
            <p style={{
              fontSize: '0.85rem', color: 'var(--ink-light)',
              display: '-webkit-box', WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical', overflow: 'hidden'
            }}>
              {bio}
            </p>
          )}

          {/* Skills */}
          {user_skills.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
              {user_skills.slice(0, 5).map(us => (
                <span key={us.skill_tags?.id} className="skill-tag skill-tag-sage">
                  {us.skill_tags?.name}
                </span>
              ))}
              {user_skills.length > 5 && (
                <span className="skill-tag" style={{ background: 'var(--parchment-dark)', color: 'var(--ink-muted)', borderColor: 'var(--border)' }}>
                  +{user_skills.length - 5}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}