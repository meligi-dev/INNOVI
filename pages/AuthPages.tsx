import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore, useLangStore } from '../store/useStore';
import { ApiService } from '../services/api';
import { Button, Input } from '../components/UIComponents';
import { DICTIONARY } from '../constants';
import { Order } from '../types';

interface LoginPageProps {
  initialMode?: 'login' | 'signup';
}

export const LoginPage: React.FC<LoginPageProps> = ({ initialMode = 'login' }) => {
  const [isSignup, setIsSignup] = useState(initialMode === 'signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuthStore();
  const navigate = useNavigate();
  const { lang } = useLangStore();
  const t = DICTIONARY[lang];

  useEffect(() => {
    setIsSignup(initialMode === 'signup');
  }, [initialMode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isSignup) {
        // Stub for registration
        // Registration
        const user = await ApiService.register(name, email, password);
        login(user);
        navigate('/');
      } else {
        const user = await ApiService.login(email, password);
        login(user);
        if (user.role === 'ADMIN') navigate('/admin');
        else navigate('/');
      }
    } catch (e) {
      alert(isSignup ? "Registration failed" : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-xl shadow-lg">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            {isSignup ? t.signup_title : t.login_title}
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            {isSignup ? "Create your account to start shopping" : "Or use 'admin@innovi.com' for admin view"}
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {isSignup && (
            <Input
              label={t.lbl_name}
              type="text"
              required={isSignup}
              value={name}
              onChange={e => setName(e.target.value)}
            />
          )}
          <Input
            label={t.lbl_email}
            type="email"
            required
            value={email}
            onChange={e => setEmail(e.target.value)}
          />
          <Input
            label={t.lbl_pass}
            type="password"
            required
            value={password}
            onChange={e => setPassword(e.target.value)}
          />
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Loading...' : (isSignup ? t.signup_btn : t.login_btn)}
          </Button>

          <div className="text-center mt-4">
            <button
              type="button"
              className="text-sm text-brand-green hover:underline"
              onClick={() => setIsSignup(!isSignup)}
            >
              {isSignup ? "Already have an account? Sign In" : "Don't have an account? Sign Up"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const ProfilePage: React.FC = () => {
  const { user } = useAuthStore();
  const { lang } = useLangStore();
  const t = DICTIONARY[lang];
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    if (user) {
      ApiService.getOrders().then(setOrders);
    }
  }, [user]);

  if (!user) return <div>Access Denied</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-6">My Account</h1>
      <div className="bg-white shadow rounded-lg p-6 mb-8">
        <h2 className="text-xl font-semibold mb-4">Profile Info</h2>
        <p><strong>Name:</strong> {user.name}</p>
        <p><strong>Email:</strong> {user.email}</p>
      </div>

      <h2 className="text-xl font-semibold mb-4">Order History</h2>
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <ul className="divide-y divide-gray-200">
          {orders.map(order => (
            <li key={order.id} className="p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-lg">Order #{order.id}</span>
                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${order.status === 'Delivered' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                  }`}>
                  {order.status}
                </span>
              </div>
              <p className="text-gray-600 text-sm mb-2">Total: {order.total} EGP</p>
              {order.trackingNumber && (
                <a
                  href={`https://www.dhl.com/track?no=${order.trackingNumber}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-brand-green hover:underline text-sm flex items-center"
                >
                  {t.order_track} - {order.trackingNumber}
                </a>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};