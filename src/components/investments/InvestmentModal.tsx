'use client';

import React, { useState, useEffect } from 'react';
import { useFinance } from '@/context/FinanceContext';
import { DEFAULT_ASSET_CLASSES } from '@/constants/categories';
import { X, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface InvestmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  editId?: string | null;
}

export const InvestmentModal: React.FC<InvestmentModalProps> = ({ isOpen, onClose, editId }) => {
  const { investments, addInvestment, updateInvestment } = useFinance();

  const [name, setName] = useState('');
  const [assetClass, setAssetClass] = useState('Stocks');
  const [quantity, setQuantity] = useState('');
  const [purchasePrice, setPurchasePrice] = useState('');
  const [currentValue, setCurrentValue] = useState('');
  const [purchaseDate, setPurchaseDate] = useState('');

  // Load properties if editing
  useEffect(() => {
    if (editId) {
      const inv = investments.find(i => i.id === editId);
      if (inv) {
        setName(inv.name);
        setAssetClass(inv.assetClass);
        setQuantity(inv.quantity.toString());
        setPurchasePrice(inv.purchasePrice.toString());
        setCurrentValue(inv.currentValue.toString());
        setPurchaseDate(inv.purchaseDate);
      }
    } else {
      const today = new Date().toISOString().substring(0, 10);
      setName('');
      setAssetClass('Stocks');
      setQuantity('');
      setPurchasePrice('');
      setCurrentValue('');
      setPurchaseDate(today);
    }
  }, [editId, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const qty = parseFloat(quantity);
    const buyPrice = parseFloat(purchasePrice);
    const currPrice = parseFloat(currentValue || purchasePrice);

    if (isNaN(qty) || qty <= 0) {
      alert("Please enter a valid quantity greater than 0");
      return;
    }
    if (isNaN(buyPrice) || buyPrice <= 0) {
      alert("Please enter a valid purchase price");
      return;
    }

    const payload = {
      name,
      assetClass,
      quantity: qty,
      purchasePrice: buyPrice,
      currentValue: currPrice,
      purchaseDate,
    };

    if (editId) {
      await updateInvestment(editId, payload);
    } else {
      await addInvestment(payload);
    }
    onClose();
  };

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
                {editId ? 'Edit Asset Portfolio' : 'Log New Asset Purchase'}
              </h3>
              <button 
                onClick={onClose}
                className="p-1 rounded-lg bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Asset Name */}
              <div>
                <label className="block text-xs font-bold text-zinc-400 mb-1.5 uppercase tracking-wider">Asset Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-3 text-white font-semibold focus:outline-none focus:border-emerald-500 transition-colors"
                  placeholder="e.g. Tesla (TSLA) or Bitcoin (BTC)"
                  required
                  autoFocus
                />
              </div>

              {/* Grid: Asset Class & Purchase Date */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-400 mb-1.5 uppercase tracking-wider">Asset Class</label>
                  <select
                    value={assetClass}
                    onChange={(e) => setAssetClass(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-3 text-white font-semibold focus:outline-none focus:border-emerald-500 transition-colors"
                  >
                    {DEFAULT_ASSET_CLASSES.map(cls => (
                      <option key={cls.id} value={cls.id}>{cls.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-400 mb-1.5 uppercase tracking-wider">Purchase Date</label>
                  <input
                    type="date"
                    value={purchaseDate}
                    onChange={(e) => setPurchaseDate(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-3 text-white font-semibold focus:outline-none focus:border-emerald-500 transition-colors"
                    required
                  />
                </div>
              </div>

              {/* Grid: Quantity & Purchase Price */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-400 mb-1.5 uppercase tracking-wider">Quantity</label>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-3 text-white font-semibold focus:outline-none focus:border-emerald-500 transition-colors"
                    placeholder="0.00"
                    step="any"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-400 mb-1.5 uppercase tracking-wider">Purchase Price ($/unit)</label>
                  <input
                    type="number"
                    value={purchasePrice}
                    onChange={(e) => setPurchasePrice(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-3 text-white font-semibold focus:outline-none focus:border-emerald-500 transition-colors"
                    placeholder="0.00"
                    step="0.01"
                    required
                  />
                </div>
              </div>

              {/* Current Value / Unit (Optional for new logs, updates in Edit mode) */}
              <div>
                <label className="block text-xs font-bold text-zinc-400 mb-1.5 uppercase tracking-wider">
                  Current Market Price ($/unit)
                </label>
                <input
                  type="number"
                  value={currentValue}
                  onChange={(e) => setCurrentValue(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-3 text-white font-semibold focus:outline-none focus:border-emerald-500 transition-colors"
                  placeholder={purchasePrice || "0.00"}
                  step="0.01"
                />
                <span className="text-[10px] text-zinc-500 mt-1 block">Leave empty to default current price equal to purchase price.</span>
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
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-black py-3 rounded-2xl text-sm transition-all shadow-lg shadow-emerald-600/20 flex items-center justify-center space-x-1.5"
                >
                  <Check size={16} />
                  <span>{editId ? 'Update Asset' : 'Log Investment'}</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
