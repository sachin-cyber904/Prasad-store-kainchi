import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../utils/api.js';
import ProductCard from '../components/ProductCard.jsx';
import { Loading, ErrorBox } from '../components/Loading.jsx';

export default function Shop() {
  const [products, setProducts] = useState(null);
  const [error, setError] = useState('');
  const [params] = useSearchParams();
  const [category, setCategory] = useState(params.get('category') || 'All');

  useEffect(() => {
    api('/products').then(setProducts).catch((e) => setError(e.message));
  }, []);

  if (error) return <div className="container-page py-10"><ErrorBox message={error} /></div>;
  if (!products) return <Loading />;

  const categories = ['All', ...new Set(products.map((p) => p.category))];
  const shown = category === 'All' ? products : products.filter((p) => p.category === category);

  return (
    <div className="container-page py-10">
      <h1 className="text-3xl font-bold">Shop</h1>
      <div className="mt-5 flex flex-wrap gap-2">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            aria-pressed={category === c}
            className={`rounded-full px-4 py-1.5 text-sm font-medium ring-1 ring-maroon/30 ${
              category === c ? 'bg-maroon text-white' : 'bg-white text-maroon hover:bg-cream-deep'
            }`}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {shown.map((p) => <ProductCard key={p._id} product={p} />)}
      </div>
      {shown.length === 0 && <p className="mt-8 text-sm text-ink/60">No products yet.</p>}
    </div>
  );
}
