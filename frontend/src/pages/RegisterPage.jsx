// Pantalla de registro para nuevos estudiantes universitarios.

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    department: '',
    password: '',
    password_confirm: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register(form);
      navigate('/panel');
    } catch (err) {
      setError(err.message || 'No se pudo completar el registro.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="trama-container">
      <div className="auth-wrapper" style={{ maxWidth: '560px' }}>
        <div className="card">
          <div style={{ textAlign: 'center', marginBottom: '20px' }}>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--trama-navy-deep)' }}>
              Crear Cuenta Universitaria
            </h1>
            <p style={{ fontSize: '0.88rem', color: 'var(--trama-text-muted)' }}>
              El registro público asigna el rol de Estudiante.
            </p>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="first_name">
                  Nombres
                </label>
                <input
                  id="first_name"
                  name="first_name"
                  className="form-input"
                  value={form.first_name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="last_name">
                  Apellidos
                </label>
                <input
                  id="last_name"
                  name="last_name"
                  className="form-input"
                  value={form.last_name}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="email">
                Correo personal (Gmail o Hotmail)
              </label>
              <input
                id="email"
                name="email"
                type="email"
                className="form-input"
                placeholder="usuario@gmail.com o usuario@hotmail.com"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="department">
                Facultad / Escuela o Departamento Académico
              </label>
              <input
                id="department"
                name="department"
                className="form-input"
                placeholder="Ej. Facultad de Ingeniería - Informática"
                value={form.department}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="password">
                  Contraseña
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  className="form-input"
                  value={form.password}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="password_confirm">
                  Confirmar contraseña
                </label>
                <input
                  id="password_confirm"
                  name="password_confirm"
                  type="password"
                  className="form-input"
                  value={form.password_confirm}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn btn-amber" style={{ width: '100%' }} disabled={submitting}>
              {submitting ? 'Registrando...' : 'Completar Registro'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '18px', fontSize: '0.88rem', color: 'var(--trama-text-muted)' }}>
            ¿Ya tienes cuenta? <Link to="/login">Inicia sesión aquí</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
