import React, { useState, useEffect } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { Filter, Star, Truck, ShieldCheck, Check } from 'lucide-react';
import { ApiService } from '../services/api';
import { Product, FilterState } from '../types';
import { Button, Badge, Loader } from '../components/UIComponents';
import { useCartStore, useLangStore } from '../store/useStore';
import { DICTIONARY } from '../constants';

// --- Product List Page ---
export const ProductListPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [filtered, setFiltered] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const { lang } = useLangStore();
  const t = DICTIONARY[lang];

  const [filters, setFilters] = useState<FilterState>({
    category: null,
    gender: null,
    recommended: false,
    minPrice: 0,
    maxPrice: 5000,
    sort: 'newest'
  });

  // Initialize filters from URL params
  useEffect(() => {
    const categoryParam = searchParams.get('category');
    const genderParam = searchParams.get('gender');
    const recommendedParam = searchParams.get('recommended') === 'true';

    setFilters(prev => ({
      ...prev,
      category: categoryParam,
      gender: genderParam,
      recommended: recommendedParam
    }));
  }, [searchParams]);

  useEffect(() => {
    ApiService.getProducts().then(data => {
      setProducts(data);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    let res = [...products];
    
    // Category Filter
    if (filters.category) {
      res = res.filter(p => p.category === filters.category);
    }
    
    // Gender Filter (include Unisex)
    if (filters.gender) {
      res = res.filter(p => p.gender === filters.gender || p.gender === 'Unisex');
    }

    // Recommended Filter
    if (filters.recommended) {
      res = res.filter(p => p.isRecommended);
    }

    // Price Filter
    res = res.filter(p => p.price >= filters.minPrice && p.price <= filters.maxPrice);
    
    // Sort
    if (filters.sort === 'price-asc') res.sort((a, b) => a.price - b.price);
    else if (filters.sort === 'price-desc') res.sort((a, b) => b.price - a.price);
    
    setFiltered(res);
  }, [filters, products]);

  const categories = Array.from(new Set(products.map(p => p.category)));

  if (loading) return <Loader />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 flex flex-col md:flex-row gap-8">
      {/* Sidebar Filters */}
      <aside className="w-full md:w-64 flex-shrink-0 space-y-8">
        <div>
          <h3 className="text-lg font-bold mb-4 flex items-center"><Filter className="w-4 h-4 mr-2" /> Filters</h3>
          
          {/* Active Filters Summary */}
          {(filters.gender || filters.recommended) && (
             <div className="mb-4 space-y-2">
                {filters.gender && <Badge color="bg-brand-black text-white">{filters.gender}</Badge>}
                {filters.recommended && <Badge color="bg-brand-accent text-brand-black">Recommended</Badge>}
                <button 
                  onClick={() => setFilters({...filters, gender: null, recommended: false, category: null})}
                  className="block text-xs text-red-600 hover:underline mt-1"
                >
                  Clear All
                </button>
             </div>
          )}

          {/* Gender Filter */}
          <div className="mb-6">
            <h4 className="font-medium text-sm text-gray-900 mb-2">{t.filter_gender}</h4>
            <div className="space-y-1">
               {['Men', 'Women'].map(g => (
                 <label key={g} className="flex items-center space-x-2 cursor-pointer">
                   <input 
                    type="radio" 
                    name="gender" 
                    checked={filters.gender === g}
                    onChange={() => setFilters({...filters, gender: g})}
                    className="text-brand-black focus:ring-brand-black"
                   />
                   <span className="text-sm text-gray-700">{g}</span>
                 </label>
               ))}
            </div>
          </div>

          {/* Category Filter */}
          <div className="space-y-2 mb-6">
            <h4 className="font-medium text-sm text-gray-900">{t.filter_cat}</h4>
            <div className="flex flex-col space-y-1">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input 
                  type="radio" 
                  name="cat" 
                  onChange={() => setFilters({...filters, category: null})} 
                  checked={filters.category === null} 
                />
                <span className="text-sm">All Categories</span>
              </label>
              {categories.map(cat => (
                <label key={cat} className="flex items-center space-x-2 cursor-pointer">
                  <input 
                    type="radio" 
                    name="cat" 
                    onChange={() => setFilters({...filters, category: cat})} 
                    checked={filters.category === cat} 
                  />
                  <span className="text-sm">{cat}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Price Filter */}
          <div className="mt-6">
            <h4 className="font-medium text-sm text-gray-900 mb-2">Max Price: {filters.maxPrice} EGP</h4>
            <input 
              type="range" min="0" max="5000" step="100" 
              value={filters.maxPrice}
              onChange={(e) => setFilters({...filters, maxPrice: parseInt(e.target.value)})}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
          </div>
        </div>
      </aside>

      {/* Grid */}
      <main className="flex-1">
        <div className="flex justify-between items-center mb-6">
          <span className="text-sm text-gray-500">{filtered.length} Results</span>
          <select 
            className="border-gray-300 text-sm rounded-md p-2"
            onChange={(e) => setFilters({...filters, sort: e.target.value as any})}
          >
            <option value="newest">Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
        
        {filtered.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg">
             <p className="text-gray-500">No products found matching your criteria.</p>
             <button onClick={() => setFilters({...filters, gender: null, category: null, recommended: false, maxPrice: 5000})} className="mt-4 text-brand-green font-medium">Reset Filters</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map(product => (
              <Link key={product.id} to={`/products/${product.id}`} className="group relative">
                <div className="aspect-[1/1] w-full overflow-hidden rounded-lg bg-gray-100">
                  <img src={product.images[0]} alt={product.name} className="h-full w-full object-cover object-center group-hover:opacity-75" />
                  {product.isNew && (
                    <div className="absolute top-2 left-2">
                      <Badge>NEW</Badge>
                    </div>
                  )}
                  {product.isRecommended && (
                    <div className="absolute top-2 right-2">
                       <Badge color="bg-brand-accent">RECOMMENDED</Badge>
                    </div>
                  )}
                  {product.originalPrice && (
                    <div className="absolute bottom-2 right-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
                      SALE
                    </div>
                  )}
                </div>
                <div className="mt-4 flex justify-between">
                  <div>
                    <h3 className="text-sm text-gray-700 font-medium">{product.name}</h3>
                    <p className="mt-1 text-xs text-gray-500">{product.gender} • {product.category}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">{product.price} EGP</p>
                    {product.originalPrice && <p className="text-xs text-gray-500 line-through">{product.originalPrice} EGP</p>}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

// --- Product Detail Page ---
export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const { addItem } = useCartStore();
  const { lang } = useLangStore();
  const t = DICTIONARY[lang];

  useEffect(() => {
    if (id) ApiService.getProductById(id).then(setProduct);
  }, [id]);

  if (!product) return <Loader />;

  const handleAddToCart = () => {
    if (!selectedSize) {
      alert("Please select a size");
      return;
    }
    addItem(product, selectedSize);
    alert("Added to cart!");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
      <div className="lg:grid lg:grid-cols-2 lg:gap-x-8">
        {/* Images */}
        <div className="aspect-w-1 aspect-h-1 w-full rounded-lg overflow-hidden">
          <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
        </div>

        {/* Info */}
        <div className="mt-10 lg:mt-0 lg:col-start-2">
          <div className="mb-4">
             <span className="text-gray-500 text-sm tracking-wide uppercase">{product.gender} / {product.category}</span>
             <h1 className="text-3xl font-bold text-gray-900 mt-1">{product.name}</h1>
          </div>

          <div className="mt-3 flex items-center">
             <div className="flex text-yellow-400">
               {[...Array(5)].map((_, i) => <Star key={i} className={`w-5 h-5 ${i < Math.floor(product.rating) ? 'fill-current' : 'text-gray-300'}`} />)}
             </div>
             <p className="ml-3 text-sm text-gray-500">{product.rating} / 5</p>
          </div>
          
          <div className="mt-6">
            <h2 className="sr-only">Product information</h2>
            <p className="text-3xl text-gray-900 font-medium">{product.price} EGP</p>
          </div>

          <div className="mt-6">
            <h3 className="text-sm font-medium text-gray-900">{t.prod_material}</h3>
            <div className="mt-2 flex items-center text-sm text-gray-500">
              <ShieldCheck className="w-5 h-5 text-brand-green mr-2" />
              {product.material}
            </div>
          </div>

          <div className="mt-6">
            <p className="text-base text-gray-700">{product.description}</p>
          </div>

          <div className="mt-8">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-gray-900">Size</h3>
            </div>

            <div className="grid grid-cols-4 gap-4 sm:grid-cols-8 lg:grid-cols-4 mt-4">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className={`border rounded-md py-3 text-sm font-medium uppercase sm:flex-1 ${
                    selectedSize === size
                      ? 'bg-brand-black text-white border-transparent'
                      : 'bg-white border-gray-200 text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {product.stock < 10 && (
             <p className="mt-4 text-sm text-red-600 font-medium">{t.prod_stock_low}</p>
          )}

          <div className="mt-10">
            <Button onClick={handleAddToCart} size="lg" className="w-full">
              {t.prod_add}
            </Button>
          </div>

          <div className="mt-8 pt-8 border-t border-gray-200">
             <div className="flex items-center text-sm text-gray-500">
               <Truck className="w-5 h-5 mr-2" />
               Shipped by DHL (1-3 Business Days)
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};