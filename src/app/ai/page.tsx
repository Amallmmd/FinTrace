'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useFinance } from '@/context/FinanceContext';
import { Header } from '@/components/Header';
import { 
  Send, 
  BrainCircuit, 
  User as UserIcon, 
  Bot, 
  Trash2,
  Sparkles,
  ArrowRight,
  TrendingUp,
  AlertTriangle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const QUICK_PROMPTS = [
  "Where did I overspend this month?",
  "Suggest a budget cut to save ₹5000",
  "Is my investment allocation healthy?",
  "Summarize my recent transactions"
];

export default function AiAdvisorPage() {
  const { 
    transactions, 
    investments, 
    monthlyIncome, 
    totalSpending, 
    totalInvestments, 
    globalBalance,
    selectedMonth,
    customCategories,
    geminiApiKey,
    geminiModel
  } = useFinance();

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Set initial welcome message
  useEffect(() => {
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content: `Hello! I am your **Apex AI Financial Advisor** powered by Google Gemini. \n\nI have loaded your financial records for **${selectedMonth}**.\n\nAsk me questions like:\n*   *"Where did I spend my money this month?"*\n*   *"Suggest specific budget cuts to save $150"* \n*   *"How is my investment portfolio looking?"*\n\nHow can I help you optimize your wealth today?`,
        timestamp: new Date()
      }
    ]);
  }, [selectedMonth]);

  // Scroll to bottom on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (text: string) => {
    if (!text.trim()) return;

    const userMsg: Message = {
      id: Math.random().toString(36).substr(2, 9),
      role: 'user',
      content: text,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      // Gather context
      const currentMonthTransactions = transactions.filter(t => t.date.startsWith(selectedMonth));
      
      const contextData = {
        monthlyIncome,
        totalSpending,
        totalInvestments,
        globalBalance,
        transactions: currentMonthTransactions.map(t => ({
          date: t.date,
          amount: t.amount,
          categoryName: customCategories[t.categoryId]?.name || t.categoryId,
          subcategoryName: t.subcategoryId,
          notes: t.notes,
          paymentMethod: t.paymentMethod
        })),
        investments: investments.map(i => ({
          name: i.name,
          assetClass: i.assetClass,
          quantity: i.quantity,
          purchasePrice: i.purchasePrice,
          currentValue: i.currentValue
        }))
      };

      // Call API
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMsg].map(m => ({
            role: m.role,
            content: m.content
          })),
          context: contextData,
          userGeminiKey: geminiApiKey,
          userGeminiModel: geminiModel
        })
      });

      const data = await res.json();
      
      if (data.error) {
        throw new Error(data.error);
      }

      const assistantMsg: Message = {
        id: Math.random().toString(36).substr(2, 9),
        role: 'assistant',
        content: data.text,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMsg]);

    } catch (error: any) {
      console.error(error);
      setMessages(prev => [...prev, {
        id: 'error_' + Date.now(),
        role: 'assistant',
        content: `Sorry, I encountered an issue: *${error.message || 'Server error'}*. Please try again.`,
        timestamp: new Date()
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleClearHistory = () => {
    if (confirm('Clear chat history?')) {
      setMessages([
        {
          id: 'welcome',
          role: 'assistant',
          content: `Chat history cleared. I'm ready for new questions. Ask me anything about your current budget or investments!`,
          timestamp: new Date()
        }
      ]);
    }
  };

  // Basic Markdown parser for formatting text inside chat bubbles
  const renderFormattedText = (text: string) => {
    return text.split('\n').map((line, idx) => {
      let content = line;
      
      // Check for bullet points
      const isBullet = content.startsWith('* ') || content.startsWith('- ');
      if (isBullet) {
        content = content.substring(2);
      }

      // Parse Bold text: **text**
      const boldRegex = /\*\*(.*?)\*\*/g;
      const parts = [];
      let lastIndex = 0;
      let match;

      while ((match = boldRegex.exec(content)) !== null) {
        if (match.index > lastIndex) {
          parts.push(content.substring(lastIndex, match.index));
        }
        parts.push(<strong key={match.index} className="text-white font-extrabold">{match[1]}</strong>);
        lastIndex = boldRegex.lastIndex;
      }
      
      if (lastIndex < content.length) {
        parts.push(content.substring(lastIndex));
      }

      // Render paragraph or bullet
      if (isBullet) {
        return (
          <li key={idx} className="list-disc ml-5 mb-1.5 text-zinc-300">
            {parts.length > 0 ? parts : content}
          </li>
        );
      }
      
      return (
        <p key={idx} className="mb-2 last:mb-0 leading-relaxed text-zinc-300">
          {parts.length > 0 ? parts : content}
        </p>
      );
    });
  };

  return (
    <div className="flex-1 flex flex-col h-[calc(100dvh-3.5rem)] md:h-screen bg-zinc-950 overflow-hidden">
      <Header />

      {/* Main chat layout */}
      <main className="flex-1 flex flex-col max-w-4xl mx-auto w-full p-4 overflow-hidden relative">
        
        {/* Chat top header with clear button */}
        <div className="flex items-center justify-between border-b border-zinc-850 pb-3 mb-3 flex-shrink-0">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400">
              <BrainCircuit size={16} />
            </div>
            <div>
              <h3 className="font-extrabold text-white text-sm">Gemini Financial Advisor</h3>
              <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider">Contextual Chatbot</span>
            </div>
          </div>

          <button
            onClick={handleClearHistory}
            className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-850 hover:border-zinc-800 text-zinc-500 hover:text-rose-400 transition-colors"
            title="Clear Chat"
          >
            <Trash2 size={14} />
          </button>
        </div>

        {/* Chat messages viewport */}
        <div className="flex-grow overflow-y-auto pr-1 space-y-4 mb-4">
          <AnimatePresence initial={false}>
            {messages.map((msg) => {
              const isAi = msg.role === 'assistant';
              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={`flex ${isAi ? 'justify-start' : 'justify-end'}`}
                >
                  <div className={`flex items-start space-x-2.5 max-w-[85%] ${isAi ? 'flex-row' : 'flex-row-reverse space-x-reverse'}`}>
                    {/* Icon avatar */}
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                      isAi ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-500/10' : 'bg-zinc-800 text-zinc-300'
                    }`}>
                      {isAi ? <Bot size={16} /> : <UserIcon size={14} />}
                    </div>

                    {/* Chat Bubble */}
                    <div className={`p-4 rounded-2xl text-xs ${
                      isAi 
                        ? 'bg-zinc-900/60 border border-zinc-850/80 rounded-tl-none' 
                        : 'bg-indigo-600/90 text-white rounded-tr-none'
                    }`}>
                      {isAi ? (
                        <div className="prose prose-invert max-w-none">
                          {renderFormattedText(msg.content)}
                        </div>
                      ) : (
                        <p className="leading-relaxed font-semibold">{msg.content}</p>
                      )}
                      
                      <span className="text-[8px] text-zinc-500 font-medium mt-2 block text-right">
                        {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}

            {/* AI thinking state */}
            {loading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex justify-start"
              >
                <div className="flex items-start space-x-2.5">
                  <div className="w-8 h-8 rounded-lg bg-indigo-600/15 text-indigo-400 border border-indigo-500/10 flex items-center justify-center flex-shrink-0">
                    <Bot size={16} className="animate-spin" />
                  </div>
                  <div className="bg-zinc-900 border border-zinc-850 rounded-2xl rounded-tl-none px-4 py-3 text-xs text-zinc-400 flex items-center space-x-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div ref={chatEndRef} />
        </div>

        {/* Quick prompt cards layout */}
        {messages.length === 1 && !loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-4 flex-shrink-0">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                onClick={() => handleSend(prompt)}
                className="bg-zinc-900 hover:bg-zinc-850 border border-zinc-850 hover:border-zinc-800 text-left p-3 rounded-xl text-[11px] font-bold text-zinc-400 hover:text-white flex items-center justify-between group transition-all"
              >
                <span>{prompt}</span>
                <ArrowRight size={12} className="opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all text-indigo-400" />
              </button>
            ))}
          </div>
        )}

        {/* Input panel */}
        <form 
          onSubmit={(e) => {
            e.preventDefault();
            handleSend(input);
          }}
          className="flex items-center space-x-2 border-t border-zinc-850 pt-3 pb-4 flex-shrink-0"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
            className="flex-1 bg-zinc-900 border border-zinc-805 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-indigo-500 transition-colors disabled:opacity-50"
            placeholder="Type your financial question..."
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="p-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-all shadow-md shadow-indigo-600/10 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Send size={14} />
          </button>
        </form>

      </main>
    </div>
  );
}
