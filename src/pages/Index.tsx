
import React, { useState, useEffect } from 'react';
import Navigation from '@/components/Navigation';
import LoginForm from '@/components/LoginForm';
import CreateProductForm from '@/components/CreateProductForm';
import ProductCard from '@/components/ProductCard';
import TrustScore from '@/components/TrustScore';
import { Product, Review } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Star, AlertTriangle, Shield, Eye } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { apiService } from '@/services/api';

const Index = () => {
  const [currentView, setCurrentView] = useState('login');
  const [currentUser, setCurrentUser] = useState<{id: string; name: string; email: string; role: 'seller' | 'admin'} | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [newReview, setNewReview] = useState({ rating: 5, text: '' });
  const { toast } = useToast();

  // Mock data for demo
  useEffect(() => {
    const mockProducts: Product[] = [
      {
        id: 'prod_1',
        title: '4K Ultra HD Smart TV',
        description: '55-inch 4K UHD Smart LED TV with HDR support and built-in streaming apps',
        category: 'Electronics',
        price: 699.99,
        quantity: 15,
        seller_id: 'seller_123',
        images: ['https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=400&h=300&fit=crop'],
        trust_score: 0.92,
        status: 'verified',
        created_at: '2023-06-01T00:00:00Z'
      },
      {
        id: 'prod_2',
        title: 'Wireless Bluetooth Headphones',
        description: 'Premium noise-canceling wireless headphones with 30-hour battery life',
        category: 'Electronics',
        price: 199.99,
        quantity: 25,
        seller_id: 'seller_456',
        images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=300&fit=crop'],
        trust_score: 0.78,
        status: 'verified',
        created_at: '2023-06-02T00:00:00Z'
      },
      {
        id: 'prod_3',
        title: 'Super Cheap Designer Watch',
        description: 'Luxury watch at incredible price - limited time offer!',
        category: 'Other',
        price: 29.99,
        quantity: 100,
        seller_id: 'seller_suspicious',
        images: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=300&fit=crop'],
        trust_score: 0.34,
        status: 'flagged',
        created_at: '2023-06-03T00:00:00Z'
      }
    ];
    setProducts(mockProducts);

    const mockReviews: Review[] = [
      {
        id: 'rev_1',
        product_id: 'prod_1',
        rating: 5,
        text: 'Amazing TV with crystal clear picture quality! Highly recommended.',
        author: 'user123',
        date: '2023-06-10T00:00:00Z',
        sentiment_score: 0.95
      },
      {
        id: 'rev_2',
        product_id: 'prod_1',
        rating: 4,
        text: 'Good value for money, setup was easy and picture is great.',
        author: 'user456',
        date: '2023-06-12T00:00:00Z',
        sentiment_score: 0.85
      }
    ];
    setReviews(mockReviews);
  }, []);

  const handleLogin = (user: {id: string; name: string; email: string; role: 'seller' | 'admin'}) => {
    setCurrentUser(user);
    setCurrentView('marketplace');
  };

  const handleProductCreated = (product: Product) => {
    setProducts(prev => [product, ...prev]);
    setCurrentView('dashboard');
  };

  const handleProductClick = (product: Product) => {
    setSelectedProduct(product);
    setCurrentView('product-detail');
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct || !currentUser || !newReview.text.trim()) return;

    try {
      const reviewData = {
        id: `rev_${Date.now()}`,
        product_id: selectedProduct.id,
        rating: newReview.rating,
        text: newReview.text,
        author: currentUser.name,
        date: new Date().toISOString()
      };

      // Analyze the review with AI
      const analysisResult = await apiService.analyzeReviews(selectedProduct.id, [reviewData]);
      
      const reviewWithAnalysis = {
        ...reviewData,
        sentiment_score: analysisResult.sentiment_score || 0.8,
        flagged: analysisResult.flagged || false
      };

      setReviews(prev => [reviewWithAnalysis, ...prev]);
      setNewReview({ rating: 5, text: '' });

      toast({
        title: "Review Submitted",
        description: analysisResult.flagged ? "Review flagged for manual review" : "Thank you for your feedback!",
        variant: analysisResult.flagged ? "destructive" : "default"
      });

    } catch (error) {
      console.error('Error submitting review:', error);
      // Still add review locally even if API fails
      const reviewData = {
        id: `rev_${Date.now()}`,
        product_id: selectedProduct.id,
        rating: newReview.rating,
        text: newReview.text,
        author: currentUser.name,
        date: new Date().toISOString(),
        sentiment_score: 0.8
      };

      setReviews(prev => [reviewData, ...prev]);
      setNewReview({ rating: 5, text: '' });

      toast({
        title: "Review Submitted",
        description: "Thank you for your feedback!",
      });
    }
  };

  const renderMarketplace = () => (
    <div className="max-w-7xl mx-auto p-6">
      <h2 className="text-3xl font-bold text-white mb-8">Marketplace</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map(product => (
          <ProductCard
            key={product.id}
            product={product}
            onClick={() => handleProductClick(product)}
          />
        ))}
      </div>
    </div>
  );

  const renderSellerDashboard = () => {
    const sellerProducts = products.filter(p => p.seller_id === currentUser?.id);
    
    return (
      <div className="max-w-7xl mx-auto p-6">
        <h2 className="text-3xl font-bold text-white mb-8">Seller Dashboard</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400">Total Products</p>
                  <p className="text-2xl font-bold text-white">{sellerProducts.length}</p>
                </div>
                <Shield className="text-purple-400" size={32} />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400">Avg Trust Score</p>
                  <p className="text-2xl font-bold text-green-400">
                    {sellerProducts.length > 0 
                      ? (sellerProducts.reduce((acc, p) => acc + (p.trust_score || 0), 0) / sellerProducts.length * 100).toFixed(0)
                      : 0}%
                  </p>
                </div>
                <Star className="text-yellow-400" size={32} />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400">Flagged Items</p>
                  <p className="text-2xl font-bold text-red-400">
                    {sellerProducts.filter(p => p.status === 'flagged').length}
                  </p>
                </div>
                <AlertTriangle className="text-red-400" size={32} />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sellerProducts.map(product => (
            <ProductCard
              key={product.id}
              product={product}
              onClick={() => handleProductClick(product)}
            />
          ))}
        </div>
      </div>
    );
  };

  const renderProductDetail = () => {
    if (!selectedProduct) return null;
    
    const productReviews = reviews.filter(r => r.product_id === selectedProduct.id);
    
    return (
      <div className="max-w-6xl mx-auto p-6">
        <Button 
          onClick={() => setCurrentView('marketplace')}
          className="mb-6 bg-gray-700 hover:bg-gray-600"
        >
          ← Back to Marketplace
        </Button>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <img
              src={selectedProduct.images[0] || 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=600&h=400&fit=crop'}
              alt={selectedProduct.title}
              className="w-full h-96 object-cover rounded-lg"
            />
          </div>
          
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">{selectedProduct.title}</h1>
              <div className="flex items-center space-x-4 mb-4">
                <span className="text-3xl font-bold text-purple-400">
                  ${selectedProduct.price.toFixed(2)}
                </span>
                <Badge variant="secondary" className="bg-gray-700">
                  {selectedProduct.category}
                </Badge>
              </div>
              <TrustScore 
                score={selectedProduct.trust_score} 
                status={selectedProduct.status} 
                size="lg"
              />
            </div>
            
            <div>
              <h3 className="text-lg font-semibold text-white mb-2">Description</h3>
              <p className="text-gray-300">{selectedProduct.description}</p>
            </div>
            
            <div>
              <p className="text-gray-400">Quantity Available: {selectedProduct.quantity}</p>
            </div>
          </div>
        </div>
        
        {/* Reviews Section */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold text-white mb-6">Customer Reviews</h2>
          
          {currentUser && (
            <Card className="bg-gray-800 border-gray-700 mb-6">
              <CardHeader>
                <CardTitle className="text-white">Write a Review</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmitReview} className="space-y-4">
                  <div>
                    <label className="block text-white mb-2">Rating</label>
                    <div className="flex space-x-1">
                      {[1, 2, 3, 4, 5].map(star => (
                        <Star
                          key={star}
                          className={`cursor-pointer ${
                            star <= newReview.rating ? 'text-yellow-400 fill-current' : 'text-gray-600'
                          }`}
                          onClick={() => setNewReview(prev => ({ ...prev, rating: star }))}
                        />
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-white mb-2">Review</label>
                    <Textarea
                      value={newReview.text}
                      onChange={(e) => setNewReview(prev => ({ ...prev, text: e.target.value }))}
                      placeholder="Share your experience with this product..."
                      className="bg-gray-700 border-gray-600 text-white"
                    />
                  </div>
                  
                  <Button type="submit" className="bg-purple-600 hover:bg-purple-700">
                    Submit Review
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}
          
          <div className="space-y-4">
            {productReviews.map(review => (
              <Card key={review.id} className="bg-gray-800 border-gray-700">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <span className="font-semibold text-white">{review.author}</span>
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map(star => (
                          <Star
                            key={star}
                            size={16}
                            className={star <= review.rating ? 'text-yellow-400 fill-current' : 'text-gray-600'}
                          />
                        ))}
                      </div>
                      {review.flagged && (
                        <Badge variant="destructive" className="text-xs">
                          Flagged
                        </Badge>
                      )}
                    </div>
                    <span className="text-gray-400 text-sm">
                      {new Date(review.date).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-gray-300">{review.text}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderAdminPanel = () => {
    const flaggedProducts = products.filter(p => p.status === 'flagged');
    const flaggedReviews = reviews.filter(r => r.flagged);
    
    return (
      <div className="max-w-7xl mx-auto p-6">
        <h2 className="text-3xl font-bold text-white mb-8">Admin Panel</h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center">
                <AlertTriangle className="mr-2 text-red-400" />
                Flagged Products ({flaggedProducts.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {flaggedProducts.map(product => (
                <div key={product.id} className="flex items-center justify-between p-3 bg-gray-700 rounded">
                  <div>
                    <p className="text-white font-semibold">{product.title}</p>
                    <p className="text-gray-400 text-sm">Trust Score: {(product.trust_score! * 100).toFixed(0)}%</p>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => handleProductClick(product)}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <Eye size={16} className="mr-1" />
                    Review
                  </Button>
                </div>
              ))}
              {flaggedProducts.length === 0 && (
                <p className="text-gray-400 text-center py-4">No flagged products</p>
              )}
            </CardContent>
          </Card>
          
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center">
                <AlertTriangle className="mr-2 text-red-400" />
                Flagged Reviews ({flaggedReviews.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {flaggedReviews.map(review => (
                <div key={review.id} className="p-3 bg-gray-700 rounded">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-white font-semibold">{review.author}</span>
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map(star => (
                        <Star
                          key={star}
                          size={16}
                          className={star <= review.rating ? 'text-yellow-400 fill-current' : 'text-gray-600'}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-gray-300 text-sm">{review.text}</p>
                </div>
              ))}
              {flaggedReviews.length === 0 && (
                <p className="text-gray-400 text-center py-4">No flagged reviews</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  };

  if (currentView === 'login') {
    return <LoginForm onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <Navigation 
        currentView={currentView}
        onViewChange={setCurrentView}
        currentUser={currentUser}
      />
      
      <main>
        {currentView === 'marketplace' && renderMarketplace()}
        {currentView === 'dashboard' && renderSellerDashboard()}
        {currentView === 'create-product' && currentUser && (
          <CreateProductForm 
            onProductCreated={handleProductCreated}
            sellerId={currentUser.id}
          />
        )}
        {currentView === 'product-detail' && renderProductDetail()}
        {currentView === 'admin' && renderAdminPanel()}
      </main>
    </div>
  );
};

export default Index;
