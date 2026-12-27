import { Navigate, Route, Routes } from 'react-router-dom';
import AppShell from './core/layout/AppShell';
import CommunitiesPage from './core/pages/CommunitiesPage';
import CommunityPage from './core/pages/CommunityPage';
import NotFoundPage from './core/pages/NotFoundPage';
import { enabledModules } from './core/modules';
import LoginPage from './core/pages/LoginPage';
import RegisterPage from './core/pages/RegisterPage';
import ProfilePage from './core/pages/ProfilePage';
import RequireAuth from './core/auth/RequireAuth';
import { useAuth } from './core/auth/AuthContext';
export default function App() {
  const { user } = useAuth();
  return <Routes>
    <Route path="/" element={<AppShell />}>
      <Route index element={<CommunitiesPage />} />
      <Route path="communities/:id" element={<CommunityPage />} />
      <Route path="login" element={user ? <Navigate to="/profile" replace /> : <LoginPage />} />
      <Route path="register" element={user ? <Navigate to="/profile" replace /> : <RegisterPage />} />
      <Route element={<RequireAuth />}><Route path="profile" element={<ProfilePage />} /></Route>
      {enabledModules.map(module => <Route key={module.id} path={module.path.replace(/^\//, '')} element={<section className="page state-panel"><h1>{module.name}</h1><p>This module is enabled and ready for its page implementation.</p></section>} />)}
      <Route path="*" element={<NotFoundPage />} />
    </Route>
  </Routes>;
}
