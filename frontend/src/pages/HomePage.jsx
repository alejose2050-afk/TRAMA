// Página de inicio informativa para visitantes sin cuenta o sin sesión iniciada.

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { resourcesService } from '../api/services';

export default function HomePage() {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    resourcesService
      .listCategories()
      .then((data) => setCategories(data))
      .catch(() => {});
  }, []);

  const totalResourcesCount = categories.reduce((acc, cat) => acc + (cat.resources_count || 0), 0);

  return (
    <div className="trama-container">
      {/* Hero Section (Estética original luminosa) */}
      <section className="hero-section">
        <div className="hero-grid">
          <div>
            <div className="hero-pill">
              <span className="dot" />
              <span>Red Académica Universitaria</span>
            </div>

            <h1 className="hero-title">
              Articulando herramientas y proyectos en el <span className="gradient-text">campus universitario</span>.
            </h1>

            <p className="hero-description">
              TRAMA centraliza la coordinación de múltiples herramientas técnicas, materiales, equipos y espacios
              académicos para estudiantes, docentes y coordinaciones de área.
            </p>

            <div className="hero-actions">
              <Link to="/registro" className="btn btn-amber btn-lg">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="8.5" cy="7.5" r="4" />
                  <line x1="20" y1="8" x2="20" y2="14" />
                  <line x1="23" y1="11" x2="17" y2="11" />
                </svg>
                Registrarse en TRAMA
              </Link>
              <Link to="/login" className="btn btn-outline btn-lg">
                Iniciar Sesión
              </Link>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-card-showcase">
              <div className="hero-card-header">
                <img src="/trama_logo.png" alt="TRAMA" className="hero-card-logo" />
                <div>
                  <span className="hero-card-tag">Campus Central</span>
                  <div className="hero-card-sub">Gestión de Recursos</div>
                </div>
              </div>

              <ul className="hero-features-list">
                <li className="hero-feature-item">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <span>
                    <strong>Solicitudes estudiantiles:</strong> Los estudiantes solicitan las herramientas y recursos que necesiten para sus actividades.
                  </span>
                </li>
                <li className="hero-feature-item">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <span>
                    <strong>Gestión docente:</strong> Los profesores montan actividades, asignan herramientas a los alumnos y aprueban préstamos.
                  </span>
                </li>
                <li className="hero-feature-item">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <span>
                    <strong>Transparencia:</strong> Control de disponibilidad verificado en tiempo real sin cruces de horarios.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Barra de Estadísticas */}
      <section className="stats-bar">
        <div className="stat-item">
          <div className="stat-value">{totalResourcesCount}</div>
          <div className="stat-label">Herramientas y recursos</div>
        </div>
        <div className="stat-item">
          <div className="stat-value highlight">{categories.length}</div>
          <div className="stat-label">Áreas de equipamiento</div>
        </div>
        <div className="stat-item">
          <div className="stat-value" style={{ fontSize: '1.45rem' }}>
            Campus Central
          </div>
          <div className="stat-label">Comunidad Universitaria</div>
        </div>
        <div className="stat-item">
          <div className="stat-value">100%</div>
          <div className="stat-label">Disponibilidad verificada</div>
        </div>
      </section>

      {/* Información General de Áreas (Sin tarjetas de catálogo ni botones de solicitud) */}
      {categories.length > 0 && (
        <section id="areas">
          <div className="section-header">
            <span className="section-tag">Áreas de Equipamiento</span>
            <h2 className="section-title">¿Qué integra la plataforma?</h2>
            <p className="section-subtitle">
              Inicia sesión con tu cuenta universitaria para explorar el catálogo completo y gestionar tus solicitudes.
            </p>
          </div>

          <div className="categories-grid">
            {categories.map((cat) => (
              <div key={cat.id} className="category-card">
                <div className="category-card-top">
                  <div className="category-icon-wrapper">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect width="7" height="7" x="3" y="3" rx="1" />
                      <rect width="7" height="7" x="14" y="3" rx="1" />
                      <rect width="7" height="7" x="14" y="14" rx="1" />
                      <rect width="7" height="7" x="3" y="14" rx="1" />
                    </svg>
                  </div>
                  <span className="badge badge-amber">Área Activa</span>
                </div>

                <h3 className="category-title">{cat.name}</h3>
                <p className="category-desc">{cat.description}</p>

                <div className="category-footer">
                  <span>{cat.resources_count} recursos disponibles</span>
                  <span style={{ color: 'var(--trama-text-muted)' }}>Uso universitario</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Flujo en 3 Pasos */}
      <section id="como-funciona" className="workflow-section">
        <div className="section-header" style={{ marginBottom: '24px' }}>
          <span className="section-tag">Flujo de Préstamo</span>
          <h2 className="section-title">¿Cómo funciona TRAMA?</h2>
          <p className="section-subtitle">
            Tres pasos sencillos para solicitar herramientas o recibir asignaciones de tus docentes.
          </p>
        </div>

        <div className="workflow-grid">
          <div className="step-card">
            <div className="step-badge">1</div>
            <h4 className="step-title">1. Inicia sesión</h4>
            <p className="step-desc">
              Accede con tu cuenta de estudiante o docente para visualizar el catálogo privado de herramientas y espacios.
            </p>
          </div>
          <div className="step-card step-amber">
            <div className="step-badge">2</div>
            <h4 className="step-title">2. Solicita o asigna</h4>
            <p className="step-desc">
              Los estudiantes solicitan las herramientas para su proyecto; los docentes montan actividades asignando recursos.
            </p>
          </div>
          <div className="step-card">
            <div className="step-badge">3</div>
            <h4 className="step-title">3. Aprobación y entrega</h4>
            <p className="step-desc">
              El docente confirma la disponibilidad sin cruces de horario y registra la devolución al finalizar la actividad.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
