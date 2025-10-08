import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { productApi, trustApi } from '../../services/api';
import { Product, TrustScore } from '../../types';
import { toast } from 'react-hot-toast';
import TrustScoreBadge from '../components/TrustScoreBadge';
import SellerStats from '../components/SellerStats';

interface ProductDetails {
  title: string;
  description: string;
  price: number;
  quantity: number;
  trustScore: number;
  fraudIndicators?: string[];
}

export default function SellerDashboard() {
  const { user } = useAuth();
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const products = await productApi.getProducts();
      setProducts(products.filter((p: Product) => p.sellerId === user?.id));
    } catch (error) {
      console.error('Failed to load products:', error);
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProduct = () => {
    router.push('/dashboard/seller/products/new');
  };

  const getStatusColor = (status: Product['status']): string => {
    switch (status) {
      case 'approved':
        return 'bg-green-500';
      case 'rejected':
        return 'bg-red-500';
      case 'needs_review':
        return 'bg-yellow-500';
      default:
        return 'bg-gray-500';
    }
  };

  const handleProductClick = (product: Product) => {
    setSelectedProduct(product);
  };

  return (
    <div className="bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Stats Section */}
        <SellerStats />

        {/* Products Section */}
        <div className="mt-8">
          <div className="sm:flex sm:items-center mb-6">
            <div className="sm:flex-auto">
              <h1 className="text-xl font-semibold text-white">Your Products</h1>
              <p className="mt-2 text-sm text-gray-400">
                Manage your products and monitor their trust scores
              </p>
            </div>
            <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
              <button
                onClick={handleCreateProduct}
                className="inline-flex items-center justify-center rounded-md border border-transparent bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 sm:w-auto"
              >
                Create Product
              </button>
            </div>
          </div>

          <div className="flow-root">
            <div className="-mx-4 -my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
              <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
                <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 sm:rounded-lg">
                  <table className="min-w-full divide-y divide-gray-700">
                    <thead className="bg-gray-800">
                      <tr>
                        <th
                          scope="col"
                          className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-white sm:pl-6"
                        >
                          Product
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3.5 text-left text-sm font-semibold text-white"
                        >
                          Status
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3.5 text-left text-sm font-semibold text-white"
                        >
                          Trust Score
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3.5 text-left text-sm font-semibold text-white"
                        >
                          Price
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3.5 text-left text-sm font-semibold text-white"
                        >
                          Stock
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3.5 text-left text-sm font-semibold text-white"
                        >
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-700 bg-gray-900">
                      {loading ? (
                        <tr>
                          <td colSpan={6} className="text-center py-4 text-gray-400">
                            Loading...
                          </td>
                        </tr>
                      ) : products.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="text-center py-4 text-gray-400">
                            No products found
                          </td>
                        </tr>
                      ) : (
                        products.map((product: Product) => (
                          <tr
                            key={product.id}
                            onClick={() => handleProductClick(product)}
                            className="cursor-pointer hover:bg-gray-800/50 transition-colors"
                          >
                            <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-white sm:pl-6">
                              {product.title}
                            </td>
                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-300">
                              <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusColor(product.status)}`}>
                                {product.status}
                              </span>
                            </td>
                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-300">
                              <TrustScoreBadge
                                score={product.trustScore || 0}
                                size="small"
                              />
                            </td>
                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-300">
                              ${product.price}
                            </td>
                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-300">
                              {product.quantity}
                            </td>
                            <td className="relative whitespace-nowrap px-3 py-4 text-right text-sm font-medium">
                              <a
                                href={`/dashboard/seller/products/${product.id}`}
                                className="text-blue-400 hover:text-blue-300"
                              >
                                View<span className="sr-only">, {product.title}</span>
                              </a>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Product Details Modal */}
        {selectedProduct && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div className="bg-gray-800 rounded-lg w-full max-w-4xl p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-white">Product Details</h2>
                <button
                  onClick={() => setSelectedProduct(null)}
                  className="text-gray-400 hover:text-white"
                >
                  <svg
                    className="h-6 w-6"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold text-white mb-4">Product Information</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-400 mb-1">Title</label>
                      <p className="text-white">{selectedProduct.title}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-400 mb-1">Description</label>
                      <p className="text-white">{selectedProduct.description}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-400 mb-1">Price</label>
                      <p className="text-white">${selectedProduct.price}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-400 mb-1">Stock</label>
                      <p className="text-white">{selectedProduct.quantity}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-white mb-4">Trust Analysis</h3>
                  <div className="space-y-4">
                    <div>
                      <TrustScoreBadge
                        score={selectedProduct.trustScore || 0}
                        size="medium"
                      />
                    </div>
                    {selectedProduct.fraudIndicators?.length ? (
                      <div>
                        <h4 className="text-sm font-medium text-gray-400 mb-2">Suspicious Indicators:</h4>
                        <ul className="space-y-1">
                          {selectedProduct.fraudIndicators.map((indicator: string, index: number) => (
                            <li key={index} className="text-red-400 text-sm">
                              • {indicator}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
}
