import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../../utils/api.js';
import { rupee } from '../../utils/site.js';
import { ErrorBox } from '../../components/Loading.jsx';
import { PageHeader, StatusBadge, handleAuthError } from '../../components/admin/AdminUI.jsx';

const statuses = ['PLACED', 'PAID', 'PACKED', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED'];
const NEXT = { PAID: ['PACKED', 'Mark as packed'], PACKED: ['SHIPPED', 'Mark as shipped'], SHIPPED: ['DELIVERED', 'Mark as delivered'] };

export default function AdminOrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [status, setStatus] = useState('');
  const [ship, setShip] = useState({ courier: '', awb: '', trackingUrl: '' });
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const fill = (o) => {
    setOrder(o);
    setStatus(o.status);
    setShip({ courier: o.shipment?.courier || '', awb: o.shipment?.awb || '', trackingUrl: o.shipment?.trackingUrl || '' });
  };

  useEffect(() => {
    api(`/admin/orders/${id}`, { admin: true })
      .then(fill)
      .catch((e) => { if (!handleAuthError(e, navigate)) setError(e.message); });
  }, [id, navigate]);

  if (error && !order) return <ErrorBox message={error} />;
  if (!order) return <p className="text-sm text-ink/60">Loading...</p>;

  const save = async (nextStatus) => {
    setError(''); setMsg(''); setBusy(true);
    try {
      fill(await api(`/admin/orders/${id}`, { method: 'PATCH', admin: true, body: { status: nextStatus || status, shipment: ship } }));
      setMsg('Saved');
    } catch (e) {
      if (!handleAuthError(e, navigate)) setError(e.message);
    } finally { setBusy(false); }
  };

  const supplierText = [
    `Order ${order.orderId}`,
    ...order.items.map((i) => `${i.name} x ${i.qty}`),
    '',
    `${order.customer.name}, ${order.customer.phone}`,
    `${order.address.line1}, ${order.address.city}, ${order.address.state} - ${order.address.pincode}`,
    order.sankalpName ? `Sankalp name: ${order.sankalpName}` : '',
  ].filter((l, i, a) => l !== '' || a[i - 1] !== '').join('\n');

  const copy = async () => {
    try { await navigator.clipboard.writeText(supplierText); setMsg('Copied'); } catch { setMsg('Copy failed. Select the text and copy it.'); }
  };

  const customerMsg = order.shipment?.awb
    ? `Hello ${order.customer.name}, your order ${order.orderId} has been shipped. Courier: ${order.shipment.courier || '-'}. Tracking number: ${order.shipment.awb}. ${order.shipment.trackingUrl || ''}`
    : `Hello ${order.customer.name}, this is about your order ${order.orderId}.`;
  const waUrl = `https://wa.me/91${order.customer.phone}?text=${encodeURIComponent(customerMsg)}`;
  const next = NEXT[order.status];

  return (
    <div className="max-w-4xl">
      <Link to="/admin/orders" className="text-sm font-medium text-saffron-dark underline">Back to orders</Link>
      <div className="mt-3"><PageHeader title={order.orderId} subtitle={`Placed on ${new Date(order.createdAt).toLocaleString('en-IN')}`}><StatusBadge status={order.status} /></PageHeader></div>

      <div className="grid gap-5 md:grid-cols-2">
        <section className="card text-sm">
          <h2 className="text-lg font-semibold">Customer</h2>
          <p className="mt-2 font-medium">{order.customer.name}</p>
          <p>{order.customer.phone}</p>
          {order.customer.email && <p>{order.customer.email}</p>}
          <p className="mt-3 leading-relaxed">{order.address.line1}<br />{order.address.city}, {order.address.state} - {order.address.pincode}</p>
          {order.sankalpName && <p className="mt-3">Sankalp name: <strong>{order.sankalpName}</strong></p>}
          <a href={waUrl} target="_blank" rel="noreferrer" className="btn-outline mt-4 px-4 py-2">Message on WhatsApp</a>
        </section>

        <section className="card text-sm">
          <h2 className="text-lg font-semibold">Items</h2>
          <ul className="mt-2 space-y-1">
            {order.items.map((i) => (
              <li key={i.productId} className="flex justify-between gap-3"><span>{i.name} x {i.qty}</span><span>{rupee(i.price * i.qty)}</span></li>
            ))}
          </ul>
          <dl className="mt-3 space-y-1 border-t border-maroon/10 pt-3">
            <div className="flex justify-between"><dt>Delivery</dt><dd>{order.shippingCharge ? rupee(order.shippingCharge) : 'Free'}</dd></div>
            <div className="flex justify-between text-base font-semibold"><dt>Total</dt><dd>{rupee(order.amount)}</dd></div>
          </dl>
          <p className="mt-3 text-xs text-ink/60">Payment: {order.payment?.status}{order.payment?.paymentId ? ` (${order.payment.paymentId})` : ''}</p>
        </section>
      </div>

      <section className="card mt-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Update order</h2>
          {next && <button className="btn-primary" disabled={busy} onClick={() => save(next[0])}>{next[1]}</button>}
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="st">Status</label>
            <select id="st" className="input" value={status} onChange={(e) => setStatus(e.target.value)}>{statuses.map((s) => <option key={s}>{s}</option>)}</select>
          </div>
          <div><label className="label" htmlFor="co">Courier</label><input id="co" className="input" placeholder="Delhivery, India Post..." value={ship.courier} onChange={(e) => setShip({ ...ship, courier: e.target.value })} /></div>
          <div><label className="label" htmlFor="aw">Tracking number (AWB)</label><input id="aw" className="input" value={ship.awb} onChange={(e) => setShip({ ...ship, awb: e.target.value })} /></div>
          <div><label className="label" htmlFor="tu">Tracking link</label><input id="tu" className="input" placeholder="https://" value={ship.trackingUrl} onChange={(e) => setShip({ ...ship, trackingUrl: e.target.value })} /></div>
        </div>
        <p className="mt-3 text-xs text-ink/60">Fill courier and tracking number before you mark the order as shipped. The customer gets an email when it is shipped.</p>
        <div className="mt-4 flex items-center gap-3">
          <button className="btn-outline" disabled={busy} onClick={() => save()}>Save changes</button>
          {msg && <span className="text-sm font-medium text-green-800" role="status">{msg}</span>}
        </div>
        <div className="mt-3"><ErrorBox message={error} /></div>
      </section>

      <section className="card mt-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Message for your supplier</h2>
          <button className="btn-outline px-4 py-2" onClick={copy}>Copy</button>
        </div>
        <pre className="mt-3 whitespace-pre-wrap rounded-lg bg-cream p-3 text-sm">{supplierText}</pre>
      </section>
    </div>
  );
}
