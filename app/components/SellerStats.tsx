import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { productApi, trustApi } from '../../services/api';
import { Product, TrustScore } from '../../types';
import TrustScoreBadge from './TrustScoreBadge';

interface StatCardProps {
  title: string;
  value: number | string;
  icon: string;
  trend?: number;
  color?: string;
}

interface Stats {
  totalProducts: number;
  activeProducts: number;
  totalSales: number;
  averageRating: number;
  trustScore: number;
}

const StatCard = ({ title, value, icon, trend, color = 'text-blue-400' }: StatCardProps) => {
  const trendClass = trend ? (trend > 0 ? 'text-green-400' : 'text-red-400') : '';
  
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      className="bg-gray-800 rounded-lg p-6 text-center"
    >
      <div className="text-4xl mb-2">
        <span className={color}>{value}</span>
      </div>
      <h3 className="text-gray-300 text-sm font-semibold mb-2">{title}</h3>
      {trend !== undefined && (
        <div className="flex items-center justify-center gap-1 text-sm">
          <span className={trendClass}>
            {trend > 0 ? '↑' : '↓'}
            {Math.abs(trend)}%
          </span>
        </div>
      )}
      <div className="mt-4">
        <i className={`text-2xl ${color} ${icon}`} />
      </div>
    </motion.div>
  );
};

export default function SellerStats() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats>({
    totalProducts: 0,
    activeProducts: 0,
    totalSales: 0,
    averageRating: 0,
    trustScore: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Fetch products
        const products = await productApi.getProducts();
        const sellerProducts = products.filter((p: Product) => p.sellerId === user?.id);
        
        // Calculate stats
        const totalProducts = sellerProducts.length;
        const activeProducts = sellerProducts.filter((p: Product) => p.status === 'approved').length;
        const totalSales = sellerProducts.reduce((sum: number, p: Product) => sum + (p.quantity || 0), 0);
        
        // Fetch trust score
        const trustScore = await trustApi.getTrustScore(user?.id || '');
        
        setStats({
          totalProducts,
          activeProducts,
          totalSales,
          averageRating: 4.5, // Mock value for now
          trustScore: trustScore.score,
        });
      } catch (error) {
        console.error('Failed to fetch stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [user?.id]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6 p-8">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="bg-gray-800 rounded-lg p-6 animate-pulse">
            <div className="h-8 bg-gray-700 rounded mb-2" />
            <div className="h-4 bg-gray-700 rounded" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6 p-8">
      <StatCard
        title="Total Products"
        value={stats.totalProducts}
        icon="fas fa-box"
        trend={5}
      />
      <StatCard
        title="Active Products"
        value={stats.activeProducts}
        icon="fas fa-check-circle"
        trend={3}
      />
      <StatCard
        title="Total Sales"
        value={stats.totalSales}
        icon="fas fa-shopping-cart"
        trend={8}
      />
      <StatCard
        title="Average Rating"
        value={`${stats.averageRating}★`}
        icon="fas fa-star"
        trend={2}
        color="text-yellow-400"
      />
      <div className="bg-gray-800 rounded-lg p-6">
        <TrustScoreBadge
          score={stats.trustScore}
          size="large"
        />
      </div>
    </div>
  );
}
