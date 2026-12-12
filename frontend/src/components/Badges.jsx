// Etiquetas visuales de color para mostrar el estado de préstamos y recursos.

export function LoanStatusBadge({ status, label }) {
  const map = {
    pending: 'badge-amber',
    approved: 'badge-success',
    rejected: 'badge-danger',
    returned: 'badge-cobalt',
    cancelled: 'badge-subtle',
  };
  return <span className={`badge ${map[status] || 'badge-subtle'}`}>{label || status}</span>;
}

export function ResourceStatusBadge({ status, label }) {
  const map = {
    available: 'badge-success',
    maintenance: 'badge-amber',
    inactive: 'badge-danger',
  };
  return <span className={`badge ${map[status] || 'badge-subtle'}`}>{label || status}</span>;
}
