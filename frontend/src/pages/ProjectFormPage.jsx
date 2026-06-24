import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { projectsApi } from '../lib/api';
import SkillTagInput from '../components/profile/SkillTagInput';
import { useAuth } from '../hooks/useAuth';

const CATEGORIES = ['Hackathon', 'Academic', 'Personal', 'Open Source'];

export default function ProjectFormPage() {
  const { id } = useParams(); // if editing
  const navigate = useNavigate();
  const { user } = useAuth();
  const isEditing = Boolean(id);

  const [form, setForm] = useState({
    title: '', description: '', category: 'Hackathon',
    slots_total: 4, deadline: '', github_url: '', external_url: ''
  });
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) navigate('/login');
    if (isEditing) {
      projectsApi.getById(id).then(data => {
        const p = data.project;
        setForm({
          title: p.title, description: p.description, category: p.category,
          slots_total: p.slots_total, deadline: p.deadline || '',
          github_url: p.github_url || '', external_url: p.external_url || ''
        });
        setSkills(p.project_skills?.map(ps => ps.skill_tags?.name).filter(Boolean) || []);
      });
    }
  }, [id, user]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (skills.length === 0) { setError('Add at least one skill tag.'); return; }
    setError(''); setLoading(true);
    try {
      const payload = { ...form, skills, slots_total: Number(form.slots_total) };
      if (isEditing) {
        await projectsApi.update(id, payload);
        navigate(`/projects/${id}`);
      } else {
        const data = await projectsApi.create(payload);
        navigate(`/projects/${data.project.id}`);
      }
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="page-wrapper">
      <div className="container" style={{ paddingTop: 40, paddingBottom: 64, maxWidth: 680 }}>
        <p className="section-eyebrow">{isEditing ? 'Edit' : 'New'} Project</p>
        <h1 style={{ marginBottom: 8 }}>{isEditing ? 'Update your project' : 'Post a project'}</h1>
        <p style={{ color: 'var(--ink-muted)', marginBottom: 32 }}>
          Describe what you're building and what kind of teammates you need.
        </p>

        <div className="card">
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Project title *</label>
                <input className="input" value={form.title}
                  onChange={e => set('title', e.target.value)} required
                  placeholder="e.g. AI-powered study planner" />
              </div>

              <div className="form-group">
                <label className="form-label">Description *</label>
                <textarea className="textarea" value={form.description}
                  onChange={e => set('description', e.target.value)} required
                  placeholder="What are you building? What problem does it solve? What will teammates work on?"
                  style={{ minHeight: 140 }} />
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Category *</label>
                  <select className="select" value={form.category}
                    onChange={e => set('category', e.target.value)}>
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Team size (including you) *</label>
                  <input className="input" type="number" min={2} max={20}
                    value={form.slots_total}
                    onChange={e => set('slots_total', e.target.value)} required />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Skills needed *</label>
                <SkillTagInput value={skills} onChange={setSkills} />
              </div>

              <div className="form-group">
                <label className="form-label">Deadline <span style={{ fontWeight: 400, color: 'var(--ink-muted)' }}>(optional)</span></label>
                <input className="input" type="date" value={form.deadline}
                  onChange={e => set('deadline', e.target.value)} />
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">GitHub URL <span style={{ fontWeight: 400, color: 'var(--ink-muted)' }}>(optional)</span></label>
                  <input className="input" type="url" value={form.github_url}
                    onChange={e => set('github_url', e.target.value)}
                    placeholder="https://github.com/…" />
                </div>
                <div className="form-group">
                  <label className="form-label">External link <span style={{ fontWeight: 400, color: 'var(--ink-muted)' }}>(optional)</span></label>
                  <input className="input" type="url" value={form.external_url}
                    onChange={e => set('external_url', e.target.value)}
                    placeholder="Problem statement, brief…" />
                </div>
              </div>

              {error && <p className="form-error" style={{ marginBottom: 16 }}>{error}</p>}

              <div style={{ display: 'flex', gap: 12 }}>
                <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                  {loading ? <><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> Saving…</> : isEditing ? 'Save changes' : 'Post project'}
                </button>
                <button type="button" className="btn btn-ghost btn-lg" onClick={() => navigate(-1)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}