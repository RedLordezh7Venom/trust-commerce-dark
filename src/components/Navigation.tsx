
import React from 'react';
import { Button } from '@/components/ui/button';
import { Shield, User, Search, Plus } from 'lucide-react';

interface NavigationProps {
  currentView: string;
  onViewChange: (view: string) => void;
  currentUser?: { id: string; name: string; role: 'seller' | 'admin' };
}

const Navigation: React.FC<NavigationProps> = ({ currentView, onViewChange, currentUser }) => {
  return (
    <nav className="bg-gray-900 border-b border-gray-700 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-8">
          <div className="flex items-center space-x-2">
            <Shield className="text-purple-400" size={32} />
            <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
              TrustMarket
            </h1>
          </div>
          
          <div className="flex space-x-4">
            <Button
              variant={currentView === 'marketplace' ? 'default' : 'ghost'}
              onClick={() => onViewChange('marketplace')}
              className="text-white"
            >
              <Search className="mr-2" size={16} />
              Marketplace
            </Button>
            
            {currentUser?.role === 'seller' && (
              <>
                <Button
                  variant={currentView === 'dashboard' ? 'default' : 'ghost'}
                  onClick={() => onViewChange('dashboard')}
                  className="text-white"
                >
                  <User className="mr-2" size={16} />
                  Dashboard
                </Button>
                <Button
                  variant={currentView === 'create-product' ? 'default' : 'ghost'}
                  onClick={() => onViewChange('create-product')}
                  className="text-white"
                >
                  <Plus className="mr-2" size={16} />
                  Add Product
                </Button>
              </>
            )}
            
            {currentUser?.role === 'admin' && (
              <Button
                variant={currentView === 'admin' ? 'default' : 'ghost'}
                onClick={() => onViewChange('admin')}
                className="text-white"
              >
                <Shield className="mr-2" size={16} />
                Admin Panel
              </Button>
            )}
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          {currentUser ? (
            <div className="flex items-center space-x-2">
              <span className="text-white">Welcome, {currentUser.name}</span>
              <Button
                variant="outline"
                onClick={() => onViewChange('login')}
                className="border-gray-600 text-white hover:bg-gray-800"
              >
                Switch User
              </Button>
            </div>
          ) : (
            <Button
              onClick={() => onViewChange('login')}
              className="bg-purple-600 hover:bg-purple-700"
            >
              Login
            </Button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
