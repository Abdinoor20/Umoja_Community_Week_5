import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
export default function LoginPage() {
  const { login } = useAuth(); const navigate = useNavigate(); const location = useLocation();
  const [email, setEmail] = useState(''); const [password, setPassword] = useState('');
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault(); setError(''); setBusy(true);
    try { await login(email.trim(), password); const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname; navigate(from || '/profile', { replace: true }); }
    catch (err) { setError(err instanceof Error ? err.message : 'Sign in failed.'); }
    finally { setBusy(false); }
  }
  return <section className="page auth-page"><div className="auth-card"><p className="eyebrow">WELCOME BACK</p><h1>Sign in</h1><form onSubmit={submit} className="auth-form">
    <label htmlFor="login-email">Email</label><input id="login-email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} />
    <label htmlFor="login-password">Password</label><input id="login-password" type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} />
    {error && <p className="form-error" role="alert">{error}</p>}<button className="button button--primary" disabled={busy}>{busy ? 'Signing in...' : 'Sign in'}</button>
  </form><p>New to Umoja? <Link to="/register">Create an account</Link></p></div></section>;
}
