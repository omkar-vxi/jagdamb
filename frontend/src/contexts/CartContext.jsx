import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cart, setCart] = useState({ items: [], subtotal: 0, discount: 0 });
  const [cartCount, setCartCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!user) {
      const localCart = JSON.parse(localStorage.getItem('localCart') || '{"items":[]}');
      setCart(localCart);
      setCartCount(localCart.items?.reduce((s, i) => s + i.quantity, 0) || 0);
      return;
    }
    try {
      const { data } = await api.get('/cart');
      setCart(data);
      setCartCount(data.items?.reduce((s, i) => s + i.quantity, 0) || 0);
    } catch {
      setCart({ items: [], subtotal: 0, discount: 0 });
      setCartCount(0);
    }
  }, [user]);

  useEffect(() => { fetchCart(); }, [fetchCart]);

  const addToCart = async (productId, quantity = 1) => {
    setLoading(true);
    try {
      if (!user) {
        const localCart = JSON.parse(localStorage.getItem('localCart') || '{"items":[]}');
        const existing = localCart.items.find((i) => i.product === productId);
        if (existing) {
          existing.quantity += quantity;
        } else {
          localCart.items.push({ product: productId, quantity });
        }
        localStorage.setItem('localCart', JSON.stringify(localCart));
        await fetchCart();
        return;
      }
      await api.post('/cart/add', { productId, quantity });
      await fetchCart();
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (productId, quantity) => {
    if (!user) {
      const localCart = JSON.parse(localStorage.getItem('localCart') || '{"items":[]}');
      if (quantity <= 0) {
        localCart.items = localCart.items.filter((i) => i.product !== productId);
      } else {
        const item = localCart.items.find((i) => i.product === productId);
        if (item) item.quantity = quantity;
      }
      localStorage.setItem('localCart', JSON.stringify(localCart));
      await fetchCart();
      return;
    }
    await api.put(`/cart/item/${productId}`, { quantity });
    await fetchCart();
  };

  const removeItem = async (productId) => {
    if (!user) {
      const localCart = JSON.parse(localStorage.getItem('localCart') || '{"items":[]}');
      localCart.items = localCart.items.filter((i) => i.product !== productId);
      localStorage.setItem('localCart', JSON.stringify(localCart));
      await fetchCart();
      return;
    }
    await api.delete(`/cart/item/${productId}`);
    await fetchCart();
  };

  const applyCoupon = async (code) => {
    const { data } = await api.post('/cart/coupon', { code });
    setCart(data);
    return data;
  };

  const clearCart = async () => {
    if (user) await api.delete('/cart/clear');
    localStorage.removeItem('localCart');
    setCart({ items: [], subtotal: 0, discount: 0 });
    setCartCount(0);
  };

  return (
    <CartContext.Provider
      value={{ cart, cartCount, loading, addToCart, updateQuantity, removeItem, applyCoupon, clearCart, fetchCart }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
