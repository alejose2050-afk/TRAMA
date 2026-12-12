// Pantalla para consultar y editar la información de perfil del usuario actual.

import { useState } from 'react';
import { authService } from '../api/services';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    department: user?.profile?.department || '',
    phone: user?.profile?.phone || '',
    bio: user?.profile?.bio || '',
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setSaving(true);
    try {
      await authService.updateMe({
        first_name: form.first_name,
        last_name: form.last_name,
        profile: {
          department: form.department,
          phone: form.phone,
          bio: form.bio,
        },
      });
      await refreshUser();
      setMessage('Perfil actualizado correctamente.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="trama-container" style={{ padding: '36px 20px', maxWidth: '760px' }}>
      <div className="card" style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--trama-navy-deep)' }}>
            {user?.first_name} {user?.last_name}
          </h1>
          <div style={{ color: 'var(--trama-text-muted)', fontSize: '0.9rem' }}>{user?.email}</div>
        </div>
        <span className="badge badge-amber">{user?.role_display}</span>
      </div>

      <div className="card">
        <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '16px' }}>Información de Contacto y Adscripción</h2>
        {message && <div className="alert alert-success">{message}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="first_name">Nombres</label>
              <input id="first_name" name="first_name" className="form-input" value={form.first_name} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="last_name">Apellidos</label>
              <input id="last_name" name="last_name" className="form-input" value={form.last_name} onChange={handleChange} required />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="department">Facultad / Departamento</label>
              <input id="department" name="department" className="form-input" value={form.department} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="phone">Teléfono</label>
              <input id="phone" name="phone" className="form-input" value={form.phone} onChange={handleChange} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="bio">Descripción académica</label>
            <textarea id="bio" name="bio" rows="3" className="form-textarea" value={form.bio} onChange={handleChange} />
          </div>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Guardando...' : 'Guardar Cambios'}
          </button>
        </form>
      </div>
    </div>
  );
}
