// Shows the product photo, or a simple saffron placeholder if no photo is added yet
export default function ProductImage({ product, className = '' }) {
  const src = product.images?.[0];
  if (src) {
    return <img src={src} alt={product.name} loading="lazy" className={`object-cover ${className}`} />;
  }
  return (
    <div
      role="img"
      aria-label={product.name}
      className={`flex items-center justify-center bg-gradient-to-br from-saffron/30 to-cream-deep ${className}`}
    >
      <span className="font-display text-5xl font-bold text-maroon/70">{product.name?.[0]}</span>
    </div>
  );
}
