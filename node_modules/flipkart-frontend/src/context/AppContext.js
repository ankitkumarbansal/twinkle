// src/context/AppContext.js
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI, cartAPI, wishlistAPI, notifAPI } from '../api/services';

// ─────────────────────────────────────────────────────────────────────────────
//  Toast Context
// ─────────────────────────────────────────────────────────────────────────────
const ToastCtx = createContext();
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const show = useCallback((message, type = 'success', emoji = '') => {
    const id = Date.now() + Math.random();
    setToasts(t => [...t, { id, message, type, emoji }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3000);
  }, []);

  return (
    <ToastCtx.Provider value={{ show }}>
      {children}
      <div style={{ position:'fixed', bottom:80, left:'50%', transform:'translateX(-50%)',
                    display:'flex', flexDirection:'column', gap:8, zIndex:9999, alignItems:'center' }}>
        {toasts.map(t => (
          <div key={t.id} style={{
            background: t.type === 'error' ? '#c62828' : t.type === 'warning' ? '#e65100' : '#2e7d32',
            color:'#fff', padding:'11px 22px', borderRadius:4, fontSize:14, fontWeight:500,
            boxShadow:'0 4px 16px rgba(0,0,0,.25)', display:'flex', alignItems:'center', gap:8,
            animation:'slideUp .25s ease', whiteSpace:'nowrap',
          }}>
            {t.emoji && <span>{t.emoji}</span>}
            {t.message}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
//  Auth Context
// ─────────────────────────────────────────────────────────────────────────────
const AuthCtx = createContext();
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(() => {
    try { return JSON.parse(localStorage.getItem('fk_user')); } catch { return null; }
  });
  const [loading, setLoading] = useState(false);

  // Verify token on mount
  useEffect(() => {
    const token = localStorage.getItem('fk_token');
    if (token && !user) {
      authAPI.getMe()
        .then(r => { setUser(r.data.user); persistUser(r.data.user); })
        .catch(() => { localStorage.removeItem('fk_token'); localStorage.removeItem('fk_user'); });
    }
  }, []); // eslint-disable-line

  const persistUser = u => localStorage.setItem('fk_user', JSON.stringify(u));

  const login = async (email, password) => {
    setLoading(true);
    const r = await authAPI.login({ email, password });
    localStorage.setItem('fk_token', r.data.token);
    persistUser(r.data.user);
    setUser(r.data.user);
    setLoading(false);
    return r.data.user;
  };

  const register = async (name, email, phone, password) => {
    setLoading(true);
    const r = await authAPI.register({ name, email, phone, password });
    localStorage.setItem('fk_token', r.data.token);
    persistUser(r.data.user);
    setUser(r.data.user);
    setLoading(false);
    return r.data.user;
  };

  const logout = () => {
    localStorage.removeItem('fk_token');
    localStorage.removeItem('fk_user');
    setUser(null);
  };

  const updateProfile = async data => {
    const r = await authAPI.updateProfile(data);
    persistUser(r.data.user);
    setUser(r.data.user);
    return r.data.user;
  };

  return (
    <AuthCtx.Provider value={{ user, loading, login, register, logout, updateProfile }}>
      {children}
    </AuthCtx.Provider>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
//  Cart Context
// ─────────────────────────────────────────────────────────────────────────────
const CartCtx = createContext();
export const useCart = () => useContext(CartCtx);

export function CartProvider({ children }) {
  const { user }     = useAuth();
  const { show }     = useToast();
  const [cart,     setCart]    = useState({ items: [], savedForLater: [] });
  const [loading,  setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!user) return;
    try {
      const r = await cartAPI.get();
      setCart(r.data.cart || { items: [], savedForLater: [] });
    } catch {}
  }, [user]);

  useEffect(() => { fetchCart(); }, [fetchCart]);

  const addToCart = async (productId, qty = 1, variant = null) => {
    if (!user) { show('Please login to add to cart', 'error', '🔒'); return false; }
    setLoading(true);
    try {
      const r = await cartAPI.add(productId, qty, variant);
      setCart(r.data.cart);
      show('Added to cart!', 'success', '🛒');
      return true;
    } catch (e) {
      show(e.response?.data?.message || 'Failed to add to cart', 'error');
      return false;
    } finally { setLoading(false); }
  };

  const updateItem = async (itemId, qty) => {
    try {
      const r = await cartAPI.updateItem(itemId, qty);
      setCart(r.data.cart);
    } catch {}
  };

  const removeItem = async itemId => {
    try {
      const r = await cartAPI.removeItem(itemId);
      setCart(r.data.cart);
      show('Removed from cart', 'success', '🗑️');
    } catch {}
  };

  const clearCart = async () => {
    await cartAPI.clear();
    setCart({ items: [], savedForLater: [] });
  };

  const cartCount  = cart.items.reduce((a, c) => a + c.qty, 0);
  const cartTotal  = cart.items.reduce((a, c) => a + (c.price || c.product?.price || 0) * c.qty, 0);
  const cartMRP    = cart.items.reduce((a, c) => a + (c.product?.mrp || c.price || 0) * c.qty, 0);

  return (
    <CartCtx.Provider value={{ cart, loading, cartCount, cartTotal, cartMRP, addToCart, updateItem, removeItem, clearCart, fetchCart }}>
      {children}
    </CartCtx.Provider>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
//  Wishlist Context
// ─────────────────────────────────────────────────────────────────────────────
const WishCtx = createContext();
export const useWishlist = () => useContext(WishCtx);

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const { show } = useToast();
  const [wishlist, setWishlist] = useState({ products: [] });

  const fetchWishlist = useCallback(async () => {
    if (!user) return;
    try {
      const r = await wishlistAPI.get();
      setWishlist(r.data.wishlist || { products: [] });
    } catch {}
  }, [user]);

  useEffect(() => { fetchWishlist(); }, [fetchWishlist]);

  const toggle = async productId => {
    if (!user) { show('Please login', 'error', '🔒'); return; }
    try {
      const r = await wishlistAPI.toggle(productId);
      setWishlist(r.data.wishlist);
      show(r.data.action === 'added' ? 'Added to wishlist!' : 'Removed from wishlist', 'success',
           r.data.action === 'added' ? '❤️' : '💔');
    } catch {}
  };

  const isWished = productId =>
    wishlist.products?.some(p => (p._id || p) === productId);

  return (
    <WishCtx.Provider value={{ wishlist, toggle, isWished, fetchWishlist }}>
      {children}
    </WishCtx.Provider>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
//  Notifications Context
// ─────────────────────────────────────────────────────────────────────────────
const NotifCtx = createContext();
export const useNotifications = () => useContext(NotifCtx);

export function NotificationsProvider({ children }) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount,   setUnreadCount]   = useState(0);

  const fetchNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const r = await notifAPI.getAll({ limit: 20 });
      setNotifications(r.data.notifications);
      setUnreadCount(r.data.unreadCount);
    } catch {}
  }, [user]);

  useEffect(() => { fetchNotifications(); }, [fetchNotifications]);

  const markRead = async id => {
    await notifAPI.markRead(id);
    setNotifications(n => n.map(x => x._id === id || id === 'all' ? { ...x, read: true } : x));
    if (id === 'all') setUnreadCount(0);
    else setUnreadCount(c => Math.max(0, c - 1));
  };

  return (
    <NotifCtx.Provider value={{ notifications, unreadCount, markRead, fetchNotifications }}>
      {children}
    </NotifCtx.Provider>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
//  Root Provider — wraps everything in correct order
// ─────────────────────────────────────────────────────────────────────────────
export function AppProviders({ children }) {
  return (
    <ToastProvider>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            <NotificationsProvider>
              {children}
            </NotificationsProvider>
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
