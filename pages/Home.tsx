import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { DICTIONARY } from '../constants';
import { useLangStore } from '../store/useStore';
import { Button, Badge } from '../components/UIComponents';
import { ApiService } from '../services/api';
import { Product } from '../types';

export const HomePage: React.FC = () => {
  const { lang } = useLangStore();
  const t = DICTIONARY[lang];
  const [featured, setFeatured] = useState<Product[]>([]);
  const [recommended, setRecommended] = useState<Product[]>([]);

  useEffect(() => {
    ApiService.getProducts().then(products => {
      setFeatured(products.slice(0, 3));
      setRecommended(products.filter(p => p.isRecommended).slice(0, 3));
    });
  }, []);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-brand-gray h-[500px] flex items-center">
        <div className="absolute inset-0 z-0">
          {/* Hero Image */}
          <img src="/images/hero-bg.png" alt="Streetwear Hero" className="w-full h-full object-cover opacity-60" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="max-w-xl">
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-brand-black mb-4">
              {t.hero_title}
            </h1>
            <p className="text-lg text-gray-800 mb-8 font-medium">
              {t.hero_subtitle}
            </p>
            <Link to="/products">
              <Button size="lg" variant="primary">
                {t.btn_shop_now} <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Section */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-end mb-8">
          <h2 className="text-3xl font-bold">{t.sect_new_arrivals}</h2>
          <Link to="/products" className="text-brand-green hover:underline">View All</Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {featured.map(product => (
            <Link key={product.id} to={`/products/${product.id}`} className="group">
              <div className="aspect-w-1 aspect-h-1 w-full overflow-hidden rounded-lg bg-gray-200 xl:aspect-w-7 xl:aspect-h-8">
                <img
                  src={product.images[0]}
                  alt={product.name}
                  className="h-full w-full object-cover object-center group-hover:opacity-75 transition-opacity"
                />
              </div>
              <h3 className="mt-4 text-sm text-gray-700">{product.name}</h3>
              <p className="mt-1 text-lg font-medium text-gray-900">{product.price} EGP</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Recommended Section */}
      <section className="py-12 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-bold text-brand-black">{t.sect_recommended}</h2>
            <Link to="/products?recommended=true" className="text-brand-green hover:underline">See More</Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {recommended.map(product => (
              <Link key={product.id} to={`/products/${product.id}`} className="bg-white rounded-lg shadow-sm hover:shadow-md transition p-4">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-md bg-gray-100 mb-4">
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="h-full w-full object-cover object-center"
                  />
                  <div className="absolute top-2 right-2">
                    <Badge color="bg-brand-accent">TOP PICK</Badge>
                  </div>
                </div>
                <h3 className="text-base font-semibold text-gray-900">{product.name}</h3>
                <p className="text-gray-500 text-sm">{product.category}</p>
                <div className="mt-2 flex justify-between items-center">
                  <p className="text-lg font-bold text-brand-black">{product.price} EGP</p>
                  <span className="text-xs text-brand-green font-medium">In Stock</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Sustainable Banner */}
      <section className="bg-brand-green text-white py-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="text-2xl font-bold mb-4">100% Sustainable Materials</h2>
          <p className="opacity-90 max-w-2xl mx-auto">
            From organic cotton fields in Egypt to your wardrobe. We ensure fair trade, low carbon footprint, and high durability.
          </p>
        </div>
      </section>
    </div>
  );
};