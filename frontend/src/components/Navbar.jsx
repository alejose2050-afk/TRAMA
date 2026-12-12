// Barra superior de navegación: cambia sus opciones según si es visitante o usuario con sesión.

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
            <img src="/trama_logo.png" alt="Logo Oficial TRAMA" className="trama-brand-logo" />
            <div className="trama-brand-text">
              <span className="trama-brand-title">
                TR<span className="accent-a">▲</span>MA
              </span>
              <span className="trama-brand-subtitle">Gestión de Recursos</span>
            </div>
          </Link>

          <ul className="trama-nav-links">
            {!user ? (
              <>
                <li>
                  <NavLink to="/" className="trama-nav-link" end>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                      <polyline points="9 22 9 12 15 12 15 22" />
                    </svg>
                    Inicio
                  </NavLink>
                </li>
                <li>
                  <a href="#areas" className="trama-nav-link">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect width="7" height="7" x="3" y="3" rx="1" />
                      <rect width="7" height="7" x="14" y="3" rx="1" />
                      <rect width="7" height="7" x="14" y="14" rx="1" />
                      <rect width="7" height="7" x="3" y="14" rx="1" />
                    </svg>
                    Áreas de Apoyo
                  </a>
                </li>
                <li>
                  <a href="#como-funciona" className="trama-nav-link">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10" />
                      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                      <path d="M12 17h.01" />
                    </svg>
                    ¿Cómo funciona?
                  </a>
                </li>
              </>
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
                  <span style={{ fontWeight: 700, color: 'var(--trama-navy-deep)' }}>{user.first_name}</span>
                </Link>
                <button type="button" onClick={handleLogout} className="btn btn-outline btn-sm">
                  Salir
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline">
                  Iniciar Sesión
                </Link>
                <Link to="/registro" className="btn btn-amber">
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
