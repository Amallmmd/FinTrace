'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Transaction, Investment, Category, Subcategory, UserProfile } from '@/types';
import { DEFAULT_CATEGORIES } from '@/constants/categories';
import { isFirebaseConfigured, auth, db } from '@/lib/firebase';
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut as fbSignOut, 
  User 
} from 'firebase/auth';
import { 
  collection, 
  doc, 
  onSnapshot, 
  setDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where 
} from 'firebase/firestore';

interface FinanceContextType {
  user: UserProfile | null;
  fbUser: User | null;
  isDemoMode: boolean;
  selectedMonth: string; // "YYYY-MM"
  setSelectedMonth: (month: string) => void;
  monthlyIncome: number;
  updateMonthlyIncome: (income: number) => Promise<void>;
  transactions: Transaction[];
  addTransaction: (tx: Omit<Transaction, 'id' | 'createdAt'>) => Promise<void>;
  updateTransaction: (id: string, tx: Partial<Transaction>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  investments: Investment[];
  addInvestment: (inv: Omit<Investment, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateInvestment: (id: string, inv: Partial<Investment>) => Promise<void>;
  deleteInvestment: (id: string) => Promise<void>;
  customCategories: Record<string, Category>;
  addCustomSubcategory: (parentCategoryId: string, name: string, icon?: string, color?: string) => Promise<void>;
  globalBalance: number;
  totalSpending: number;
  totalInvestments: number;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  loading: boolean;
  
  // Custom Gemini settings
  geminiApiKey: string;
  geminiModel: string;
  updateGeminiConfig: (key: string, model: string) => Promise<void>;

  // Local user profile management (multi-profiles)
  activeProfile: string;
  profiles: string[];
  createProfile: (profileName: string) => void;
  switchProfile: (profileName: string) => void;
  deleteProfile: (profileName: string) => void;
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

export const useFinance = () => {
  const context = useContext(FinanceContext);
  if (!context) throw new Error('useFinance must be used within a FinanceProvider');
  return context;
};

export const FinanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [fbUser, setFbUser] = useState<User | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isDemoMode, setIsDemoMode] = useState(!isFirebaseConfigured);
  const [selectedMonth, setSelectedMonth] = useState<string>('');
  const [monthlyIncome, setMonthlyIncome] = useState<number>(50000);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [customCategories, setCustomCategories] = useState<Record<string, Category>>(DEFAULT_CATEGORIES);
  const [loading, setLoading] = useState(true);

  // Gemini state configurations
  const [geminiApiKey, setGeminiApiKey] = useState<string>('');
  const [geminiModel, setGeminiModel] = useState<string>('gemini-1.5-flash');

  // Local Multi-profiles
  const [activeProfile, setActiveProfile] = useState<string>('Demo User');
  const [profiles, setProfiles] = useState<string[]>(['Demo User']);

  // Set initial selected month
  useEffect(() => {
    const now = new Date();
    const monthStr = now.toISOString().substring(0, 7);
    setSelectedMonth(monthStr);

    // Load local profiles list and active profile name
    const savedProfiles = localStorage.getItem('fintrace_profiles');
    const savedActive = localStorage.getItem('fintrace_active_profile');

    if (savedProfiles) {
      setProfiles(JSON.parse(savedProfiles));
    } else {
      localStorage.setItem('fintrace_profiles', JSON.stringify(['Demo User']));
    }

    if (savedActive) {
      setActiveProfile(savedActive);
    } else {
      localStorage.setItem('fintrace_active_profile', 'Demo User');
    }
  }, []);

  // Helper local storage keys
  const getTxsKey = (profileName: string) => profileName === 'Demo User' ? 'demo_transactions' : `fintrace_profile_${profileName}_transactions`;
  const getInvsKey = (profileName: string) => profileName === 'Demo User' ? 'demo_investments' : `fintrace_profile_${profileName}_investments`;
  const getIncomeKey = (profileName: string) => profileName === 'Demo User' ? 'demo_income' : `fintrace_profile_${profileName}_income`;
  const getCatsKey = (profileName: string) => profileName === 'Demo User' ? 'demo_categories' : `fintrace_profile_${profileName}_categories`;

  // 1. Firebase Auth listener or fallback to Local Storage
  useEffect(() => {
    if (!isFirebaseConfigured) {
      setIsDemoMode(true);
      setupProfileData(activeProfile);
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setFbUser(firebaseUser);
      if (firebaseUser) {
        setIsDemoMode(false);
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        onSnapshot(userDocRef, (docSnap) => {
          if (docSnap.exists()) {
            const data = docSnap.data();
            setUser({
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              displayName: firebaseUser.displayName,
              monthlyIncome: data.monthlyIncome ?? 50000,
              currency: data.currency ?? 'INR',
            });
            setMonthlyIncome(data.monthlyIncome ?? 50000);
            setGeminiApiKey(data.geminiApiKey ?? '');
            setGeminiModel(data.geminiModel ?? 'gemini-1.5-flash');
          } else {
            const newProfile: UserProfile = {
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              displayName: firebaseUser.displayName,
              monthlyIncome: 50000,
              currency: 'INR',
            };
            setDoc(userDocRef, {
              monthlyIncome: 50000,
              currency: 'INR',
              geminiApiKey: '',
              geminiModel: 'gemini-1.5-flash',
              createdAt: new Date().toISOString(),
            });
            setUser(newProfile);
            setMonthlyIncome(50000);
          }
        });
      } else {
        setIsDemoMode(true);
        setupProfileData(activeProfile);
      }
    });

    return () => unsubscribe();
  }, [activeProfile]);

  // 2. Real-time Firebase Sync or Local Storage loading
  useEffect(() => {
    // Load local Gemini settings regardless of mode
    const localKey = localStorage.getItem('user_gemini_key') || '';
    const localModel = localStorage.getItem('user_gemini_model') || 'gemini-1.5-flash';
    setGeminiApiKey(localKey);
    setGeminiModel(localModel);

    if (isDemoMode) {
      const savedTxs = localStorage.getItem(getTxsKey(activeProfile));
      const savedInvs = localStorage.getItem(getInvsKey(activeProfile));
      const savedCats = localStorage.getItem(getCatsKey(activeProfile));
      const savedIncome = localStorage.getItem(getIncomeKey(activeProfile));

      if (savedTxs) setTransactions(JSON.parse(savedTxs));
      else setTransactions([]);

      if (savedInvs) setInvestments(JSON.parse(savedInvs));
      else setInvestments([]);

      if (savedCats) setCustomCategories(JSON.parse(savedCats));
      else setCustomCategories(DEFAULT_CATEGORIES);

      if (savedIncome) setMonthlyIncome(Number(savedIncome));
      else setMonthlyIncome(50000);

      setLoading(false);
      return;
    }

    if (!fbUser) return;

    setLoading(true);

    // Sync custom categories
    const catsRef = collection(db, 'users', fbUser.uid, 'customSubcategories');
    const unsubCats = onSnapshot(catsRef, (snapshot) => {
      const updatedCats = JSON.parse(JSON.stringify(DEFAULT_CATEGORIES)) as Record<string, Category>;
      snapshot.forEach((doc) => {
        const data = doc.data();
        const parentId = data.parentCategoryId;
        if (updatedCats[parentId]) {
          if (!updatedCats[parentId].subcategories.some(s => s.id === doc.id)) {
            updatedCats[parentId].subcategories.push({
              id: doc.id,
              name: data.name,
              icon: data.icon,
              color: data.color
            });
          }
        }
      });
      setCustomCategories(updatedCats);
    });

    // Sync transactions
    const txsRef = collection(db, 'users', fbUser.uid, 'transactions');
    const unsubTxs = onSnapshot(txsRef, (snapshot) => {
      const txList: Transaction[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        txList.push({
          id: doc.id,
          amount: data.amount,
          date: data.date,
          categoryId: data.categoryId,
          subcategoryId: data.subcategoryId,
          paymentMethod: data.paymentMethod,
          notes: data.notes,
          receiptUrl: data.receiptUrl,
          createdAt: data.createdAt,
        });
      });
      txList.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setTransactions(txList);
    });

    // Sync investments
    const invsRef = collection(db, 'users', fbUser.uid, 'investments');
    const unsubInvs = onSnapshot(invsRef, (snapshot) => {
      const invList: Investment[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        invList.push({
          id: doc.id,
          assetClass: data.assetClass,
          name: data.name,
          quantity: data.quantity,
          purchasePrice: data.purchasePrice,
          currentValue: data.currentValue,
          purchaseDate: data.purchaseDate,
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        });
      });
      setInvestments(invList);
      setLoading(false);
    });

    return () => {
      unsubCats();
      unsubTxs();
      unsubInvs();
    };
  }, [fbUser, isDemoMode, activeProfile]);

  // Profiles Manager logic
  const createProfile = (profileName: string) => {
    const trimmed = profileName.trim();
    if (!trimmed || profiles.includes(trimmed)) return;
    
    const updatedProfiles = [...profiles, trimmed];
    setProfiles(updatedProfiles);
    localStorage.setItem('fintrace_profiles', JSON.stringify(updatedProfiles));
    switchProfile(trimmed);
  };

  const switchProfile = (profileName: string) => {
    setActiveProfile(profileName);
    localStorage.setItem('fintrace_active_profile', profileName);
  };

  const deleteProfile = (profileName: string) => {
    if (profileName === 'Demo User') return; // Cannot delete default
    
    const updatedProfiles = profiles.filter(p => p !== profileName);
    setProfiles(updatedProfiles);
    localStorage.setItem('fintrace_profiles', JSON.stringify(updatedProfiles));
    
    // Clean keys
    localStorage.removeItem(`fintrace_profile_${profileName}_transactions`);
    localStorage.removeItem(`fintrace_profile_${profileName}_investments`);
    localStorage.removeItem(`fintrace_profile_${profileName}_income`);
    localStorage.removeItem(`fintrace_profile_${profileName}_categories`);

    if (activeProfile === profileName) {
      switchProfile('Demo User');
    }
  };

  // Helper to generate profile data
  const setupProfileData = (profileName: string) => {
    const savedTxs = localStorage.getItem(getTxsKey(profileName));
    const savedInvs = localStorage.getItem(getInvsKey(profileName));
    const savedCats = localStorage.getItem(getCatsKey(profileName));
    const savedIncome = localStorage.getItem(getIncomeKey(profileName));

    // Demo User has preset dataset
    if (profileName === 'Demo User') {
      const demoUser: UserProfile = {
        uid: 'demo_user',
        email: 'demo@fintrace.com',
        displayName: 'Demo User',
        monthlyIncome: savedIncome ? Number(savedIncome) : 60000,
        currency: 'INR',
      };
      setUser(demoUser);
      setMonthlyIncome(savedIncome ? Number(savedIncome) : 60000);

      // Generate transactions for Demo User if not exists
      if (!savedTxs) {
        const now = new Date();
        const thisMonth = now.toISOString().substring(0, 7);
        const prevMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const prevMonth = prevMonthDate.toISOString().substring(0, 7);
        const demoTransactions = [
          { id: 'tx1', amount: 18000, date: `${thisMonth}-01`, categoryId: 'housing_utilities', subcategoryId: 'rent_mortgage', paymentMethod: 'Bank Transfer', notes: 'Rent payment for apartment', createdAt: new Date().toISOString() },
          { id: 'tx2', amount: 4500, date: `${thisMonth}-10`, categoryId: 'food_dining', subcategoryId: 'groceries', paymentMethod: 'UPI / Mobile Wallet', notes: 'Supermarket weekly groceries', createdAt: new Date().toISOString() },
          { id: 'tx3', amount: 2500, date: `${thisMonth}-15`, categoryId: 'food_dining', subcategoryId: 'restaurants', paymentMethod: 'Credit Card', notes: 'Dinner at restaurant', createdAt: new Date().toISOString() },
          { id: 'tx4', amount: 3200, date: `${thisMonth}-05`, categoryId: 'housing_utilities', subcategoryId: 'electricity', paymentMethod: 'UPI / Mobile Wallet', notes: 'Electricity bill', createdAt: new Date().toISOString() },
          { id: 'tx5', amount: 2800, date: `${thisMonth}-12`, categoryId: 'transportation', subcategoryId: 'fuel', paymentMethod: 'Cash', notes: 'Petrol refuel', createdAt: new Date().toISOString() },
          { id: 'tx6', amount: 900, date: `${thisMonth}-20`, categoryId: 'transportation', subcategoryId: 'taxi_rideshare', paymentMethod: 'UPI / Mobile Wallet', notes: 'Ola/Uber ride home', createdAt: new Date().toISOString() },
          { id: 'tx7', amount: 649, date: `${thisMonth}-03`, categoryId: 'education_subs', subcategoryId: 'streaming', paymentMethod: 'Credit Card', notes: 'Netflix Premium subscription', createdAt: new Date().toISOString() },
          { id: 'tx8', amount: 4200, date: `${thisMonth}-18`, categoryId: 'life_entertainment', subcategoryId: 'hobbies', paymentMethod: 'Credit Card', notes: 'Board game set', createdAt: new Date().toISOString() },
          { id: 'tx9', amount: 5000, date: `${thisMonth}-08`, categoryId: 'housing_utilities', subcategoryId: 'maid', paymentMethod: 'Bank Transfer', notes: 'Maid salary', createdAt: new Date().toISOString() },
          { id: 'tx10', amount: 8500, date: `${thisMonth}-02`, categoryId: 'financial_expenses', subcategoryId: 'emi', paymentMethod: 'Bank Transfer', notes: 'Car loan EMI payment', createdAt: new Date().toISOString() },
          { id: 'tx_prev1', amount: 18000, date: `${prevMonth}-01`, categoryId: 'housing_utilities', subcategoryId: 'rent_mortgage', paymentMethod: 'Bank Transfer', notes: 'Rent', createdAt: new Date().toISOString() }
        ];
        setTransactions(demoTransactions);
        localStorage.setItem('demo_transactions', JSON.stringify(demoTransactions));
      }

      if (!savedInvs) {
        const demoInvestments = [
          { id: 'inv1', assetClass: 'Stocks', name: 'NIFTY 50 Index Fund', quantity: 200, purchasePrice: 120, currentValue: 128, purchaseDate: new Date(new Date().getFullYear(), new Date().getMonth() - 3, 10).toISOString().substring(0, 10), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
          { id: 'inv2', assetClass: 'Crypto', name: 'Bitcoin (BTC)', quantity: 0.05, purchasePrice: 4800000, currentValue: 5120000, purchaseDate: new Date(new Date().getFullYear(), new Date().getMonth() - 2, 15).toISOString().substring(0, 10), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
          { id: 'inv3', assetClass: 'Mutual Funds', name: 'Parag Parikh Flexi Cap Fund', quantity: 500, purchasePrice: 50, currentValue: 54.5, purchaseDate: new Date(new Date().getFullYear(), new Date().getMonth() - 1, 5).toISOString().substring(0, 10), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
        ];
        setInvestments(demoInvestments);
        localStorage.setItem('demo_investments', JSON.stringify(demoInvestments));
      }

    } else {
      // Custom user profile loaded
      const customUser: UserProfile = {
        uid: `fintrace_user_${profileName}`,
        email: `${profileName}@fintrace.com`,
        displayName: profileName,
        monthlyIncome: savedIncome ? Number(savedIncome) : 50000,
        currency: 'INR',
      };
      setUser(customUser);
      setMonthlyIncome(savedIncome ? Number(savedIncome) : 50000);
      
      if (savedTxs) setTransactions(JSON.parse(savedTxs));
      else setTransactions([]);

      if (savedInvs) setInvestments(JSON.parse(savedInvs));
      else setInvestments([]);
    }
  };

  const currentMonthTransactions = transactions.filter(t => t.date.startsWith(selectedMonth));
  const currentMonthInvestments = investments.filter(inv => inv.purchaseDate.startsWith(selectedMonth));

  const totalSpending = currentMonthTransactions.reduce((acc, t) => acc + t.amount, 0);
  const totalInvestments = currentMonthInvestments.reduce((acc, inv) => acc + (inv.purchasePrice * inv.quantity), 0);

  const globalBalance = monthlyIncome - (totalSpending + totalInvestments);

  const addTransaction = async (tx: Omit<Transaction, 'id' | 'createdAt'>) => {
    const newTx: Transaction = {
      ...tx,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
    };

    if (isDemoMode) {
      const updated = [newTx, ...transactions];
      setTransactions(updated);
      localStorage.setItem(getTxsKey(activeProfile), JSON.stringify(updated));
    } else {
      if (!fbUser) return;
      await addDoc(collection(db, 'users', fbUser.uid, 'transactions'), {
        ...tx,
        createdAt: new Date().toISOString(),
      });
    }
  };

  const updateTransaction = async (id: string, updatedFields: Partial<Transaction>) => {
    if (isDemoMode) {
      const updated = transactions.map(t => t.id === id ? { ...t, ...updatedFields } : t);
      setTransactions(updated);
      localStorage.setItem(getTxsKey(activeProfile), JSON.stringify(updated));
    } else {
      if (!fbUser) return;
      const docRef = doc(db, 'users', fbUser.uid, 'transactions', id);
      await updateDoc(docRef, updatedFields);
    }
  };

  const deleteTransaction = async (id: string) => {
    if (isDemoMode) {
      const updated = transactions.filter(t => t.id !== id);
      setTransactions(updated);
      localStorage.setItem(getTxsKey(activeProfile), JSON.stringify(updated));
    } else {
      if (!fbUser) return;
      const docRef = doc(db, 'users', fbUser.uid, 'transactions', id);
      await deleteDoc(docRef);
    }
  };

  const addInvestment = async (inv: Omit<Investment, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newInv: Investment = {
      ...inv,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (isDemoMode) {
      const updated = [newInv, ...investments];
      setInvestments(updated);
      localStorage.setItem(getInvsKey(activeProfile), JSON.stringify(updated));
    } else {
      if (!fbUser) return;
      await addDoc(collection(db, 'users', fbUser.uid, 'investments'), {
        ...inv,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }
  };

  const updateInvestment = async (id: string, updatedFields: Partial<Investment>) => {
    const updatePayload = {
      ...updatedFields,
      updatedAt: new Date().toISOString()
    };

    if (isDemoMode) {
      const updated = investments.map(inv => inv.id === id ? { ...inv, ...updatePayload } : inv);
      setInvestments(updated);
      localStorage.setItem(getInvsKey(activeProfile), JSON.stringify(updated));
    } else {
      if (!fbUser) return;
      const docRef = doc(db, 'users', fbUser.uid, 'investments', id);
      await updateDoc(docRef, updatePayload);
    }
  };

  const deleteInvestment = async (id: string) => {
    if (isDemoMode) {
      const updated = investments.filter(inv => inv.id !== id);
      setInvestments(updated);
      localStorage.setItem(getInvsKey(activeProfile), JSON.stringify(updated));
    } else {
      if (!fbUser) return;
      const docRef = doc(db, 'users', fbUser.uid, 'investments', id);
      await deleteDoc(docRef);
    }
  };

  const addCustomSubcategory = async (parentCategoryId: string, name: string, icon?: string, color?: string) => {
    const subId = name.toLowerCase().replace(/[^a-z0-9]/g, '_');
    const newSub: Subcategory = { id: subId, name, icon, color };

    if (isDemoMode) {
      const updatedCats = { ...customCategories };
      if (updatedCats[parentCategoryId]) {
        updatedCats[parentCategoryId].subcategories.push(newSub);
        setCustomCategories(updatedCats);
        localStorage.setItem(getCatsKey(activeProfile), JSON.stringify(updatedCats));
      }
    } else {
      if (!fbUser) return;
      const docRef = doc(db, 'users', fbUser.uid, 'customSubcategories', subId);
      await setDoc(docRef, {
        parentCategoryId,
        name,
        icon: icon || '',
        color: color || '',
        createdAt: new Date().toISOString(),
      });
    }
  };

  const updateMonthlyIncome = async (income: number) => {
    setMonthlyIncome(income);
    if (isDemoMode) {
      localStorage.setItem(getIncomeKey(activeProfile), income.toString());
      if (user) {
        setUser({ ...user, monthlyIncome: income });
      }
    } else {
      if (!fbUser) return;
      const userDocRef = doc(db, 'users', fbUser.uid);
      await updateDoc(userDocRef, { monthlyIncome: income });
    }
  };

  const updateGeminiConfig = async (key: string, model: string) => {
    setGeminiApiKey(key);
    setGeminiModel(model);
    localStorage.setItem('user_gemini_key', key);
    localStorage.setItem('user_gemini_model', model);

    if (!isDemoMode && fbUser) {
      const userDocRef = doc(db, 'users', fbUser.uid);
      await updateDoc(userDocRef, {
        geminiApiKey: key,
        geminiModel: model
      });
    }
  };

  const signInWithGoogle = async () => {
    if (!isFirebaseConfigured) {
      alert("Firebase is not configured yet. Copy the .env.example contents to .env.local with your real keys to test live database connection.");
      return;
    }
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Google login failed", error);
    }
  };

  const logout = async () => {
    if (isFirebaseConfigured) {
      await fbSignOut(auth);
    }
    setFbUser(null);
    setIsDemoMode(true);
    switchProfile('Demo User');
  };

  return (
    <FinanceContext.Provider value={{
      user,
      fbUser,
      isDemoMode,
      selectedMonth,
      setSelectedMonth,
      monthlyIncome,
      updateMonthlyIncome,
      transactions,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      investments,
      addInvestment,
      updateInvestment,
      deleteInvestment,
      customCategories,
      addCustomSubcategory,
      globalBalance,
      totalSpending,
      totalInvestments,
      signInWithGoogle,
      logout,
      loading,
      
      geminiApiKey,
      geminiModel,
      updateGeminiConfig,

      // Profile details
      activeProfile,
      profiles,
      createProfile,
      switchProfile,
      deleteProfile
    }}>
      {children}
    </FinanceContext.Provider>
  );
};
