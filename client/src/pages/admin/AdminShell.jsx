import { Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { BRAND } from '../../utils/site.js';

export default function AdminShell() {
  const navigate = useNavigate();
  let token = null;
  try { token = localStorage.getItem('admin_token'); } catch { /* ignore */ }
  if (!token) return <Navigate to="/admin/login" replace />;

  const logout = () => { localStorage.removeItem('admin_token'); navigate('/admin/login'); };
  const link = ({ isActive }) =>
    `whitespace-nowrap rounded-lg px-4 py-2.5 text-sm font-medium ${isActive ? 'bg-cream text-maroon' : 'text-cream/90 hover:bg-maroon-dark'}`;

  return (
    <div className="min-h-screen bg-cream-deep/40 md:flex">
      <aside className="bg-maroon text-cream md:sticky md:top-0 md:flex md:h-screen md:w-60 md:shrink-0 md:flex-col">
        <div className="flex items-center justify-between px-4 py-4 md:block md:px-5 md:py-6">
          <div>
            <p className="font-display text-xl font-bold">{BRAND}</p>
            <p className="text-xs text-cream/70">Admin panel</p>
          </div>
          <button onClick={logout} className="rounded-lg border border-cream/40 px-3 py-1.5 text-xs md:hidden">Logout</button>
        </div>

        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:pb-0" aria-label="Admin">
          <NavLink to="/admin/dashboard" className={link}>Dashboard</NavLink>
          <NavLink to="/admin/orders" className={link}>Orders</NavLink>
          <NavLink to="/admin/products" className={link}>Products</NavLink>
          <NavLink to="/admin/email" className={link}>Email settings</NavLink>
          <a href="/" target="_blank" rel="noreferrer" className="whitespace-nowrap rounded-lg px-4 py-2.5 text-sm font-medium text-cream/90 hover:bg-maroon-dark">View website</a>
        </nav>

        <div className="mt-auto hidden p-4 md:block">
          <button onClick={logout} className="w-full rounded-lg border border-cream/40 px-4 py-2.5 text-sm font-medium hover:bg-maroon-dark">Logout</button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-4 md:p-8"><Outlet /></main>
    </div>
  );
}
