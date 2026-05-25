// src/App.js
import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProviders, useAuth } from './context/AppContext';
import Navbar   from './components/Navbar';
import Footer   from './components/Footer';
import Spinner  from './components/Spinner';

// Lazy-loaded pages
const HomePage      = lazy(() => import('./pages/HomePage'));
const SearchPage    = lazy(() => import('./pages/SearchPage'));
const CategoryPage  = lazy(() => import('./pages/CategoryPage'));
const ProductPage   = lazy(() => import('./pages/ProductPage'));
const CartPage      = lazy(() => import('./pages/CartPage'));
const WishlistPage  = lazy(() => import('./pages/WishlistPage'));
const CheckoutPage  = lazy(() => import('./pages/CheckoutPage'));
const OrderSuccess  = lazy(() => import('./pages/OrderSuccess'));
const AccountPage   = lazy(() => import('./pages/AccountPage'));
const OrdersPage    = lazy(() => import('./pages/OrdersPage'));
const OrderDetail   = lazy(() => import('./pages/OrderDetail'));
const LoginPage     = lazy(() => import('./pages/LoginPage'));
const RegisterPage  = lazy(() => import('./pages/RegisterPage'));
const ForgotPwdPage = lazy(() => import('./pages/ForgotPasswordPage'));
const NotFoundPage  = lazy(() => import('./pages/NotFoundPage'));
// Admin
const AdminDashboard  = lazy(() => import('./pages/admin/Dashboard'));
const AdminProducts   = lazy(() => import('./pages/admin/Products'));
const AdminOrders     = lazy(() => import('./pages/admin/Orders'));
const AdminUsers      = lazy(() => import('./pages/admin/Users'));

// ── Protected route wrapper ───────────────────────────────────────────────────
function PrivateRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

function AdminRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
}

// ── Layout wrapper ────────────────────────────────────────────────────────────
function Layout({ children }) {
  return (
    <>
      <Navbar />
      <main style={{ minHeight: 'calc(100vh - 56px - 60px)', background: '#f1f3f6' }}>
        <Suspense fallback={<Spinner />}>
          {children}
        </Suspense>
      </main>
      <Footer />
      {/* Mobile bottom tab bar — rendered inside Navbar component */}
    </>
  );
}

export default function App() {
  return (
    <AppProviders>
      <BrowserRouter>
        <Layout>
          <Routes>
            {/* Public */}
            <Route path="/"                   element={<HomePage />} />
            <Route path="/search"             element={<SearchPage />} />
            <Route path="/category/:slug"     element={<CategoryPage />} />
            <Route path="/product/:id"        element={<ProductPage />} />
            <Route path="/login"              element={<LoginPage />} />
            <Route path="/register"           element={<RegisterPage />} />
            <Route path="/forgot-password"    element={<ForgotPwdPage />} />
            <Route path="/reset-password/:token" element={<ForgotPwdPage />} />

            {/* Protected */}
            <Route path="/cart"       element={<PrivateRoute><CartPage /></PrivateRoute>} />
            <Route path="/wishlist"   element={<PrivateRoute><WishlistPage /></PrivateRoute>} />
            <Route path="/checkout"   element={<PrivateRoute><CheckoutPage /></PrivateRoute>} />
            <Route path="/order-success/:id" element={<PrivateRoute><OrderSuccess /></PrivateRoute>} />
            <Route path="/account"    element={<PrivateRoute><AccountPage /></PrivateRoute>} />
            <Route path="/orders"     element={<PrivateRoute><OrdersPage /></PrivateRoute>} />
            <Route path="/orders/:id" element={<PrivateRoute><OrderDetail /></PrivateRoute>} />

            {/* Admin */}
            <Route path="/admin"          element={<AdminRoute><AdminDashboard /></AdminRoute>} />
            <Route path="/admin/products" element={<AdminRoute><AdminProducts /></AdminRoute>} />
            <Route path="/admin/orders"   element={<AdminRoute><AdminOrders /></AdminRoute>} />
            <Route path="/admin/users"    element={<AdminRoute><AdminUsers /></AdminRoute>} />

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AppProviders>
  );
}
