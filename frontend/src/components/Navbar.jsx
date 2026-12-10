import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="trama-navbar">
      <div className="trama-container">
        <div className="trama-navbar-inner">
          <Link to={user ? '/panel' : '/'} className="trama-brand">
            <img src="/trama_logo.png" alt="Logo TRAMA" className="trama-brand-logo" />
            <div>
              <span className="trama-brand-title">
                TR<span className="accent-a">▲</span>MA
              </span>
              <span className="trama-brand-subtitle">Gestión de Recursos</span>
            </div>
          </Link>

          <ul className="trama-nav-links">
            {!user ? (
              <li>
                <NavLink to="/" className="trama-nav-link" end>
                  Inicio
                </NavLink>
              </li>
            ) : (
              <>
                <li>
                  <NavLink to="/panel" className="trama-nav-link">
                    {user.role === 'admin'
                      ? 'Consola Admin'
                      : user.role === 'manager'
                        ? 'Gestión Docente'
                        : 'Mis Préstamos'}
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/catalogo" className="trama-nav-link">
                    Catálogo
                  </NavLink>
                </li>
              </>
            )}
          </ul>

          <div className="trama-nav-actions">
            {user ? (
              <>
                <Link to="/perfil" className="trama-nav-link">
                  <span className="badge badge-cobalt">{user.role_display}</span>
                  <span>{user.first_name}</span>
                </Link>
                <button type="button" onClick={handleLogout} className="btn btn-outline btn-sm">
                  Salir
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline btn-sm">
                  Iniciar Sesión
                </Link>
                <Link to="/registro" className="btn btn-amber btn-sm">
                  Registrarse
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
