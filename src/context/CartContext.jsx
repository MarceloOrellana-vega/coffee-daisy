import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const raw = localStorage.getItem('cart');
      return raw ? JSON.parse(raw) : [];
    } catch (_) {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('cart', JSON.stringify(items));
    } catch (_) {}
  }, [items]);

  const addItem = (product, qty = 1) => {
    setItems((prev) => {
      const existing = prev.find((it) => it.product?.id === product.id);
      if (existing) {
        return prev.map((it) =>
          it.product.id === product.id ? { ...it, qty: Math.min(it.qty + qty, 99) } : it
        );
      }
      return [...prev, { product, qty }];
    });
  };

  const updateQty = (productId, qty) => {
    const q = Math.max(1, Math.min(Number(qty || 1), 99));
    setItems((prev) => prev.map((it) => (it.product.id === productId ? { ...it, qty: q } : it)));
  };

  const removeItem = (productId) => {
    setItems((prev) => prev.filter((it) => it.product.id !== productId));
  };

  const clearCart = () => setItems([]);

  const total = items.reduce((sum, it) => sum + (Number(it.product.price || 0) * it.qty), 0);

  const value = useMemo(
    () => ({ items, addItem, updateQty, removeItem, clearCart, total }),
    [items, total]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);