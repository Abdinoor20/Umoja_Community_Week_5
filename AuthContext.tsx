import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { apiRequest, setAccessToken } from '../api/http';

export interface User {
  id: string;
  name: string;
  email: string;
  bio?: string;
  location?: string;
  skills?: string[];
}
interface AuthResponse { accessToken?: string; user?: Record<string, unknown>; }
interface AuthContextValue {
  user: User | null; loading: boolean; login(email: string, password: string): Promise<void>;
  register(input: { name: string; email: string; password: string }): Promise<void>;
  logout(): Promise<void>; refreshMe(): Promise<void>; updateUser(user: User): void;
}
const AuthContext = createContext<AuthContextValue | undefined>(undefined);
let restoreInFlight: Promise<AuthResponse> | null = null;
function restoreSession() {
  if (!restoreInFlight) {
    restoreInFlight = apiRequest<AuthResponse>('/auth/refresh', { method: 'POST' })
      .finally(() => { restoreInFlight = null; });
  }
  return restoreInFlight;
}

function normalizeUser(raw: Record<string, unknown>): User {
  const id = raw.id ?? raw._id ?? raw.sub;
  if (!id) throw new Error('The API did not return a user ID.');
  const profile = (raw.profile && typeof raw.profile === 'object' ? raw.profile : {}) as Record<string, unknown>;
  return {
    id: String(id), name: String(raw.name ?? ''), email: String(raw.email ?? ''),
    bio: String(raw.bio ?? profile.bio ?? ''), location: String(raw.location ?? profile.location ?? ''),
    skills: Array.isArray(raw.skills) ? raw.skills.map(String) : [],
  };
}
function decodeUserId(token: string): string | null {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return payload.sub ? String(payload.sub) : payload.userId ? String(payload.userId) : null;
  } catch { return null; }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const loadCurrentUser = useCallback(async (token: string, supplied?: Record<string, unknown>) => {
    setAccessToken(token);
    if (supplied) { setUser(normalizeUser(supplied)); return; }
    const id = decodeUserId(token);
    if (!id) throw new Error('The access token does not contain a user ID.');
    const response = await apiRequest<Record<string, unknown>>(`/users/${encodeURIComponent(id)}`);
    setUser(normalizeUser((response.user ?? response) as Record<string, unknown>));
  }, []);

  const refreshMe = useCallback(async () => {
    const response = await apiRequest<AuthResponse>('/auth/refresh', { method: 'POST' });
    if (!response.accessToken) throw new Error('Refresh endpoint did not return accessToken.');
    await loadCurrentUser(response.accessToken, response.user);
  }, [loadCurrentUser]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const response = await restoreSession();
        if (!response.accessToken) throw new Error('No active session');
        if (active) await loadCurrentUser(response.accessToken, response.user);
      } catch { if (active) { setAccessToken(null); setUser(null); } }
      finally { if (active) setLoading(false); }
    })();
    return () => { active = false; };
  }, [loadCurrentUser]);

  const login = useCallback(async (email: string, password: string) => {
    const response = await apiRequest<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
    if (!response.accessToken) throw new Error('Login endpoint did not return accessToken.');
    await loadCurrentUser(response.accessToken, response.user);
  }, [loadCurrentUser]);

  const register = useCallback(async (input: { name: string; email: string; password: string }) => {
    const response = await apiRequest<AuthResponse>('/auth/register', { method: 'POST', body: JSON.stringify(input) });
    if (response.accessToken) await loadCurrentUser(response.accessToken, response.user);
    else await login(input.email, input.password);
  }, [loadCurrentUser, login]);

  const logout = useCallback(async () => {
    try { await apiRequest('/auth/logout', { method: 'POST' }); }
    finally { setAccessToken(null); setUser(null); }
  }, []);

  const value = useMemo(() => ({ user, loading, login, register, logout, refreshMe, updateUser: setUser }),
    [user, loading, login, register, logout, refreshMe]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider.');
  return context;
}
