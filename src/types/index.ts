export interface Subcategory {
  id: string;
  name: string;
  icon?: string;
  color?: string;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
  subcategories: Subcategory[];
}

export interface Transaction {
  id: string;
  amount: number;
  date: string; // ISO string for consistency
  categoryId: string;
  subcategoryId: string;
  paymentMethod: string;
  notes: string;
  receiptUrl?: string;
  createdAt: string;
}

export interface Investment {
  id: string;
  assetClass: string; // 'Mutual Funds' | 'Real Estate' | 'Precious Metals' | 'Stocks' | 'Debt' | 'Bonds' | 'Crypto'
  name: string;
  quantity: number;
  purchasePrice: number;
  currentValue: number;
  purchaseDate: string; // ISO string
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  monthlyIncome: number;
  currency: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}
