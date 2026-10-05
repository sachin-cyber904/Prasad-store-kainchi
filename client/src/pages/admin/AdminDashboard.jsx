import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../utils/api.js';
import { rupee } from '../../utils/site.js';
import { ErrorBox } from '../../components/Loading.jsx';
import { PageHeader, StatusBadge, handleAuthError } from '../../components/admin/AdminUI.jsx';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/admin/stats', { admin: true })
      .then(setData)
      .catch((e) => { if (!handleAuthError(e, navigate)) setError(e.message); });
  }, [navigate]);

  if (error) return <ErrorBox message={error} />;
  if (!data) return <p className="text-sm text-ink/60">Loading...</p>;

  const c = data.counts;
  const cards = [
    { label: 'To pack', value: c.PAID || 0, to: '/admin/orders?status=PAID', hint: 'Paid orders waiting', strong: true },
    { label: 'To ship', value: c.PACKED || 0, to: '/admin/orders?status=PACKED', hint: 'Packed, not yet handed over', strong: true },
    { label: 'On the way', value: c.SHIPPED || 0, to: '/admin/orders?status=SHIPPED', hint: 'Shipped parcels' },
    { label: 'Delivered', value: c.DELIVERED || 0, to: '/admin/orders?status=DELIVERED', hint: 'Completed orders' },
    { label: 'Orders today', value: data.today, hint: 'Paid today' },
    { label: 'Total sales', value: rupee(data.revenue), hint: 'Paid orders, not cancelled' },
  ];

  return (
    <div>
      <PageHeader title="Dashboard" subtitle="What needs your attention today." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((k) => {
          const body = (
            <>
              <p className="text-sm text-ink/65">{k.label}</p>
              <p className={`mt-1 font-display text-3xl font-bold ${k.strong && k.value > 0 ? 'text-saffron-dark' : 'text-maroon'}`}>{k.value}</p>
              <p className="mt-1 text-xs text-ink/55">{k.hint}</p>
            </>
          );
          return k.to ? (
            <Link key={k.label} to={k.to} className="card block hover:ring-saffron">{body}</Link>
          ) : (
            <div key={k.label} className="card">{body}</div>
          );
        })}
      </div>

      <section className="card mt-8">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Latest orders</h2>
          <Link to="/admin/orders" className="text-sm font-semibold text-saffron-dark underline">See all</Link>
        </div>
        {data.recent.length === 0 ? (
          <p className="mt-4 text-sm text-ink/60">No paid orders yet. They will show up here after the first payment.</p>
        ) : (
          <ul className="mt-3 divide-y divide-maroon/10">
            {data.recent.map((o) => (
              <li key={o._id}>
                <Link to={`/admin/orders/${o._id}`} className="flex flex-wrap items-center justify-between gap-2 py-3 hover:bg-cream/60">
                  <div>
                    <p className="font-semibold text-maroon">{o.orderId}</p>
                    <p className="text-sm text-ink/65">{o.customer.name}, {o.address.city}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-medium">{rupee(o.amount)}</span>
                    <StatusBadge status={o.status} />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
