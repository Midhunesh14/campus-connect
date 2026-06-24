import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export default function Navbar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const initials = user?.user_metadata?.name
    ? user.user_metadata.name.slice(0, 2).toUpperCase()
    : user?.email?.slice(0, 2).toUpperCase() ?? '?';

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <NavLink to="/" className="nav-logo">
          <span className="nav-logo-dot" />
          Campus Connect
        </NavLink>

        <div className="nav-links">
          <NavLink to="/projects" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            Projects
          </NavLink>
          <NavLink to="/students" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            Students
          </NavLink>
          {user ? (
            <>
              <NavLink to="/projects/new" className="btn btn-sm btn-primary" style={{ marginLeft: 4 }}>
                + Post Project
              </NavLink>
              <NavLink to={`/profile/${user.id}`} className="nav-avatar" style={{ marginLeft: 8 }}>
                {initials}
              </NavLink>
              <button className="btn btn-sm btn-ghost" onClick={handleSignOut} style={{ marginLeft: 4 }}>
                Sign out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                Sign in
              </NavLink>
              <NavLink to="/signup" className="btn btn-sm btn-primary" style={{ marginLeft: 4 }}>
                Join
              </NavLink>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}