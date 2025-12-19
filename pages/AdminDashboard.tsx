import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Package, ShoppingBag, Users, PlusCircle } from 'lucide-react';
import { MOCK_PRODUCTS } from '../constants';
import { Button, Input } from '../components/UIComponents';
import { Product } from '../types';

export const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'orders'>('overview');
  const [products, setProducts] = useState(MOCK_PRODUCTS);

  // Simple stub for adding a product (REQ: Manage Catalog)
  const handleAddProduct = () => {
    const newProd: Product = {
      id: Math.random().toString(),
      name: 'New Product Draft',
      price: 0,
      category: 'Uncategorized',
      gender: 'Unisex',
      sizes: ['M'],
      material: 'TBD',
      description: '',
      images: ['https://picsum.photos/200'],
      stock: 0,
      rating: 0
    };
    setProducts([...products, newProd]);
  };

  const data = [
    { name: 'Mon', sales: 4000 },
    { name: 'Tue', sales: 3000 },
    { name: 'Wed', sales: 2000 },
    { name: 'Thu', sales: 2780 },
    { name: 'Fri', sales: 1890 },
    { name: 'Sat', sales: 2390 },
    { name: 'Sun', sales: 3490 },
  ];

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-md flex-shrink-0">
        <div className="p-6 text-xl font-bold text-brand-black">INNOVI Admin</div>
        <nav className="mt-6 px-4 space-y-2">
          <button 
            onClick={() => setActiveTab('overview')}
            className={`flex items-center w-full px-4 py-3 rounded-lg ${activeTab === 'overview' ? 'bg-brand-black text-white' : 'text-gray-600 hover:bg-gray-100'}`}
          >
            <Users className="w-5 h-5 mr-3" /> Dashboard
          </button>
          <button 
            onClick={() => setActiveTab('products')}
            className={`flex items-center w-full px-4 py-3 rounded-lg ${activeTab === 'products' ? 'bg-brand-black text-white' : 'text-gray-600 hover:bg-gray-100'}`}
          >
            <Package className="w-5 h-5 mr-3" /> Catalog
          </button>
          <button 
            onClick={() => setActiveTab('orders')}
            className={`flex items-center w-full px-4 py-3 rounded-lg ${activeTab === 'orders' ? 'bg-brand-black text-white' : 'text-gray-600 hover:bg-gray-100'}`}
          >
            <ShoppingBag className="w-5 h-5 mr-3" /> Orders
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        {activeTab === 'overview' && (
          <div>
            <h1 className="text-2xl font-bold mb-6">Sales Overview</h1>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white p-6 rounded-lg shadow">
                 <h3 className="text-gray-500 text-sm">Total Sales</h3>
                 <p className="text-2xl font-bold">45,200 EGP</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow">
                 <h3 className="text-gray-500 text-sm">Pending Orders</h3>
                 <p className="text-2xl font-bold">12</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow">
                 <h3 className="text-gray-500 text-sm">Low Stock Items</h3>
                 <p className="text-2xl font-bold text-red-500">3</p>
              </div>
            </div>
            <div className="bg-white p-6 rounded-lg shadow h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="sales" fill="#1a1a1a" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {activeTab === 'products' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-2xl font-bold">Product Catalog</h1>
              <Button onClick={handleAddProduct}><PlusCircle className="w-4 h-4 mr-2" /> Add Product</Button>
            </div>
            <div className="bg-white shadow rounded-lg overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {products.map(product => (
                    <tr key={product.id}>
                      <td className="px-6 py-4 whitespace-nowrap">{product.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${product.stock < 10 ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                          {product.stock}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">{product.price} EGP</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <button className="text-indigo-600 hover:text-indigo-900 mr-4">Edit</button>
                        <button className="text-red-600 hover:text-red-900">Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div>
            <h1 className="text-2xl font-bold mb-6">Manage Orders</h1>
            <div className="bg-white shadow rounded-lg p-6">
              <p className="text-gray-500">Orders integrated with DHL will appear here.</p>
              {/* Mock Order Row */}
              <div className="mt-4 border p-4 rounded flex justify-between items-center">
                 <div>
                    <p className="font-bold">ORD-5521</p>
                    <p className="text-sm text-gray-500">User: user-1</p>
                 </div>
                 <div>
                    <select className="border rounded p-1 text-sm">
                       <option>Processing</option>
                       <option>Shipped</option>
                       <option>Delivered</option>
                    </select>
                 </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};