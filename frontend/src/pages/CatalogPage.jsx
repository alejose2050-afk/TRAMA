import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { resourcesService } from '../api/services';
import { ResourceStatusBadge } from '../components/Badges';
import { useAuth } from '../context/AuthContext';

export default function CatalogPage() {
  const { user } = useAuth();
  const [categories, setCategories] = useState([]);
  const [resources, setResources] = useState([]);
  const [totalAvailable, setTotalAvailable] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    resourcesService
      .listCategories()
      .then((data) => setCategories(data))
      .catch(() => {});

    resourcesService
      .listResources({ status: 'available' })
      .then((data) => setTotalAvailable(data.length))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    const params = {};
    if (selectedCategory) params.category = selectedCategory;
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
  }, [selectedCategory, search]);

  const totalResourcesCount = categories.reduce((acc, cat) => acc + (cat.resources_count || 0), 0);

  return (
    <div className="trama-container" style={{ padding: '36px 20px' }}>
      {/* Hero + Tarjeta Showcase de Vista Previa */}
      <section
        className="card"
        style={{
          marginBottom: '24px',
          background: 'linear-gradient(135deg, #0b192c 0%, #1e3a8a 100%)',
          color: '#ffffff',
        }}
      >
        <div className="hero-grid-2col">
          <div>
            <span className="badge badge-amber" style={{ marginBottom: '12px' }}>
              Red Académica Universitaria
            </span>
            <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '12px', lineHeight: 1.2 }}>
              Articulando recursos y proyectos en el campus universitario.
            </h1>
            <p style={{ color: '#cbd5e1', marginBottom: '22px' }}>
              TRAMA articula y centraliza el acceso a múltiples herramientas técnicas, materiales, equipos y espacios
              académicos para impulsar las actividades y proyectos de los estudiantes universitarios.
            </p>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              {user ? (
                <Link to="/panel" className="btn btn-amber">
                  Ir a mi Panel ({user.role_display}) &rarr;
                </Link>
              ) : (
                <>
                  <Link to="/registro" className="btn btn-amber">
                    Registrarse en TRAMA
                  </Link>
                  <Link to="/login" className="btn btn-outline">
                    Iniciar Sesión
                  </Link>
                </>
              )}
            </div>
          </div>

          <div className="showcase-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <img src="/trama_logo.png" alt="TRAMA" style={{ width: '42px', height: '42px', objectFit: 'contain' }} />
              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#fbbf24', textTransform: 'uppercase' }}>
                  Vista Previa de la Plataforma
                </div>
                <div style={{ fontWeight: 800, fontSize: '1.05rem', color: '#ffffff' }}>
                  ¿Qué puedes hacer en TRAMA?
                </div>
              </div>
            </div>

            <ul className="showcase-list">
              <li>
                <span style={{ color: '#fbbf24', fontWeight: 800 }}>✓</span>
                <span>
                  <strong>Préstamos coordinados:</strong> Solicita equipos y recibe aprobación directa de docentes o encargados.
                </span>
              </li>
              <li>
                <span style={{ color: '#fbbf24', fontWeight: 800 }}>✓</span>
                <span>
                  <strong>Vinculación a proyectos:</strong> Reserva recursos para defensas de grado, talleres y clases prácticas.
                </span>
              </li>
              <li>
                <span style={{ color: '#fbbf24', fontWeight: 800 }}>✓</span>
                <span>
                  <strong>Disponibilidad verificada:</strong> El sistema valida horarios automáticamente para evitar cruces de reservas.
                </span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Barra de Métricas en Tiempo Real */}
      <section className="stats-grid" style={{ marginBottom: '28px' }}>
        <div className="stat-card">
          <div className="stat-card-label">Recursos en Inventario</div>
          <div className="stat-card-value">{totalResourcesCount || resources.length}</div>
          <div style={{ fontSize: '0.82rem', color: 'var(--trama-text-muted)' }}>Equipos y espacios registrados</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Disponibles Ahora</div>
          <div className="stat-card-value" style={{ color: 'var(--trama-success)' }}>
            {totalAvailable !== null ? totalAvailable : resources.filter((r) => r.status === 'available').length}
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--trama-text-muted)' }}>Operativos para solicitud</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Categorías Activas</div>
          <div className="stat-card-value" style={{ color: 'var(--trama-cobalt)' }}>{categories.length}</div>
          <div style={{ fontSize: '0.82rem', color: 'var(--trama-text-muted)' }}>Áreas de equipamiento</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Control de Horarios</div>
          <div className="stat-card-value" style={{ color: 'var(--trama-amber-dark)' }}>100%</div>
          <div style={{ fontSize: '0.82rem', color: 'var(--trama-text-muted)' }}>Validación automática de cruces</div>
        </div>
      </section>

      {/* Buscador y Filtros del Catálogo */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <div style={{ marginBottom: '14px' }}>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--trama-navy-deep)' }}>
            Catálogo de Recursos Disponibles
          </h2>
          <p style={{ fontSize: '0.88rem', color: 'var(--trama-text-muted)' }}>
            Explora los equipos y espacios universitarios registrados en la base de datos.
          </p>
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
              placeholder="Ej. Kit de Electrónica, Herramienta, Taller..."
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
        <div className="cards-grid" style={{ marginBottom: '36px' }}>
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

      {/* Flujo de Préstamo en 3 Pasos (¿Cómo funciona?) */}
      <section>
        <div style={{ marginBottom: '18px' }}>
          <span className="badge badge-cobalt" style={{ marginBottom: '8px' }}>
            Flujo de Préstamo
          </span>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--trama-navy-deep)' }}>
            ¿Cómo solicitar un recurso en TRAMA?
          </h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--trama-text-muted)' }}>
            Tres pasos sencillos para coordinar equipos y espacios académicos sin conflictos de horario.
          </p>
        </div>

        <div className="workflow-grid">
          <div className="step-card">
            <div className="step-badge">1</div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: '6px', color: 'var(--trama-navy-deep)' }}>
              1. Ubica el recurso
            </h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--trama-text-muted)' }}>
              Consulta en el catálogo la herramienta, kit de trabajo, equipo o espacio disponible para tu actividad.
            </p>
          </div>

          <div className="step-card step-amber">
            <div className="step-badge">2</div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: '6px', color: 'var(--trama-navy-deep)' }}>
              2. Registra la solicitud
            </h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--trama-text-muted)' }}>
              Inicia sesión como estudiante, indica el nombre de tu proyecto y el horario de inicio y devolución.
            </p>
          </div>

          <div className="step-card">
            <div className="step-badge">3</div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: '6px', color: 'var(--trama-navy-deep)' }}>
              3. Aprobación y entrega
            </h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--trama-text-muted)' }}>
              El docente o gestor aprueba la solicitud verificando disponibilidad y registra la devolución al finalizar.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
