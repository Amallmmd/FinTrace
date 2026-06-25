'use client';

import React, { useState, useEffect } from 'react';
import { useFinance } from '@/context/FinanceContext';
import { Header } from '@/components/Header';
import { TransactionModal } from '@/components/spending/TransactionModal';
import { CsvImporter } from '@/components/spending/CsvImporter';
import { 
  Plus, 
  Upload, 
  Download, 
  Search, 
  Filter, 
  Trash2, 
  Edit3, 
  FileSpreadsheet, 
  Tag, 
  ChevronRight, 
  Wallet,
  AlertCircle,
  TrendingUp,
  TrendingDown
} from 'lucide-react';
import { DEFAULT_CATEGORIES } from '@/constants/categories';
import { useSearchParams, useRouter } from 'next/navigation';

function SpendingContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { 
    transactions, 
    deleteTransaction, 
    customCategories, 
    selectedMonth,
    monthlyIncome,
    totalSpending
  } = useFinance();

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [editTxId, setEditTxId] = useState<string | null>(null);

  // Filter & Search states
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('all');
  const [sortBy, setSortBy] = useState('date-desc');

  // Trigger modal if query params exist
  useEffect(() => {
    if (searchParams.get('add') === 'true') {
      setIsAddOpen(true);
      // Clean query params
      router.replace('/spending');
    }
    if (searchParams.get('import') === 'true') {
      setIsImportOpen(true);
      router.replace('/spending');
    }
  }, [searchParams]);

  const handleEditClick = (id: string) => {
    setEditTxId(id);
    setIsAddOpen(true);
  };

  const handleCloseModal = () => {
    setIsAddOpen(false);
    setEditTxId(null);
  };

  // Filtered current month transactions
  const currentMonthTransactions = transactions.filter(t => t.date.startsWith(selectedMonth));

  // Search & Filter & Sort processing
  const processedTransactions = currentMonthTransactions
    .filter(tx => {
      const matchSearch = tx.notes.toLowerCase().includes(search.toLowerCase()) || 
                          tx.paymentMethod.toLowerCase().includes(search.toLowerCase());
      const matchCat = selectedCat === 'all' || tx.categoryId === selectedCat;
      return matchSearch && matchCat;
    })
    .sort((a, b) => {
      if (sortBy === 'date-desc') return new Date(b.date).getTime() - new Date(a.date).getTime();
      if (sortBy === 'date-asc') return new Date(a.date).getTime() - new Date(b.date).getTime();
      if (sortBy === 'amount-desc') return b.amount - a.amount;
      if (sortBy === 'amount-asc') return a.amount - b.amount;
      return 0;
    });

  const exportToCsv = () => {
    if (currentMonthTransactions.length === 0) {
      alert("No data available to export for this month.");
      return;
    }
    const headers = ['Date', 'Amount', 'Category', 'Subcategory', 'Payment Method', 'Notes'];
    const rows = currentMonthTransactions.map(tx => [
      tx.date,
      tx.amount.toString(),
      customCategories[tx.categoryId]?.name || tx.categoryId,
      tx.subcategoryId,
      tx.paymentMethod,
      tx.notes
    ]);
    
    // Create CSV string with quotes to handle commas in notes
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.map(val => `"${val.replace(/"/g, '""')}"`).join(','))].join('\n');
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `apex_expenses_${selectedMonth}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount);
  };

  // Color mapper helper for icons
  const getCategoryColor = (catId: string) => {
    return customCategories[catId]?.color || '#6b7280';
  };

  return (
    <div className="flex-grow bg-zinc-950 min-h-screen">
      <Header />

      <main className="p-4 md:p-8 pb-28 md:pb-8 space-y-6 max-w-7xl mx-auto w-full">
        
        {/* Top Summary Cards */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-zinc-900 border border-zinc-850 p-6 rounded-2xl flex items-center justify-between">
            <div>
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">MONTHLY EXPENSES</span>
              <h2 className="text-3xl font-black text-rose-500 mt-1">{formatCurrency(totalSpending)}</h2>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-rose-500/10 flex items-center justify-center text-rose-400">
              <TrendingUp size={24} />
            </div>
          </div>

          <div className="bg-zinc-900 border border-zinc-850 p-6 rounded-2xl flex items-center justify-between">
            <div>
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">REMAINING FOR SPENDING</span>
              <h2 className={`text-3xl font-black mt-1 ${
                (monthlyIncome - totalSpending) >= 0 ? 'text-emerald-400' : 'text-rose-500'
              }`}>{formatCurrency(monthlyIncome - totalSpending)}</h2>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
              <Wallet size={24} />
            </div>
          </div>
        </section>

        {/* Action Header bar */}
        <section className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-zinc-900 border border-zinc-850 p-4 rounded-2xl">
          <h2 className="font-extrabold text-white text-base flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
            <span>Spending Log ({currentMonthTransactions.length})</span>
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setIsImportOpen(true)}
              className="flex-1 sm:flex-initial bg-zinc-800 hover:bg-zinc-750 text-zinc-200 border border-zinc-750 font-bold px-3 py-2 rounded-xl text-xs flex items-center justify-center space-x-1.5 transition-colors"
            >
              <Upload size={14} />
              <span>Import bank statement</span>
            </button>

            <button
              onClick={exportToCsv}
              className="flex-1 sm:flex-initial bg-zinc-800 hover:bg-zinc-750 text-zinc-200 border border-zinc-750 font-bold px-3 py-2 rounded-xl text-xs flex items-center justify-center space-x-1.5 transition-colors"
            >
              <Download size={14} />
              <span>Export CSV</span>
            </button>

            <button
              onClick={() => setIsAddOpen(true)}
              className="w-full sm:w-auto bg-rose-600 hover:bg-rose-700 text-white font-extrabold px-4 py-2 rounded-xl text-xs flex items-center justify-center space-x-1 transition-all shadow-md shadow-rose-600/10"
            >
              <Plus size={16} />
              <span>New Expense</span>
            </button>
          </div>
        </section>

        {/* Search, filters, sorting ledger */}
        <section className="bg-zinc-900 border border-zinc-850 p-4 rounded-2xl space-y-4">
          <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center">
            
            {/* Search Input */}
            <div className="flex-1 relative">
              <Search className="absolute left-3.5 top-3 text-zinc-500" size={16} />
              <input
                type="text"
                placeholder="Search notes, payee, method..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-850 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            {/* Filter Category */}
            <div className="flex items-center space-x-2">
              <Filter size={14} className="text-zinc-500 hidden sm:block" />
              <select
                value={selectedCat}
                onChange={(e) => setSelectedCat(e.target.value)}
                className="bg-zinc-950 border border-zinc-850 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 w-full sm:w-44"
              >
                <option value="all">All Categories</option>
                {Object.values(customCategories).map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* Sort Selector */}
            <div>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-zinc-950 border border-zinc-850 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 w-full sm:w-40"
              >
                <option value="date-desc">Newest Date</option>
                <option value="date-asc">Oldest Date</option>
                <option value="amount-desc">Highest Amount</option>
                <option value="amount-asc">Lowest Amount</option>
              </select>
            </div>

          </div>

          {/* Ledger logs */}
          <div className="border border-zinc-850/50 rounded-xl overflow-hidden bg-zinc-950/40">
            {processedTransactions.length === 0 ? (
              <div className="p-12 text-center text-zinc-500 text-xs flex flex-col items-center justify-center space-y-2">
                <AlertCircle size={24} className="text-zinc-600" />
                <p>No transactions found matching criteria.</p>
              </div>
            ) : (
              <div className="divide-y divide-zinc-850">
                {processedTransactions.map((tx) => {
                  const parentCat = customCategories[tx.categoryId];
                  const subCat = parentCat?.subcategories.find(s => s.id === tx.subcategoryId);
                  const color = getCategoryColor(tx.categoryId);

                  return (
                    <div 
                      key={tx.id} 
                      className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-zinc-900/50 transition-colors"
                    >
                      {/* Left: icon & details */}
                      <div className="flex items-center space-x-3.5">
                        <div 
                          className="w-10 h-10 rounded-xl flex items-center justify-center"
                          style={{ backgroundColor: `${color}15`, color }}
                        >
                          <Tag size={18} />
                        </div>
                        <div>
                          <h4 className="text-xs font-black text-white">{tx.notes || parentCat?.name || 'Expense'}</h4>
                          <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[10px] text-zinc-500 font-bold uppercase">
                            <span style={{ color }}>{parentCat?.name || tx.categoryId}</span>
                            <span>•</span>
                            <span>{subCat?.name || tx.subcategoryId}</span>
                            <span>•</span>
                            <span className="text-zinc-600">{tx.paymentMethod}</span>
                          </div>
                        </div>
                      </div>

                      {/* Right: Date, Price & Actions */}
                      <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto space-x-6 border-t sm:border-t-0 border-zinc-900 pt-3 sm:pt-0">
                        <div className="text-left sm:text-right">
                          <p className="text-xs font-bold text-zinc-400">{tx.date}</p>
                          <span className="text-sm font-black text-rose-400">-{formatCurrency(tx.amount)}</span>
                        </div>

                        {/* Action buttons */}
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleEditClick(tx.id)}
                            className="p-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors"
                            title="Edit"
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm('Delete this transaction?')) deleteTransaction(tx.id);
                            }}
                            className="p-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-500 hover:text-rose-400 transition-colors"
                            title="Delete"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

      </main>

      {/* Inputs Dialog Modals */}
      <TransactionModal 
        isOpen={isAddOpen} 
        onClose={handleCloseModal} 
        editId={editTxId} 
      />

      <CsvImporter 
        isOpen={isImportOpen} 
        onClose={() => setIsImportOpen(false)} 
      />

    </div>
  );
}

import { Suspense } from 'react';

export default function SpendingPage() {
  return (
    <Suspense fallback={
      <div className="flex-grow bg-zinc-950 min-h-screen flex items-center justify-center">
        <span className="text-zinc-500 text-sm font-semibold animate-pulse">Loading Spending Ledger...</span>
      </div>
    }>
      <SpendingContent />
    </Suspense>
  );
}
