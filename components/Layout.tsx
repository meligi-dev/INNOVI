import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingBag, User, Menu, X, Globe, LogOut } from 'lucide-react';
import { useAuthStore, useCartStore, useLangStore } from '../store/useStore';
import { DICTIONARY } from '../constants';
import { Button } from './UIComponents';

export const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { lang, setLang } = useLangStore();
  const { user, logout } = useAuthStore();
  const items = useCartStore(state => state.items);
  const t = DICTIONARY[lang];
  const cartCount = items.reduce((acc, item) => acc + item.quantity, 0);

  const toggleLang = () => setLang(lang === 'en' ? 'ar' : 'en');
  const isRTL = lang === 'ar';

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className={`flex justify-between h-16 ${isRTL ? 'flex-row-reverse' : ''}`}>
          
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center">
            <Link to="/" className="text-2xl font-bold tracking-tighter uppercase text-brand-black">
              INNOVI
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className={`hidden md:flex items-center space-x-8 ${isRTL ? 'flex-row-reverse space-x-reverse' : ''}`}>
            <Link to="/" className="text-gray-600 hover:text-brand-black transition">{t.nav_home}</Link>
            <Link to="/products?gender=Men" className="text-gray-600 hover:text-brand-black transition">{t.nav_men}</Link>
            <Link to="/products?gender=Women" className="text-gray-600 hover:text-brand-black transition">{t.nav_women}</Link>
            <Link to="/products" className="text-gray-600 hover:text-brand-black transition">{t.nav_shop}</Link>
            
            {user?.role === 'ADMIN' && (
              <Link to="/admin" className="text-red-600 font-medium hover:text-red-700 transition">{t.nav_admin}</Link>
            )}
          </div>

          {/* Icons */}
          <div className={`flex items-center space-x-4 ${isRTL ? 'flex-row-reverse space-x-reverse' : ''}`}>
            <button onClick={toggleLang} className="text-gray-500 hover:text-brand-black">
              <span className="font-medium text-sm">{lang.toUpperCase()}</span>
            </button>

            <Link to="/cart" className="relative text-gray-500 hover:text-brand-black">
              <ShoppingBag className="h-6 w-6" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand-green text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>

            {user ? (
              <div className="relative group">
                <button className="text-gray-500 hover:text-brand-black">
                   <User className="h-6 w-6" />
                </button>
                <div className={`absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 hidden group-hover:block border border-gray-100`}>
                   <Link to="/profile" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Profile</Link>
                   <button onClick={logout} className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center">
                     <LogOut className="h-3 w-3 mr-2"/> Logout
                   </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link to="/login">
                  <Button variant="outline" size="sm">{t.nav_login}</Button>
                </Link>
                <Link to="/signup">
                  <Button variant="primary" size="sm" className="hidden sm:inline-flex">{t.nav_signup}</Button>
                </Link>
              </div>
            )}

            {/* Mobile menu button */}
            <div className="md:hidden flex items-center">
              <button onClick={() => setIsOpen(!isOpen)} className="text-gray-500 hover:text-brand-black">
                {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-white border-t border-gray-100">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            <Link to="/" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50">{t.nav_home}</Link>
            <Link to="/products?gender=Men" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50">{t.nav_men}</Link>
            <Link to="/products?gender=Women" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50">{t.nav_women}</Link>
            <Link to="/products" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50">{t.nav_shop}</Link>
            <Link to="/cart" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50">{t.nav_cart}</Link>
            {!user && (
              <>
                <Link to="/login" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50">{t.nav_login}</Link>
                <Link to="/signup" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-brand-green hover:bg-gray-50">{t.nav_signup}</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export const Footer: React.FC = () => {
  return (
    <footer className="bg-brand-black text-white pt-12 pb-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <h3 className="text-xl font-bold uppercase mb-4">INNOVI</h3>
          <p className="text-gray-400 text-sm">Sustainable streetwear for the modern generation. Bold styles, ethical production.</p>
        </div>
        <div>
          <h4 className="font-semibold mb-4">Shop</h4>
          <ul className="space-y-2 text-gray-400 text-sm">
            <li><Link to="/products?gender=Men" className="hover:text-white transition">Men</Link></li>
            <li><Link to="/products?gender=Women" className="hover:text-white transition">Women</Link></li>
            <li><Link to="/products" className="hover:text-white transition">All Products</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-4">Support</h4>
          <ul className="space-y-2 text-gray-400 text-sm">
            <li>FAQ</li>
            <li>Returns</li>
            <li>Shipping Info</li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-4">Connect</h4>
          <div className="flex space-x-4">
             {/* Social Icons Placeholder */}
             <div className="w-8 h-8 bg-gray-700 rounded-full"></div>
             <div className="w-8 h-8 bg-gray-700 rounded-full"></div>
          </div>
        </div>
      </div>
      <div className="mt-8 pt-8 border-t border-gray-800 text-center text-gray-500 text-xs">
        &copy; {new Date().getFullYear()} INNOVI Clothes. All rights reserved.
      </div>
    </footer>
  );
};