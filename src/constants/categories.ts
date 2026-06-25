import { Category } from '@/types';

export const DEFAULT_CATEGORIES: Record<string, Category> = {
  food_dining: {
    id: 'food_dining',
    name: 'Food & Dining',
    color: '#f59e0b', // Amber 500
    icon: 'Utensils',
    subcategories: [
      { id: 'groceries', name: 'Groceries' },
      { id: 'restaurants', name: 'Restaurants' },
      { id: 'coffee_cafes', name: 'Coffee & Cafes' },
      { id: 'fast_food', name: 'Fast Food' }
    ]
  },
  housing_utilities: {
    id: 'housing_utilities',
    name: 'Housing & Utilities',
    color: '#3b82f6', // Blue 500
    icon: 'Home',
    subcategories: [
      { id: 'rent_mortgage', name: 'Rent & Mortgage' },
      { id: 'electricity', name: 'Electricity' },
      { id: 'water_gas', name: 'Water & Gas' },
      { id: 'internet_tv', name: 'Internet & TV' },
      { id: 'repairs', name: 'Repairs & Maintenance' },
      { id: 'maid', name: 'Maid' }
    ]
  },
  transportation: {
    id: 'transportation',
    name: 'Transportation',
    color: '#10b981', // Emerald 500
    icon: 'Car',
    subcategories: [
      { id: 'public_transit', name: 'Public Transit' },
      { id: 'fuel', name: 'Fuel / Gas' },
      { id: 'taxi_rideshare', name: 'Taxi & Ride-sharing' },
      { id: 'maintenance', name: 'Car Maintenance' },
      { id: 'parking_tolls', name: 'Parking & Tolls' }
    ]
  },
  life_entertainment: {
    id: 'life_entertainment',
    name: 'Life & Entertainment',
    color: '#ec4899', // Pink 500
    icon: 'ShoppingBag',
    subcategories: [
      { id: 'hobbies', name: 'Hobbies' },
      { id: 'movie', name: 'Movie' },
      { id: 'party', name: 'Party' },
      { id: 'games', name: 'Games' },
      { id: 'house', name: 'House' }
    ]
  },
  health_personal: {
    id: 'health_personal',
    name: 'Health & Personal Care',
    color: '#ef4444', // Red 500
    icon: 'HeartPulse',
    subcategories: [
      { id: 'medical_doctor', name: 'Doctor & Clinic' },
      { id: 'pharmacy', name: 'Pharmacy & Medicine' },
      { id: 'gym_fitness', name: 'Gym & Fitness' },
      { id: 'beauty_hair', name: 'Beauty & Haircut' }
    ]
  },
  education_subs: {
    id: 'education_subs',
    name: 'Education & Subscriptions',
    color: '#8b5cf6', // Violet 500
    icon: 'GraduationCap',
    subcategories: [
      { id: 'streaming', name: 'Streaming Services' },
      { id: 'saas_software', name: 'Software & SaaS' },
      { id: 'books_courses', name: 'Books & Courses' }
    ]
  },
  financial_expenses: {
    id: 'financial_expenses',
    name: 'Financial Expenses',
    color: '#a855f7', // Purple 500
    icon: 'Coins',
    subcategories: [
      { id: 'emi', name: 'EMI' }
    ]
  },
  travel: {
    id: 'travel',
    name: 'Travel & Holidays',
    color: '#06b6d4', // Cyan 500
    icon: 'Plane',
    subcategories: [
      { id: 'flights', name: 'Flights' },
      { id: 'hotels', name: 'Hotels & Lodging' },
      { id: 'activities', name: 'Sightseeing & Activities' }
    ]
  },
  miscellaneous: {
    id: 'miscellaneous',
    name: 'Other Expenses',
    color: '#6b7280', // Gray 500
    icon: 'HelpCircle',
    subcategories: [
      { id: 'given_to_someone', name: 'Given to someone' },
      { id: 'owe_debt', name: 'Owe Debt' },
      { id: 'unknown_expense', name: 'Unknown expense' },
      { id: 'refundables', name: 'Refundables' },
      { id: 'fees', name: 'Bank Fees' },
      { id: 'taxes', name: 'Taxes & Fines' },
      { id: 'other', name: 'Other Expenses' }
    ]
  }
};

export const DEFAULT_ASSET_CLASSES = [
  { id: 'Mutual Funds', name: 'Mutual Funds', color: '#10B981', icon: 'TrendingUp' },
  { id: 'Real Estate', name: 'Real Estate', color: '#3B82F6', icon: 'Building' },
  { id: 'Precious Metals', name: 'Precious Metals', color: '#F59E0B', icon: 'Coins' },
  { id: 'Stocks', name: 'Stocks', color: '#8B5CF6', icon: 'Activity' },
  { id: 'Debt', name: 'Debt', color: '#EF4444', icon: 'ArrowDownRight' },
  { id: 'Bonds', name: 'Bonds', color: '#6B7280', icon: 'FileText' },
  { id: 'Crypto', name: 'Crypto', color: '#EC4899', icon: 'Cpu' }
];

export const PAYMENT_METHODS = [
  'Cash',
  'Debit Card',
  'Credit Card',
  'Bank Transfer',
  'UPI / Mobile Wallet',
  'PayPal',
  'Other'
];
