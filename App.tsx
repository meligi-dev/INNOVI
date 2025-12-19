import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { Navbar, Footer } from './components/Layout';
import { HomePage } from './pages/Home';
import { ProductListPage, ProductDetailPage } from './pages/ProductPages';
import { CartPage, CheckoutPage } from './pages/CartCheckout';
import { LoginPage, ProfilePage } from './pages/AuthPages';
import { AdminDashboard } from './pages/AdminDashboard';
import { useAuthStore } from './store/useStore';

// Layout for standard user pages (Nav + Footer)
const MainLayout = () => (
  <div className="flex flex-col min-h-screen">
    <Navbar />
    <main className="flex-grow">
      <Outlet />
    </main>
    <Footer />
  </div>
);

// Protected Route Wrapper
const ProtectedRoute = ({ children, role }: { children: React.ReactElement, role?: string }) => {
  const { user } = useAuthStore();
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return children;
};

export const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        {/* Public Routes with Main Layout */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/products" element={<ProductListPage />} />
          <Route path="/products/:id" element={<ProductDetailPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/login" element={<LoginPage initialMode="login" />} />
          <Route path="/signup" element={<LoginPage initialMode="signup" />} />
          <Route path="/support" element={<div className="p-8 text-center">Support Page Stub</div>} />
          
          {/* Protected Customer Routes */}
          <Route path="/checkout" element={
            <ProtectedRoute>
              <CheckoutPage />
            </ProtectedRoute>
          } />
          <Route path="/profile" element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          } />
        </Route>

        {/* Admin Routes (No Standard Nav/Footer) */}
        <Route path="/admin" element={
          <ProtectedRoute role="ADMIN">
            <AdminDashboard />
          </ProtectedRoute>
        } />
      </Routes>
    </Router>
  );
};