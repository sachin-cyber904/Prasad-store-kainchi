import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useLang } from '../context/LangContext.jsx';
import { BRAND, rupee } from '../utils/site.js';
import { useConfig } from '../utils/useConfig.js';

export default function Navbar() {
  const { count } = useCart();
  const { t, lang, switchLang } = useLang();
  const [open, setOpen] = useState(false);
  const cfg = useConfig();

  const link = ({ isActive }) =>
    `block py-2 text-sm font-medium hover:text-saffron-dark ${isActive ? 'text-saffron-dark' : 'text-maroon'}`;

  return (
    <header className="sticky top-0 z-30 border-b border-maroon/10 bg-cream/95 backdrop-blur">
      <p className="bg-maroon px-4 py-1.5 text-center text-xs text-cream">
        Free delivery above {rupee(cfg.freeShippingAbove)}. Prepaid orders. Delivery across India.
      </p>
      <div className="container-page flex items-center justify-between py-3">
        <Link to="/" className="font-display text-xl font-bold text-maroon" onClick={() => setOpen(false)}>
          {BRAND}
        </Link>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Main">
          <NavLink to="/shop" className={link}>{t('nav.shop')}</NavLink>
          <NavLink to="/track" className={link}>{t('nav.track')}</NavLink>
          <NavLink to="/about" className={link}>{t('nav.about')}</NavLink>
          <NavLink to="/contact" className={link}>{t('nav.contact')}</NavLink>
        </nav>

        <div className="flex items-center gap-3">
          <button
            onClick={() => switchLang(lang === 'en' ? 'hi' : 'en')}
            className="rounded-full border border-maroon/30 px-3 py-1 text-xs font-semibold text-maroon hover:bg-maroon hover:text-white"
            aria-label="Change language"
          >
            {lang === 'en' ? 'हिन्दी' : 'English'}
          </button>
          <Link to="/cart" className="relative rounded-full bg-maroon px-4 py-2 text-sm font-semibold text-white hover:bg-maroon-dark">
            {t('nav.cart')}
            {count > 0 && (
              <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-saffron-dark px-1 text-xs">
                {count}
              </span>
            )}
          </Link>
          <button
            className="rounded-md border border-maroon/30 px-2 py-1 text-maroon md:hidden"
            onClick={() => setOpen(!open)}
            aria-label="Menu"
            aria-expanded={open}
          >
            {open ? 'Close' : 'Menu'}
          </button>
        </div>
      </div>

      {open && (
        <nav className="container-page border-t border-maroon/10 pb-3 md:hidden" aria-label="Mobile">
          <NavLink to="/shop" className={link} onClick={() => setOpen(false)}>{t('nav.shop')}</NavLink>
          <NavLink to="/track" className={link} onClick={() => setOpen(false)}>{t('nav.track')}</NavLink>
          <NavLink to="/about" className={link} onClick={() => setOpen(false)}>{t('nav.about')}</NavLink>
          <NavLink to="/contact" className={link} onClick={() => setOpen(false)}>{t('nav.contact')}</NavLink>
        </nav>
      )}
    </header>
  );
}
