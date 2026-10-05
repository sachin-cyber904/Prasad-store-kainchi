import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useLang } from '../context/LangContext.jsx';
import { useConfig } from '../utils/useConfig.js';
import { rupee } from '../utils/site.js';

export default function Cart() {
  const { items, setQty, remove, subtotal } = useCart();
  const { t } = useLang();
  const cfg = useConfig();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="container-page py-20 text-center">
        <h1 className="text-3xl font-bold">{t('cart.title')}</h1>
        <p className="mt-3 text-ink/70">{t('cart.empty')}</p>
        <Link to="/shop" className="btn-primary mt-6">{t('hero.cta')}</Link>
      </div>
    );
  }

  const shipping = subtotal >= cfg.freeShippingAbove ? 0 : cfg.shippingFlat;

  return (
    <div className="container-page grid gap-8 py-10 lg:grid-cols-[1fr_340px]">
      <div>
        <h1 className="text-3xl font-bold">{t('cart.title')}</h1>
        <ul className="mt-6 divide-y divide-maroon/10">
          {items.map((i) => (
            <li key={i.productId} className="flex items-center justify-between gap-4 py-4">
              <div>
                <Link to={`/product/${i.slug}`} className="font-medium text-maroon hover:underline">{i.name}</Link>
                <p className="text-sm text-ink/60">{rupee(i.price)} each</p>
                <button className="mt-1 text-xs text-red-700 hover:underline" onClick={() => remove(i.productId)}>Remove</button>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center rounded-full ring-1 ring-maroon/30">
                  <button className="px-3 py-1" onClick={() => setQty(i.productId, i.qty - 1)} aria-label={`Decrease ${i.name}`}>-</button>
                  <span className="w-6 text-center">{i.qty}</span>
                  <button className="px-3 py-1" onClick={() => setQty(i.productId, i.qty + 1)} aria-label={`Increase ${i.name}`}>+</button>
                </div>
                <span className="w-20 text-right font-medium">{rupee(i.price * i.qty)}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <aside className="h-fit rounded-2xl bg-white p-5 ring-1 ring-maroon/10">
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between"><dt>{t('cart.subtotal')}</dt><dd>{rupee(subtotal)}</dd></div>
          <div className="flex justify-between"><dt>{t('cart.shipping')}</dt><dd>{shipping === 0 ? 'Free' : rupee(shipping)}</dd></div>
          <div className="flex justify-between border-t border-maroon/10 pt-3 text-base font-semibold"><dt>{t('cart.total')}</dt><dd>{rupee(subtotal + shipping)}</dd></div>
        </dl>
        {shipping > 0 && (
          <p className="mt-3 text-xs text-ink/60">Add {rupee(cfg.freeShippingAbove - subtotal)} more for free delivery.</p>
        )}
        <button className="btn-primary mt-5 w-full" onClick={() => navigate('/checkout')}>{t('cart.checkout')}</button>
      </aside>
    </div>
  );
}
