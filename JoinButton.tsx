import { useState } from 'react';
import { apiRequest } from '../api/http';
import { useAuth } from '../auth/AuthContext';
export default function JoinButton({ communityId }: { communityId: string }) {
  const { user } = useAuth(); const [joined, setJoined] = useState(false); const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  async function join() { setBusy(true); setError('');
    try { await apiRequest(`/communities/${encodeURIComponent(communityId)}/members`, { method: 'POST', body: JSON.stringify({}) }); setJoined(true); }
    catch (err) { setError(err instanceof Error ? err.message : 'Could not join this community.'); }
    finally { setBusy(false); }
  }
  if (!user) return <p className="join-hint"> <a href="/login">Sign in</a> to join this community.</p>;
  return <div className="join-control"><button className="button button--primary" onClick={join} disabled={busy || joined}>{busy ? 'Joining...' : joined ? 'Joined' : 'Join community'}</button>{error && <p className="form-error" role="alert">{error}</p>}</div>;
}
