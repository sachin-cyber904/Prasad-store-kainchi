import { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext(null);

function load() {
  try { return JSON.parse(localStorage.getItem('cart')) || []; } catch { return []; }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(load);

  useEffect(() => {
    try { localStorage.setItem('cart', JSON.stringify(items)); } catch { /* ignore */ }
  }, [items]);

  const add = (product, qty = 1) =>
    setItems((prev) => {
      const found = prev.find((i) => i.productId === product._id);
      if (found) return prev.map((i) => (i.productId === product._id ? { ...i, qty: Math.min(i.qty + qty, 20) } : i));
      return [...prev, { productId: product._id, slug: product.slug, name: product.name, price: product.price, image: product.images?.[0] || '', qty }];
    });

  const setQty = (productId, qty) =>
    setItems((prev) => prev.map((i) => (i.productId === productId ? { ...i, qty: Math.max(1, Math.min(qty, 20)) } : i)));

  const remove = (productId) => setItems((prev) => prev.filter((i) => i.productId !== productId));
  const clear = () => setItems([]);

  const count = items.reduce((n, i) => n + i.qty, 0);
  const subtotal = items.reduce((n, i) => n + i.qty * i.price, 0);

  return <CartContext.Provider value={{ items, add, setQty, remove, clear, count, subtotal }}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
