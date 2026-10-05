import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../utils/api.js';
import { BRAND } from '../../utils/site.js';
import { ErrorBox } from '../../components/Loading.jsx';

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const { token } = await api('/admin/login', { method: 'POST', body: { email, password } });
      localStorage.setItem('admin_token', token);
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="grid min-h-screen md:grid-cols-2">
      <div className="relative hidden md:block">
        <img src="/baba.jpg" alt="Neem Karoli Baba" className="absolute inset-0 h-full w-full object-cover object-[40%_center]" />
        <div className="absolute inset-0 bg-maroon/55" />
        <div className="absolute bottom-0 left-0 right-0 p-10 text-cream">
          <p className="font-display text-3xl font-bold">{BRAND}</p>
          <p className="mt-2 max-w-sm text-sm text-cream/90">Manage orders, products and deliveries from one place.</p>
        </div>
      </div>

      <div className="flex items-center justify-center bg-cream px-6 py-12">
        <div className="w-full max-w-sm">
          <img src="/baba.jpg" alt="" className="mx-auto mb-6 h-24 w-24 rounded-full object-cover object-[40%_center] ring-4 ring-saffron/40 md:hidden" />
          <h1 className="text-3xl font-bold">Admin login</h1>
          <p className="mt-1 text-sm text-ink/65">Sign in to manage your store.</p>
          <form onSubmit={submit} className="mt-8 space-y-4">
            <div>
              <label className="label" htmlFor="e">Email</label>
              <input id="e" type="email" className="input" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor="p">Password</label>
              <input id="p" type="password" className="input" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <ErrorBox message={error} />
            <button className="btn-primary w-full" disabled={busy}>{busy ? 'Signing in...' : 'Sign in'}</button>
          </form>
        </div>
      </div>
    </div>
  );
}
