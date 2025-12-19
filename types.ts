export enum UserRole {
  CUSTOMER = 'CUSTOMER',
  ADMIN = 'ADMIN',
  INVENTORY_OFFICER = 'INVENTORY_OFFICER',
  SUPPORT_AGENT = 'SUPPORT_AGENT'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  token?: string; // JWT
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  category: string;
  gender: 'Men' | 'Women' | 'Unisex';
  sizes: string[];
  material: string;
  description: string;
  images: string[];
  stock: number;
  isNew?: boolean;
  isRecommended?: boolean;
  rating: number;
}

export interface CartItem extends Product {
  quantity: number;
  selectedSize: string;
}

export interface OrderItemRequest {
  productId: string;
  quantity: number;
  size: string;
}

export interface CreateOrderRequest {
  items: OrderItemRequest[];
  total: number;
  address: string;
  phone: string;
  paymentMethod: string;
}

export interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  total: number;
  status: 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  date: string;
  trackingNumber?: string;
  paymentMethod: 'Credit Card' | 'Cash on Delivery' | 'Mobile Wallet';
  address?: string; // Added for API
}

export interface SupportTicket {
  id: string;
  userId: string;
  subject: string;
  message?: string;
  status: 'Open' | 'Resolved';
  date: string;
}

export type Language = 'en' | 'ar';

export interface FilterState {
  category: string | null;
  gender: string | null;
  recommended: boolean;
  minPrice: number;
  maxPrice: number;
  sort: 'price-asc' | 'price-desc' | 'newest';
}