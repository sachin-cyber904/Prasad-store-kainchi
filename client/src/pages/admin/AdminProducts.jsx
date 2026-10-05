import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../utils/api.js';
import { rupee } from '../../utils/site.js';
import { ErrorBox } from '../../components/Loading.jsx';
import { PageHeader, handleAuthError } from '../../components/admin/AdminUI.jsx';
import ImageUploader from '../../components/admin/ImageUploader.jsx';

const blank = { name: '', slug: '', description: '', price: '', mrp: '', weight: '', shelfLifeDays: '', category: 'Prasad boxes', images: [], contents: '', inStock: true, active: true };
const toForm = (p) => ({ ...p, images: p.images || [], contents: (p.contents || []).join('\n') });
const lines = (s) => s.split('\n').map((x) => x.trim()).filter(Boolean);

function Pill({ on, onText, offText, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full px-3 py-1 text-xs font-semibold ${on ? 'bg-green-100 text-green-900' : 'bg-red-100 text-red-900'}`}
      title="Click to change"
    >
      {on ? onText : offText}
    </button>
  );
}

export default function AdminProducts() {
  const navigate = useNavigate();
  const [products, setProducts] = useState(null);
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');

  const fail = (e) => { if (!handleAuthError(e, navigate)) setError(e.message); };
  const load = () => api('/admin/products', { admin: true }).then(setProducts).catch(fail);
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setError('');
    const body = { ...form, images: form.images, contents: lines(form.contents) };
    try {
      if (form._id) await api(`/admin/products/${form._id}`, { method: 'PUT', admin: true, body });
      else await api('/admin/products', { method: 'POST', admin: true, body });
      setForm(null);
      load();
    } catch (err) { fail(err); }
  };

  const quick = async (p, patch) => {
    try { await api(`/admin/products/${p._id}`, { method: 'PUT', admin: true, body: { ...p, ...patch } }); load(); }
    catch (err) { fail(err); }
  };

  if (form) {
    return (
      <form onSubmit={save} className="max-w-3xl">
        <PageHeader title={form._id ? 'Edit product' : 'Add product'} subtitle="Fill the details customers will see." />
        <div className="card space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><label className="label" htmlFor="n">Name</label><input id="n" className="input" required value={form.name} onChange={set('name')} /></div>
            <div><label className="label" htmlFor="pr">Price (Rs)</label><input id="pr" type="number" min="0" className="input" required value={form.price} onChange={set('price')} /></div>
            <div><label className="label" htmlFor="mr">MRP (Rs)</label><input id="mr" type="number" min="0" className="input" value={form.mrp} onChange={set('mrp')} /></div>
            <div><label className="label" htmlFor="w">Weight</label><input id="w" className="input" placeholder="500 g" value={form.weight} onChange={set('weight')} /></div>
            <div><label className="label" htmlFor="sl">Shelf life (days)</label><input id="sl" type="number" min="0" className="input" value={form.shelfLifeDays} onChange={set('shelfLifeDays')} /></div>
            <div><label className="label" htmlFor="c">Category</label><input id="c" className="input" value={form.category} onChange={set('category')} /></div>
            <div><label className="label" htmlFor="sg">Web address name (optional)</label><input id="sg" className="input" placeholder="medium-prasad-box" value={form.slug} onChange={set('slug')} /></div>
            <div className="sm:col-span-2"><label className="label" htmlFor="d">Description</label><textarea id="d" rows="3" className="input" value={form.description} onChange={set('description')} /></div>
            <div className="sm:col-span-2"><label className="label" htmlFor="ct">What is inside (one item per line)</label><textarea id="ct" rows="4" className="input" value={form.contents} onChange={set('contents')} /></div>
            <div className="sm:col-span-2"><ImageUploader images={form.images} onChange={(images) => setForm({ ...form, images })} onAuthError={(e) => handleAuthError(e, navigate)} /></div>
          </div>
          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.inStock} onChange={set('inStock')} /> In stock</label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.active} onChange={set('active')} /> Show on website</label>
          </div>
          <ErrorBox message={error} />
          <div className="flex gap-3">
            <button className="btn-primary">Save product</button>
            <button type="button" className="btn-outline" onClick={() => { setForm(null); setError(''); }}>Cancel</button>
          </div>
        </div>
      </form>
    );
  }

  return (
    <div>
      <PageHeader title="Products" subtitle="Add items, change prices and mark stock.">
        <button className="btn-primary" onClick={() => setForm(blank)}>Add product</button>
      </PageHeader>
      <ErrorBox message={error} />
      {!products ? <p className="mt-6 text-sm text-ink/60">Loading...</p> : (
        <div className="card mt-4 overflow-x-auto p-0">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="bg-cream-deep text-maroon">
              <tr><th className="p-3 font-semibold">Name</th><th className="p-3 font-semibold">Category</th><th className="p-3 font-semibold">Price</th><th className="p-3 font-semibold">Stock</th><th className="p-3 font-semibold">On website</th><th className="p-3"></th></tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p._id} className="border-t border-maroon/10 hover:bg-cream/60">
                  <td className="p-3 font-medium">{p.name}<br /><span className="text-xs text-ink/55">{p.weight}</span></td>
                  <td className="p-3">{p.category}</td>
                  <td className="p-3">{rupee(p.price)}</td>
                  <td className="p-3"><Pill on={p.inStock} onText="In stock" offText="Out of stock" onClick={() => quick(p, { inStock: !p.inStock })} /></td>
                  <td className="p-3"><Pill on={p.active} onText="Visible" offText="Hidden" onClick={() => quick(p, { active: !p.active })} /></td>
                  <td className="p-3 text-right"><button className="font-semibold text-saffron-dark underline" onClick={() => setForm(toForm(p))}>Edit</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
