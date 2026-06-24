import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { projectsApi, applicationsApi } from '../lib/api';
import { useAuth } from '../hooks/useAuth';

const CATEGORY_EMOJI = { Hackathon: '⚡', Academic: '📚', Personal: '💡', 'Open Source': '🌿' };

function ApplicantRow({ app, onDecision }) {
  const { profiles: applicant, status, message, id } = app;
  const [loading, setLoading] = useState(false);

  const decide = async (newStatus) => {
    setLoading(true);
    try { await onDecision(id, newStatus); }
    finally { setLoading(false); }
  };

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 14,
      padding: '14px 0', borderBottom: '1px solid var(--border-light)'
    }}>
      <div style={{
        width: 40, height: 40, borderRadius: '50%', flexShrink: 0,
        background: 'var(--terracotta-bg)', border: '2px solid var(--terracotta)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '0.85rem', fontWeight: 700, color: 'var(--terracotta)'
      }}>
        {applicant?.name?.slice(0, 2).toUpperCase()}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <Link to={`/profile/${applicant?.id}`} style={{ fontWeight: 600, color: 'var(--ink)', fontSize: '0.9rem' }}>
          {applicant?.name}
        </Link>
        <p style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
          {[applicant?.college, applicant?.branch].filter(Boolean).join(' · ')}
        </p>
        {message && <p style={{ fontSize: '0.82rem', color: 'var(--ink-light)', marginTop: 4, fontStyle: 'italic' }}>"{message}"</p>}
        {applicant?.user_skills?.length > 0 && (
          <div style={{ display: 'flex', gap: 4, marginTop: 6, flexWrap: 'wrap' }}>
            {applicant.user_skills.slice(0, 4).map(us => (
              <span key={us.skill_tags?.id} className="skill-tag skill-tag-sage" style={{ fontSize: '0.7rem', padding: '2px 8px' }}>
                {us.skill_tags?.name}
              </span>
            ))}
          </div>
        )}
      </div>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexShrink: 0 }}>
        {status === 'pending' ? (
          <>
            <button className="btn btn-sm btn-primary" onClick={() => decide('approved')} disabled={loading}>
              Approve
            </button>
            <button className="btn btn-sm btn-ghost" onClick={() => decide('rejected')} disabled={loading}>
              Decline
            </button>
          </>
        ) : (
          <span className={`badge badge-${status}`}>{status}</span>
        )}
      </div>
    </div>
  );
}

export default function ProjectDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [myApp, setMyApp] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applyMsg, setApplyMsg] = useState('');
  const [applying, setApplying] = useState(false);
  const [toast, setToast] = useState(null);
  const [showApplyForm, setShowApplyForm] = useState(false);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    projectsApi.getById(id)
      .then(data => { setProject(data.project); setMyApp(data.myApplication); })
      .catch(() => navigate('/projects'))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (project && user && project.creator_id === user.id) {
      applicationsApi.forProject(id).then(d => setApplications(d.applications || []));
    }
  }, [project, user]);

  const handleApply = async (e) => {
    e.preventDefault();
    setApplying(true);
    try {
      await applicationsApi.apply({ project_id: id, message: applyMsg });
      setMyApp({ status: 'pending' });
      setShowApplyForm(false);
      showToast('Application sent! The creator will review it.');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setApplying(false);
    }
  };

  const handleDecision = async (appId, status) => {
    await applicationsApi.updateStatus(appId, status);
    setApplications(prev => prev.map(a => a.id === appId ? { ...a, status } : a));
    if (status === 'approved') {
      setProject(prev => ({ ...prev, slots_filled: prev.slots_filled + 1 }));
      showToast('Member approved and added to the team!');
    } else {
      showToast('Application declined.');
    }
  };

  const handleStatusChange = async (newStatus) => {
    await projectsApi.update(id, { status: newStatus });
    setProject(prev => ({ ...prev, status: newStatus }));
    showToast(`Project marked as ${newStatus}.`);
  };

  if (loading) return <div className="loading-page page-wrapper"><div className="spinner" style={{ width: 36, height: 36, borderWidth: 3 }} /></div>;
  if (!project) return null;

  const isCreator = user?.id === project.creator_id;
  const isMember = project.team_members?.some(m => m.profiles?.id === user?.id);
  const slotsLeft = project.slots_total - project.slots_filled;

  return (
    <div className="page-wrapper">
      <div className="container" style={{ paddingTop: 40, paddingBottom: 64 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 32, alignItems: 'start' }}>

          {/* Main */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
              <p className="section-eyebrow">{CATEGORY_EMOJI[project.category]} {project.category}</p>
              <span className={`badge badge-${project.status.toLowerCase().replace(' ', '')}`}>
                {project.status}
              </span>
            </div>
            <h1 style={{ marginBottom: 16 }}>{project.title}</h1>

            {/* Creator info */}
            <Link to={`/profile/${project.profiles?.id}`} style={{
              display: 'inline-flex', alignItems: 'center', gap: 10, textDecoration: 'none',
              marginBottom: 24, padding: '8px 14px', background: 'var(--cream)',
              border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)'
            }}>
              <div style={{
                width: 32, height: 32, borderRadius: '50%',
                background: 'var(--terracotta-bg)', border: '2px solid var(--terracotta)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.75rem', fontWeight: 700, color: 'var(--terracotta)'
              }}>
                {project.profiles?.name?.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <p style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--ink)' }}>{project.profiles?.name}</p>
                <p style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>{project.profiles?.college}</p>
              </div>
            </Link>

            <div className="divider" />
            <h3 style={{ marginBottom: 12 }}>About this project</h3>
            <p style={{ color: 'var(--ink-light)', lineHeight: 1.75, whiteSpace: 'pre-wrap' }}>{project.description}</p>

            {/* Skills needed */}
            {project.project_skills?.length > 0 && (
              <div style={{ marginTop: 28 }}>
                <h3 style={{ marginBottom: 12 }}>Skills needed</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {project.project_skills.map(ps => (
                    <span key={ps.skill_tags?.id} className="skill-tag" style={{ fontSize: '0.85rem', padding: '5px 14px' }}>
                      {ps.skill_tags?.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Team */}
            {project.team_members?.length > 0 && (
              <div style={{ marginTop: 28 }}>
                <h3 style={{ marginBottom: 12 }}>Current team</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                  {project.team_members.map(m => (
                    <Link key={m.profiles?.id} to={`/profile/${m.profiles?.id}`} style={{
                      display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none',
                      padding: '6px 12px', background: 'var(--cream)', border: '1px solid var(--border-light)',
                      borderRadius: 'var(--radius-md)'
                    }}>
                      <div style={{
                        width: 28, height: 28, borderRadius: '50%', background: 'var(--terracotta-bg)',
                        border: '1.5px solid var(--terracotta)', display: 'flex', alignItems: 'center',
                        justifyContent: 'center', fontSize: '0.7rem', fontWeight: 700, color: 'var(--terracotta)'
                      }}>
                        {m.profiles?.name?.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <p style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--ink)' }}>{m.profiles?.name}</p>
                        <p style={{ fontSize: '0.7rem', color: 'var(--ink-muted)', textTransform: 'capitalize' }}>{m.role}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Applications panel (creator only) */}
            {isCreator && applications.length > 0 && (
              <div style={{ marginTop: 36 }}>
                <h3 style={{ marginBottom: 4 }}>Applications ({applications.length})</h3>
                <p style={{ color: 'var(--ink-muted)', fontSize: '0.85rem', marginBottom: 16 }}>
                  Review and approve students who want to join.
                </p>
                {applications.map(app => (
                  <ApplicantRow key={app.id} app={app} onDecision={handleDecision} />
                ))}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div style={{ position: 'sticky', top: 88 }}>
            <div className="card">
              <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {/* Slots */}
                <div>
                  <p style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ink-muted)', marginBottom: 8 }}>TEAM SLOTS</p>
                  <div style={{
                    height: 6, background: 'var(--border)', borderRadius: 4, overflow: 'hidden', marginBottom: 8
                  }}>
                    <div style={{
                      height: '100%',
                      width: `${(project.slots_filled / project.slots_total) * 100}%`,
                      background: slotsLeft === 0 ? 'var(--sage)' : 'var(--terracotta)',
                      borderRadius: 4, transition: 'width 0.4s'
                    }} />
                  </div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--ink-light)' }}>
                    {project.slots_filled} / {project.slots_total} filled
                    {slotsLeft > 0 && <span style={{ color: 'var(--terracotta)', fontWeight: 600 }}> · {slotsLeft} open</span>}
                  </p>
                </div>

                {project.deadline && (
                  <div>
                    <p style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ink-muted)', marginBottom: 4 }}>DEADLINE</p>
                    <p style={{ fontSize: '0.9rem', color: 'var(--ink-light)' }}>
                      📅 {new Date(project.deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                  </div>
                )}

                {(project.github_url || project.external_url) && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {project.github_url && (
                      <a href={project.github_url} target="_blank" rel="noreferrer"
                        className="btn btn-ghost btn-sm">
                        🐙 GitHub Repository
                      </a>
                    )}
                    {project.external_url && (
                      <a href={project.external_url} target="_blank" rel="noreferrer"
                        className="btn btn-ghost btn-sm">
                        🔗 View Details
                      </a>
                    )}
                  </div>
                )}

                <div className="divider" style={{ margin: '4px 0' }} />

                {/* Action buttons */}
                {isCreator ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <p style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ink-muted)', marginBottom: 4 }}>MANAGE PROJECT</p>
                    <Link to={`/projects/${id}/edit`} className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>
                      ✏️ Edit project
                    </Link>
                    {project.status === 'Open' && (
                      <button className="btn btn-ghost" style={{ width: '100%' }} onClick={() => handleStatusChange('In Progress')}>
                        Mark as In Progress
                      </button>
                    )}
                    {project.status !== 'Completed' && (
                      <button className="btn btn-ghost" style={{ width: '100%' }} onClick={() => handleStatusChange('Completed')}>
                        Mark as Completed
                      </button>
                    )}
                    {project.status !== 'Closed' && (
                      <button className="btn btn-ghost" style={{ width: '100%', color: 'var(--ink-muted)' }} onClick={() => handleStatusChange('Closed')}>
                        Close project
                      </button>
                    )}
                  </div>
                ) : !user ? (
                  <Link to="/login" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                    Sign in to apply
                  </Link>
                ) : isMember ? (
                  <div style={{
                    textAlign: 'center', padding: '12px',
                    background: 'var(--sage-bg)', borderRadius: 'var(--radius-md)',
                    color: 'var(--sage)', fontWeight: 600, fontSize: '0.9rem'
                  }}>
                    ✅ You're on this team
                  </div>
                ) : myApp ? (
                  <div style={{
                    textAlign: 'center', padding: '12px',
                    background: myApp.status === 'approved' ? 'var(--sage-bg)' : myApp.status === 'rejected' ? '#FAE0E0' : 'var(--gold-bg)',
                    borderRadius: 'var(--radius-md)', fontSize: '0.9rem', fontWeight: 600
                  }}>
                    {myApp.status === 'pending' && '⏳ Application pending review'}
                    {myApp.status === 'approved' && '✅ Application approved!'}
                    {myApp.status === 'rejected' && '❌ Application was not approved'}
                  </div>
                ) : project.status === 'Open' && slotsLeft > 0 ? (
                  <>
                    {!showApplyForm ? (
                      <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}
                        onClick={() => setShowApplyForm(true)}>
                        Apply to join
                      </button>
                    ) : (
                      <form onSubmit={handleApply} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        <textarea
                          className="textarea"
                          placeholder="Briefly describe why you'd be a great fit… (optional)"
                          value={applyMsg}
                          onChange={e => setApplyMsg(e.target.value)}
                          style={{ minHeight: 80 }}
                        />
                        <button type="submit" className="btn btn-primary" disabled={applying}>
                          {applying ? 'Sending…' : 'Send application'}
                        </button>
                        <button type="button" className="btn btn-ghost" onClick={() => setShowApplyForm(false)}>
                          Cancel
                        </button>
                      </form>
                    )}
                  </>
                ) : (
                  <p style={{ textAlign: 'center', color: 'var(--ink-muted)', fontSize: '0.875rem' }}>
                    This project is not accepting applications.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {toast && (
        <div className={`toast toast-${toast.type}`}>{toast.msg}</div>
      )}
    </div>
  );
}