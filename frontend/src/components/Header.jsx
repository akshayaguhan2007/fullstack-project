import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Header({ toggleCart, cartCount, onLoginClick }) {
  const { user, logout } = useAuth();

  return (
    <header className="glass" style={{ borderRadius: '0', borderLeft: 'none', borderRight: 'none', borderTop: 'none' }}>
      <div className="container">
        <nav>
          <Link to="/" className="logo">Foodie<span style={{ color: '#f8fafc' }}>App</span></Link>
          <div className="nav-links">
            <Link to="/">Menu</Link>
            {user?.role === 'ADMIN' && <Link to="/admin">Admin</Link>}
            {user ? (
              <>
                <span style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Hi, {user.name}</span>
                <button className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }} onClick={logout}>Logout</button>
              </>
            ) : (
              <button className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }} onClick={onLoginClick}>Sign In</button>
            )}
            <button className="btn" onClick={toggleCart}>
              Cart ({cartCount})
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
}

export default Header;
