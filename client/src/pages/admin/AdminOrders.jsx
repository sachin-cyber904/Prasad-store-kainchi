import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../../utils/api.js';
import { rupee } from '../../utils/site.js';
import { ErrorBox } from '../../components/Loading.jsx';
import { PageHeader, StatusBadge, handleAuthError } from '../../components/admin/AdminUI.jsx';

const filters = [
  ['', 'All paid'],
  ['PAID', 'To pack'],
  ['PACKED', 'To ship'],
  ['SHIPPED', 'Shipped'],
  ['DELIVERED', 'Delivered'],
  ['CANCELLED', 'Cancelled'],
  ['REFUNDED', 'Refunded'],
  ['PLACED', 'Unpaid'],
];

export default function AdminOrders() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const status = params.get('status') || '';
  const [orders, setOrders] = useState(null);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setOrders(null);
    setError('');
    api(`/admin/orders?status=${status}`, { admin: true })
      .then(setOrders)
      .catch((e) => { if (!handleAuthError(e, navigate)) setError(e.message); });
  }, [status, navigate]);

  const q = search.trim().toLowerCase();
  const shown = (orders || []).filter(
    (o) => !q || o.orderId.toLowerCase().includes(q) || o.customer.name.toLowerCase().includes(q) || o.customer.phone.includes(q)
  );

  return (
    <div>
      <PageHeader title="Orders" subtitle="Open an order to pack, ship and update it." />

      <div className="flex flex-wrap items-center gap-2">
        {filters.map(([value, label]) => (
          <button
            key={label}
            onClick={() => setParams(value ? { status: value } : {})}
            aria-pressed={status === value}
            className={`rounded-full px-4 py-1.5 text-sm font-medium ring-1 ring-maroon/30 ${status === value ? 'bg-maroon text-white' : 'bg-white text-maroon hover:bg-cream-deep'}`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-4 max-w-sm">
        <label htmlFor="search" className="sr-only">Search orders</label>
        <input id="search" className="input" placeholder="Search by order ID, name or phone" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <div className="mt-4"><ErrorBox message={error} /></div>

      {!orders ? (
        <p className="mt-6 text-sm text-ink/60">Loading...</p>
      ) : shown.length === 0 ? (
        <div className="card mt-6 text-center text-sm text-ink/60">No orders found here.</div>
      ) : (
        <div className="card mt-4 overflow-x-auto p-0">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="bg-cream-deep text-maroon">
              <tr>
                <th className="p-3 font-semibold">Order</th>
                <th className="p-3 font-semibold">Customer</th>
                <th className="p-3 font-semibold">City</th>
                <th className="p-3 font-semibold">Amount</th>
                <th className="p-3 font-semibold">Status</th>
                <th className="p-3 font-semibold">Date</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((o) => (
                <tr key={o._id} className="border-t border-maroon/10 hover:bg-cream/60">
                  <td className="p-3"><Link className="font-semibold text-saffron-dark underline" to={`/admin/orders/${o._id}`}>{o.orderId}</Link></td>
                  <td className="p-3">{o.customer.name}<br /><span className="text-ink/60">{o.customer.phone}</span></td>
                  <td className="p-3">{o.address.city}</td>
                  <td className="p-3 font-medium">{rupee(o.amount)}</td>
                  <td className="p-3"><StatusBadge status={o.status} /></td>
                  <td className="p-3">{new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
