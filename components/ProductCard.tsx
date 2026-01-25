import Image from 'next/image';
import HeartIcon from './HeartIcon';

interface Product {
  id: number;
  name: string;
  price: number;
  currency: string;
  unit: string;
  imageUrl: string;
  likes: number;
}

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
      <div className="relative h-48 w-full">
        <Image
          src={product.imageUrl}
          alt={product.name}
          fill
          className="object-cover rounded-t-xl"
        />
      </div>
      
      <div className="p-4">
        <h3 className="font-semibold text-lg text-gray-800 mb-2">{product.name}</h3>
        
        <div className="flex justify-between items-center mb-3">
          <span className="text-xl font-bold text-blue-600">
            {product.price}{product.currency} / {product.unit}
          </span>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex space-x-1">
            {[...Array(5)].map((_, i) => (
              <HeartIcon key={i} filled={i < product.likes} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}