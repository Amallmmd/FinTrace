'use client';

import React, { useState, useEffect } from 'react';
import { useFinance } from '@/context/FinanceContext';
import { PAYMENT_METHODS } from '@/constants/categories';
import { X, Plus, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import * as Icons from 'lucide-react';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  editId?: string | null;
}

export const getIconComponent = (name: string, size = 16) => {
  const Icon = (Icons as any)[name];
  if (Icon) return <Icon size={size} />;
  return <Icons.HelpCircle size={size} />;
};

const AVAILABLE_ICONS = ['Tag', 'Gift', 'Coffee', 'Car', 'Home', 'ShoppingBag', 'Heart', 'Smile', 'Laptop', 'Zap', 'Activity', 'Award'];
const AVAILABLE_COLORS = ['#EF4444', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899', '#6B7280', '#14B8A6'];

export const TransactionModal: React.FC<TransactionModalProps> = ({ isOpen, onClose, editId }) => {
  const { 
    transactions, 
    addTransaction, 
    updateTransaction, 
    customCategories,
    addCustomSubcategory
  } = useFinance();

  const [amount, setAmount] = useState('');
  const [date, setDate] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [subcategoryId, setSubcategoryId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Credit Card');
  const [notes, setNotes] = useState('');
  
  // Custom subcategory form state
  const [showAddSub, setShowAddSub] = useState(false);
  const [newSubName, setNewSubName] = useState('');
  const [newSubColor, setNewSubColor] = useState('#6B7280');
  const [newSubIcon, setNewSubIcon] = useState('Tag');

  // Load transaction values if editing
  useEffect(() => {
    if (editId) {
      const tx = transactions.find(t => t.id === editId);
      if (tx) {
        setAmount(tx.amount.toString());
        setDate(tx.date);
        setCategoryId(tx.categoryId);
        setSubcategoryId(tx.subcategoryId);
        setPaymentMethod(tx.paymentMethod);
        setNotes(tx.notes);
      }
    } else {
      // Default to today's date
      const today = new Date().toISOString().substring(0, 10);
      setDate(today);
      setAmount('');
      setCategoryId(Object.keys(customCategories)[0] || '');
      setSubcategoryId('');
      setPaymentMethod('Credit Card');
      setNotes('');
    }
    setShowAddSub(false);
  }, [editId, isOpen, customCategories]);

  // Sync subcategory when category changes
  useEffect(() => {
    if (categoryId && customCategories[categoryId]) {
      const subs = customCategories[categoryId].subcategories;
      if (subs.length > 0 && !editId) {
        setSubcategoryId(subs[0].id);
      }
    }
  }, [categoryId, customCategories]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      alert("Please enter a valid amount greater than 0");
      return;
    }
    if (!categoryId || !subcategoryId) {
      alert("Please select category and subcategory");
      return;
    }

    const payload = {
      amount: parsedAmount,
      date,
      categoryId,
      subcategoryId,
      paymentMethod,
      notes,
    };

    if (editId) {
      await updateTransaction(editId, payload);
    } else {
      await addTransaction(payload);
    }
    onClose();
  };

  const handleAddCustomSubcategory = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!newSubName.trim()) {
      alert("Please enter a subcategory name");
      return;
    }
    await addCustomSubcategory(categoryId, newSubName, newSubIcon, newSubColor);
    
    // Select the new subcategory
    const newId = newSubName.toLowerCase().replace(/[^a-z0-9]/g, '_');
    setSubcategoryId(newId);
    
    // Reset states
    setNewSubName('');
    setShowAddSub(false);
  };

  const activeCategory = customCategories[categoryId];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/70 backdrop-blur-sm overflow-y-auto">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="bg-zinc-900 border border-zinc-800 rounded-3xl w-full max-w-lg p-6 shadow-2xl my-8"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-black text-white">
                {editId ? 'Modify Expense' : 'Log Daily Expense'}
              </h3>
              <button 
                onClick={onClose}
                className="p-1 rounded-lg bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Amount Field */}
              <div>
                <label className="block text-xs font-bold text-zinc-400 mb-1.5 uppercase tracking-wider">Amount ($)</label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-3.5 text-white font-extrabold text-lg focus:outline-none focus:border-rose-500 transition-colors"
                  placeholder="0.00"
                  step="0.01"
                  required
                  autoFocus
                />
              </div>

              {/* Date Field */}
              <div>
                <label className="block text-xs font-bold text-zinc-400 mb-1.5 uppercase tracking-wider">Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-3 text-white font-semibold focus:outline-none focus:border-rose-500 transition-colors"
                  required
                />
              </div>

              {/* Grid: Category & Subcategory */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-400 mb-1.5 uppercase tracking-wider">Category</label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-3 text-white font-semibold focus:outline-none focus:border-rose-500 transition-colors"
                  >
                    {Object.values(customCategories).map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Subcategory</label>
                    <button
                      type="button"
                      onClick={() => setShowAddSub(!showAddSub)}
                      className="text-[10px] text-indigo-400 hover:text-indigo-300 font-extrabold flex items-center space-x-0.5"
                    >
                      <Plus size={10} />
                      <span>Custom</span>
                    </button>
                  </div>

                  <select
                    value={subcategoryId}
                    onChange={(e) => setSubcategoryId(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-3 text-white font-semibold focus:outline-none focus:border-rose-500 transition-colors"
                  >
                    {activeCategory?.subcategories.map((sub) => (
                      <option key={sub.id} value={sub.id}>
                        {sub.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Inline Drawer: Custom Subcategory Creation */}
              <AnimatePresence>
                {showAddSub && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden bg-zinc-950/60 border border-zinc-850 p-4 rounded-2xl space-y-3"
                  >
                    <span className="text-[10px] text-indigo-400 font-extrabold uppercase tracking-wide">Create Subcategory in {activeCategory?.name}</span>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <input
                          type="text"
                          value={newSubName}
                          onChange={(e) => setNewSubName(e.target.value)}
                          placeholder="e.g. Organic, Cafe"
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs font-semibold text-white focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                      
                      <div className="flex space-x-2">
                        {/* Simple Icon selection dropdown */}
                        <select 
                          value={newSubIcon}
                          onChange={(e) => setNewSubIcon(e.target.value)}
                          className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-2 py-2 text-xs font-semibold text-white focus:outline-none"
                        >
                          {AVAILABLE_ICONS.map(ic => (
                            <option key={ic} value={ic}>{ic}</option>
                          ))}
                        </select>

                        {/* Color Selector dropdown */}
                        <select 
                          value={newSubColor}
                          onChange={(e) => setNewSubColor(e.target.value)}
                          className="w-16 bg-zinc-900 border border-zinc-800 rounded-xl px-1 py-2 text-xs font-semibold text-white focus:outline-none"
                          style={{ color: newSubColor }}
                        >
                          {AVAILABLE_COLORS.map(c => (
                            <option key={c} value={c} style={{ color: c }}>■ {c}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 justify-end">
                      <button
                        type="button"
                        onClick={() => setShowAddSub(false)}
                        className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-755 text-[10px] text-zinc-400 font-bold transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleAddCustomSubcategory}
                        className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-[10px] text-white font-bold transition-all shadow-md"
                      >
                        Save Subcategory
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Payment Method */}
              <div>
                <label className="block text-xs font-bold text-zinc-400 mb-1.5 uppercase tracking-wider">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-3 text-white font-semibold focus:outline-none focus:border-rose-500 transition-colors"
                >
                  {PAYMENT_METHODS.map((method) => (
                    <option key={method} value={method}>
                      {method}
                    </option>
                  ))}
                </select>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-bold text-zinc-400 mb-1.5 uppercase tracking-wider">Notes / Memo</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-3 text-white font-semibold focus:outline-none focus:border-rose-500 transition-colors"
                  placeholder="e.g. Walmart weekly checkout"
                  rows={2}
                />
              </div>

              {/* Actions */}
              <div className="flex items-center space-x-4 pt-4 border-t border-zinc-850">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 bg-zinc-800 hover:bg-zinc-750 text-zinc-300 font-bold py-3 rounded-2xl text-sm transition-colors"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-black py-3 rounded-2xl text-sm transition-all shadow-lg shadow-rose-600/20 flex items-center justify-center space-x-1.5"
                >
                  <Check size={16} />
                  <span>{editId ? 'Save Changes' : 'Confirm Expense'}</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
