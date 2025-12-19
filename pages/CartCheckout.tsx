import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { useCartStore, useAuthStore, useLangStore } from '../store/useStore';
import { Button, Input } from '../components/UIComponents';
import { DICTIONARY } from '../constants';
import { ApiService } from '../services/api';
import { CreateOrderRequest } from '../types';

export const CartPage: React.FC = () => {
  const { items, removeItem, total } = useCartStore();
  const { lang } = useLangStore();
  const t = DICTIONARY[lang];
  
  if (items.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <h2 className="text-2xl font-bold mb-4">{t.cart_empty}</h2>
        <Link to="/products"><Button variant="outline">{t.btn_shop_now}</Button></Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-2xl font-bold mb-8">{t.nav_cart}</h1>
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <ul className="divide-y divide-gray-200">
          {items.map((item) => (
            <li key={`${item.id}-${item.selectedSize}`} className="px-6 py-4 flex items-center">
              <img className="h-16 w-16 object-cover rounded" src={item.images[0]} alt={item.name} />
              <div className="ml-4 flex-1">
                <h3 className="text-sm font-medium text-gray-900">{item.name}</h3>
                <p className="text-sm text-gray-500">Size: {item.selectedSize} | Qty: {item.quantity}</p>
              </div>
              <div className="mr-4 font-medium">{item.price * item.quantity} EGP</div>
              <button onClick={() => removeItem(item.id, item.selectedSize)} className="text-red-500 hover:text-red-700">
                <Trash2 className="w-5 h-5" />
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-8 flex justify-end items-center">
        <div className="text-right">
          <p className="text-lg font-medium">{t.cart_total}: {total()} EGP</p>
          <p className="text-sm text-gray-500 mb-4">Including VAT</p>
          <Link to="/checkout">
            <Button size="lg">{t.cart_checkout}</Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const { items, total, clearCart } = useCartStore();
  const { user } = useAuthStore();
  const { lang } = useLangStore();
  const t = DICTIONARY[lang];
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    address: '',
    city: 'Cairo',
    phone: '',
    paymentMethod: 'Cash on Delivery' as const
  });

  if (items.length === 0) {
    navigate('/cart');
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert("Please login to checkout");
      navigate('/login');
      return;
    }
    setLoading(true);

    // Construct the payload matching the JSON spec
    const payload: CreateOrderRequest = {
      items: items.map(i => ({
        productId: i.id,
        quantity: i.quantity,
        size: i.selectedSize
      })),
      total: total(),
      address: `${formData.address}, ${formData.city}`,
      phone: formData.phone,
      paymentMethod: formData.paymentMethod
    };

    try {
      const order = await ApiService.createOrder(payload);
      console.log('Order created:', order);
      clearCart();
      alert(`${t.order_success} Tracking Number: ${order.trackingNumber}`);
      navigate('/profile');
    } catch (err) {
      console.error(err);
      alert("Checkout failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-2xl font-bold mb-8">{t.checkout_title}</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Order Summary */}
        <div className="bg-gray-50 p-6 rounded-lg">
          <h2 className="font-semibold mb-4">Order Summary</h2>
          {items.map(item => (
            <div key={`${item.id}-${item.selectedSize}`} className="flex justify-between text-sm mb-2">
              <span>{item.quantity}x {item.name} ({item.selectedSize})</span>
              <span>{item.price * item.quantity} EGP</span>
            </div>
          ))}
          <div className="border-t border-gray-300 mt-4 pt-4 flex justify-between font-bold">
             <span>{t.cart_total}</span>
             <span>{total()} EGP</span>
          </div>
        </div>

        {/* Checkout Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <Input 
            label="Delivery Address" 
            required 
            value={formData.address}
            onChange={e => setFormData({...formData, address: e.target.value})}
          />
          <Input 
             label="City" 
             required 
             value={formData.city}
             onChange={e => setFormData({...formData, city: e.target.value})}
           />
          <Input 
            label="Phone Number" 
            required 
            type="tel"
            value={formData.phone}
            onChange={e => setFormData({...formData, phone: e.target.value})}
          />
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Payment Method</label>
            <div className="space-y-2">
               {['Cash on Delivery', 'Credit Card', 'Mobile Wallet'].map((method) => (
                 <label key={method} className="flex items-center space-x-3 border p-3 rounded-md cursor-pointer hover:bg-gray-50">
                   <input 
                    type="radio" 
                    name="payment" 
                    value={method}
                    checked={formData.paymentMethod === method}
                    onChange={() => setFormData({...formData, paymentMethod: method as any})}
                   />
                   <span>
                     {method === 'Cash on Delivery' && t.pay_cod}
                     {method === 'Credit Card' && t.pay_card}
                     {method === 'Mobile Wallet' && t.pay_wallet}
                   </span>
                 </label>
               ))}
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Processing...' : `Pay ${total()} EGP`}
          </Button>
          <p className="text-xs text-center text-gray-500 flex items-center justify-center">
            <span className="mr-1">🔒</span> SSL Encrypted Transaction
          </p>
        </form>
      </div>
    </div>
  );
};