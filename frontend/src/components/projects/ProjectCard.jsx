import { Link } from 'react-router-dom';

const CATEGORY_EMOJI = {
  Hackathon:    '⚡',
  Academic:     '📚',
  Personal:     '💡',
  'Open Source':'🌿'
};

export default function ProjectCard({ project }) {
  const {
    id, title, description, category, status,
    slots_total, slots_filled, deadline,
    project_skills = [], profiles: creator
  } = project;

  const slotsLeft = slots_total - slots_filled;
  const fillPercent = Math.round((slots_filled / slots_total) * 100);

  return (
    <Link to={`/projects/${id}`} style={{ textDecoration: 'none' }}>
      <div className="card" style={{ height: '100%' }}>
        <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 12, height: '100%' }}>
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span className="section-eyebrow">
              {CATEGORY_EMOJI[category]} {category}
            </span>
            <span className={`badge badge-${status.toLowerCase().replace(' ', '')}`}>
              {status}
            </span>
          </div>

          {/* Title */}
          <h3 style={{ color: 'var(--ink)', lineHeight: 1.3 }}>{title}</h3>

          {/* Description */}
          <p style={{ color: 'var(--ink-muted)', fontSize: '0.875rem', flex: 1,
                      display: '-webkit-box', WebkitLineClamp: 3,
                      WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {description}
          </p>

          {/* Skills */}
          {project_skills.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {project_skills.slice(0, 4).map(ps => (
                <span key={ps.skill_tags?.id} className="skill-tag">
                  {ps.skill_tags?.name}
                </span>
              ))}
              {project_skills.length > 4 && (
                <span className="skill-tag" style={{ background: 'var(--parchment-dark)', color: 'var(--ink-muted)', borderColor: 'var(--border)' }}>
                  +{project_skills.length - 4}
                </span>
              )}
            </div>
          )}

          <div className="divider" style={{ margin: '8px 0' }} />

          {/* Footer */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            {/* Team slots */}
            <div style={{ fontSize: '0.8rem', color: 'var(--ink-light)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <span>👥 {slotsLeft} slot{slotsLeft !== 1 ? 's' : ''} open</span>
              </div>
              <div style={{
                height: 4, width: 80, background: 'var(--border)',
                borderRadius: 4, overflow: 'hidden'
              }}>
                <div style={{
                  height: '100%', width: `${fillPercent}%`,
                  background: fillPercent === 100 ? 'var(--sage)' : 'var(--terracotta)',
                  borderRadius: 4, transition: 'width 0.4s'
                }} />
              </div>
            </div>

            {/* Creator */}
            {creator && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{
                  width: 24, height: 24, borderRadius: '50%',
                  background: 'var(--terracotta-bg)', border: '1.5px solid var(--terracotta)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.65rem', fontWeight: 700, color: 'var(--terracotta)'
                }}>
                  {creator.name?.slice(0, 2).toUpperCase()}
                </div>
                <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>{creator.name}</span>
              </div>
            )}
          </div>

          {deadline && (
            <p style={{ fontSize: '0.75rem', color: 'var(--ink-muted)', marginTop: -4 }}>
              📅 Due {new Date(deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}