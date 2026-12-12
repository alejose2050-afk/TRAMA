// Panel principal del usuario autenticado: adapta formularios y tablas según su rol (Estudiante, Docente o Admin).

import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { authService, loansService, resourcesService } from '../api/services';
import { LoanStatusBadge, ResourceStatusBadge } from '../components/Badges';
import { useAuth } from '../context/AuthContext';

function formatDateTime(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleString('es-VE', {
    dateStyle: 'short',
    timeStyle: 'short',
  });
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const preselectedResource = searchParams.get('recurso') || '';

  const [loans, setLoans] = useState([]);
  const [resources, setResources] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [students, setStudents] = useState([]);
  const [allStudents, setAllStudents] = useState([]);
  const [managedUsers, setManagedUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [enrollForm, setEnrollForm] = useState({ subject_id: '', student_id: '' });

  // Formulario nueva solicitud (Exclusivo para Estudiantes inscritos)
  const [loanForm, setLoanForm] = useState({
    resource: preselectedResource,
    activity_title: '',
    purpose: '',
    start_datetime: '',
    end_datetime: '',
  });

  // Formulario montar actividad y asignar recurso (Exclusivo para Docente / Admin)
  const [assignForm, setAssignForm] = useState({
    student_id: '',
    resource: preselectedResource,
    activity_title: '',
    purpose: '',
    start_datetime: '',
    end_datetime: '',
  });

  // Formulario nuevo recurso (Solo en materias asignadas al docente)
  const [resourceForm, setResourceForm] = useState({
    name: '',
    code: '',
    category: '',
    subject: '',
    location: '',
    description: '',
  });

  // Formulario nueva materia (Solo Administrador)
  const [subjectForm, setSubjectForm] = useState({
    name: '',
    code: '',
    teacher: '',
    description: '',
  });

  const isManagerOrAdmin = user.role === 'manager' || user.role === 'admin';

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      const [loansData, resourcesData, categoriesData, subjectsData] = await Promise.all([
        loansService.listLoans(),
        resourcesService.listResources(user.role === 'manager' ? { mine: 'true' } : {}),
        resourcesService.listCategories(),
        resourcesService.listSubjects(),
      ]);
      setLoans(loansData);
      setResources(resourcesData);
      setCategories(categoriesData);
      setSubjects(subjectsData);

      if (user.role === 'manager' || user.role === 'admin') {
        const [studentsData, allStudentsData] = await Promise.all([
          authService.listStudents(),
          authService.listAllStudents(),
        ]);
        setStudents(studentsData);
        setAllStudents(allStudentsData);
      }
      if (user.role === 'admin') {
        const usersData = await authService.listUsers();
        setManagedUsers(usersData);
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  }, [user.role]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  // Materias relevantes según rol
  const myTaughtSubjects = user.role === 'admin'
    ? subjects
    : subjects.filter((s) => s.teacher === user.id);

  const myEnrolledSubjects = subjects.filter((s) => s.is_enrolled);
  const enrolledSubjectIds = new Set(myEnrolledSubjects.map((s) => s.id));

  // Recursos que el estudiante puede solicitar (solo de sus materias inscritas)
  const requestableResources = resources.filter(
    (r) => r.status === 'available' && enrolledSubjectIds.has(r.subject)
  );

  // Alumnos filtrados según el recurso seleccionado por el docente al asignar
  const selectedAssignResource = resources.find((r) => String(r.id) === String(assignForm.resource));
  const eligibleStudentsForAssign = selectedAssignResource?.subject
    ? students.filter((st) => st.enrolled_subject_ids?.includes(selectedAssignResource.subject))
    : students;

  const handleEnroll = async (subjectId) => {
    setFeedback({ type: '', text: '' });
    try {
      await resourcesService.enrollSubject(subjectId);
      setFeedback({ type: 'success', text: 'Te inscribiste correctamente en la materia.' });
      loadDashboardData();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleUnenroll = async (subjectId) => {
    setFeedback({ type: '', text: '' });
    try {
      await resourcesService.unenrollSubject(subjectId);
      setFeedback({ type: 'success', text: 'Te retiraste de la materia.' });
      loadDashboardData();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleTeacherAddStudent = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    const targetSubjectId = enrollForm.subject_id || (myTaughtSubjects.length === 1 ? myTaughtSubjects[0].id : '');
    try {
      await resourcesService.addStudentToSubject(Number(targetSubjectId), Number(enrollForm.student_id));
      setEnrollForm({ subject_id: '', student_id: '' });
      setFeedback({ type: 'success', text: 'Alumno agregado a la materia correctamente.' });
      loadDashboardData();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleCreateLoan = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    try {
      await loansService.createLoan({
        ...loanForm,
        resource: Number(loanForm.resource),
        start_datetime: new Date(loanForm.start_datetime).toISOString(),
        end_datetime: new Date(loanForm.end_datetime).toISOString(),
      });
      setLoanForm({ resource: '', activity_title: '', purpose: '', start_datetime: '', end_datetime: '' });
      setFeedback({ type: 'success', text: 'Solicitud de préstamo enviada correctamente.' });
      loadDashboardData();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleAssignLoan = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    try {
      await loansService.assignLoan({
        ...assignForm,
        student_id: Number(assignForm.student_id),
        resource: Number(assignForm.resource),
        start_datetime: new Date(assignForm.start_datetime).toISOString(),
        end_datetime: new Date(assignForm.end_datetime).toISOString(),
      });
      setAssignForm({ student_id: '', resource: '', activity_title: '', purpose: '', start_datetime: '', end_datetime: '' });
      setFeedback({ type: 'success', text: 'Actividad montada y recurso asignado al estudiante.' });
      loadDashboardData();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleApprove = async (id) => {
    setFeedback({ type: '', text: '' });
    try {
      await loansService.approveLoan(id, 'Aprobado desde panel de gestión.');
      setFeedback({ type: 'success', text: 'Solicitud aprobada y horario reservado.' });
      loadDashboardData();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleReject = async (id) => {
    const reason = window.prompt('Indica el motivo del rechazo:');
    if (!reason || !reason.trim()) return;
    setFeedback({ type: '', text: '' });
    try {
      await loansService.rejectLoan(id, reason.trim());
      setFeedback({ type: 'success', text: 'Solicitud rechazada.' });
      loadDashboardData();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleReturn = async (id) => {
    setFeedback({ type: '', text: '' });
    try {
      await loansService.returnLoan(id);
      setFeedback({ type: 'success', text: 'Devolución registrada exitosamente.' });
      loadDashboardData();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleCancel = async (id) => {
    setFeedback({ type: '', text: '' });
    try {
      await loansService.cancelLoan(id);
      setFeedback({ type: 'success', text: 'Solicitud cancelada.' });
      loadDashboardData();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleCreateResource = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    try {
      const targetSubject = resourceForm.subject || (myTaughtSubjects.length === 1 ? myTaughtSubjects[0].id : '');
      await resourcesService.createResource({
        ...resourceForm,
        category: Number(resourceForm.category),
        subject: Number(targetSubject),
      });
      setResourceForm({ name: '', code: '', category: '', subject: '', location: '', description: '' });
      setFeedback({ type: 'success', text: 'Recurso registrado en la materia seleccionada.' });
      loadDashboardData();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleCreateSubject = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    try {
      await resourcesService.createSubject({
        ...subjectForm,
        teacher: Number(subjectForm.teacher),
      });
      setSubjectForm({ name: '', code: '', teacher: '', description: '' });
      setFeedback({ type: 'success', text: 'Materia creada y asignada al docente.' });
      loadDashboardData();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    setFeedback({ type: '', text: '' });
    try {
      await authService.updateUser(userId, { role: newRole });
      setFeedback({ type: 'success', text: 'Rol de usuario actualizado.' });
      loadDashboardData();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleToggleActive = async (targetUser) => {
    setFeedback({ type: '', text: '' });
    try {
      await authService.updateUser(targetUser.id, { is_active: !targetUser.is_active });
      setFeedback({ type: 'success', text: 'Estado de usuario actualizado.' });
      loadDashboardData();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const pendingCount = loans.filter((l) => l.status === 'pending').length;
  const approvedCount = loans.filter((l) => l.status === 'approved').length;
  const returnedCount = loans.filter((l) => l.status === 'returned').length;
  const managersList = managedUsers.filter((u) => u.role === 'manager' && u.is_active);

  return (
    <div className="trama-container" style={{ padding: '36px 20px' }}>
      {/* Encabezado de Perfil y Materias */}
      <div className="card" style={{ marginBottom: '28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <span className="badge badge-cobalt" style={{ marginBottom: '8px' }}>
            {user.role_display}
          </span>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--trama-navy-deep)' }}>
            Panel de {user.first_name} {user.last_name}
          </h1>
          <p style={{ color: 'var(--trama-text-muted)', fontSize: '0.92rem' }}>
            {user.profile?.department || 'Comunidad Universitaria'}
          </p>
        </div>

        {user.role === 'manager' && (
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {myTaughtSubjects.length > 0 ? (
              myTaughtSubjects.map((s) => (
                <span key={s.id} className="badge badge-violet" style={{ fontSize: '0.78rem', padding: '6px 12px' }}>
                  Materia: {s.name} ({s.students_count} alumnos)
                </span>
              ))
            ) : (
              <span className="badge badge-amber">Sin materias asignadas aún</span>
            )}
          </div>
        )}
      </div>

      {feedback.text && (
        <div className={`alert ${feedback.type === 'error' ? 'alert-error' : 'alert-success'}`}>{feedback.text}</div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-label">Solicitudes Pendientes</div>
          <div className="stat-card-value" style={{ color: 'var(--trama-amber-dark)' }}>{pendingCount}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Préstamos Aprobados</div>
          <div className="stat-card-value" style={{ color: 'var(--trama-success)' }}>{approvedCount}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Préstamos Devueltos</div>
          <div className="stat-card-value" style={{ color: 'var(--trama-cobalt)' }}>{returnedCount}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">
            {user.role === 'user' ? 'Materias Inscritas' : user.role === 'manager' ? 'Recursos de tus Materias' : 'Recursos Totales'}
          </div>
          <div className="stat-card-value">
            {user.role === 'user' ? myEnrolledSubjects.length : resources.length}
          </div>
        </div>
      </div>

      {/* SECCIÓN ESTUDIANTE 1: Inscripción a Materias */}
      {user.role === 'user' && (
        <div className="card" style={{ marginBottom: '28px' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '6px' }}>
            Mis Materias Académicas
          </h2>
          <p style={{ fontSize: '0.88rem', color: 'var(--trama-text-muted)', marginBottom: '16px' }}>
            Inscríbete como alumno en tus materias para habilitar la selección y solicitud de sus herramientas y recursos.
          </p>
          <div className="cards-grid">
            {subjects.map((subj) => (
              <div
                key={subj.id}
                style={{
                  border: '1px solid var(--trama-border)',
                  borderRadius: 'var(--radius-md)',
                  padding: '16px',
                  background: subj.is_enrolled ? '#f8fafc' : '#ffffff',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                  <span className="badge badge-cobalt">{subj.code}</span>
                  {subj.is_enrolled ? (
                    <span className="badge badge-success">Inscrito</span>
                  ) : (
                    <span className="badge badge-subtle">No inscrito</span>
                  )}
                </div>
                <strong style={{ fontSize: '1.02rem', color: 'var(--trama-navy-deep)' }}>{subj.name}</strong>
                <div style={{ fontSize: '0.84rem', color: 'var(--trama-text-muted)' }}>
                  Docente: <strong>{subj.teacher_name}</strong> · {subj.resources_count} recursos
                </div>
                {subj.is_enrolled ? (
                  <button type="button" onClick={() => handleUnenroll(subj.id)} className="btn btn-outline btn-sm" style={{ marginTop: '6px' }}>
                    Salir de la materia
                  </button>
                ) : (
                  <button type="button" onClick={() => handleEnroll(subj.id)} className="btn btn-amber btn-sm" style={{ marginTop: '6px' }}>
                    + Inscribirme en esta materia
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECCIÓN ESTUDIANTE 2: Solicitar Recurso (Solo recursos de materias inscritas) */}
      {user.role === 'user' && (
        <div className="card" style={{ marginBottom: '28px' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '14px' }}>Nueva Solicitud de Recurso</h2>
          {myEnrolledSubjects.length === 0 ? (
            <div className="alert alert-error">
              Aún no estás inscrito en ninguna materia. Inscríbete en al menos una materia arriba para poder seleccionar sus recursos.
            </div>
          ) : (
            <form onSubmit={handleCreateLoan}>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label" htmlFor="loan-resource">Herramienta / Recurso (de tus materias)</label>
                  <select
                    id="loan-resource"
                    className="form-select"
                    value={loanForm.resource}
                    onChange={(e) => setLoanForm((p) => ({ ...p, resource: e.target.value }))}
                    required
                  >
                    <option value="">Selecciona una herramienta disponible...</option>
                    {requestableResources.map((r) => (
                      <option key={r.id} value={r.id}>
                        [{r.subject_name}] {r.name} ({r.code}) — {r.location}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="loan-activity">Actividad académica</label>
                  <input
                    id="loan-activity"
                    className="form-input"
                    placeholder="Ej. Práctica de Electrónica / Proyecto de Grado"
                    value={loanForm.activity_title}
                    onChange={(e) => setLoanForm((p) => ({ ...p, activity_title: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label" htmlFor="loan-start">Fecha y hora de inicio</label>
                  <input
                    id="loan-start"
                    type="datetime-local"
                    className="form-input"
                    value={loanForm.start_datetime}
                    onChange={(e) => setLoanForm((p) => ({ ...p, start_datetime: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="loan-end">Fecha y hora de devolución</label>
                  <input
                    id="loan-end"
                    type="datetime-local"
                    className="form-input"
                    value={loanForm.end_datetime}
                    onChange={(e) => setLoanForm((p) => ({ ...p, end_datetime: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="loan-purpose">Propósito o observaciones</label>
                <input
                  id="loan-purpose"
                  className="form-input"
                  placeholder="Breve detalle de uso"
                  value={loanForm.purpose}
                  onChange={(e) => setLoanForm((p) => ({ ...p, purpose: e.target.value }))}
                />
              </div>

              <button type="submit" className="btn btn-primary">
                Enviar Solicitud
              </button>
            </form>
          )}
        </div>
      )}

      {/* SECCIÓN DOCENTE / ADMIN: Alumnos de tus Materias e Inscripción Directa */}
      {isManagerOrAdmin && (
        <div className="card" style={{ marginBottom: '28px' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '6px' }}>
            Alumnos Asignados a tus Materias
          </h2>
          <p style={{ fontSize: '0.88rem', color: 'var(--trama-text-muted)', marginBottom: '16px' }}>
            Los estudiantes pueden inscribirse por su cuenta, o puedes agregarlos directamente desde aquí a tu materia.
          </p>

          <form onSubmit={handleTeacherAddStudent} style={{ marginBottom: '18px' }}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="enr-subject">Materia</label>
                <select
                  id="enr-subject"
                  className="form-select"
                  value={enrollForm.subject_id || (myTaughtSubjects.length === 1 ? myTaughtSubjects[0].id : '')}
                  onChange={(e) => setEnrollForm((p) => ({ ...p, subject_id: e.target.value }))}
                  required
                >
                  <option value="">Selecciona materia...</option>
                  {myTaughtSubjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.students_count} alumnos inscritos)
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="enr-student">Estudiante registrado</label>
                <select
                  id="enr-student"
                  className="form-select"
                  value={enrollForm.student_id}
                  onChange={(e) => setEnrollForm((p) => ({ ...p, student_id: e.target.value }))}
                  required
                >
                  <option value="">Selecciona un estudiante para agregar...</option>
                  {allStudents.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.first_name} {st.last_name} ({st.email})
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <button type="submit" className="btn btn-amber" disabled={myTaughtSubjects.length === 0}>
              + Agregar Alumno a la Materia
            </button>
          </form>

          {students.length > 0 && (
            <div className="table-wrap">
              <table className="trama-table">
                <thead>
                  <tr>
                    <th>Alumno Inscrito</th>
                    <th>Correo</th>
                    <th>Materias Cursadas Contigo</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((st) => (
                    <tr key={st.id}>
                      <td><strong>{st.first_name} {st.last_name}</strong></td>
                      <td>{st.email}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          {myTaughtSubjects
                            .filter((s) => st.enrolled_subject_ids?.includes(s.id))
                            .map((s) => (
                              <span key={s.id} className="badge badge-violet">{s.name}</span>
                            ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* SECCIÓN DOCENTE / ADMIN: Montar actividad y asignar recurso a alumno de su materia */}
      {isManagerOrAdmin && (
        <div className="card" style={{ marginBottom: '28px' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '6px' }}>
            Montar Actividad y Asignar Recurso a Estudiante
          </h2>
          <p style={{ fontSize: '0.88rem', color: 'var(--trama-text-muted)', marginBottom: '16px' }}>
            Asigna directamente una herramienta o recurso de tus materias a los estudiantes inscritos en ellas.
          </p>
          <form onSubmit={handleAssignLoan}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="assign-resource">Herramienta / Recurso de tu materia</label>
                <select
                  id="assign-resource"
                  className="form-select"
                  value={assignForm.resource}
                  onChange={(e) => setAssignForm((p) => ({ ...p, resource: e.target.value, student_id: '' }))}
                  required
                >
                  <option value="">Selecciona una herramienta o recurso...</option>
                  {resources
                    .filter((r) => r.status === 'available')
                    .map((r) => (
                      <option key={r.id} value={r.id}>
                        [{r.subject_name}] {r.name} ({r.code})
                      </option>
                    ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="assign-student">Estudiante inscrito en la materia</label>
                <select
                  id="assign-student"
                  className="form-select"
                  value={assignForm.student_id}
                  onChange={(e) => setAssignForm((p) => ({ ...p, student_id: e.target.value }))}
                  required
                >
                  <option value="">
                    {eligibleStudentsForAssign.length === 0
                      ? 'No hay alumnos inscritos aún en esta materia'
                      : 'Selecciona un estudiante...'}
                  </option>
                  {eligibleStudentsForAssign.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.first_name} {st.last_name} ({st.email})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="assign-activity">Nombre de la actividad</label>
                <input
                  id="assign-activity"
                  className="form-input"
                  placeholder="Ej. Práctica de Desarrollo Web / Evaluación de Proyecto"
                  value={assignForm.activity_title}
                  onChange={(e) => setAssignForm((p) => ({ ...p, activity_title: e.target.value }))}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="assign-start">Fecha y hora de inicio</label>
                <input
                  id="assign-start"
                  type="datetime-local"
                  className="form-input"
                  value={assignForm.start_datetime}
                  onChange={(e) => setAssignForm((p) => ({ ...p, start_datetime: e.target.value }))}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="assign-end">Fecha y hora de entrega</label>
                <input
                  id="assign-end"
                  type="datetime-local"
                  className="form-input"
                  value={assignForm.end_datetime}
                  onChange={(e) => setAssignForm((p) => ({ ...p, end_datetime: e.target.value }))}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="assign-purpose">Instrucciones o propósito</label>
              <input
                id="assign-purpose"
                className="form-input"
                placeholder="Indicaciones para el estudiante"
                value={assignForm.purpose}
                onChange={(e) => setAssignForm((p) => ({ ...p, purpose: e.target.value }))}
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={eligibleStudentsForAssign.length === 0}>
              Asignar Actividad y Recurso
            </button>
          </form>
        </div>
      )}

      {/* Tabla de Solicitudes y Préstamos */}
      <div className="card" style={{ marginBottom: '28px' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '16px' }}>
          {isManagerOrAdmin ? 'Gestión de Solicitudes y Préstamos de tus Materias' : 'Mis Solicitudes de Recursos'}
        </h2>

        {loading ? (
          <p style={{ color: 'var(--trama-text-muted)' }}>Cargando solicitudes...</p>
        ) : (
          <div className="table-wrap">
            <table className="trama-table">
              <thead>
                <tr>
                  <th>Recurso / Materia</th>
                  {isManagerOrAdmin && <th>Solicitante</th>}
                  <th>Actividad</th>
                  <th>Horario</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {loans.map((loan) => (
                  <tr key={loan.id}>
                    <td>
                      <strong>{loan.resource_name}</strong>
                      <div style={{ fontSize: '0.78rem', color: 'var(--trama-text-muted)' }}>
                        {loan.resource_code} · {loan.subject_name}
                      </div>
                    </td>
                    {isManagerOrAdmin && (
                      <td>
                        <div>{loan.requester_name}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--trama-text-muted)' }}>{loan.requester_email}</div>
                      </td>
                    )}
                    <td>
                      <div>{loan.activity_title}</div>
                      {loan.review_notes && (
                        <div style={{ fontSize: '0.78rem', color: 'var(--trama-text-muted)' }}>
                          Nota: {loan.review_notes}
                        </div>
                      )}
                    </td>
                    <td style={{ fontSize: '0.82rem', color: 'var(--trama-text-muted)' }}>
                      <div>Inicio: {formatDateTime(loan.start_datetime)}</div>
                      <div>Fin: {formatDateTime(loan.end_datetime)}</div>
                    </td>
                    <td>
                      <LoanStatusBadge status={loan.status} label={loan.status_display} />
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {isManagerOrAdmin && loan.status === 'pending' && (
                          <>
                            <button type="button" onClick={() => handleApprove(loan.id)} className="btn btn-primary btn-sm">
                              ✓ Aprobar
                            </button>
                            <button type="button" onClick={() => handleReject(loan.id)} className="btn btn-danger-outline btn-sm">
                              ✕ Rechazar
                            </button>
                          </>
                        )}
                        {isManagerOrAdmin && loan.status === 'approved' && (
                          <button type="button" onClick={() => handleReturn(loan.id)} className="btn btn-amber btn-sm">
                            Registrar Devolución
                          </button>
                        )}
                        {loan.status === 'pending' && loan.requester === user.id && (
                          <button type="button" onClick={() => handleCancel(loan.id)} className="btn btn-outline btn-sm">
                            Cancelar
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {loans.length === 0 && (
                  <tr>
                    <td colSpan={isManagerOrAdmin ? 6 : 5} style={{ textAlign: 'center', color: 'var(--trama-text-muted)' }}>
                      No hay solicitudes registradas aún.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Gestión de Inventario (Solo en materias asignadas al docente) */}
      {isManagerOrAdmin && (
        <div className="card" style={{ marginBottom: '28px' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '6px' }}>
            Registrar Nuevo Recurso en tus Materias
          </h2>
          <p style={{ fontSize: '0.88rem', color: 'var(--trama-text-muted)', marginBottom: '16px' }}>
            Solo puedes agregar herramientas o recursos en las materias que tienes asignadas.
          </p>
          <form onSubmit={handleCreateResource} style={{ marginBottom: '24px' }}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="res-subject">Materia asignada</label>
                <select
                  id="res-subject"
                  className="form-select"
                  value={resourceForm.subject || (myTaughtSubjects.length === 1 ? myTaughtSubjects[0].id : '')}
                  onChange={(e) => setResourceForm((p) => ({ ...p, subject: e.target.value }))}
                  required
                >
                  <option value="">Selecciona materia...</option>
                  {myTaughtSubjects.map((s) => (
                    <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="res-name">Nombre del recurso</label>
                <input
                  id="res-name"
                  className="form-input"
                  value={resourceForm.name}
                  onChange={(e) => setResourceForm((p) => ({ ...p, name: e.target.value }))}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="res-code">Código único</label>
                <input
                  id="res-code"
                  className="form-input"
                  placeholder="Ej. HER-010"
                  value={resourceForm.code}
                  onChange={(e) => setResourceForm((p) => ({ ...p, code: e.target.value }))}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="res-cat">Categoría</label>
                <select
                  id="res-cat"
                  className="form-select"
                  value={resourceForm.category}
                  onChange={(e) => setResourceForm((p) => ({ ...p, category: e.target.value }))}
                  required
                >
                  <option value="">Selecciona...</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="res-loc">Ubicación</label>
                <input
                  id="res-loc"
                  className="form-input"
                  value={resourceForm.location}
                  onChange={(e) => setResourceForm((p) => ({ ...p, location: e.target.value }))}
                  required
                />
              </div>
            </div>
            <button type="submit" className="btn btn-amber" disabled={myTaughtSubjects.length === 0}>
              Agregar Recurso a la Materia
            </button>
          </form>

          <div className="table-wrap">
            <table className="trama-table">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Recurso</th>
                  <th>Materia</th>
                  <th>Categoría</th>
                  <th>Ubicación</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {resources.map((r) => (
                  <tr key={r.id}>
                    <td><strong>{r.code}</strong></td>
                    <td>{r.name}</td>
                    <td><span className="badge badge-violet">{r.subject_name}</span></td>
                    <td>{r.category_name}</td>
                    <td>{r.location}</td>
                    <td><ResourceStatusBadge status={r.status} label={r.status_display} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Gestión de Materias y Usuarios (Solo Administrador) */}
      {user.role === 'admin' && (
        <>
          <div className="card" style={{ marginBottom: '28px' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '14px' }}>
              Gestión de Materias y Docentes Asignados
            </h2>
            <form onSubmit={handleCreateSubject} style={{ marginBottom: '20px' }}>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label" htmlFor="subj-name">Nombre de la materia</label>
                  <input
                    id="subj-name"
                    className="form-input"
                    value={subjectForm.name}
                    onChange={(e) => setSubjectForm((p) => ({ ...p, name: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="subj-code">Código</label>
                  <input
                    id="subj-code"
                    className="form-input"
                    placeholder="Ej. INF-301"
                    value={subjectForm.code}
                    onChange={(e) => setSubjectForm((p) => ({ ...p, code: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="subj-teacher">Docente asignado</label>
                  <select
                    id="subj-teacher"
                    className="form-select"
                    value={subjectForm.teacher}
                    onChange={(e) => setSubjectForm((p) => ({ ...p, teacher: e.target.value }))}
                    required
                  >
                    <option value="">Selecciona docente...</option>
                    {managersList.map((m) => (
                      <option key={m.id} value={m.id}>{m.first_name} {m.last_name} ({m.email})</option>
                    ))}
                  </select>
                </div>
              </div>
              <button type="submit" className="btn btn-primary">
                Crear Materia
              </button>
            </form>

            <div className="table-wrap">
              <table className="trama-table">
                <thead>
                  <tr>
                    <th>Código</th>
                    <th>Materia</th>
                    <th>Docente</th>
                    <th>Alumnos Inscritos</th>
                    <th>Recursos</th>
                  </tr>
                </thead>
                <tbody>
                  {subjects.map((s) => (
                    <tr key={s.id}>
                      <td><strong>{s.code}</strong></td>
                      <td>{s.name}</td>
                      <td>{s.teacher_name}</td>
                      <td>{s.students_count}</td>
                      <td>{s.resources_count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '14px' }}>
              Administración de Usuarios y Roles
            </h2>
            <div className="table-wrap">
              <table className="trama-table">
                <thead>
                  <tr>
                    <th>Usuario</th>
                    <th>Correo</th>
                    <th>Departamento</th>
                    <th>Rol</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {managedUsers.map((u) => (
                    <tr key={u.id}>
                      <td><strong>{u.first_name} {u.last_name}</strong></td>
                      <td>{u.email}</td>
                      <td>{u.department || 'Sin asignar'}</td>
                      <td>
                        <select
                          className="form-select"
                          style={{ minWidth: '150px' }}
                          value={u.role}
                          disabled={u.id === user.id}
                          onChange={(e) => handleRoleChange(u.id, e.target.value)}
                        >
                          <option value="user">Usuario (Estudiante)</option>
                          <option value="manager">Gestor (Docente)</option>
                          <option value="admin">Administrador</option>
                          <option value="visitor">Visitante</option>
                        </select>
                      </td>
                      <td>
                        <button
                          type="button"
                          className={`btn btn-sm ${u.is_active ? 'btn-outline' : 'btn-danger-outline'}`}
                          disabled={u.id === user.id}
                          onClick={() => handleToggleActive(u)}
                        >
                          {u.is_active ? 'Activo' : 'Inactivo'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
