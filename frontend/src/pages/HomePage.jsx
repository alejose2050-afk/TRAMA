import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { resourcesService } from '../api/services';
import { useAuth } from '../context/AuthContext';

export default function HomePage() {
  const { user } = useAuth();
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    resourcesService
      .listCategories()
      .then((data) => setCategories(data))
      .catch(() => {});
  }, []);

  const totalResourcesCount = categories.reduce((acc, cat) => acc + (cat.resources_count || 0), 0);

  return (
    <div className="trama-container" style={{ padding: '36px 20px' }}>
      {/* Hero + Vista Previa de la Plataforma */}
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
              Articulando herramientas, recursos y proyectos universitarios.
            </h1>
            <p style={{ color: '#cbd5e1', marginBottom: '22px' }}>
              TRAMA es una plataforma diseñada para centralizar el acceso a múltiples herramientas técnicas,
              materiales, equipos y espacios académicos, facilitando su coordinación entre estudiantes y docentes.
            </p>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              {user ? (
                <>
                  <Link to="/catalogo" className="btn btn-amber">
                    Explorar Catálogo de Recursos &rarr;
                  </Link>
                  <Link to="/panel" className="btn btn-outline">
                    Ir a mi Panel ({user.role_display})
                  </Link>
                </>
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
                  <strong>Solicitudes estudiantiles:</strong> Los estudiantes pueden solicitar las herramientas y materiales que necesiten para sus actividades.
                </span>
              </li>
              <li>
                <span style={{ color: '#fbbf24', fontWeight: 800 }}>✓</span>
                <span>
                  <strong>Gestión docente:</strong> Los profesores pueden montar actividades académicas, asignar recursos a sus alumnos y validar préstamos.
                </span>
              </li>
              <li>
                <span style={{ color: '#fbbf24', fontWeight: 800 }}>✓</span>
                <span>
                  <strong>Control de horarios:</strong> Validación automática de disponibilidad para evitar cruces de reservas.
                </span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Métricas Informativas Generales */}
      <section className="stats-grid" style={{ marginBottom: '32px' }}>
        <div className="stat-card">
          <div className="stat-card-label">Recursos Registrados</div>
          <div className="stat-card-value">{totalResourcesCount}</div>
          <div style={{ fontSize: '0.82rem', color: 'var(--trama-text-muted)' }}>Herramientas y equipos disponibles</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Áreas de Apoyo</div>
          <div className="stat-card-value" style={{ color: 'var(--trama-cobalt)' }}>{categories.length}</div>
          <div style={{ fontSize: '0.82rem', color: 'var(--trama-text-muted)' }}>Categorías activas en el campus</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Control de Acceso</div>
          <div className="stat-card-value" style={{ color: 'var(--trama-violet)' }}>RBAC</div>
          <div style={{ fontSize: '0.82rem', color: 'var(--trama-text-muted)' }}>Roles diferenciados por perfil</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Control de Horarios</div>
          <div className="stat-card-value" style={{ color: 'var(--trama-amber-dark)' }}>100%</div>
          <div style={{ fontSize: '0.82rem', color: 'var(--trama-text-muted)' }}>Prevención automática de cruces</div>
        </div>
      </section>

      {/* Resumen Informativo de Áreas (Sin tarjetas de catálogo ni botones de solicitud) */}
      {categories.length > 0 && (
        <section style={{ marginBottom: '36px' }}>
          <div style={{ marginBottom: '16px' }}>
            <span className="badge badge-cobalt" style={{ marginBottom: '8px' }}>
              Áreas de Equipamiento
            </span>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--trama-navy-deep)' }}>
              ¿Qué tipo de recursos articula la plataforma?
            </h2>
            <p style={{ fontSize: '0.9rem', color: 'var(--trama-text-muted)' }}>
              Inicia sesión con tu cuenta universitaria para explorar el catálogo detallado de herramientas disponibles.
            </p>
          </div>
          <div className="workflow-grid">
            {categories.map((cat) => (
              <div key={cat.id} className="step-card">
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--trama-cobalt)', marginBottom: '6px' }}>
                  {cat.resources_count} recursos en área
                </div>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: '6px', color: 'var(--trama-navy-deep)' }}>
                  {cat.name}
                </h3>
                <p style={{ fontSize: '0.86rem', color: 'var(--trama-text-muted)' }}>
                  {cat.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Flujo de Funcionamiento en 3 Pasos */}
      <section>
        <div style={{ marginBottom: '18px' }}>
          <span className="badge badge-amber" style={{ marginBottom: '8px' }}>
            ¿Cómo funciona?
          </span>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--trama-navy-deep)' }}>
            Flujo de préstamo y asignación académica
          </h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--trama-text-muted)' }}>
            Tres pasos claros para solicitar herramientas o recibir asignaciones de tus docentes.
          </p>
        </div>

        <div className="workflow-grid">
          <div className="step-card">
            <div className="step-badge">1</div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: '6px', color: 'var(--trama-navy-deep)' }}>
              1. Inicia sesión
            </h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--trama-text-muted)' }}>
              Accede con tu cuenta de estudiante o docente para habilitar el catálogo privado de herramientas y recursos.
            </p>
          </div>

          <div className="step-card step-amber">
            <div className="step-badge">2</div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: '6px', color: 'var(--trama-navy-deep)' }}>
              2. Solicita o asigna
            </h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--trama-text-muted)' }}>
              Los estudiantes solicitan herramientas para sus actividades, y los docentes montan actividades asignando recursos.
            </p>
          </div>

          <div className="step-card">
            <div className="step-badge">3</div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: '6px', color: 'var(--trama-navy-deep)' }}>
              3. Aprobación y devolución
            </h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--trama-text-muted)' }}>
              El docente confirma la disponibilidad sin cruces de horario y registra la devolución al finalizar la práctica.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
