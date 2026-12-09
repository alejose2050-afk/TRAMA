import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { resourcesService } from '../api/services';
import { ResourceStatusBadge } from '../components/Badges';
import { useAuth } from '../context/AuthContext';

export default function CatalogPage() {
  const { user } = useAuth();
  const [categories, setCategories] = useState([]);
  const [resources, setResources] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    resourcesService
      .listCategories()
      .then((data) => setCategories(data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (selectedCategory) params.category = selectedCategory;
    if (search.trim()) params.search = search.trim();

    resourcesService
      .listResources(params)
      .then((data) => {
        setResources(data);
        setError('');
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [selectedCategory, search]);

  return (
    <div className="trama-container" style={{ padding: '36px 20px' }}>
      <section
        className="card"
        style={{
          marginBottom: '28px',
          background: 'linear-gradient(135deg, #0b192c 0%, #1e3a8a 100%)',
          color: '#ffffff',
        }}
      >
        <span className="badge badge-amber" style={{ marginBottom: '12px' }}>
          Catálogo Universitario en Tiempo Real
        </span>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '10px', lineHeight: 1.2 }}>
          Articulación de Recursos y Espacios Académicos
        </h1>
        <p style={{ maxWidth: '680px', color: '#cbd5e1', marginBottom: '20px' }}>
          Consulta la disponibilidad de video beams, laboratorios de computación, auditorios y accesorios para tus
          actividades y proyectos universitarios.
        </p>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          {user ? (
            <Link to="/panel" className="btn btn-amber">
              Ir a mi Panel ({user.role_display}) &rarr;
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn btn-amber">
                Iniciar Sesión para Solicitar
              </Link>
              <Link to="/registro" className="btn btn-outline">
                Crear Cuenta de Estudiante
              </Link>
            </>
          )}
        </div>
      </section>

      <div className="card" style={{ marginBottom: '24px' }}>
        <div className="form-row">
          <div>
            <label className="form-label" htmlFor="search-input">
              Buscar recurso o código
            </label>
            <input
              id="search-input"
              type="text"
              className="form-input"
              placeholder="Ej. Video Beam, LAB-002, Auditorio..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div>
            <label className="form-label" htmlFor="category-select">
              Filtrar por categoría
            </label>
            <select
              id="category-select"
              className="form-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="">Todas las categorías</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name} ({cat.resources_count})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="card" style={{ textAlign: 'center', color: 'var(--trama-text-muted)' }}>
          Cargando catálogo desde el backend...
        </div>
      ) : resources.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', color: 'var(--trama-text-muted)' }}>
          No se encontraron recursos con los filtros seleccionados.
        </div>
      ) : (
        <div className="cards-grid">
          {resources.map((res) => (
            <div key={res.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                <span className="badge badge-cobalt">{res.code}</span>
                <ResourceStatusBadge status={res.status} label={res.status_display} />
              </div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--trama-navy-deep)' }}>{res.name}</h3>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--trama-cyan)' }}>
                {res.category_name}
              </div>
              <p style={{ fontSize: '0.88rem', color: 'var(--trama-text-muted)', flex: 1 }}>
                {res.description || 'Recurso disponible para actividades académicas.'}
              </p>
              <div style={{ fontSize: '0.82rem', color: 'var(--trama-navy-surface)', borderTop: '1px solid var(--trama-border)', paddingTop: '10px' }}>
                <div>
                  <strong>Ubicación:</strong> {res.location}
                </div>
                <div>
                  <strong>Responsable:</strong> {res.manager_name}
                </div>
              </div>
              {user ? (
                <Link
                  to={`/panel?recurso=${res.id}`}
                  className="btn btn-primary btn-sm"
                  style={{ marginTop: '6px' }}
                >
                  Solicitar este recurso &rarr;
                </Link>
              ) : (
                <Link to="/login" className="btn btn-outline btn-sm" style={{ marginTop: '6px' }}>
                  Inicia sesión para solicitar
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
