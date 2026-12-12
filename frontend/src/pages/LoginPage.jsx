// Pantalla de inicio de sesión mediante correo y contraseña.

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate('/panel');
    } catch (err) {
      setError(err.message || 'Credenciales incorrectas.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="trama-container">
      <div className="auth-wrapper">
        <div className="card">
          <div style={{ textAlign: 'center', marginBottom: '22px' }}>
            <img src="/trama_logo.png" alt="TRAMA" style={{ width: '56px', height: '56px', marginBottom: '8px' }} />
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--trama-navy-deep)' }}>
              Acceso a TRAMA
            </h1>
            <p style={{ fontSize: '0.88rem', color: 'var(--trama-text-muted)' }}>
              Ingresa con tu correo registrado (Gmail o Hotmail).
            </p>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="email">
                Correo electrónico
              </label>
              <input
                id="email"
                type="email"
                className="form-input"
                placeholder="usuario@gmail.com o usuario@hotmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="password">
                Contraseña
              </label>
              <input
                id="password"
                type="password"
                className="form-input"
                placeholder="Ingresa tu contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
              {submitting ? 'Verificando...' : 'Ingresar a la Plataforma'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '18px', fontSize: '0.88rem', color: 'var(--trama-text-muted)' }}>
            ¿No tienes cuenta? <Link to="/registro">Regístrate como estudiante</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
