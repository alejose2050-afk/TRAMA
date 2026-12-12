// Funciones agrupadas por módulo (usuarios, recursos y préstamos) para consumir el backend.

import { apiRequest } from './client';

export const authService = {
  login: (email, password) =>
    apiRequest('/auth/login/', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (payload) =>
    apiRequest('/auth/register/', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getMe: () => apiRequest('/auth/me/'),

  updateMe: (payload) =>
    apiRequest('/auth/me/', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  listUsers: () => apiRequest('/auth/manage/'),

  listStudents: (subjectId = '') =>
    apiRequest(`/auth/students/${subjectId ? `?subject=${subjectId}` : ''}`),

  listAllStudents: () => apiRequest('/auth/students/?all=true'),

  updateUser: (id, payload) =>
    apiRequest(`/auth/manage/${id}/`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
};

export const resourcesService = {
  listCategories: () => apiRequest('/resources/categories/'),

  listSubjects: (mine = false) =>
    apiRequest(`/resources/subjects/${mine ? '?mine=true' : ''}`),

  createSubject: (payload) =>
    apiRequest('/resources/subjects/', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  enrollSubject: (id) =>
    apiRequest(`/resources/subjects/${id}/enroll/`, {
      method: 'POST',
    }),

  unenrollSubject: (id) =>
    apiRequest(`/resources/subjects/${id}/unenroll/`, {
      method: 'POST',
    }),

  addStudentToSubject: (subjectId, studentId) =>
    apiRequest(`/resources/subjects/${subjectId}/add-student/`, {
      method: 'POST',
      body: JSON.stringify({ student_id: studentId }),
    }),

  listResources: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/resources/${query ? `?${query}` : ''}`);
  },

  createResource: (payload) =>
    apiRequest('/resources/', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateResource: (id, payload) =>
    apiRequest(`/resources/${id}/`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteResource: (id) =>
    apiRequest(`/resources/${id}/`, {
      method: 'DELETE',
    }),
};

export const loansService = {
  listLoans: (statusFilter = '') =>
    apiRequest(`/loans/${statusFilter ? `?status=${statusFilter}` : ''}`),

  createLoan: (payload) =>
    apiRequest('/loans/', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  assignLoan: (payload) =>
    apiRequest('/loans/assign/', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  approveLoan: (id, review_notes = '') =>
    apiRequest(`/loans/${id}/approve/`, {
      method: 'POST',
      body: JSON.stringify({ review_notes }),
    }),

  rejectLoan: (id, review_notes) =>
    apiRequest(`/loans/${id}/reject/`, {
      method: 'POST',
      body: JSON.stringify({ review_notes }),
    }),

  returnLoan: (id) =>
    apiRequest(`/loans/${id}/return/`, {
      method: 'POST',
      body: JSON.stringify({}),
    }),

  cancelLoan: (id) =>
    apiRequest(`/loans/${id}/cancel/`, {
      method: 'POST',
    }),
};
