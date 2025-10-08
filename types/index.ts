export interface User {
  id: string;
  email: string;
  role: 'seller' | 'admin' | 'customer';
  name?: string;
  trustScore?: number;
}

export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  quantity: number;
  status: 'pending' | 'approved' | 'rejected' | 'needs_review';
  sellerId: string;
  trustScore: number;
  fraudIndicators?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  rating: number;
  comment: string;
  flagged: boolean;
  createdAt: string;
}

export interface TrustScore {
  score: number;
  factors: {
    [key: string]: number;
  };
  indicators?: string[];
}

export interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
}
