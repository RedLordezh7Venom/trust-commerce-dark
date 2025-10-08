'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { productApi, reviewApi, trustApi } from '../../../services/api';
import { Product, Review, TrustScore } from '../../../types';
import { toast } from 'react-hot-toast';

export default function ProductPage() {
  const { id } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [trustScore, setTrustScore] = useState<TrustScore | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProduct();
    loadReviews();
    loadTrustScore();
  }, [id]);

  const loadProduct = async () => {
    try {
      const product = await productApi.getProduct(id as string);
      setProduct(product);
    } catch (error) {
      toast.error('Failed to load product');
    }
  };

  const loadReviews = async () => {
    try {
      const reviews = await reviewApi.getReviews(id as string);
      setReviews(reviews);
    } catch (error) {
      toast.error('Failed to load reviews');
    }
  };

  const loadTrustScore = async () => {
    try {
      const score = await trustApi.getTrustScore(id as string);
      setTrustScore(score);
    } catch (error) {
      toast.error('Failed to load trust score');
    }
  };

  const handleCreateReview = async (rating: number, comment: string) => {
    try {
      await reviewApi.create({
        productId: id as string,
        rating,
        comment,
      });
      toast.success('Review submitted successfully');
      loadReviews();
    } catch (error) {
      toast.error('Failed to submit review');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white">Product not found</div>
      </div>
    );
  }

  return (
    <div className="bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-gray-800 rounded-lg overflow-hidden shadow-lg">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-8">
            {/* Product Images */}
            <div className="space-y-4">
              {product.images.map((image, index) => (
                <img
                  key={index}
                  src={image}
                  alt={product.title}
                  className="w-full rounded-lg object-cover h-64"
                />
              ))}
            </div>

            {/* Product Details */}
            <div>
              <h1 className="text-3xl font-bold text-white mb-4">{product.title}</h1>
              <div className="space-y-4">
                <div>
                  <h2 className="text-lg font-semibold text-gray-300">Description</h2>
                  <p className="text-gray-400">{product.description}</p>
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-gray-300">Price</h2>
                  <p className="text-2xl font-bold text-white">${product.price}</p>
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-gray-300">Stock</h2>
                  <p className="text-white">{product.quantity} available</p>
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-gray-300">Status</h2>
                  <span className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-medium ${
                    product.status === 'approved'
                      ? 'bg-green-500'
                      : product.status === 'rejected'
                      ? 'bg-red-500'
                      : 'bg-yellow-500'
                  }`}>
                    {product.status}
                  </span>
                </div>
                {trustScore && (
                  <div>
                    <h2 className="text-lg font-semibold text-gray-300">Trust Score</h2>
                    <div className="space-y-2">
                      <div className="flex items-center">
                        <div className="flex-1 bg-gray-700 rounded-full h-2">
                          <div
                            className="bg-blue-500 h-2 rounded-full"
                            style={{ width: `${trustScore.score * 100}%` }}
                          ></div>
                        </div>
                        <span className="ml-4 text-white">
                          {trustScore.score * 100}%
                        </span>
                      </div>
                      {trustScore.indicators.length > 0 && (
                        <div className="mt-2">
                          <h3 className="text-sm text-gray-300">Factors:</h3>
                          <ul className="list-disc list-inside text-sm text-gray-400">
                            {Object.entries(trustScore.factors).map(([factor, score]) => (
                              <li key={factor}>
                                {factor.replace(/([A-Z])/g, ' $1').replace(/^./, (str) => str.toUpperCase())}:
                                {Math.round(score * 100)}%
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Reviews Section */}
          <div className="p-8">
            <h2 className="text-2xl font-bold text-white mb-6">Customer Reviews</h2>
            <div className="space-y-6">
              <div className="bg-gray-700 p-6 rounded-lg">
                <h3 className="text-lg font-semibold text-gray-300 mb-4">Write a Review</h3>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const rating = parseInt((e.target.elements.rating as HTMLInputElement).value);
                    const comment = (e.target.elements.comment as HTMLInputElement).value;
                    handleCreateReview(rating, comment);
                  }}
                >
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-400">
                        Rating
                      </label>
                      <select
                        name="rating"
                        className="mt-1 block w-full rounded-md border-gray-700 bg-gray-700 text-white focus:border-blue-500 focus:ring-blue-500"
                      >
                        <option value="1">1 Star</option>
                        <option value="2">2 Stars</option>
                        <option value="3">3 Stars</option>
                        <option value="4">4 Stars</option>
                        <option value="5">5 Stars</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-400">
                        Comment
                      </label>
                      <textarea
                        name="comment"
                        rows={4}
                        className="mt-1 block w-full rounded-md border-gray-700 bg-gray-700 text-white focus:border-blue-500 focus:ring-blue-500"
                        placeholder="Write your review here..."
                      ></textarea>
                    </div>
                    <button
                      type="submit"
                      className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                      Submit Review
                    </button>
                  </div>
                </form>
              </div>

              {reviews.map((review) => (
                <div
                  key={review.id}
                  className={`p-6 rounded-lg ${
                    review.isFlagged ? 'bg-red-700' : 'bg-gray-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center">
                      <div className="text-sm font-medium text-white">
                        {review.rating}{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                      </div>
                    </div>
                    <div className="text-sm text-gray-400">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <p className="text-gray-300">{review.comment}</p>
                  {review.isFlagged && (
                    <div className="mt-2 text-sm text-red-400">
                      This review has been flagged for suspicious activity
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
