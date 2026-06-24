import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { projectsApi } from '../lib/api';
import ProjectCard from '../components/projects/ProjectCard';

const CATEGORIES = ['All', 'Hackathon', 'Academic', 'Personal', 'Open Source'];
const STATUSES = ['Open', 'In Progress', 'Completed'];

export default function ProjectsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [status, setStatus] = useState('Open');
  const [skill, setSkill] = useState('');

  useEffect(() => {
    const params = {};
    if (category && category !== 'All') params.category = category;
    if (status) params.status = status;
    if (q) params.q = q;
    if (skill) params.skill = skill;

    setLoading(true);
    projectsApi.list(params)
      .then(data => setProjects(data.projects || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [category, status, q, skill]);

  return (
    <div className="page-wrapper">
      <div className="container" style={{ paddingTop: 40, paddingBottom: 64 }}>
        {/* Header */}
        <div style={{ marginBottom: 32 }}>
          <p className="section-eyebrow">Discover</p>
          <h1>Open Projects</h1>
          <p style={{ color: 'var(--ink-muted)', marginTop: 8 }}>
            Find a project that needs your skills — or <a href="/projects/new">post your own</a>.
          </p>
        </div>

        {/* Search + Filters */}
        <div style={{
          background: 'var(--cream)', border: '1px solid var(--border-light)',
          borderRadius: 'var(--radius-lg)', padding: '20px 24px',
          marginBottom: 32, display: 'flex', flexDirection: 'column', gap: 16
        }}>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <input
              className="input"
              placeholder="🔍  Search projects…"
              value={q}
              onChange={e => setQ(e.target.value)}
              style={{ maxWidth: 320, flex: 1 }}
            />
            <input
              className="input"
              placeholder="Filter by skill…"
              value={skill}
              onChange={e => setSkill(e.target.value)}
              style={{ maxWidth: 200 }}
            />
          </div>

          {/* Category tabs */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`category-chip ${category === cat ? 'active' : ''}`}
                style={{ background: category === cat ? 'var(--terracotta-bg)' : 'transparent' }}
              >
                {cat}
              </button>
            ))}
            <div style={{ borderLeft: '1px solid var(--border)', margin: '0 4px' }} />
            {STATUSES.map(s => (
              <button
                key={s}
                onClick={() => setStatus(s)}
                className={`category-chip ${status === s ? 'active' : ''}`}
                style={{
                  background: status === s ? 'var(--terracotta-bg)' : 'transparent',
                  fontSize: '0.78rem'
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div className="loading-page">
            <div className="spinner" style={{ width: 32, height: 32, borderWidth: 3 }} />
            <span>Loading projects…</span>
          </div>
        ) : projects.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🌱</div>
            <h3>No projects found</h3>
            <p>Try different filters, or <a href="/projects/new">be the first to post one</a>.</p>
          </div>
        ) : (
          <>
            <p style={{ color: 'var(--ink-muted)', fontSize: '0.85rem', marginBottom: 20 }}>
              {projects.length} project{projects.length !== 1 ? 's' : ''} found
            </p>
            <div className="grid-3">
              {projects.map(p => <ProjectCard key={p.id} project={p} />)}
            </div>
          </>
        )}
      </div>
    </div>
  );
}