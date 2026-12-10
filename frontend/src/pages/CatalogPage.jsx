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
  const [selectedStatus, setSelectedStatus] = useState('');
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
    let active = true;
    const params = {};
    if (selectedCategory) params.category = selectedCategory;
    if (selectedStatus) params.status = selectedStatus;
    if (search.trim()) params.search = search.trim();

    resourcesService
      .listResources(params)
      .then((data) => {
        if (!active) return;
        setResources(data);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedCategory, selectedStatus, search]);

  return (
    <div className="trama-container" style={{ padding: '36px 20px' }}>
      <div className="card" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '18px' }}>
          <div>
            <span className="badge badge-cobalt" style={{ marginBottom: '8px' }}>
              Inventario Universitario
            </span>
            <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--trama-navy-deep)' }}>
              Catálogo de Herramientas y Recursos
            </h1>
            <p style={{ fontSize: '0.9rem', color: 'var(--trama-text-muted)' }}>
              Busca herramientas, materiales, equipos y espacios disponibles para tus actividades académicas.
            </p>
          </div>
          <Link to="/panel" className="btn btn-outline">
            Ir a mi Panel &rarr;
          </Link>
        </div>

        <div className="form-row">
          <div>
            <label className="form-label" htmlFor="search-input">
              Buscar recurso o código
            </label>
            <input
              id="search-input"
              type="text"
              className="form-input"
              placeholder="Ej. Kit de Electrónica, HER-001, Taller..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div>
            <label className="form-label" htmlFor="category-select">
              Categoría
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
          <div>
            <label className="form-label" htmlFor="status-select">
              Disponibilidad
            </label>
            <select
              id="status-select"
              className="form-select"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="">Todos los estados</option>
              <option value="available">Disponible</option>
              <option value="maintenance">En Mantenimiento</option>
              <option value="inactive">Inactivo</option>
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
          No se encontraron herramientas o recursos con los filtros seleccionados.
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
                {res.description || 'Herramienta disponible para actividades académicas.'}
              </p>
              <div style={{ fontSize: '0.82rem', color: 'var(--trama-navy-surface)', borderTop: '1px solid var(--trama-border)', paddingTop: '10px' }}>
                <div>
                  <strong>Ubicación:</strong> {res.location}
                </div>
                <div>
                  <strong>Responsable:</strong> {res.manager_name}
                </div>
              </div>

              {user?.role === 'user' ? (
                res.status === 'available' ? (
                  <Link
                    to={`/panel?recurso=${res.id}`}
                    className="btn btn-primary btn-sm"
                    style={{ marginTop: '6px' }}
                  >
                    Solicitar herramienta &rarr;
                  </Link>
                ) : (
                  <button type="button" className="btn btn-outline btn-sm" disabled style={{ marginTop: '6px' }}>
                    No disponible actualmente
                  </button>
                )
              ) : (
                <Link
                  to={`/panel?recurso=${res.id}`}
                  className="btn btn-outline btn-sm"
                  style={{ marginTop: '6px' }}
                >
                  Asignar / Gestionar en Panel &rarr;
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
