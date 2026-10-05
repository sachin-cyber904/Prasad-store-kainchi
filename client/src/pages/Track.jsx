import { useState } from 'react';
import { api } from '../utils/api.js';
import { ErrorBox } from '../components/Loading.jsx';

const steps = [
  ['PAID', 'Payment received'],
  ['PACKED', 'Packed'],
  ['SHIPPED', 'Shipped'],
  ['DELIVERED', 'Delivered'],
];

export default function Track() {
  const [orderId, setOrderId] = useState('');
  const [phone, setPhone] = useState('');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setOrder(null); setBusy(true);
    try {
      const q = new URLSearchParams({ orderId: orderId.trim(), phone: phone.trim() });
      setOrder(await api(`/orders/track?${q}`));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const reached = order ? steps.findIndex(([s]) => s === order.status) : -1;
  const closed = order && ['CANCELLED', 'REFUNDED'].includes(order.status);

  return (
    <div className="container-page max-w-xl py-10">
      <h1 className="text-3xl font-bold">Track your order</h1>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <div><label className="label" htmlFor="oid">Order ID</label><input id="oid" className="input" placeholder="PRS-2026-0001" required value={orderId} onChange={(e) => setOrderId(e.target.value)} /></div>
        <div><label className="label" htmlFor="ph">Mobile number used for the order</label><input id="ph" className="input" inputMode="numeric" maxLength={10} required value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))} /></div>
        <ErrorBox message={error} />
        <button className="btn-primary" disabled={busy}>{busy ? 'Checking...' : 'Track order'}</button>
      </form>

      {order && (
        <div className="mt-8 rounded-2xl bg-white p-5 ring-1 ring-maroon/10">
          <p className="font-semibold">{order.orderId}</p>
          <ul className="mt-1 text-sm text-ink/70">{order.items.map((i) => <li key={i.name}>{i.name} x {i.qty}</li>)}</ul>

          {closed ? (
            <p className="mt-4 font-medium text-red-700">This order is {order.status.toLowerCase()}.</p>
          ) : (
            <ol className="mt-5 space-y-3">
              {steps.map(([key, label], i) => (
                <li key={key} className="flex items-center gap-3">
                  <span className={`h-3 w-3 rounded-full ${i <= reached ? 'bg-saffron-dark' : 'bg-maroon/20'}`} />
                  <span className={i <= reached ? 'font-medium' : 'text-ink/50'}>{label}</span>
                </li>
              ))}
            </ol>
          )}

          {order.shipment?.awb && (
            <div className="mt-5 border-t border-maroon/10 pt-4 text-sm">
              <p>Courier: <strong>{order.shipment.courier || '-'}</strong></p>
              <p>Tracking number: <strong>{order.shipment.awb}</strong></p>
              {order.shipment.trackingUrl && (
                <a href={order.shipment.trackingUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block font-semibold text-saffron-dark underline">Open courier tracking</a>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
