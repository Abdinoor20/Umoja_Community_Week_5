import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
export default function RegisterPage() {
  const { register } = useAuth(); const navigate = useNavigate();
  const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [password, setPassword] = useState('');
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent) { event.preventDefault(); setError(''); setBusy(true);
    try { await register({ name: name.trim(), email: email.trim(), password }); navigate('/profile', { replace: true }); }
    catch (err) { setError(err instanceof Error ? err.message : 'Registration failed.'); }
    finally { setBusy(false); }
  }
  return <section className="page auth-page"><div className="auth-card"><p className="eyebrow">JOIN UMOJA</p><h1>Create account</h1><form onSubmit={submit} className="auth-form">
    <label htmlFor="register-name">Full name</label><input id="register-name" autoComplete="name" required minLength={2} value={name} onChange={e => setName(e.target.value)} />
    <label htmlFor="register-email">Email</label><input id="register-email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} />
    <label htmlFor="register-password">Password</label><input id="register-password" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={e => setPassword(e.target.value)} />
    {error && <p className="form-error" role="alert">{error}</p>}<button className="button button--primary" disabled={busy}>{busy ? 'Creating account...' : 'Create account'}</button>
  </form><p>Already registered? <Link to="/login">Sign in</Link></p></div></section>;
}
