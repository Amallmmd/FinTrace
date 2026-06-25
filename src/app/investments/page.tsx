'use client';

import React, { useState, useEffect } from 'react';
import { useFinance } from '@/context/FinanceContext';
import { Header } from '@/components/Header';
import { InvestmentModal } from '@/components/investments/InvestmentModal';
import { DEFAULT_ASSET_CLASSES } from '@/constants/categories';
import { 
  Plus, 
  TrendingUp, 
  Trash2, 
  Edit3, 
  Wallet,
  AlertCircle,
  Coins,
  ArrowUpRight,
  TrendingDown
} from 'lucide-react';
import { useSearchParams, useRouter } from 'next/navigation';

function InvestmentsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { 
    investments, 
    deleteInvestment,
    selectedMonth
  } = useFinance();

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editInvId, setEditInvId] = useState<string | null>(null);

  // Trigger modal if query params exist
  useEffect(() => {
    if (searchParams.get('add') === 'true') {
      setIsAddOpen(true);
      router.replace('/investments');
    }
  }, [searchParams]);

  const handleEditClick = (id: string) => {
    setEditInvId(id);
    setIsAddOpen(true);
  };

  const handleCloseModal = () => {
    setIsAddOpen(false);
    setEditInvId(null);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount);
  };

  // Calculations
  const bookValue = investments.reduce((acc, inv) => acc + (inv.purchasePrice * inv.quantity), 0);
  const currentValue = investments.reduce((acc, inv) => acc + (inv.currentValue * inv.quantity), 0);
  const netGrowth = currentValue - bookValue;
  const netGrowthPct = bookValue > 0 ? (netGrowth / bookValue) * 100 : 0;

  // Group investments by Asset Class
  const classBreakdown = DEFAULT_ASSET_CLASSES.map(cls => {
    const assets = investments.filter(inv => inv.assetClass === cls.id);
    const costValue = assets.reduce((acc, inv) => acc + (inv.purchasePrice * inv.quantity), 0);
    const mktValue = assets.reduce((acc, inv) => acc + (inv.currentValue * inv.quantity), 0);
    const share = currentValue > 0 ? (mktValue / currentValue) * 100 : 0;
    
    return {
      ...cls,
      assetsCount: assets.length,
      costValue,
      mktValue,
      share
    };
  }).filter(c => c.assetsCount > 0);

  return (
    <div className="flex-grow bg-zinc-950 min-h-screen">
      <Header />

      <main className="p-4 md:p-8 pb-28 md:pb-8 space-y-6 max-w-7xl mx-auto w-full">
        
        {/* Metric summary Cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-zinc-900 border border-zinc-850 p-6 rounded-2xl flex items-center justify-between">
            <div>
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">TOTAL INVESTED (COST BASIS)</span>
              <h2 className="text-3xl font-black text-white mt-1">{formatCurrency(bookValue)}</h2>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-zinc-800 flex items-center justify-center text-zinc-400">
              <Coins size={22} />
            </div>
          </div>

          <div className="bg-zinc-900 border border-zinc-850 p-6 rounded-2xl flex items-center justify-between">
            <div>
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">CURRENT VALUE</span>
              <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-indigo-400 mt-1">
                {formatCurrency(currentValue)}
              </h2>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
              <Wallet size={22} />
            </div>
          </div>

          <div className="bg-zinc-900 border border-zinc-850 p-6 rounded-2xl flex items-center justify-between">
            <div>
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">PORTFOLIO RETURN</span>
              <div className="flex items-baseline space-x-2 mt-1">
                <h2 className={`text-3xl font-black ${
                  netGrowth >= 0 ? 'text-emerald-400' : 'text-rose-500'
                }`}>
                  {netGrowth >= 0 ? '+' : ''}{formatCurrency(netGrowth)}
                </h2>
                <span className={`text-xs font-black px-2 py-0.5 rounded-full ${
                  netGrowth >= 0 ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-500'
                }`}>
                  {netGrowth >= 0 ? '+' : ''}{netGrowthPct.toFixed(1)}%
                </span>
              </div>
            </div>
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
              netGrowth >= 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-500'
            }`}>
              {netGrowth >= 0 ? <TrendingUp size={24} /> : <TrendingDown size={24} />}
            </div>
          </div>
        </section>

        {/* Allocation breakdown progress lines */}
        {classBreakdown.length > 0 && (
          <section className="bg-zinc-900 border border-zinc-850 p-6 rounded-2xl space-y-4">
            <h3 className="font-bold text-white text-sm">Asset Allocation</h3>
            <div className="w-full h-3 bg-zinc-950 rounded-full overflow-hidden flex border border-zinc-850 p-0.5">
              {classBreakdown.map((item, idx) => (
                <div
                  key={item.id}
                  style={{ width: `${item.share}%`, backgroundColor: item.color }}
                  className={`h-full transition-all duration-300 ${
                    idx === 0 ? 'rounded-l-full' : ''
                  } ${idx === classBreakdown.length - 1 ? 'rounded-r-full' : ''}`}
                  title={`${item.name}: ${item.share.toFixed(1)}%`}
                />
              ))}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-4 pt-2">
              {classBreakdown.map(item => (
                <div key={item.id} className="flex flex-col space-y-0.5">
                  <div className="flex items-center space-x-1.5">
                    <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                    <span className="text-[10px] text-zinc-400 font-bold uppercase truncate">{item.name}</span>
                  </div>
                  <span className="text-xs font-extrabold text-white pl-3.5">
                    {item.share.toFixed(1)}%
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Assets Ledger Section */}
        <section className="bg-zinc-900 border border-zinc-850 rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-zinc-850 flex items-center justify-between flex-wrap gap-4">
            <h3 className="font-bold text-white text-base flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Investment Assets ({investments.length})</span>
            </h3>

            <button
              onClick={() => setIsAddOpen(true)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-4 py-2 rounded-xl text-xs flex items-center justify-center space-x-1 transition-all shadow-md shadow-emerald-600/10"
            >
              <Plus size={16} />
              <span>New Asset Entry</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            {investments.length === 0 ? (
              <div className="p-12 text-center text-zinc-500 text-xs flex flex-col items-center justify-center space-y-2">
                <AlertCircle size={24} className="text-zinc-650" />
                <p>No investments logged yet. Add your first asset to track portfolio returns!</p>
              </div>
            ) : (
              <>
                {/* Desktop View Table */}
                <table className="w-full text-left border-collapse hidden md:table">
                  <thead>
                    <tr className="bg-zinc-950 border-b border-zinc-850 text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
                      <th className="p-4">Asset Detail</th>
                      <th className="p-4">Asset Class</th>
                      <th className="p-4">Quantity</th>
                      <th className="p-4">Book Cost</th>
                      <th className="p-4">Current Value</th>
                      <th className="p-4">Return Ratio</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-850">
                    {investments.map((inv) => {
                      const costVal = inv.purchasePrice * inv.quantity;
                      const marketVal = inv.currentValue * inv.quantity;
                      const gain = marketVal - costVal;
                      const gainPct = costVal > 0 ? (gain / costVal) * 100 : 0;
                      const isPositive = gain >= 0;

                      const clsMeta = DEFAULT_ASSET_CLASSES.find(c => c.id === inv.assetClass);

                      return (
                        <tr key={inv.id} className="hover:bg-zinc-950/40 text-xs transition-colors">
                          <td className="p-4 font-bold text-white">
                            <p className="font-extrabold">{inv.name}</p>
                            <span className="text-[10px] text-zinc-500 font-medium">Purchased {inv.purchaseDate}</span>
                          </td>
                          <td className="p-4">
                            <span 
                              className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase"
                              style={{ 
                                backgroundColor: `${clsMeta?.color || '#a855f7'}15`, 
                                color: clsMeta?.color || '#a855f7' 
                              }}
                            >
                              {inv.assetClass}
                            </span>
                          </td>
                          <td className="p-4 font-semibold text-zinc-300">
                            {inv.quantity}
                          </td>
                          <td className="p-4 font-bold text-zinc-300">
                            <p>{formatCurrency(costVal)}</p>
                            <span className="text-[9px] text-zinc-500 font-medium">₹{inv.purchasePrice.toLocaleString('en-IN')}/unit</span>
                          </td>
                          <td className="p-4 font-black text-white">
                            <p>{formatCurrency(marketVal)}</p>
                            <span className="text-[9px] text-zinc-500 font-medium">₹{inv.currentValue.toLocaleString('en-IN')}/unit</span>
                          </td>
                          <td className="p-4">
                            <span className={`font-black flex items-center space-x-0.5 ${
                              isPositive ? 'text-emerald-400' : 'text-rose-500'
                            }`}>
                              <ArrowUpRight size={12} className={isPositive ? '' : 'rotate-90'} />
                              <span>{isPositive ? '+' : ''}{gainPct.toFixed(1)}%</span>
                            </span>
                          </td>
                          <td className="p-4 text-right">
                            <div className="flex items-center justify-end space-x-1">
                              <button
                                onClick={() => handleEditClick(inv.id)}
                                className="p-2 rounded-lg bg-zinc-950 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors"
                                title="Edit"
                              >
                                <Edit3 size={14} />
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm('Delete this asset entry?')) deleteInvestment(inv.id);
                                }}
                                className="p-2 rounded-lg bg-zinc-950 hover:bg-zinc-800 text-zinc-500 hover:text-rose-400 transition-colors"
                                title="Delete"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>

                {/* Mobile View Cards List */}
                <div className="block md:hidden divide-y divide-zinc-850 bg-zinc-950/20">
                  {investments.map((inv) => {
                    const costVal = inv.purchasePrice * inv.quantity;
                    const marketVal = inv.currentValue * inv.quantity;
                    const gain = marketVal - costVal;
                    const gainPct = costVal > 0 ? (gain / costVal) * 100 : 0;
                    const isPositive = gain >= 0;
                    const clsMeta = DEFAULT_ASSET_CLASSES.find(c => c.id === inv.assetClass);

                    return (
                      <div key={inv.id} className="p-4 space-y-3.5 hover:bg-zinc-900/10 transition-colors">
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="font-extrabold text-white text-sm tracking-tight">{inv.name}</h4>
                            <span className="text-[10px] text-zinc-500 font-medium">Purchased {inv.purchaseDate}</span>
                          </div>
                          <span 
                            className="px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wide"
                            style={{ 
                              backgroundColor: `${clsMeta?.color || '#a855f7'}15`, 
                              color: clsMeta?.color || '#a855f7' 
                            }}
                          >
                            {inv.assetClass}
                          </span>
                        </div>

                        <div className="grid grid-cols-3 gap-2 text-xs border-y border-zinc-900/50 py-3">
                          <div>
                            <span className="text-[9px] text-zinc-500 font-bold block uppercase tracking-wider">QTY</span>
                            <span className="font-bold text-zinc-200">{inv.quantity}</span>
                          </div>
                          <div>
                            <span className="text-[9px] text-zinc-500 font-bold block uppercase tracking-wider">BOOK COST</span>
                            <span className="font-extrabold text-zinc-300">{formatCurrency(costVal)}</span>
                            <span className="text-[9px] text-zinc-500 block mt-0.5">₹{inv.purchasePrice.toLocaleString('en-IN')}/u</span>
                          </div>
                          <div>
                            <span className="text-[9px] text-zinc-500 font-bold block uppercase tracking-wider">MKT VALUE</span>
                            <span className="font-black text-emerald-400">{formatCurrency(marketVal)}</span>
                            <span className="text-[9px] text-zinc-500 block mt-0.5">₹{inv.currentValue.toLocaleString('en-IN')}/u</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-1">
                          <span className={`text-xs font-black flex items-center space-x-0.5 ${
                            isPositive ? 'text-emerald-400' : 'text-rose-500'
                          }`}>
                            <ArrowUpRight size={12} className={isPositive ? '' : 'rotate-90'} />
                            <span>{isPositive ? '+' : ''}{gainPct.toFixed(1)}%</span>
                          </span>

                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => handleEditClick(inv.id)}
                              className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white text-xs font-bold flex items-center space-x-1 transition-all border border-zinc-800"
                            >
                              <Edit3 size={11} />
                              <span>Edit</span>
                            </button>
                            <button
                              onClick={() => {
                                if (confirm('Delete this asset entry?')) deleteInvestment(inv.id);
                              }}
                              className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-500 hover:text-rose-400 text-xs font-bold flex items-center space-x-1 transition-all border border-zinc-800"
                            >
                              <Trash2 size={11} />
                              <span>Delete</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </section>

      </main>

      {/* Input Modal */}
      <InvestmentModal 
        isOpen={isAddOpen} 
        onClose={handleCloseModal} 
        editId={editInvId} 
      />

    </div>
  );
}

import { Suspense } from 'react';

export default function InvestmentsPage() {
  return (
    <Suspense fallback={
      <div className="flex-grow bg-zinc-950 min-h-screen flex items-center justify-center">
        <span className="text-zinc-500 text-sm font-semibold animate-pulse">Loading Investment Portfolio...</span>
      </div>
    }>
      <InvestmentsContent />
    </Suspense>
  );
}
