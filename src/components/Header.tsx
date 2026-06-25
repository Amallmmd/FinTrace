'use client';

import React, { useState } from 'react';
import { useFinance } from '@/context/FinanceContext';
import { 
  Calendar, 
  ChevronDown, 
  Coins, 
  HelpCircle, 
  AlertTriangle,
  LogOut,
  User as UserIcon,
  Pencil
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const Header = () => {
  const { 
    user, 
    isDemoMode, 
    selectedMonth, 
    setSelectedMonth, 
    monthlyIncome, 
    updateMonthlyIncome,
    globalBalance,
    totalSpending,
    totalInvestments,
    signInWithGoogle,
    logout
  } = useFinance();

  const [isIncomeModalOpen, setIsIncomeModalOpen] = useState(false);
  const [incomeInput, setIncomeInput] = useState(monthlyIncome.toString());
  const [isMonthPickerOpen, setIsMonthPickerOpen] = useState(false);

  // Generate a list of last 6 months for selection
  const getMonthsList = () => {
    const list = [];
    const now = new Date();
    for (let i = 0; i < 6; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const val = d.toISOString().substring(0, 7);
      const label = d.toLocaleDateString('default', { month: 'short', year: 'numeric' });
      list.push({ val, label });
    }
    return list;
  };

  const handleIncomeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(incomeInput);
    if (!isNaN(parsed) && parsed >= 0) {
      await updateMonthlyIncome(parsed);
      setIsIncomeModalOpen(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount);
  };

  const currentMonthLabel = getMonthsList().find(m => m.val === selectedMonth)?.label || selectedMonth;

  return (
    <header className="sticky top-0 z-30 bg-zinc-950/80 backdrop-blur-md border-b border-zinc-800/80 px-4 md:px-8 py-4">
      {/* Top Banner for Demo Mode */}
      {isDemoMode && (
        <div className="mb-4 -mx-4 md:-mx-8 -mt-4 bg-amber-500/10 border-b border-amber-500/20 px-4 py-2 flex items-center justify-between text-amber-400 text-xs font-medium">
          <div className="flex items-center space-x-2">
            <AlertTriangle size={14} className="flex-shrink-0 animate-pulse" />
            <span>Running in <strong>Demo Mode (Local Storage)</strong>. Configure Firebase credentials in .env to enable real-time cloud sync.</span>
          </div>
          <button 
            onClick={signInWithGoogle} 
            className="flex-shrink-0 bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold px-3 py-1 rounded-md transition-colors"
          >
            Connect Firebase
          </button>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        
        {/* Left Side: App branding / Welcome & Global State */}
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs text-zinc-500 font-semibold tracking-wider uppercase">Active Wallet Ecosystem</span>
            <div className="flex items-center space-x-2 mt-0.5">
              <h2 className="text-xl md:text-2xl font-black text-white">
                {user?.displayName ? `Hello, ${user.displayName.split(' ')[0]}` : 'Dashboard'}
              </h2>
              {!isDemoMode && (
                <button onClick={logout} className="p-1 rounded-lg text-zinc-500 hover:text-zinc-300 transition-colors" title="Log Out">
                  <LogOut size={16} />
                </button>
              )}
            </div>
          </div>
          
          {/* Mobile only Month Picker */}
          <div className="relative md:hidden">
            <button 
              onClick={() => setIsMonthPickerOpen(!isMonthPickerOpen)}
              className="flex items-center space-x-2 bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded-xl text-xs font-semibold text-zinc-300 hover:bg-zinc-800 transition-colors"
            >
              <Calendar size={14} className="text-indigo-400" />
              <span>{currentMonthLabel}</span>
              <ChevronDown size={12} />
            </button>
            
            {isMonthPickerOpen && (
              <div className="absolute right-0 mt-2 w-40 bg-zinc-900 border border-zinc-850 rounded-xl shadow-2xl overflow-hidden z-50">
                {getMonthsList().map((m) => (
                  <button
                    key={m.val}
                    onClick={() => {
                      setSelectedMonth(m.val);
                      setIsMonthPickerOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2 text-xs transition-colors ${
                      selectedMonth === m.val ? 'bg-indigo-600/20 text-indigo-400 font-bold' : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Middle/Right: Key Indicators & Income config */}
        <div className="flex flex-wrap items-center gap-4 md:gap-6 justify-between md:justify-end">
          
          {/* Month Picker for Desktop */}
          <div className="relative hidden md:block">
            <button 
              onClick={() => setIsMonthPickerOpen(!isMonthPickerOpen)}
              className="flex items-center space-x-2 bg-zinc-900 border border-zinc-800 px-4 py-2 rounded-xl text-sm font-semibold text-zinc-300 hover:bg-zinc-800 transition-all duration-200"
            >
              <Calendar size={16} className="text-indigo-400" />
              <span>{currentMonthLabel}</span>
              <ChevronDown size={14} />
            </button>
            
            {isMonthPickerOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl overflow-hidden z-50">
                {getMonthsList().map((m) => (
                  <button
                    key={m.val}
                    onClick={() => {
                      setSelectedMonth(m.val);
                      setIsMonthPickerOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${
                      selectedMonth === m.val ? 'bg-indigo-600/20 text-indigo-400 font-bold' : 'text-zinc-400 hover:bg-zinc-850 hover:text-zinc-200'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Income indicator */}
          <div className="flex flex-col">
            <span className="text-[10px] md:text-xs text-zinc-500 font-bold uppercase flex items-center space-x-1">
              <span>Income</span>
              <button 
                onClick={() => {
                  setIncomeInput(monthlyIncome.toString());
                  setIsIncomeModalOpen(true);
                }} 
                className="text-indigo-400 hover:text-indigo-300 p-0.5"
                title="Edit Income"
              >
                <Pencil size={10} />
              </button>
            </span>
            <span className="text-sm md:text-base font-extrabold text-zinc-100">{formatCurrency(monthlyIncome)}</span>
          </div>

          {/* Global Balance Widget */}
          <div className="flex flex-col">
            <span className="text-[10px] md:text-xs text-zinc-500 font-bold uppercase">Global Balance</span>
            <span className={`text-base md:text-lg font-black tracking-tight ${
              globalBalance >= 0 ? 'text-emerald-400' : 'text-rose-500 animate-pulse'
            }`}>
              {formatCurrency(globalBalance)}
            </span>
          </div>

        </div>

      </div>

      {/* Income Settings Dialog Modal */}
      <AnimatePresence>
        {isIncomeModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/70 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-sm p-6 shadow-2xl"
            >
              <h3 className="text-lg font-bold text-white mb-2">Configure Income</h3>
              <p className="text-xs text-zinc-400 mb-4">Set your expected monthly salary/revenue. All spending budgets and asset transfers will scale from this limit.</p>
              
              <form onSubmit={handleIncomeSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">Monthly Income ($)</label>
                  <input
                    type="number"
                    value={incomeInput}
                    onChange={(e) => setIncomeInput(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white font-bold focus:outline-none focus:border-indigo-500"
                    placeholder="Enter amount"
                    min="0"
                    step="0.01"
                    autoFocus
                  />
                </div>
                
                <div className="flex items-center space-x-3 pt-2">
                  <button 
                    type="button" 
                    onClick={() => setIsIncomeModalOpen(false)}
                    className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold py-2.5 rounded-xl text-sm transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl text-sm transition-colors shadow-lg shadow-indigo-600/20"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </header>
  );
};
