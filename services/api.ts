import axios from 'axios';
import { Product, Review, TrustScore } from '../types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authApi = {
  login: async (email: string, password: string) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  register: async (email: string, password: string, name: string, role: string) => {
    try {
      const response = await api.post('/auth/register', { email, password, name, role });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  me: async () => {
    try {
      const response = await api.get('/auth/me');
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

// Product API
export const productApi = {
  getProducts: async () => {
    try {
      const response = await api.get('/products');
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  createProduct: async (productData: any) => {
    try {
      const response = await api.post('/products', productData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  getProduct: async (id: string) => {
    try {
      const response = await api.get(`/products/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  updateProduct: async (id: string, productData: any) => {
    try {
      const response = await api.patch(`/products/${id}`, productData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  updateStatus: async (id: string, status: Product['status']) => {
    try {
      const response = await api.patch(`/products/${id}/status`, { status });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

// Review API
export const reviewApi = {
  getReviews: async (productId: string) => {
    try {
      const response = await api.get(`/products/${productId}/reviews`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  createReview: async (productId: string, reviewData: any) => {
    try {
      const response = await api.post(`/products/${productId}/reviews`, reviewData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

// Trust API
export const trustApi = {
  getTrustScore: async (userId: string) => {
    try {
      const response = await api.get(`/trust/${userId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  getTrustHistory: async (userId: string) => {
    try {
      const response = await api.get(`/trust/${userId}/history`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  analyzeProduct: async (productId: string) => {
    try {
      const response = await api.post(`/products/${productId}/analyze`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export default api;
