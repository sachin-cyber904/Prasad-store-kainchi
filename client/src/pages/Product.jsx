import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../utils/api.js';
import { useCart } from '../context/CartContext.jsx';
import { useLang } from '../context/LangContext.jsx';
import { rupee } from '../utils/site.js';
import ProductImage from '../components/ProductImage.jsx';
import { Loading, ErrorBox } from '../components/Loading.jsx';

export default function Product() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { add } = useCart();
  const { t } = useLang();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState('');
  const [qty, setQty] = useState(1);
  const [img, setImg] = useState(0);
  const [pin, setPin] = useState('');
  const [pinMsg, setPinMsg] = useState(null);

  useEffect(() => {
    setProduct(null);
    api(`/products/${slug}`).then(setProduct).catch((e) => setError(e.message));
  }, [slug]);

  if (error) return <div className="container-page py-10"><ErrorBox message={error} /></div>;
  if (!product) return <Loading />;

  const images = product.images || [];

  const checkPin = async () => {
    try {
      const r = await api(`/pincode/${pin.trim()}`);
      setPinMsg({ ok: true, text: r.message });
    } catch (e) {
      setPinMsg({ ok: false, text: e.message });
    }
  };

  const buyNow = () => { add(product, qty); navigate('/checkout'); };

  return (
    <div className="container-page grid gap-8 py-10 pb-28 md:grid-cols-2 md:pb-10">
      <div>
        {images.length > 0 ? (
          <img src={images[img]} alt={product.name} className="h-80 w-full rounded-2xl object-cover md:h-96" />
        ) : (
          <ProductImage product={product} className="h-80 w-full rounded-2xl md:h-96" />
        )}
        {images.length > 1 && (
          <div className="mt-3 flex gap-2">
            {images.map((src, i) => (
              <button key={src} onClick={() => setImg(i)} aria-label={`Photo ${i + 1}`} className={`overflow-hidden rounded-lg ring-2 ${i === img ? 'ring-saffron' : 'ring-transparent'}`}>
                <img src={src} alt="" className="h-16 w-16 object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div>
        <h1 className="text-3xl font-bold">{product.name}</h1>
        <p className="mt-3">
          <span className="text-2xl font-semibold">{rupee(product.price)}</span>
          {product.mrp > product.price && <span className="ml-3 text-ink/50 line-through">{rupee(product.mrp)}</span>}
        </p>
        <p className="mt-4 leading-relaxed text-ink/85">{product.description}</p>

        <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
          {product.weight && (<div><dt className="text-ink/60">Weight</dt><dd className="font-medium">{product.weight}</dd></div>)}
          {product.shelfLifeDays > 0 && (<div><dt className="text-ink/60">Shelf life</dt><dd className="font-medium">{product.shelfLifeDays} days</dd></div>)}
        </dl>

        {product.contents?.length > 0 && (
          <div className="mt-5">
            <h2 className="text-lg font-semibold">What is inside</h2>
            <ul className="mt-2 list-inside list-disc text-sm text-ink/85">
              {product.contents.map((c) => <li key={c}>{c}</li>)}
            </ul>
          </div>
        )}

        <div className="mt-6">
          <label htmlFor="pin" className="label">Delivery pincode</label>
          <div className="flex gap-2">
            <input id="pin" className="input max-w-[180px]" inputMode="numeric" maxLength={6} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} />
            <button className="btn-outline" onClick={checkPin}>{t('common.checkPincode')}</button>
          </div>
          {pinMsg && <p className={`mt-2 text-sm ${pinMsg.ok ? 'text-green-800' : 'text-red-700'}`}>{pinMsg.text}</p>}
        </div>

        <div className="mt-6 hidden items-center gap-3 md:flex">
          <div className="flex items-center rounded-full ring-1 ring-maroon/30">
            <button className="px-4 py-2" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease">-</button>
            <span className="w-8 text-center" aria-live="polite">{qty}</span>
            <button className="px-4 py-2" onClick={() => setQty(Math.min(20, qty + 1))} aria-label="Increase">+</button>
          </div>
          <button className="btn-outline" disabled={!product.inStock} onClick={() => add(product, qty)}>{t('common.addToCart')}</button>
          <button className="btn-primary" disabled={!product.inStock} onClick={buyNow}>{t('common.buyNow')}</button>
        </div>
        {!product.inStock && <p className="mt-3 text-sm font-medium text-red-700">{t('common.outOfStock')}</p>}
      </div>

      {/* Sticky bar for phones */}
      <div className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-between gap-3 border-t border-maroon/15 bg-white px-4 py-3 md:hidden">
        <span className="text-lg font-semibold">{rupee(product.price)}</span>
        <div className="flex gap-2">
          <button className="btn-outline px-4 py-2" disabled={!product.inStock} onClick={() => add(product, 1)}>{t('common.addToCart')}</button>
          <button className="btn-primary px-4 py-2" disabled={!product.inStock} onClick={buyNow}>{t('common.buyNow')}</button>
        </div>
      </div>
    </div>
  );
}
