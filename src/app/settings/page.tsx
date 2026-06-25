'use client';

import React, { useState, useEffect } from 'react';
import { useFinance } from '@/context/FinanceContext';
import { Header } from '@/components/Header';
import { 
  Settings as SettingsIcon, 
  Trash2, 
  ShieldAlert, 
  Database,
  CheckCircle,
  BrainCircuit,
  User,
  Plus,
  UserCheck,
  UserMinus
} from 'lucide-react';
import confetti from 'canvas-confetti';

const CURRENCIES = [
  { code: 'INR', name: 'Indian Rupee (₹)' },
  { code: 'USD', name: 'US Dollar ($)' },
  { code: 'EUR', name: 'Euro (€)' },
  { code: 'GBP', name: 'British Pound (£)' },
  { code: 'JPY', name: 'Japanese Yen (¥)' },
  { code: 'CAD', name: 'Canadian Dollar (C$)' },
  { code: 'AUD', name: 'Australian Dollar (A$)' }
];

export default function SettingsPage() {
  const { 
    monthlyIncome, 
    updateMonthlyIncome, 
    isDemoMode,
    signInWithGoogle,
    logout,
    user,
    geminiApiKey,
    geminiModel,
    updateGeminiConfig,
    
    // Multi-profiles
    activeProfile,
    profiles,
    createProfile,
    switchProfile,
    deleteProfile
  } = useFinance();

  const [income, setIncome] = useState(monthlyIncome.toString());
  const [currency, setCurrency] = useState('INR');
  const [name, setName] = useState(user?.displayName || 'Demo User');
  
  // Custom API configurations
  const [apiKeyInput, setApiKeyInput] = useState(geminiApiKey);
  const [modelInput, setModelInput] = useState(geminiModel);

  // Profile creation
  const [newProfileName, setNewProfileName] = useState('');

  useEffect(() => {
    setIncome(monthlyIncome.toString());
    setName(user?.displayName || 'Demo User');
    setApiKeyInput(geminiApiKey);
    setModelInput(geminiModel);
  }, [monthlyIncome, user, geminiApiKey, geminiModel]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(income);
    if (!isNaN(parsed) && parsed >= 0) {
      await updateMonthlyIncome(parsed);
      await updateGeminiConfig(apiKeyInput, modelInput);
      
      if (isDemoMode) {
        localStorage.setItem('demo_currency', currency);
      }

      // Celebratory pop!
      confetti({
        particleCount: 80,
        spread: 50,
        origin: { y: 0.8 }
      });
      alert('Settings updated successfully!');
    }
  };

  const handleCreateProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProfileName.trim()) return;
    createProfile(newProfileName);
    setNewProfileName('');
    confetti({
      particleCount: 60,
      spread: 40,
      origin: { y: 0.7 }
    });
  };

  const handleResetData = () => {
    if (confirm('CAUTION: This will delete all transactions and investments stored in local storage for this profile. Proceed?')) {
      localStorage.removeItem(`fintrace_profile_${activeProfile}_transactions`);
      localStorage.removeItem(`fintrace_profile_${activeProfile}_investments`);
      localStorage.removeItem(`fintrace_profile_${activeProfile}_income`);
      localStorage.removeItem(`fintrace_profile_${activeProfile}_categories`);
      alert('Data wiped. Refreshing...');
      window.location.reload();
    }
  };

  return (
    <div className="flex-grow bg-zinc-950 min-h-screen">
      <Header />

      <main className="p-4 md:p-8 pb-28 md:pb-8 space-y-6 max-w-3xl mx-auto w-full">
        
        <section className="bg-zinc-900 border border-zinc-850 p-4 rounded-2xl flex items-center justify-between">
          <h2 className="font-extrabold text-white text-base flex items-center space-x-2">
            <SettingsIcon size={18} className="text-indigo-400" />
            <span>FinTrace settings</span>
          </h2>
          <span className="text-xs text-zinc-500 font-bold uppercase tracking-wider">Configure ecosystem</span>
        </section>

        {/* 1. Multi-User Accounts Manager (Offline Mode only) */}
        {isDemoMode && (
          <section className="bg-zinc-900 border border-zinc-850 rounded-2xl p-6 space-y-4">
            <h3 className="font-bold text-white text-sm flex items-center space-x-2">
              <User size={16} className="text-indigo-400" />
              <span>User Profiles manager (Local Accounts)</span>
            </h3>
            
            <p className="text-xs text-zinc-400 leading-relaxed">
              Create a custom username to log your separate expenses and investments. Switching profiles automatically swaps the ledger and income rules.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Switch User dropdown */}
              <div className="bg-zinc-950 p-4 border border-zinc-850 rounded-xl space-y-2">
                <label className="block text-[10px] text-zinc-500 font-bold uppercase">Active User Account</label>
                <div className="flex items-center space-x-2">
                  <UserCheck size={16} className="text-indigo-400 flex-shrink-0" />
                  <select
                    value={activeProfile}
                    onChange={(e) => switchProfile(e.target.value)}
                    className="flex-1 bg-transparent text-sm font-bold text-white focus:outline-none"
                  >
                    {profiles.map(p => (
                      <option key={p} value={p} className="bg-zinc-900 text-white font-semibold">{p}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Add Custom User form */}
              <form onSubmit={handleCreateProfileSubmit} className="bg-zinc-950 p-4 border border-zinc-850 rounded-xl space-y-2 flex flex-col justify-between">
                <label className="block text-[10px] text-zinc-500 font-bold uppercase">Create Custom Username</label>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    placeholder="e.g. Amall"
                    value={newProfileName}
                    onChange={(e) => setNewProfileName(e.target.value)}
                    className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    maxLength={15}
                    required
                  />
                  <button
                    type="submit"
                    className="bg-indigo-600 hover:bg-indigo-700 text-white p-2 rounded-lg transition-colors flex items-center justify-center flex-shrink-0"
                    title="Add User"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </form>
            </div>

            {/* List other user accounts */}
            {profiles.length > 1 && (
              <div className="pt-2">
                <span className="block text-[10px] text-zinc-500 font-bold uppercase mb-2">Registered local profiles</span>
                <div className="space-y-2 max-h-32 overflow-y-auto pr-1">
                  {profiles.map(p => (
                    <div key={p} className="flex items-center justify-between bg-zinc-950/40 px-3 py-2 border border-zinc-850/60 rounded-xl text-xs">
                      <span className={`font-semibold ${activeProfile === p ? 'text-indigo-400 font-black' : 'text-zinc-400'}`}>
                        {p} {activeProfile === p && '(Active)'}
                      </span>
                      {p !== 'Demo User' && (
                        <button
                          onClick={() => {
                            if (confirm(`Delete profile "${p}" and all its transaction data permanently?`)) {
                              deleteProfile(p);
                            }
                          }}
                          className="p-1 text-zinc-500 hover:text-rose-400 transition-colors"
                          title="Delete Profile"
                        >
                          <UserMinus size={14} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Configurations Form */}
        <section className="bg-zinc-900 border border-zinc-850 rounded-2xl p-6">
          <form onSubmit={handleSave} className="space-y-6">
            
            {/* Display Name */}
            <div>
              <label className="block text-xs font-bold text-zinc-400 mb-2 uppercase tracking-wider">Profile Display Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={!isDemoMode}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
                placeholder="Your Name"
              />
              {!isDemoMode && <span className="text-[10px] text-zinc-500 mt-1 block">Name is synced with your Google/Firebase Auth account.</span>}
            </div>

            {/* Monthly Income */}
            <div>
              <label className="block text-xs font-bold text-zinc-400 mb-2 uppercase tracking-wider">Default Monthly Income (₹)</label>
              <input
                type="number"
                value={income}
                onChange={(e) => setIncome(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500"
                placeholder="50000.00"
                step="0.01"
                min="0"
                required
              />
            </div>

            {/* Currency Select */}
            <div>
              <label className="block text-xs font-bold text-zinc-400 mb-2 uppercase tracking-wider">System Currency</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500"
              >
                {CURRENCIES.map(curr => (
                  <option key={curr.code} value={curr.code}>{curr.name}</option>
                ))}
              </select>
            </div>

            {/* AI Advisor Configuration */}
            <div className="border-t border-zinc-850 pt-6 space-y-4">
              <h3 className="font-bold text-white text-sm flex items-center space-x-2">
                <BrainCircuit size={16} className="text-indigo-400" />
                <span>AI Advisor Custom Credentials</span>
              </h3>

              {/* Gemini API Key */}
              <div>
                <label className="block text-xs font-bold text-zinc-400 mb-2 uppercase tracking-wider">Custom Gemini API Key</label>
                <input
                  type="password"
                  value={apiKeyInput}
                  onChange={(e) => setApiKeyInput(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500 font-mono"
                  placeholder={geminiApiKey ? "••••••••••••••••••••••••" : "Enter personal Google Gemini API Key"}
                />
                <span className="text-[10px] text-zinc-500 mt-1.5 block leading-relaxed">
                  Provide your own Google AI Studio API key to bypass local server mock responses and query real LLM models directly. Stored securely on your device.
                </span>
              </div>

              {/* Model selection */}
              <div>
                <label className="block text-xs font-bold text-zinc-400 mb-2 uppercase tracking-wider">Select Gemini Model</label>
                <select
                  value={modelInput}
                  onChange={(e) => setModelInput(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="gemini-1.5-flash">Gemini 1.5 Flash (Recommended - Ultra Fast)</option>
                  <option value="gemini-1.5-pro">Gemini 1.5 Pro (High Reasoning - Slower)</option>
                  <option value="gemini-2.0-flash-exp">Gemini 2.0 Flash Exp (Experimental Next-Gen)</option>
                  <option value="gemini-2.5-flash">Gemini 2.5 Flash (Production Next-Gen)</option>
                  <option value="gemini-2.5-pro">Gemini 2.5 Pro (State-of-the-Art Pro)</option>
                </select>
              </div>
            </div>

            {/* Save Button */}
            <div className="pt-2">
              <button
                type="submit"
                className="w-full sm:w-auto bg-indigo-650 hover:bg-indigo-700 text-white font-black px-6 py-3.5 rounded-xl text-sm transition-all shadow-md shadow-indigo-600/10 flex items-center justify-center space-x-1.5"
              >
                <CheckCircle size={16} />
                <span>Save Configurations</span>
              </button>
            </div>

          </form>
        </section>

        {/* Database & Cloud Connection Status */}
        <section className="bg-zinc-900 border border-zinc-850 rounded-2xl p-6 space-y-4">
          <h3 className="font-bold text-white text-sm flex items-center space-x-2">
            <Database size={16} className="text-indigo-400" />
            <span>Database Sync & Authentication</span>
          </h3>

          <div className="bg-zinc-950 p-4 border border-zinc-850 rounded-xl">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">CONNECTION STATUS</span>
                <p className="text-xs font-bold text-white">
                  {isDemoMode ? 'Offline Demo Mode (Local Storage)' : 'Online Cloud Connected'}
                </p>
              </div>
              <span className={`w-3 h-3 rounded-full ${isDemoMode ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'}`} />
            </div>
            
            <p className="text-[11px] text-zinc-400 mt-3 leading-relaxed">
              {isDemoMode 
                ? 'Your data is being saved securely to your browser\'s local storage. This data will not survive clear-cache actions. To back up your data to a secure database, log in with Firebase.'
                : `Connected as ${user?.email}. All transactions and investments are synced across your devices automatically.`}
            </p>
          </div>

          <div>
            {isDemoMode ? (
              <button
                onClick={signInWithGoogle}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold py-3 rounded-xl text-xs transition-all shadow-md"
              >
                Log In & Connect Firebase
              </button>
            ) : (
              <button
                onClick={logout}
                className="w-full bg-zinc-850 hover:bg-zinc-800 text-zinc-300 font-extrabold py-3 rounded-xl text-xs transition-colors"
              >
                Disconnect & Log Out
              </button>
            )}
          </div>
        </section>

        {/* Safety Actions (Wipe Data) */}
        <section className="bg-zinc-900 border border-zinc-850 rounded-2xl p-6 space-y-4">
          <h3 className="font-bold text-rose-400 text-sm flex items-center space-x-2">
            <ShieldAlert size={16} />
            <span>Danger Zone</span>
          </h3>
          <p className="text-xs text-zinc-400">Perform irreversible actions on your local demo account ledger.</p>
          
          <button
            onClick={handleResetData}
            className="bg-zinc-950 hover:bg-rose-500/10 border border-zinc-850 hover:border-rose-500/20 text-zinc-400 hover:text-rose-400 font-extrabold px-4 py-2.5 rounded-xl text-xs flex items-center space-x-1.5 transition-colors"
          >
            <Trash2 size={14} />
            <span>Clear Local Storage Ledger Data</span>
          </button>
        </section>

      </main>
    </div>
  );
}
