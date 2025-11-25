import { Link, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import coffeeIcon from '../assets/logo.png';

function Header() {
  const auth = useAuth();
  const cart = useCart();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    // Si se requiere, podríamos refrescar el perfil desde Xano.
    // auth.refreshMe();
  }, []);

  const handleLogout = async () => {
    auth.logout();
    navigate('/');
    setIsMenuOpen(false);
  };

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark sticky-top shadow">
      <div className="container">
        <Link className="navbar-brand d-flex align-items-center gap-2" to="/" onClick={closeMenu}>
          <img src={coffeeIcon} alt="Coffee Daisy Logo" style={{ width: '24px', height: '24px' }} />
          Coffee Daisy
        </Link>
        
        {/* Hamburger button */}
        <button 
          className="navbar-toggler" 
          type="button" 
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-expanded={isMenuOpen}
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Collapsible menu */}
        <div className={`collapse navbar-collapse ${isMenuOpen ? 'show' : ''}`}>
          <ul className="navbar-nav ms-auto">
            <li className="nav-item">
              <Link className="nav-link" to="/blog" onClick={closeMenu}>Blog</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/products" onClick={closeMenu}>Productos</Link>
            </li>
            <li className="nav-item position-relative">
              <Link className="nav-link" to="/cart" onClick={closeMenu}>
                Carrito
                {cart.items.length > 0 && (
                  <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                    {cart.items.length}
                  </span>
                )}
              </Link>
            </li>
            {auth?.isAuthenticated ? (
              <>
                {auth?.user?.role === 'admin' && (
                  <>
                    <li className="nav-item">
                      <Link className="nav-link" to="/dashboard" onClick={closeMenu}>Dashboard</Link>
                    </li>
                    <li className="nav-item">
                      <Link className="nav-link" to="/admin/orders" onClick={closeMenu}>Órdenes</Link>
                    </li>
                    <li className="nav-item">
                      <Link className="nav-link" to="/admin/users" onClick={closeMenu}>Usuarios</Link>
                    </li>
                  </>
                )}
                <li className="nav-item">
                  <Link className="nav-link" to="/profile" onClick={closeMenu}>Perfil</Link>
                </li>
                <li className="nav-item">
                  <button className="btn btn-danger btn-sm ms-lg-2 mt-2 mt-lg-0" onClick={handleLogout}>Logout</button>
                </li>
              </>
            ) : (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/login" onClick={closeMenu}>Login</Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/register" onClick={closeMenu}>Register</Link>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}

export default Header;
