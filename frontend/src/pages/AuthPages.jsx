import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

function AuthCard({ children, title, subtitle }) {
  return (
    <div className="page-wrapper" style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      minHeight: '100vh', padding: '24px'
    }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <Link to="/" style={{ textDecoration: 'none' }}>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 700,
              color: 'var(--ink)', marginBottom: 8
            }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--terracotta)', display: 'inline-block' }} />
              Campus Connect
            </div>
          </Link>
          <h2 style={{ marginBottom: 4 }}>{title}</h2>
          <p style={{ color: 'var(--ink-muted)', fontSize: '0.9rem' }}>{subtitle}</p>
        </div>
        <div className="card">
          <div className="card-body">{children}</div>
        </div>
      </div>
    </div>
  );
}

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await signIn(email, password);
      navigate('/projects');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard title="Welcome back" subtitle="Sign in to your account">
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Email</label>
          <input className="input" type="email" value={email}
            onChange={e => setEmail(e.target.value)} required placeholder="you@college.edu" />
        </div>
        <div className="form-group">
          <label className="form-label">Password</label>
          <input className="input" type="password" value={password}
            onChange={e => setPassword(e.target.value)} required placeholder="••••••••" />
        </div>
        {error && <p className="form-error" style={{ marginBottom: 12 }}>{error}</p>}
        <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
          {loading ? <><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> Signing in…</> : 'Sign in'}
        </button>
      </form>
      <p style={{ textAlign: 'center', marginTop: 20, fontSize: '0.875rem', color: 'var(--ink-muted)' }}>
        New to Campus Connect? <Link to="/signup">Create an account</Link>
      </p>
    </AuthCard>
  );
}

export function SignupPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const { signUp } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await signUp(form.email, form.password, form.name);
      setSuccess(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (success) return (
    <AuthCard title="Check your email 📬" subtitle="">
      <div style={{ textAlign: 'center', padding: '16px 0' }}>
        <div style={{ fontSize: '3rem', marginBottom: 16 }}>✉️</div>
        <p style={{ color: 'var(--ink-light)', lineHeight: 1.6 }}>
          We sent a confirmation link to <strong>{form.email}</strong>.
          Click it to activate your account, then sign in.
        </p>
        <Link to="/login" className="btn btn-primary" style={{ marginTop: 24, display: 'inline-flex' }}>
          Go to sign in
        </Link>
      </div>
    </AuthCard>
  );

  return (
    <AuthCard title="Create your profile" subtitle="Join your campus builder community">
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Full name</label>
          <input className="input" type="text" value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            required placeholder="Priya Sharma" />
        </div>
        <div className="form-group">
          <label className="form-label">Email</label>
          <input className="input" type="email" value={form.email}
            onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
            required placeholder="priya@college.edu" />
        </div>
        <div className="form-group">
          <label className="form-label">Password</label>
          <input className="input" type="password" value={form.password}
            onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
            required minLength={8} placeholder="At least 8 characters" />
        </div>
        {error && <p className="form-error" style={{ marginBottom: 12 }}>{error}</p>}
        <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
          {loading ? <><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> Creating account…</> : 'Create account'}
        </button>
      </form>
      <p style={{ textAlign: 'center', marginTop: 20, fontSize: '0.875rem', color: 'var(--ink-muted)' }}>
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
    </AuthCard>
  );
}