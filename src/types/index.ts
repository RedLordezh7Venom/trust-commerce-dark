
export interface Product {
  id: string;
  title: string;
  description: string;
  category: string;
  price: number;
  quantity: number;
  seller_id: string;
  images: string[];
  trust_score?: number;
  status: 'pending' | 'verified' | 'flagged';
  created_at: string;
}

export interface Review {
  id: string;
  product_id: string;
  rating: number;
  text: string;
  author: string;
  date: string;
  flagged?: boolean;
  sentiment_score?: number;
}

export interface Seller {
  id: string;
  name: string;
  email: string;
  trust_score: number;
  total_products: number;
  avg_rating: number;
  account_created_at: string;
}

export interface TrustAssessment {
  product_id: string;
  trust_score: number;
  components: {
    product_authenticity: number;
    review_quality: number;
    seller_reputation: number;
  };
  timestamp: string;
}
