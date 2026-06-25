'use client';

import React, { useState } from 'react';
import Papa from 'papaparse';
import { useFinance } from '@/context/FinanceContext';
import { X, Upload, MapPin, CheckCircle2, ChevronRight, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { DEFAULT_CATEGORIES } from '@/constants/categories';
import confetti from 'canvas-confetti';

interface CsvImporterProps {
  isOpen: boolean;
  onClose: () => void;
}

interface TempTransaction {
  id: string;
  date: string;
  amount: number;
  notes: string;
  categoryId: string;
  subcategoryId: string;
  paymentMethod: string;
}

export const CsvImporter: React.FC<CsvImporterProps> = ({ isOpen, onClose }) => {
  const { addTransaction, customCategories } = useFinance();
  const [file, setFile] = useState<File | null>(null);
  const [headers, setHeaders] = useState<string[]>([]);
  const [csvData, setCsvData] = useState<any[]>([]);
  
  // Mapping configuration
  const [dateCol, setDateCol] = useState('');
  const [amountCol, setAmountCol] = useState('');
  const [notesCol, setNotesCol] = useState('');
  const [pmCol, setPmCol] = useState('');
  
  // Steps: 'upload' -> 'map' -> 'review'
  const [step, setStep] = useState<'upload' | 'map' | 'review'>('upload');
  const [parsedTransactions, setParsedTransactions] = useState<TempTransaction[]>([]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      Papa.parse(selectedFile, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          if (results.meta.fields) {
            setHeaders(results.meta.fields);
            setCsvData(results.data);
            
            // Try to auto-detect columns
            const lowerFields = results.meta.fields.map(f => f.toLowerCase());
            
            const dateIdx = lowerFields.findIndex(f => f.includes('date') || f.includes('time'));
            if (dateIdx !== -1) setDateCol(results.meta.fields[dateIdx]);

            const amountIdx = lowerFields.findIndex(f => f.includes('amount') || f.includes('value') || f.includes('price') || f.includes('cost'));
            if (amountIdx !== -1) setAmountCol(results.meta.fields[amountIdx]);

            const notesIdx = lowerFields.findIndex(f => f.includes('description') || f.includes('notes') || f.includes('payee') || f.includes('memo'));
            if (notesIdx !== -1) setNotesCol(results.meta.fields[notesIdx]);

            const pmIdx = lowerFields.findIndex(f => f.includes('method') || f.includes('card') || f.includes('account'));
            if (pmIdx !== -1) setPmCol(results.meta.fields[pmIdx]);

            setStep('map');
          } else {
            alert('Could not detect headers in this CSV. Please check formatting.');
          }
        }
      });
    }
  };

  const handleApplyMappings = () => {
    if (!dateCol || !amountCol) {
      alert('Date and Amount mapping fields are required.');
      return;
    }

    const tempTxs: TempTransaction[] = csvData.map((row, idx) => {
      // Parse amount
      let amtRaw = row[amountCol] || '0';
      // Clean non-numeric characters except dots and minus
      amtRaw = amtRaw.replace(/[^0-9.-]/g, '');
      const amt = Math.abs(parseFloat(amtRaw)) || 0; // standard positive spending

      // Parse date
      let dateRaw = row[dateCol] || '';
      // Try to clean date into ISO YYYY-MM-DD
      let formattedDate = new Date(dateRaw).toISOString().substring(0, 10);
      if (formattedDate === 'Invalid Date') {
        formattedDate = new Date().toISOString().substring(0, 10);
      }

      const notes = row[notesCol] || 'Imported Transaction';
      const paymentMethod = pmCol ? row[pmCol] || 'Credit Card' : 'Credit Card';

      // Perform smart category parsing based on description
      const { categoryId, subcategoryId } = smartCategorize(notes);

      return {
        id: `temp_${idx}_${Date.now()}`,
        date: formattedDate,
        amount: amt,
        notes,
        categoryId,
        subcategoryId,
        paymentMethod,
      };
    }).filter(tx => tx.amount > 0); // ignore zero amounts

    setParsedTransactions(tempTxs);
    setStep('review');
  };

  // Basic smart categorizer engine
  const smartCategorize = (memo: string): { categoryId: string, subcategoryId: string } => {
    const text = memo.toLowerCase();
    
    if (text.includes('grocery') || text.includes('supermarket') || text.includes('whole foods') || text.includes('target') || text.includes('walmart') || text.includes('food')) {
      return { categoryId: 'food_dining', subcategoryId: 'groceries' };
    }
    if (text.includes('starbucks') || text.includes('coffee') || text.includes('cafe') || text.includes('bakery')) {
      return { categoryId: 'food_dining', subcategoryId: 'coffee_cafes' };
    }
    if (text.includes('uber') || text.includes('lyft') || text.includes('taxi') || text.includes('transit')) {
      return { categoryId: 'transportation', subcategoryId: 'taxi_rideshare' };
    }
    if (text.includes('gas') || text.includes('fuel') || text.includes('shell') || text.includes('chevron')) {
      return { categoryId: 'transportation', subcategoryId: 'fuel' };
    }
    if (text.includes('netflix') || text.includes('spotify') || text.includes('hulu') || text.includes('disney') || text.includes('youtube')) {
      return { categoryId: 'education_subs', subcategoryId: 'streaming' };
    }
    if (text.includes('rent') || text.includes('mortgage') || text.includes('lease')) {
      return { categoryId: 'housing_utilities', subcategoryId: 'rent_mortgage' };
    }
    if (text.includes('power') || text.includes('electric') || text.includes('water') || text.includes('sewer') || text.includes('energy')) {
      return { categoryId: 'housing_utilities', subcategoryId: 'electricity' };
    }
    if (text.includes('amazon') || text.includes('nike') || text.includes('clothing') || text.includes('mall') || text.includes('shop')) {
      return { categoryId: 'shopping_entertainment', subcategoryId: 'clothing' };
    }
    
    return { categoryId: 'miscellaneous', subcategoryId: 'other' };
  };

  const handleRowCategoryChange = (tempId: string, catId: string) => {
    const parent = customCategories[catId];
    const defaultSub = parent ? parent.subcategories[0]?.id || '' : '';
    setParsedTransactions(prev => prev.map(t => t.id === tempId ? { ...t, categoryId: catId, subcategoryId: defaultSub } : t));
  };

  const handleRowSubcategoryChange = (tempId: string, subId: string) => {
    setParsedTransactions(prev => prev.map(t => t.id === tempId ? { ...t, subcategoryId: subId } : t));
  };

  const handleImportSubmit = async () => {
    for (const tx of parsedTransactions) {
      await addTransaction({
        amount: tx.amount,
        date: tx.date,
        categoryId: tx.categoryId,
        subcategoryId: tx.subcategoryId,
        paymentMethod: tx.paymentMethod,
        notes: tx.notes
      });
    }

    // Explode success confetti
    confetti({
      particleCount: 150,
      spread: 80,
      origin: { y: 0.6 }
    });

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
            className="bg-zinc-900 border border-zinc-800 rounded-3xl w-full max-w-2xl p-6 shadow-2xl my-8 flex flex-col max-h-[85vh]"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-4 flex-shrink-0">
              <div>
                <h3 className="text-lg font-black text-white">Import Bank CSV</h3>
                <span className="text-xs text-zinc-500 font-semibold uppercase">Step {step === 'upload' ? '1: Select File' : step === 'map' ? '2: Align Headers' : '3: Categorize & Review'}</span>
              </div>
              <button 
                onClick={onClose}
                className="p-1 rounded-lg bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Content Body */}
            <div className="flex-1 overflow-y-auto pr-1 space-y-4">
              
              {/* Step 1: Upload */}
              {step === 'upload' && (
                <div className="border-2 border-dashed border-zinc-800 rounded-2xl p-12 text-center flex flex-col items-center justify-center hover:border-indigo-500/50 transition-colors cursor-pointer relative">
                  <input
                    type="file"
                    accept=".csv"
                    onChange={handleFileChange}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  <Upload size={40} className="text-indigo-400 mb-4 animate-bounce" />
                  <h4 className="font-bold text-white mb-1">Select Bank Statement CSV</h4>
                  <p className="text-xs text-zinc-500 max-w-sm">Upload standard bank exports. We will guide you to parse columns (Date, Amount, and Category) dynamically.</p>
                </div>
              )}

              {/* Step 2: Map Headers */}
              {step === 'map' && (
                <div className="space-y-4">
                  <div className="bg-zinc-950 p-4 border border-zinc-850 rounded-2xl flex items-center space-x-3">
                    <FileText className="text-indigo-400 flex-shrink-0" />
                    <div>
                      <h4 className="text-xs font-bold text-white">{file?.name}</h4>
                      <span className="text-[10px] text-zinc-500 font-semibold">{csvData.length} records parsed successfully</span>
                    </div>
                  </div>

                  <p className="text-xs text-zinc-400 leading-relaxed">Map your bank's CSV headers to Apex Wallet variables. We have attempted to auto-match common variables.</p>

                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-4 items-center">
                      <label className="text-xs font-bold text-zinc-400 uppercase">Transaction Date *</label>
                      <select 
                        value={dateCol} 
                        onChange={(e) => setDateCol(e.target.value)}
                        className="bg-zinc-950 border border-zinc-850 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                      >
                        <option value="">-- Choose Header --</option>
                        {headers.map(h => <option key={h} value={h}>{h}</option>)}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4 items-center">
                      <label className="text-xs font-bold text-zinc-400 uppercase">Amount ($) *</label>
                      <select 
                        value={amountCol} 
                        onChange={(e) => setAmountCol(e.target.value)}
                        className="bg-zinc-950 border border-zinc-850 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                      >
                        <option value="">-- Choose Header --</option>
                        {headers.map(h => <option key={h} value={h}>{h}</option>)}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4 items-center">
                      <label className="text-xs font-bold text-zinc-400 uppercase">Notes / Payee</label>
                      <select 
                        value={notesCol} 
                        onChange={(e) => setNotesCol(e.target.value)}
                        className="bg-zinc-950 border border-zinc-850 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                      >
                        <option value="">-- Choose Header --</option>
                        {headers.map(h => <option key={h} value={h}>{h}</option>)}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4 items-center">
                      <label className="text-xs font-bold text-zinc-400 uppercase">Payment Method</label>
                      <select 
                        value={pmCol} 
                        onChange={(e) => setPmCol(e.target.value)}
                        className="bg-zinc-950 border border-zinc-850 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                      >
                        <option value="">-- Choose Header (Optional) --</option>
                        {headers.map(h => <option key={h} value={h}>{h}</option>)}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3: Review & Categorize */}
              {step === 'review' && (
                <div className="space-y-4">
                  <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-3 rounded-2xl flex items-center space-x-2 text-xs font-bold">
                    <CheckCircle2 size={16} />
                    <span>Calculated {parsedTransactions.length} valid spending entries. Review and categorize below:</span>
                  </div>

                  <div className="space-y-3 divide-y divide-zinc-800/60 max-h-[40vh] overflow-y-auto pr-1">
                    {parsedTransactions.map((tx) => (
                      <div key={tx.id} className="pt-3 first:pt-0 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                        <div className="sm:col-span-4">
                          <p className="text-xs font-black text-white truncate" title={tx.notes}>{tx.notes}</p>
                          <span className="text-[10px] text-zinc-500 font-bold">{tx.date} • ${tx.amount.toFixed(2)}</span>
                        </div>

                        {/* Category Mapping selector */}
                        <div className="sm:col-span-4">
                          <select
                            value={tx.categoryId}
                            onChange={(e) => handleRowCategoryChange(tx.id, e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-850 rounded-xl px-2 py-2 text-[11px] text-white focus:outline-none"
                          >
                            {Object.values(customCategories).map((cat) => (
                              <option key={cat.id} value={cat.id}>{cat.name}</option>
                            ))}
                          </select>
                        </div>

                        {/* Subcategory Mapping Selector */}
                        <div className="sm:col-span-4">
                          <select
                            value={tx.subcategoryId}
                            onChange={(e) => handleRowSubcategoryChange(tx.id, e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-850 rounded-xl px-2 py-2 text-[11px] text-white focus:outline-none"
                          >
                            {customCategories[tx.categoryId]?.subcategories.map((sub) => (
                              <option key={sub.id} value={sub.id}>{sub.name}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>

            {/* Footer buttons */}
            <div className="flex items-center space-x-3 pt-4 border-t border-zinc-850 flex-shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (step === 'map') setStep('upload');
                  else if (step === 'review') setStep('map');
                  else onClose();
                }}
                className="flex-1 bg-zinc-800 hover:bg-zinc-750 text-zinc-300 font-bold py-3 rounded-2xl text-sm transition-colors"
              >
                {step === 'upload' ? 'Cancel' : 'Back'}
              </button>
              
              {step === 'map' && (
                <button
                  type="button"
                  onClick={handleApplyMappings}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-2xl text-sm transition-all shadow-lg flex items-center justify-center space-x-1"
                >
                  <span>Parse CSV Rows</span>
                  <ChevronRight size={16} />
                </button>
              )}

              {step === 'review' && (
                <button
                  type="button"
                  onClick={handleImportSubmit}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-black py-3 rounded-2xl text-sm transition-all shadow-lg flex items-center justify-center space-x-1"
                >
                  <span>Import {parsedTransactions.length} Expenses</span>
                </button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
