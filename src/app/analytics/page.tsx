'use client';

import React, { useState, useEffect } from 'react';
import { useFinance } from '@/context/FinanceContext';
import { Header } from '@/components/Header';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  LineChart as RechartLineChart, 
  Line, 
  CartesianGrid 
} from 'recharts';
import { 
  PieChart as PieIcon, 
  BarChart3, 
  TrendingUp, 
  Sliders, 
  AlertCircle 
} from 'lucide-react';

export default function AnalyticsPage() {
  const { 
    transactions, 
    investments, 
    selectedMonth, 
    monthlyIncome, 
    customCategories 
  } = useFinance();

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  // ----------------------------------------------------
  // 1. DATA PREP: Donut Chart (Spending by Category)
  // ----------------------------------------------------
  const currentMonthTransactions = transactions.filter(t => t.date.startsWith(selectedMonth));
  
  const categorySpendingMap: Record<string, number> = {};
  currentMonthTransactions.forEach(t => {
    categorySpendingMap[t.categoryId] = (categorySpendingMap[t.categoryId] || 0) + t.amount;
  });

  const donutData = Object.keys(categorySpendingMap).map(catId => {
    const cat = customCategories[catId];
    return {
      name: cat?.name || catId,
      value: categorySpendingMap[catId],
      color: cat?.color || '#a855f7'
    };
  }).sort((a, b) => b.value - a.value);

  // ----------------------------------------------------
  // 2. DATA PREP: Stacked Bar Chart (Income vs Spending vs Investments, Last 6 Months)
  // ----------------------------------------------------
  const getMonthsRange = () => {
    const range = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const val = d.toISOString().substring(0, 7); // "YYYY-MM"
      const label = d.toLocaleDateString('default', { month: 'short' });
      range.push({ val, label });
    }
    return range;
  };

  const monthsRange = getMonthsRange();

  const stackedBarData = monthsRange.map(m => {
    const txsInMonth = transactions.filter(t => t.date.startsWith(m.val));
    const invsInMonth = investments.filter(i => i.purchaseDate.startsWith(m.val));

    const spending = txsInMonth.reduce((acc, t) => acc + t.amount, 0);
    const portfolioTransfers = invsInMonth.reduce((acc, i) => acc + (i.purchasePrice * i.quantity), 0);

    return {
      name: m.label,
      Income: monthlyIncome,
      Spending: spending,
      Investments: portfolioTransfers,
    };
  });

  // ----------------------------------------------------
  // 3. DATA PREP: Top 5 Highest Spending Categories (Bar Chart)
  // ----------------------------------------------------
  const topCategoriesData = donutData.slice(0, 5);

  // ----------------------------------------------------
  // 4. DATA PREP: Running Balance / Net Worth Trend (Line Chart)
  // ----------------------------------------------------
  // Let's plot the daily running balance for the selectedMonth
  const getDaysInMonthData = () => {
    if (!selectedMonth) return [];
    const [year, month] = selectedMonth.split('-').map(Number);
    const daysCount = new Date(year, month, 0).getDate();
    
    const data = [];
    let runningSpend = 0;
    let runningInvest = 0;

    for (let day = 1; day <= daysCount; day++) {
      const dayStr = day < 10 ? `0${day}` : `${day}`;
      const fullDate = `${selectedMonth}-${dayStr}`;

      // Sum spending up to this day
      const daySpend = currentMonthTransactions
        .filter(t => t.date === fullDate)
        .reduce((acc, t) => acc + t.amount, 0);

      // Sum investments up to this day
      const dayInvest = investments
        .filter(i => i.purchaseDate === fullDate)
        .reduce((acc, i) => acc + (i.purchasePrice * i.quantity), 0);

      runningSpend += daySpend;
      runningInvest += dayInvest;
      const runningBal = monthlyIncome - (runningSpend + runningInvest);

      data.push({
        day: `Day ${day}`,
        Balance: runningBal,
        Spending: runningSpend,
        Investments: runningInvest
      });
    }
    return data;
  };

  const lineChartData = getDaysInMonthData();

  if (!mounted) {
    return (
      <div className="flex-grow bg-zinc-950 min-h-screen flex items-center justify-center">
        <span className="text-zinc-500 text-sm font-semibold animate-pulse">Loading dashboards...</span>
      </div>
    );
  }

  return (
    <div className="flex-grow bg-zinc-950 min-h-screen pb-6">
      <Header />

      <main className="p-4 md:p-8 pb-28 md:pb-8 space-y-6 max-w-7xl mx-auto w-full">
        
        <section className="bg-zinc-900 border border-zinc-850 p-4 rounded-2xl flex items-center justify-between">
          <h2 className="font-extrabold text-white text-base flex items-center space-x-2">
            <Sliders size={18} className="text-indigo-400" />
            <span>Interactive Analytics Dashboard</span>
          </h2>
          <span className="text-xs text-zinc-500 font-bold uppercase tracking-wider hidden sm:inline-block">Real-time statistics</span>
        </section>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Donut Chart: Spending by Category */}
          <div className="bg-zinc-900 border border-zinc-850 rounded-2xl p-6 flex flex-col h-[400px]">
            <h3 className="font-bold text-white text-sm flex items-center space-x-2 mb-4">
              <PieIcon size={16} className="text-indigo-400" />
              <span>Spending Category Split</span>
            </h3>
            
            {donutData.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-zinc-500 text-xs">
                <AlertCircle size={24} className="text-zinc-650 mb-2" />
                <span>No spending transactions recorded for this month.</span>
              </div>
            ) : (
              <div className="flex-1 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="w-full sm:w-1/2 h-full min-h-[200px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={donutData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={85}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {donutData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        formatter={(value: any) => [formatCurrency(Number(value || 0)), 'Spent']}
                        contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '12px' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                
                {/* Legend list */}
                <div className="w-full sm:w-1/2 max-h-[220px] overflow-y-auto pr-1 space-y-2">
                  {donutData.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs">
                      <div className="flex items-center space-x-2">
                        <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                        <span className="text-zinc-400 font-bold truncate max-w-[100px]">{item.name}</span>
                      </div>
                      <span className="text-zinc-200 font-black">{formatCurrency(item.value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Stacked Bar Chart: Income vs Spending vs Investments */}
          <div className="bg-zinc-900 border border-zinc-850 rounded-2xl p-6 flex flex-col h-[400px]">
            <h3 className="font-bold text-white text-sm flex items-center space-x-2 mb-4">
              <BarChart3 size={16} className="text-indigo-400" />
              <span>Income vs. Outflows (6-Month Summary)</span>
            </h3>

            <div className="flex-1 min-h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stackedBarData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                  <XAxis dataKey="name" stroke="#71717a" fontSize={10} tickLine={false} />
                  <YAxis stroke="#71717a" fontSize={10} tickLine={false} tickFormatter={(v) => `$${v}`} />
                  <Tooltip 
                    formatter={(value: any) => [formatCurrency(Number(value || 0))]}
                    contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '12px' }}
                  />
                  <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '10px', fontWeight: 'bold' }} />
                  <Bar dataKey="Income" fill="#6366f1" radius={[4, 4, 0, 0]} maxBarSize={20} />
                  <Bar dataKey="Spending" fill="#ef4444" radius={[4, 4, 0, 0]} maxBarSize={20} />
                  <Bar dataKey="Investments" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={20} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Line Chart: Daily Running Balance Trend */}
          <div className="bg-zinc-900 border border-zinc-850 rounded-2xl p-6 flex flex-col h-[400px] lg:col-span-2">
            <h3 className="font-bold text-white text-sm flex items-center space-x-2 mb-4">
              <TrendingUp size={16} className="text-indigo-400" />
              <span>Running Global Balance (Daily Trend)</span>
            </h3>

            <div className="flex-1 min-h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <RechartLineChart data={lineChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                  <XAxis dataKey="day" stroke="#71717a" fontSize={10} tickLine={false} />
                  <YAxis stroke="#71717a" fontSize={10} tickLine={false} tickFormatter={(v) => `$${v}`} />
                  <Tooltip 
                    formatter={(value: any) => [formatCurrency(Number(value || 0))]}
                    contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '12px' }}
                  />
                  <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '10px', fontWeight: 'bold' }} />
                  <Line type="monotone" dataKey="Balance" stroke="#6366f1" strokeWidth={3} dot={false} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="Spending" stroke="#ef4444" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="Investments" stroke="#10b981" strokeWidth={2} dot={false} />
                </RechartLineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Bar Chart: Top 5 Highest Spending Categories */}
          <div className="bg-zinc-900 border border-zinc-850 rounded-2xl p-6 flex flex-col h-[350px] lg:col-span-2">
            <h3 className="font-bold text-white text-sm flex items-center space-x-2 mb-4">
              <BarChart3 size={16} className="text-indigo-400" />
              <span>Top 5 Highest Outflow Categories</span>
            </h3>

            {topCategoriesData.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-zinc-500 text-xs">
                <AlertCircle size={24} className="text-zinc-650 mb-2" />
                <span>No category balances found this month.</span>
              </div>
            ) : (
              <div className="flex-1 min-h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={topCategoriesData} layout="vertical" margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" horizontal={false} />
                    <XAxis type="number" stroke="#71717a" fontSize={10} tickLine={false} tickFormatter={(v) => `$${v}`} />
                    <YAxis dataKey="name" type="category" stroke="#71717a" fontSize={10} tickLine={false} width={80} />
                    <Tooltip 
                      formatter={(value: any) => [formatCurrency(Number(value || 0))]}
                      contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '12px' }}
                    />
                    <Bar dataKey="value" fill="#6366f1" radius={[0, 4, 4, 0]} maxBarSize={20}>
                      {topCategoriesData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

        </div>

      </main>
    </div>
  );
}
