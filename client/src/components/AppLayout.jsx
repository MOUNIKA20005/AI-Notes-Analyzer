import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AppLayout = () => {
  const { user, logout } = useAuth();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <Link to="/dashboard" className="brand-block">
            <span className="brand-mark">AI</span>
            <div>
              <strong>Meeting Notes</strong>
              <span>Task Extractor</span>
            </div>
          </Link>
          <nav className="nav-links">
            <NavLink to="/dashboard" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              Dashboard
            </NavLink>
            <NavLink to="/meetings/new" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              New Meeting
            </NavLink>
          </nav>
        </div>
        <div className="sidebar-footer">
          <div className="user-chip">
            <span>{user?.name?.charAt(0)?.toUpperCase() || 'U'}</span>
            <div>
              <strong>{user?.name || 'User'}</strong>
              <p>{user?.email}</p>
            </div>
          </div>
          <button className="button button--ghost" onClick={logout} type="button">
            Logout
          </button>
        </div>
      </aside>
      <main className="content-area">
        <header className="topbar">
          <div>
            <p className="eyebrow">AI powered note extraction</p>
            <h1>Meeting intelligence workspace</h1>
          </div>
          <Link to="/meetings/new" className="button button--primary">
            Upload Meeting
          </Link>
        </header>
        <Outlet />
      </main>
    </div>
  );
};

export default AppLayout;
