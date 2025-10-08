import { useAuth } from '../../context/AuthContext';
import { redirect } from 'next/navigation';
import { ReactNode } from 'react';

export default function SellerLayout({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="min-h-screen bg-gray-900 flex items-center justify-center">Loading...</div>;
  }

  if (!user || user.role !== 'seller') {
    redirect('/auth/login');
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <nav className="bg-gray-800 border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex">
              <div className="flex-shrink-0 flex items-center">
                <span className="text-white text-xl font-bold">TrustViz Dashboard</span>
              </div>
            </div>
            <div className="flex items-center">
              <div className="ml-3 relative">
                <div className="flex items-center space-x-4">
                  <span className="text-gray-300">Trust Score: {user.trustScore * 100}%</span>
                  <button
                    onClick={() => redirect('/auth/login')}
                    className="bg-gray-700 text-white px-4 py-2 rounded-md hover:bg-gray-600"
                  >
                    Logout
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
