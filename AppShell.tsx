import { Link, NavLink, Outlet } from "react-router-dom";
import { enabledModules } from "../modules";
import { useAuth } from "../auth/AuthContext";

export default function AppShell() {
  const { user, logout } = useAuth();
  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header__inner">
          <Link className="brand" to="/" aria-label="Umoja Community home">
            <span className="brand__mark" aria-hidden="true">U</span>
            <span>Umoja Community</span>
          </Link>

          <nav className="main-navigation" aria-label="Main navigation">
            <NavLink to="/" end className={({ isActive }) =>
              isActive ? "nav-link nav-link--active" : "nav-link"
            }>
              Communities
            </NavLink>

            {enabledModules.map((module) => (
              <NavLink
                key={module.id}
                to={module.path}
                className={({ isActive }) =>
                  isActive ? "nav-link nav-link--active" : "nav-link"
                }
              >
                {module.name}
              </NavLink>
            ))}
          </nav>
          <div className="account-navigation">
            {user ? <><Link className="nav-link" to="/profile">{user.name}</Link><button className="button button--secondary header-auth-button" onClick={() => { void logout(); }}>Sign out</button></> : <><Link className="nav-link" to="/login">Sign in</Link><Link className="button button--primary header-auth-button" to="/register">Register</Link></>}
          </div>
        </div>
      </header>

      <main className="main-content">
        <Outlet />
      </main>

      <footer className="app-footer">
        <div className="app-footer__inner">
          <span>Umoja Community</span>
          <span>Connecting people. Building stronger communities.</span>
        </div>
      </footer>
    </div>
  );
}
