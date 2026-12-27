import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { apiRequest } from '../api/http';
import { useAuth } from '../auth/AuthContext';
export default function ProfilePage() {
  const { user, updateUser, refreshMe } = useAuth();
  const [name, setName] = useState(user?.name ?? ''); const [bio, setBio] = useState(user?.bio ?? '');
  const [location, setLocation] = useState(user?.location ?? ''); const [skills, setSkills] = useState((user?.skills ?? []).join(', '));
  const [busy, setBusy] = useState(false); const [message, setMessage] = useState(''); const [error, setError] = useState('');
  useEffect(() => { setName(user?.name ?? ''); setBio(user?.bio ?? ''); setLocation(user?.location ?? ''); setSkills((user?.skills ?? []).join(', ')); }, [user]);
  async function submit(event: FormEvent) { event.preventDefault(); if (!user) return; setBusy(true); setError(''); setMessage('');
    const payload = { name: name.trim(), bio: bio.trim(), location: location.trim(), skills: skills.split(',').map(s => s.trim()).filter(Boolean) };
    try {
      const result = await apiRequest<Record<string, unknown>>(`/users/${encodeURIComponent(user.id)}`, { method: 'PATCH', body: JSON.stringify(payload) });
      if (result && (result.user || result.id || result._id)) {
        const raw = (result.user ?? result) as Record<string, unknown>;
        updateUser({ ...user, name: String(raw.name ?? payload.name), bio: String(raw.bio ?? payload.bio), location: String(raw.location ?? payload.location), skills: Array.isArray(raw.skills) ? raw.skills.map(String) : payload.skills });
      } else { await refreshMe(); }
      setMessage('Your profile has been updated.');
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not update profile.'); }
    finally { setBusy(false); }
  }
  return <section className="page"><div className="page-heading"><p className="eyebrow">YOUR ACCOUNT</p><h1>My profile</h1><p className="page-intro">Keep your personal information up to date.</p></div>
    <form className="profile-form" onSubmit={submit}><label htmlFor="profile-name">Full name</label><input id="profile-name" required value={name} onChange={e => setName(e.target.value)} />
      <label htmlFor="profile-email">Email</label><input id="profile-email" type="email" value={user?.email ?? ''} readOnly disabled />
      <label htmlFor="profile-bio">About me</label><textarea id="profile-bio" rows={4} value={bio} onChange={e => setBio(e.target.value)} />
      <label htmlFor="profile-location">Location</label><input id="profile-location" value={location} onChange={e => setLocation(e.target.value)} />
      <label htmlFor="profile-skills">Skills (separate with commas)</label><input id="profile-skills" value={skills} onChange={e => setSkills(e.target.value)} />
      {error && <p className="form-error" role="alert">{error}</p>}{message && <p className="form-success" role="status">{message}</p>}
      <button className="button button--primary" disabled={busy}>{busy ? 'Saving...' : 'Save profile'}</button>
    </form></section>;
}
