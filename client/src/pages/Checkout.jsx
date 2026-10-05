import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../utils/api.js';
import { useCart } from '../context/CartContext.jsx';
import { useConfig } from '../utils/useConfig.js';
import { BRAND, rupee } from '../utils/site.js';
import { ErrorBox } from '../components/Loading.jsx';

function loadRazorpay() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

const empty = { name: '', phone: '', email: '', line1: '', city: '', state: 'Uttarakhand', pincode: '', sankalpName: '' };

export default function Checkout() {
  const { items, subtotal, clear } = useCart();
  const cfg = useConfig();
  const navigate = useNavigate();
  const [f, setF] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  if (items.length === 0) {
    return (
      <div className="container-page py-20 text-center">
        <p className="text-ink/70">Your cart is empty.</p>
        <Link to="/shop" className="btn-primary mt-6">Shop prasad</Link>
      </div>
    );
  }

  const shipping = subtotal >= cfg.freeShippingAbove ? 0 : cfg.shippingFlat;
  const total = subtotal + shipping;

  const pay = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const ok = await loadRazorpay();
      if (!ok) throw new Error('Could not load the payment window. Check your internet and try again.');

      const order = await api('/orders', {
        method: 'POST',
        body: {
          customer: { name: f.name, phone: f.phone, email: f.email },
          address: { line1: f.line1, city: f.city, state: f.state, pincode: f.pincode },
          sankalpName: f.sankalpName,
          items: items.map((i) => ({ productId: i.productId, qty: i.qty })),
        },
      });

      const rzp = new window.Razorpay({
        key: order.keyId,
        amount: order.amount * 100,
        currency: 'INR',
        order_id: order.razorpayOrderId,
        name: BRAND,
        description: `Order ${order.orderId}`,
        prefill: { name: f.name, contact: f.phone, email: f.email },
        theme: { color: '#7A1F1F' },
        handler: async (resp) => {
          try {
            await api('/payments/verify', { method: 'POST', body: resp });
            clear();
            navigate(`/order-success/${order.orderId}`);
          } catch {
            // Payment went through; the webhook will confirm the order on the server
            clear();
            navigate(`/order-success/${order.orderId}`);
          }
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      rzp.on('payment.failed', (r) => {
        setError(r.error?.description || 'Payment failed. Please try again.');
        setBusy(false);
      });
      rzp.open();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="container-page grid gap-8 py-10 lg:grid-cols-[1fr_340px]">
      <form onSubmit={pay} className="space-y-5">
        <h1 className="text-3xl font-bold">Checkout</h1>

        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="name">Full name</label><input id="name" className="input" required value={f.name} onChange={set('name')} autoComplete="name" /></div>
          <div><label className="label" htmlFor="phone">Mobile number</label><input id="phone" className="input" required inputMode="numeric" maxLength={10} value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value.replace(/\D/g, '') })} autoComplete="tel" /></div>
          <div className="sm:col-span-2"><label className="label" htmlFor="email">Email (optional, for order updates)</label><input id="email" type="email" className="input" value={f.email} onChange={set('email')} autoComplete="email" /></div>
          <div className="sm:col-span-2"><label className="label" htmlFor="line1">Address</label><input id="line1" className="input" required value={f.line1} onChange={set('line1')} autoComplete="street-address" /></div>
          <div><label className="label" htmlFor="city">City</label><input id="city" className="input" required value={f.city} onChange={set('city')} autoComplete="address-level2" /></div>
          <div><label className="label" htmlFor="state">State</label><input id="state" className="input" required value={f.state} onChange={set('state')} autoComplete="address-level1" /></div>
          <div><label className="label" htmlFor="pincode">Pincode</label><input id="pincode" className="input" required inputMode="numeric" maxLength={6} value={f.pincode} onChange={(e) => setF({ ...f, pincode: e.target.value.replace(/\D/g, '') })} autoComplete="postal-code" /></div>
          <div><label className="label" htmlFor="sankalp">Name for sankalp (optional)</label><input id="sankalp" className="input" value={f.sankalpName} onChange={set('sankalpName')} /></div>
        </div>

        <ErrorBox message={error} />
        <button className="btn-primary w-full sm:w-auto" disabled={busy}>
          {busy ? 'Opening payment...' : `Pay ${rupee(total)}`}
        </button>
        <p className="text-xs text-ink/60">Prepaid orders only. Food and offerings cannot be returned. See our <Link to="/policies" className="underline">policies</Link>.</p>
      </form>

      <aside className="h-fit rounded-2xl bg-white p-5 ring-1 ring-maroon/10">
        <h2 className="text-lg font-semibold">Order summary</h2>
        <ul className="mt-3 space-y-1 text-sm">
          {items.map((i) => (
            <li key={i.productId} className="flex justify-between gap-2"><span>{i.name} x {i.qty}</span><span>{rupee(i.price * i.qty)}</span></li>
          ))}
        </ul>
        <dl className="mt-4 space-y-2 border-t border-maroon/10 pt-3 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{rupee(subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Delivery</dt><dd>{shipping === 0 ? 'Free' : rupee(shipping)}</dd></div>
          <div className="flex justify-between text-base font-semibold"><dt>Total</dt><dd>{rupee(total)}</dd></div>
        </dl>
      </aside>
    </div>
  );
}
