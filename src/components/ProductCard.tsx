
import React from 'react';
import { Product } from '@/types';
import TrustScore from './TrustScore';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface ProductCardProps {
  product: Product;
  onClick?: () => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onClick }) => {
  return (
    <Card 
      className="bg-gray-800 border-gray-700 hover:border-purple-500 transition-all duration-300 cursor-pointer transform hover:scale-105"
      onClick={onClick}
    >
      <div className="relative">
        <img
          src={product.images[0] || 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=400&h=300&fit=crop'}
          alt={product.title}
          className="w-full h-48 object-cover rounded-t-lg"
        />
        <div className="absolute top-2 right-2">
          <TrustScore 
            score={product.trust_score} 
            status={product.status} 
            size="sm"
            showLabel={false}
          />
        </div>
      </div>
      
      <CardContent className="p-4">
        <h3 className="text-lg font-semibold text-white mb-2 line-clamp-2">
          {product.title}
        </h3>
        <p className="text-gray-400 text-sm mb-2 line-clamp-2">
          {product.description}
        </p>
        <div className="flex justify-between items-center">
          <span className="text-2xl font-bold text-purple-400">
            ${product.price.toFixed(2)}
          </span>
          <Badge variant="secondary" className="bg-gray-700 text-gray-300">
            {product.category}
          </Badge>
        </div>
      </CardContent>
      
      <CardFooter className="p-4 pt-0">
        <div className="w-full flex justify-between items-center">
          <span className="text-gray-500 text-sm">
            Qty: {product.quantity}
          </span>
          <TrustScore 
            score={product.trust_score} 
            status={product.status} 
            size="sm"
          />
        </div>
      </CardFooter>
    </Card>
  );
};

export default ProductCard;
