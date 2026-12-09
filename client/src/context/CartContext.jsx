import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { getErrorMessage } from '../api/client.js';
import { cartApi } from '../api/services.js';
import { useAuth } from './AuthContext.jsx';

/**
 * Cart works in two modes:
 *  - Guest: stored in localStorage so students can browse and build a cart before logging in.
 *  - Logged in: stored on the server (Cart collection). The guest cart is merged on login.
 */
const CartContext = createContext(null);
const GUEST_KEY = 'canteen_guest_cart';
const MAX_QTY = 20;

const pickFood = (f) => ({
  _id: f._id,
  title: f.title,
  price: f.price,
  image: f.image,
  category: f.category,
  availability: f.availability !== false,
  isVeg: f.isVeg,
});

const readGuest = () => {
  try { return JSON.parse(localStorage.getItem(GUEST_KEY)) || []; } catch { return []; }
};
const writeGuest = (items) => {
  try { localStorage.setItem(GUEST_KEY, JSON.stringify(items)); } catch { /* ignore */ }
};

export function CartProvider({ children }) {
  const { user, initializing } = useAuth();
  const isServer = !!user && user.role !== 'admin';
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const merged = useRef(false);

  const applyServerCart = (cart) => setItems((cart?.items || []).filter((i) => i.food));

  const refresh = useCallback(async () => {
    if (!isServer) return;
    setLoading(true);
    try {
      applyServerCart((await cartApi.get()).cart);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [isServer]);

  // Load the right cart whenever auth changes; merge guest cart into server cart once.
  useEffect(() => {
    if (initializing) return;
    if (!isServer) {
      merged.current = false;
      setItems(user ? [] : readGuest());
      return;
    }
    const guest = readGuest();
    if (guest.length && !merged.current) {
      merged.current = true;
      writeGuest([]);
      cartApi
        .addMany(guest.map((i) => ({ foodId: i.food._id, quantity: i.quantity })))
        .then((r) => applyServerCart(r.cart))
        .catch(() => refresh());
    } else {
      refresh();
    }
  }, [initializing, isServer, user, refresh]);

  const guestUpdate = (updater) =>
    setItems((prev) => {
      const next = updater(prev);
      writeGuest(next);
      return next;
    });

  const run = async (foodId, fn) => {
    setBusyId(foodId);
    try {
      const res = await fn();
      applyServerCart(res.cart);
      return res;
    } catch (err) {
      toast.error(getErrorMessage(err));
      throw err;
    } finally {
      setBusyId(null);
    }
  };

  const addToCart = useCallback(
    async (food, quantity = 1, { silent = false } = {}) => {
      if (food.availability === false) {
        toast.error(`${food.title} is currently unavailable`);
        return;
      }
      if (isServer) await run(food._id, () => cartApi.add(food._id, quantity));
      else
        guestUpdate((prev) => {
          const found = prev.find((i) => i.food._id === food._id);
          if (found)
            return prev.map((i) =>
              i.food._id === food._id ? { ...i, quantity: Math.min(MAX_QTY, i.quantity + quantity) } : i
            );
          return [...prev, { food: pickFood(food), quantity }];
        });
      if (!silent) toast.success(`${food.title} added to cart`);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isServer]
  );

  const addManyToCart = useCallback(
    async (foods) => {
      // foods: [{ food, quantity }]
      if (isServer) {
        const res = await run('bulk', () =>
          cartApi.addMany(foods.map(({ food, quantity = 1 }) => ({ foodId: food._id, quantity })))
        );
        toast.success(res.message || 'Added to cart');
      } else {
        guestUpdate((prev) => {
          const next = [...prev];
          foods.forEach(({ food, quantity = 1 }) => {
            if (food.availability === false) return;
            const idx = next.findIndex((i) => i.food._id === food._id);
            if (idx >= 0) next[idx] = { ...next[idx], quantity: Math.min(MAX_QTY, next[idx].quantity + quantity) };
            else next.push({ food: pickFood(food), quantity });
          });
          return next;
        });
        toast.success('Combo added to cart');
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isServer]
  );

  const updateQuantity = useCallback(
    async (foodId, quantity) => {
      const q = Math.max(0, Math.min(MAX_QTY, quantity));
      if (isServer) return run(foodId, () => cartApi.update(foodId, q));
      guestUpdate((prev) =>
        q === 0 ? prev.filter((i) => i.food._id !== foodId) : prev.map((i) => (i.food._id === foodId ? { ...i, quantity: q } : i))
      );
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isServer]
  );

  const removeFromCart = useCallback(
    async (foodId) => {
      if (isServer) await run(foodId, () => cartApi.remove(foodId));
      else guestUpdate((prev) => prev.filter((i) => i.food._id !== foodId));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isServer]
  );

  const clearCart = useCallback(async () => {
    if (isServer) await run('clear', () => cartApi.clear());
    else guestUpdate(() => []);
  }, // eslint-disable-next-line react-hooks/exhaustive-deps
  [isServer]);

  const value = useMemo(() => {
    const available = items.filter((i) => i.food.availability !== false);
    return {
      items,
      loading,
      busyId,
      count: items.reduce((s, i) => s + i.quantity, 0),
      total: available.reduce((s, i) => s + i.food.price * i.quantity, 0),
      hasUnavailable: available.length !== items.length,
      quantityOf: (foodId) => items.find((i) => i.food._id === foodId)?.quantity || 0,
      addToCart,
      addManyToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      refresh,
      setServerCart: applyServerCart,
    };
  }, [items, loading, busyId, addToCart, addManyToCart, updateQuantity, removeFromCart, clearCart, refresh]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
};
