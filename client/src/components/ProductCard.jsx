import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useLang } from '../context/LangContext.jsx';
import { rupee } from '../utils/site.js';
import ProductImage from './ProductImage.jsx';

export default function ProductCard({ product }) {
  const { add } = useCart();
  const { t } = useLang();

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-maroon/10">
      <Link to={`/product/${product.slug}`} aria-label={product.name}>
        <ProductImage product={product} className="h-44 w-full" />
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <Link to={`/product/${product.slug}`} className="font-display text-lg font-semibold text-maroon hover:text-saffron-dark">
          {product.name}
        </Link>
        <p className="mt-1 text-xs text-ink/60">{product.weight}</p>
        <p className="mt-2">
          <span className="text-lg font-semibold">{rupee(product.price)}</span>
          {product.mrp > product.price && <span className="ml-2 text-sm text-ink/50 line-through">{rupee(product.mrp)}</span>}
        </p>
        <button
          className="btn-primary mt-4 w-full"
          disabled={!product.inStock}
          onClick={() => add(product)}
        >
          {product.inStock ? t('common.addToCart') : t('common.outOfStock')}
        </button>
      </div>
    </div>
  );
}
