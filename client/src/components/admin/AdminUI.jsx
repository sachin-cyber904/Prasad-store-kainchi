const LABELS = {
  PLACED: 'Unpaid',
  PAID: 'Paid - to pack',
  PACKED: 'Packed - to ship',
  SHIPPED: 'Shipped',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
  REFUNDED: 'Refunded',
};

const COLORS = {
  PLACED: 'bg-gray-100 text-gray-800',
  PAID: 'bg-amber-100 text-amber-900',
  PACKED: 'bg-sky-100 text-sky-900',
  SHIPPED: 'bg-indigo-100 text-indigo-900',
  DELIVERED: 'bg-green-100 text-green-900',
  CANCELLED: 'bg-red-100 text-red-900',
  REFUNDED: 'bg-red-100 text-red-900',
};

export const statusLabel = (s) => LABELS[s] || s;

export function StatusBadge({ status }) {
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${COLORS[status] || COLORS.PLACED}`}>
      {statusLabel(status)}
    </span>
  );
}

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-ink/65">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

// If the admin session expired, go back to login
export function handleAuthError(e, navigate) {
  if (e.status === 401) {
    localStorage.removeItem('admin_token');
    navigate('/admin/login');
    return true;
  }
  return false;
}
