'use client';

import React from 'react';
import { useFinance } from '@/context/FinanceContext';
import { Header } from '@/components/Header';
import Link from 'next/link';
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  ArrowRight, 
  Plus, 
  BrainCircuit, 
  Sparkles,
  ArrowUpRight,
  FileSpreadsheet
} from 'lucide-react';
import { DEFAULT_CATEGORIES } from '@/constants/categories';

export default function Home() {
  const { 
    monthlyIncome, 
    transactions, 
    investments, 
    totalSpending, 
    totalInvestments, 
    globalBalance,
    selectedMonth
  } = useFinance();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount);
  };

  // Filter current month logs
  const currentMonthTransactions = transactions.filter(t => t.date.startsWith(selectedMonth));
  const recentTransactions = currentMonthTransactions.slice(0, 4);

  // Calculate Net Worth (Current Asset valuations)
  const netWorth = investments.reduce((acc, inv) => acc + (inv.currentValue * inv.quantity), 0);

  // Spend rate & investment rate of monthly income
  const spendPct = monthlyIncome > 0 ? (totalSpending / monthlyIncome) * 100 : 0;
  const investPct = monthlyIncome > 0 ? (totalInvestments / monthlyIncome) * 100 : 0;
  const savedPct = Math.max(0, 100 - (spendPct + investPct));

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-zinc-950">
      <Header />
      
      <main className="flex-1 p-4 md:p-8 pb-28 md:pb-8 space-y-6 max-w-7xl mx-auto w-full">
        
        {/* Hero Section: Dynamic Wallet Summary */}
        <section className="bg-gradient-to-br from-indigo-900/40 via-purple-900/10 to-zinc-950 border border-indigo-500/20 rounded-3xl p-6 md:p-8 relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl -z-10" />
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <span className="text-xs text-indigo-400 font-extrabold uppercase tracking-widest flex items-center space-x-1">
                <Sparkles size={12} className="animate-spin text-amber-400" />
                <span>Financial Overview</span>
              </span>
              <h1 className="text-2xl md:text-4xl font-black text-white tracking-tight">
                Monthly Distribution
              </h1>
              <p className="text-zinc-400 text-xs md:text-sm max-w-md">
                Tracking how your monthly income of <strong className="text-zinc-200">{formatCurrency(monthlyIncome)}</strong> is split between expenses and investments.
              </p>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <span className="text-xs text-zinc-500 font-bold block">TOTAL WEALTH (ASSETS)</span>
                <span className="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-indigo-400">
                  {formatCurrency(netWorth)}
                </span>
              </div>
            </div>
          </div>

          {/* Graphical Split bar */}
          <div className="mt-8 space-y-2">
            <div className="flex justify-between text-xs font-bold text-zinc-400">
              <span>Income Split</span>
              <span className="flex space-x-4">
                <span className="flex items-center"><span className="w-2.5 h-2.5 rounded-full bg-rose-500 mr-1.5" />Spent ({spendPct.toFixed(0)}%)</span>
                <span className="flex items-center"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500 mr-1.5" />Invested ({investPct.toFixed(0)}%)</span>
                <span className="flex items-center"><span className="w-2.5 h-2.5 rounded-full bg-indigo-500 mr-1.5" />Free ({savedPct.toFixed(0)}%)</span>
              </span>
            </div>

            <div className="w-full h-4 bg-zinc-900 rounded-full overflow-hidden flex p-0.5 border border-zinc-800">
              {spendPct > 0 && (
                <div 
                  className="bg-gradient-to-r from-rose-600 to-rose-500 h-full rounded-l-full transition-all duration-500" 
                  style={{ width: `${spendPct}%` }}
                />
              )}
              {investPct > 0 && (
                <div 
                  className="bg-gradient-to-r from-emerald-600 to-emerald-500 h-full transition-all duration-500" 
                  style={{ width: `${investPct}%` }}
                />
              )}
              {savedPct > 0 && (
                <div 
                  className="bg-gradient-to-r from-indigo-600 to-indigo-500 h-full rounded-r-full transition-all duration-500" 
                  style={{ width: `${savedPct}%` }}
                />
              )}
            </div>
          </div>
        </section>

        {/* Quick action shortcuts */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Link href="/spending?add=true" className="flex items-center space-x-3 bg-zinc-900 hover:bg-zinc-850 border border-zinc-850 p-4 rounded-2xl transition-all duration-200 group">
            <div className="w-10 h-10 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-400 group-hover:scale-110 transition-transform">
              <Plus size={20} />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white leading-none">Add Expense</h4>
              <span className="text-[10px] text-zinc-500 font-semibold mt-1 block">Log transaction</span>
            </div>
          </Link>

          <Link href="/investments?add=true" className="flex items-center space-x-3 bg-zinc-900 hover:bg-zinc-850 border border-zinc-850 p-4 rounded-2xl transition-all duration-200 group">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
              <TrendingUp size={20} />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white leading-none">Add Investment</h4>
              <span className="text-[10px] text-zinc-500 font-semibold mt-1 block">Asset purchase</span>
            </div>
          </Link>

          <Link href="/spending?import=true" className="flex items-center space-x-3 bg-zinc-900 hover:bg-zinc-850 border border-zinc-850 p-4 rounded-2xl transition-all duration-200 group">
            <div className="w-10 h-10 rounded-xl bg-zinc-800 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform">
              <FileSpreadsheet size={18} />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white leading-none">Bank Import</h4>
              <span className="text-[10px] text-zinc-500 font-semibold mt-1 block">Upload bank CSV</span>
            </div>
          </Link>

          <Link href="/ai" className="flex items-center space-x-3 bg-indigo-650 hover:bg-indigo-700 p-4 rounded-2xl transition-all duration-200 group shadow-lg shadow-indigo-600/15">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-white group-hover:scale-110 transition-transform">
              <BrainCircuit size={18} className="animate-pulse" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white leading-none">Gemini Chat</h4>
              <span className="text-[10px] text-indigo-200 font-semibold mt-1 block">Ask financial assistant</span>
            </div>
          </Link>
        </section>

        {/* Dashboard grid (Recent transactions & Investments summary) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Spending Module Summary */}
          <div className="bg-zinc-900 border border-zinc-850 rounded-2xl p-6 flex flex-col space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-lg bg-rose-500/10 flex items-center justify-center text-rose-400">
                  <TrendingDown size={16} />
                </div>
                <div>
                  <h3 className="font-bold text-white">Monthly Spending</h3>
                  <span className="text-[10px] text-zinc-500 font-bold block">CURRENT MONTH TOTAL</span>
                </div>
              </div>
              <Link href="/spending" className="text-xs text-indigo-400 hover:text-indigo-300 font-bold flex items-center space-x-1">
                <span>View All</span>
                <ArrowRight size={12} />
              </Link>
            </div>

            <div className="text-2xl font-black text-white pt-2">
              {formatCurrency(totalSpending)}
            </div>

            {/* Recent log list */}
            <div className="flex-1 divide-y divide-zinc-800/60 pt-2 space-y-3">
              {recentTransactions.length === 0 ? (
                <div className="text-center py-8 text-xs text-zinc-500">
                  No transactions logged this month. Click "Add Expense" to get started!
                </div>
              ) : (
                recentTransactions.map((tx) => {
                  const parentCat = DEFAULT_CATEGORIES[tx.categoryId];
                  const color = parentCat?.color || '#a855f7';
                  
                  return (
                    <div key={tx.id} className="flex items-center justify-between pt-3 first:pt-0">
                      <div className="flex items-center space-x-3">
                        <div 
                          className="w-9 h-9 rounded-xl flex items-center justify-center text-white"
                          style={{ backgroundColor: `${color}15`, color }}
                        >
                          <Wallet size={16} />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-white">{tx.notes || parentCat?.name || 'Expense'}</p>
                          <span className="text-[10px] text-zinc-500 font-medium">{tx.date} • {tx.paymentMethod}</span>
                        </div>
                      </div>
                      <span className="text-xs font-extrabold text-rose-400">-{formatCurrency(tx.amount)}</span>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Investment Module Summary */}
          <div className="bg-zinc-900 border border-zinc-850 rounded-2xl p-6 flex flex-col space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                  <TrendingUp size={16} />
                </div>
                <div>
                  <h3 className="font-bold text-white">Investment Wealth</h3>
                  <span className="text-[10px] text-zinc-500 font-bold block">PORTFOLIO VALUATION</span>
                </div>
              </div>
              <Link href="/investments" className="text-xs text-indigo-400 hover:text-indigo-300 font-bold flex items-center space-x-1">
                <span>View Portfolio</span>
                <ArrowRight size={12} />
              </Link>
            </div>

            <div className="text-2xl font-black text-white pt-2">
              {formatCurrency(netWorth)}
            </div>

            {/* Assets list */}
            <div className="flex-1 divide-y divide-zinc-800/60 pt-2 space-y-3">
              {investments.length === 0 ? (
                <div className="text-center py-8 text-xs text-zinc-500">
                  No investments logged. Click "Add Investment" to log your first asset!
                </div>
              ) : (
                investments.slice(0, 4).map((inv) => {
                  const gain = inv.currentValue - inv.purchasePrice;
                  const gainPct = inv.purchasePrice > 0 ? (gain / inv.purchasePrice) * 100 : 0;
                  const isPositive = gain >= 0;

                  return (
                    <div key={inv.id} className="flex items-center justify-between pt-3 first:pt-0">
                      <div className="flex items-center space-x-3">
                        <div className="w-9 h-9 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                          <ArrowUpRight size={16} />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-white">{inv.name}</p>
                          <span className="text-[10px] text-zinc-500 font-medium">{inv.quantity} units • {inv.assetClass}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-extrabold text-white">{formatCurrency(inv.currentValue * inv.quantity)}</p>
                        <span className={`text-[10px] font-bold ${isPositive ? 'text-emerald-400' : 'text-rose-500'}`}>
                          {isPositive ? '+' : ''}{gainPct.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

        </div>

        {/* Gemini Financial AI Banner Card */}
        <section className="bg-zinc-900 border border-zinc-850 rounded-2xl p-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/5 rounded-full blur-2xl" />
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start space-x-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white flex-shrink-0 shadow-md">
                <BrainCircuit size={20} />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <span>Gemini Financial Copilot</span>
                  <span className="bg-indigo-500/20 text-indigo-400 text-[9px] font-black uppercase px-1.5 py-0.5 rounded-full">ACTIVE</span>
                </h4>
                <p className="text-xs text-zinc-400 max-w-2xl leading-relaxed">
                  "Your current spending rate is {spendPct.toFixed(0)}% of your monthly income. You've transferred {investPct.toFixed(0)}% into asset vehicles. Ask me to draft a custom savings strategy for the remaining {formatCurrency(globalBalance)}!"
                </p>
              </div>
            </div>
            
            <Link 
              href="/ai"
              className="w-full sm:w-auto bg-zinc-800 hover:bg-zinc-700 border border-zinc-750 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center justify-center space-x-1.5 transition-colors"
            >
              <span>Consult Gemini</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </section>

      </main>
    </div>
  );
}
