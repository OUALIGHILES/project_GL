'use client';

import { useState } from 'react';
import ProductCard from '@/components/ProductCard';
import SearchBar from '@/components/SearchBar';

// Sample product data
const sampleProducts = [
  {
    id: 1,
    name: 'Camera H42x',
    price: 2000,
    currency: 'DA',
    unit: 'day',
    imageUrl: '/placeholder-camera.jpg',
    likes: 5,
  },
  {
    id: 2,
    name: 'Professional Drone DJI Mavic 3',
    price: 3500,
    currency: 'DA',
    unit: 'day',
    imageUrl: '/placeholder-drone.jpg',
    likes: 12,
  },
  {
    id: 3,
    name: 'Gaming Laptop RTX 4090',
    price: 5000,
    currency: 'DA',
    unit: 'day',
    imageUrl: '/placeholder-laptop.jpg',
    likes: 8,
  },
  {
    id: 4,
    name: 'Electric Scooter Boost',
    price: 1500,
    currency: 'DA',
    unit: 'day',
    imageUrl: '/placeholder-scooter.jpg',
    likes: 3,
  },
  {
    id: 5,
    name: '4K Action Camera',
    price: 1800,
    currency: 'DA',
    unit: 'day',
    imageUrl: '/placeholder-action-cam.jpg',
    likes: 7,
  },
  {
    id: 6,
    name: 'Portable Projector',
    price: 2200,
    currency: 'DA',
    unit: 'day',
    imageUrl: '/placeholder-projector.jpg',
    likes: 4,
  },
];

export default function SearchResultsPage() {
  const [products] = useState(sampleProducts);
  const [filteredProducts, setFilteredProducts] = useState(sampleProducts);

  const handleSearch = (query: string) => {
    if (!query.trim()) {
      setFilteredProducts(products);
      return;
    }

    const filtered = products.filter(product =>
      product.name.toLowerCase().includes(query.toLowerCase())
    );
    setFilteredProducts(filtered);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="mb-10">
          <SearchBar onSearch={handleSearch} />
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
        
        {filteredProducts.length === 0 && (
          <div className="text-center py-12">
            <h3 className="text-xl font-medium text-gray-700">No products found</h3>
            <p className="text-gray-500 mt-2">Try adjusting your search query</p>
          </div>
        )}
      </div>
    </div>
  );
}