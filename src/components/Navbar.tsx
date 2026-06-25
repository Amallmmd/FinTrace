'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  LayoutDashboard, 
  ReceiptText, 
  Wallet, 
  LineChart, 
  MessageSquare, 
  Settings 
} from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Overview', href: '/', icon: LayoutDashboard },
  { label: 'Spending', href: '/spending', icon: ReceiptText },
  { label: 'Investments', href: '/investments', icon: Wallet },
  { label: 'Analytics', href: '/analytics', icon: LineChart },
  { label: 'AI Advisor', href: '/ai', icon: MessageSquare },
  { label: 'Settings', href: '/settings', icon: Settings },
];

export const Navbar = () => {
  const pathname = usePathname();

  return (
    <>
      {/* Bottom Nav for Mobile */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-zinc-950/80 backdrop-blur-md border-t border-zinc-800 px-4 py-2 flex items-center justify-around pb-safe">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link 
              key={item.href} 
              href={item.href}
              className="relative flex flex-col items-center justify-center py-1 px-3 text-xs font-medium transition-colors duration-200"
            >
              <div className={`p-1.5 rounded-xl transition-all duration-200 ${
                isActive ? 'text-indigo-400 bg-indigo-500/10' : 'text-zinc-400 hover:text-zinc-200'
              }`}>
                <Icon size={20} className="stroke-[2]" />
              </div>
              <span className={`mt-0.5 scale-90 ${isActive ? 'text-indigo-400 font-semibold' : 'text-zinc-500'}`}>
                {item.label}
              </span>
              
              {isActive && (
                <motion.div 
                  layoutId="bottom-nav-indicator"
                  className="absolute -top-2 w-8 h-1 bg-indigo-500 rounded-full"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Sidebar Nav for Desktop */}
      <aside className="fixed left-0 top-0 bottom-0 z-40 hidden md:flex flex-col w-64 bg-zinc-900 border-r border-zinc-800 py-6 px-4">
        <div className="flex items-center space-x-3 px-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-indigo-500/20">
            F
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight text-white">FinTrace</h1>
            <span className="text-xs text-zinc-500 font-medium">Wealth Ecosystem</span>
          </div>
        </div>

        <div className="flex-1 space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;

            return (
              <Link 
                key={item.href} 
                href={item.href}
                className="relative flex items-center space-x-3 px-4 py-3.5 rounded-xl text-sm font-medium transition-all group duration-200"
              >
                {isActive && (
                  <motion.div 
                    layoutId="sidebar-nav-indicator"
                    className="absolute inset-0 bg-indigo-600/10 rounded-xl border-l-2 border-indigo-500"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                
                <Icon 
                  size={20} 
                  className={`relative z-10 transition-colors ${
                    isActive ? 'text-indigo-400' : 'text-zinc-400 group-hover:text-zinc-200'
                  }`} 
                />
                
                <span className={`relative z-10 transition-colors ${
                  isActive ? 'text-indigo-400 font-semibold' : 'text-zinc-400 group-hover:text-zinc-200'
                }`}>
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>

        <div className="pt-4 border-t border-zinc-800/80 px-2">
          <div className="text-xs text-zinc-600 font-medium text-center">
            v1.0.0 • Production Ready
          </div>
        </div>
      </aside>
    </>
  );
};
