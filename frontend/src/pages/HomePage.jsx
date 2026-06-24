import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const FEATURES = [
  { icon: '🎯', title: 'Find Your Team', desc: 'Browse projects looking for exactly your skills — from hackathons to open source.' },
  { icon: '🌱', title: 'Grow Your Portfolio', desc: 'Every project you join or create appears on your public profile.' },
  { icon: '🔍', title: 'Discover Talent', desc: 'Search students by skill, college, or year. Find the right collaborator fast.' },
];

const CATEGORIES = [
  { label: 'Hackathons', emoji: '⚡', color: '#FDE9D4', border: '#E8A87C' },
  { label: 'Academic',   emoji: '📚', color: '#DFF0E8', border: '#8CBFAA' },
  { label: 'Personal',   emoji: '💡', color: '#FDF4DC', border: '#D4B66A' },
  { label: 'Open Source',emoji: '🌿', color: '#E4EAF5', border: '#8CA8D4' },
];

export default function HomePage() {
  const { user } = useAuth();

  return (
    <div className="page-wrapper">
      {/* ── Hero ───────────────────────────────────────────── */}
      <section style={{
        background: 'linear-gradient(160deg, var(--cream) 0%, var(--parchment-dark) 100%)',
        borderBottom: '1px solid var(--border)',
        padding: '80px 0 72px'
      }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <p className="section-eyebrow" style={{ marginBottom: 16, fontSize: '0.8rem' }}>
            🌿 A campus built for builders
          </p>
          <h1 style={{ maxWidth: 680, margin: '0 auto 20px', lineHeight: 1.15 }}>
            Find teammates.<br />
            <em style={{ color: 'var(--terracotta)', fontStyle: 'italic' }}>Build something real.</em>
          </h1>
          <p style={{
            color: 'var(--ink-light)', fontSize: '1.05rem',
            maxWidth: 520, margin: '0 auto 36px', lineHeight: 1.65
          }}>
            Campus Connect matches students with the right people for hackathons,
            coursework, and side projects — no more WhatsApp chaos.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            {user ? (
              <>
                <Link to="/projects" className="btn btn-primary btn-lg">Browse Projects</Link>
                <Link to="/projects/new" className="btn btn-secondary btn-lg">Post a Project</Link>
              </>
            ) : (
              <>
                <Link to="/signup" className="btn btn-primary btn-lg">Join Campus Connect</Link>
                <Link to="/projects" className="btn btn-secondary btn-lg">Browse Projects</Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* ── Categories ─────────────────────────────────────── */}
      <section style={{ padding: '56px 0 0' }}>
        <div className="container">
          <p className="section-eyebrow" style={{ marginBottom: 20 }}>What are you building?</p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {CATEGORIES.map(cat => (
              <Link
                key={cat.label}
                to={`/projects?category=${cat.label}`}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '12px 20px', borderRadius: 'var(--radius-lg)',
                  background: cat.color, border: `1.5px solid ${cat.border}`,
                  textDecoration: 'none', transition: 'transform 0.15s, box-shadow 0.15s',
                  fontWeight: 600, color: 'var(--ink)', fontSize: '0.9rem'
                }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = 'var(--shadow-warm)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}
              >
                <span style={{ fontSize: '1.25rem' }}>{cat.emoji}</span>
                {cat.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ───────────────────────────────────────── */}
      <section style={{ padding: '72px 0' }}>
        <div className="container">
          <div className="grid-3">
            {FEATURES.map(f => (
              <div key={f.title} style={{
                padding: '28px 24px',
                background: 'var(--cream)',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--border-light)'
              }}>
                <div style={{ fontSize: '1.8rem', marginBottom: 12 }}>{f.icon}</div>
                <h3 style={{ marginBottom: 8 }}>{f.title}</h3>
                <p style={{ color: 'var(--ink-muted)', fontSize: '0.9rem', lineHeight: 1.6 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ────────────────────────────────────────────── */}
      {!user && (
        <section style={{ padding: '0 0 80px' }}>
          <div className="container">
            <div style={{
              background: 'linear-gradient(135deg, var(--ink) 0%, var(--ink-light) 100%)',
              borderRadius: 'var(--radius-xl)',
              padding: '48px 40px',
              textAlign: 'center', color: 'var(--parchment)'
            }}>
              <h2 style={{ color: 'var(--parchment)', marginBottom: 12 }}>
                Ready to build something together?
              </h2>
              <p style={{ opacity: 0.75, marginBottom: 28, maxWidth: 440, margin: '0 auto 28px' }}>
                Create your profile, add your skills, and start finding projects that need you.
              </p>
              <Link to="/signup" className="btn btn-lg" style={{
                background: 'var(--terracotta)', color: '#fff'
              }}>
                Create your free profile
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}