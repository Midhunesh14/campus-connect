import { useState, useEffect } from 'react';
import { profilesApi } from '../lib/api';
import StudentCard from '../components/profile/StudentCard';

const YEAR_FILTERS = ['All Years', '1st Year', '2nd Year', '3rd Year', '4th Year', 'Postgraduate'];

export default function StudentsPage() {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [skill, setSkill] = useState('');
  const [year, setYear] = useState('All Years');

  useEffect(() => {
    const params = {};
    if (q) params.q = q;
    if (skill) params.skill = skill;
    if (year && year !== 'All Years') params.year = year;

    setLoading(true);
    profilesApi.browse(params)
      .then(d => setProfiles(d.profiles || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [q, skill, year]);

  return (
    <div className="page-wrapper">
      <div className="container" style={{ paddingTop: 40, paddingBottom: 64 }}>
        <p className="section-eyebrow">Community</p>
        <h1 style={{ marginBottom: 8 }}>Find Students</h1>
        <p style={{ color: 'var(--ink-muted)', marginBottom: 32 }}>
          Browse students by skills, college, or year to find your next collaborator.
        </p>

        {/* Filters */}
        <div style={{
          background: 'var(--cream)', border: '1px solid var(--border-light)',
          borderRadius: 'var(--radius-lg)', padding: '20px 24px',
          marginBottom: 32, display: 'flex', flexDirection: 'column', gap: 16
        }}>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <input className="input" placeholder="🔍  Search by name or bio…"
              value={q} onChange={e => setQ(e.target.value)} style={{ maxWidth: 300, flex: 1 }} />
            <input className="input" placeholder="Filter by skill…"
              value={skill} onChange={e => setSkill(e.target.value)} style={{ maxWidth: 200 }} />
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {YEAR_FILTERS.map(y => (
              <button key={y} onClick={() => setYear(y)}
                className={`category-chip ${year === y ? 'active' : ''}`}
                style={{ background: year === y ? 'var(--terracotta-bg)' : 'transparent' }}>
                {y}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="loading-page">
            <div className="spinner" style={{ width: 32, height: 32, borderWidth: 3 }} />
            <span>Finding students…</span>
          </div>
        ) : profiles.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">👤</div>
            <h3>No students found</h3>
            <p>Try different search terms or skill filters.</p>
          </div>
        ) : (
          <>
            <p style={{ color: 'var(--ink-muted)', fontSize: '0.85rem', marginBottom: 20 }}>
              {profiles.length} student{profiles.length !== 1 ? 's' : ''} found
            </p>
            <div className="grid-3">
              {profiles.map(p => <StudentCard key={p.id} profile={p} />)}
            </div>
          </>
        )}
      </div>
    </div>
  );
}