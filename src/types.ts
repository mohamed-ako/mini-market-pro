import { Timestamp } from 'firebase/firestore';

export type UserRole = 'admin' | 'user';

export interface UserProfile {
  uid: string;
  email: string;
  role: UserRole;
}

export interface Category {
  id: string;
  name: string;
  createdAt: Timestamp;
}

export interface Product {
  id: string;
  name: string;
  quantity: number;
  purchasePrice: number;
  sellingPrice: number;
  categoryId: string;
  createdAt: Timestamp;
}

export interface Sale {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  purchasePrice: number;
  sellingPrice: number;
  profit: number;
  soldAt: Timestamp;
}

export interface BestSellingProduct {
  productId: string;
  productName: string;
  totalQuantity: number;
  totalProfit: number;
}
