import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-mark">G</span>
          <span>GigHub</span>
        </Link>

        <nav className="nav-links">
          <NavLink to="/projects" className="nav-link">
            Browse Projects
          </NavLink>
          <NavLink to="/freelancers" className="nav-link">
            Top Freelancers
          </NavLink>

          {user && (
            <NavLink to="/dashboard" className="nav-link">
              Dashboard
            </NavLink>
          )}

          {user?.role === 'client' && (
            <NavLink to="/post-project" className="nav-link">
              Post Project
            </NavLink>
          )}

          {user?.role === 'admin' && (
            <NavLink to="/admin" className="nav-link">
              Admin Panel
            </NavLink>
          )}
        </nav>

        <div className="nav-actions">
          {user ? (
            <>
              <Link to="/profile" className="user-pill">
                <span>{user.name}</span>
                <span className="badge badge-role">{user.role}</span>
              </Link>
              <button onClick={handleLogout} className="btn btn-secondary btn-sm">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary btn-sm">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Join GigHub
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
