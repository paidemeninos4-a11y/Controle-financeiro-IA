
import React, { useState, useEffect, useMemo } from 'react';
import { Transaction, Goal } from './types';
import { STORAGE_KEY, GOALS_STORAGE_KEY } from './constants';
import { formatCurrency } from './utils/formatters';
import { exportTransactionsToCSV, exportTransactionsToPDF } from './utils/export';
import TransactionForm from './components/TransactionForm';
import TransactionList from './components/TransactionList';
import GoalTracker from './components/GoalTracker';
import DashboardCharts from './components/DashboardCharts';
import { GoogleGenAI } from "@google/genai";

const App: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'dash' | 'history'>('dash');
  const [aiInsight, setAiInsight] = useState<string | null>(null);

  useEffect(() => {
    const t = localStorage.getItem(STORAGE_KEY);
    const g = localStorage.getItem(GOALS_STORAGE_KEY);
    if (t) setTransactions(JSON.parse(t));
    if (g) setGoals(JSON.parse(g));
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
    localStorage.setItem(GOALS_STORAGE_KEY, JSON.stringify(goals));
  }, [transactions, goals]);

  const stats = useMemo(() => {
    const inc = transactions.filter(t => t.type === 'INCOME').reduce((s, t) => s + Math.abs(t.amount), 0);
    const exp = transactions.filter(t => t.type === 'EXPENSE').reduce((s, t) => s + Math.abs(t.amount), 0);
    const inv = transactions.filter(t => t.type === 'INVESTMENT').reduce((s, t) => s + Math.abs(t.amount), 0);
    return { inc, exp, inv, bal: inc - exp - inv };
  }, [transactions]);

  const getAiInsight = async () => {
    if (!process.env.API_KEY || transactions.length < 3) return;
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const res = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Resuma em uma frase motivadora de 15 palavras os gastos: ${stats.exp}, ganhos: ${stats.inc} e investimentos: ${stats.inv}.`,
      });
      setAiInsight(res.text);
    } catch (e) {
      console.error("AI Insight error:", e);
    }
  };

  useEffect(() => { 
    if(transactions.length > 0 && transactions.length % 5 === 0) getAiInsight(); 
  }, [transactions.length]);

  return (
    <div className="min-h-screen bg-gray-50/50 pb-20">
      <header className="bg-white border-b px-4 h-16 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white text-xs font-black">MF</span>
          </div>
          <h1 className="font-black text-gray-900 tracking-tighter uppercase text-sm">MyFinance</h1>
        </div>
        <div className="flex bg-gray-100 p-1 rounded-xl">
          <button onClick={() => setActiveTab('dash')} className={`px-4 py-1.5 text-[10px] font-black uppercase rounded-lg transition-all ${activeTab === 'dash' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400'}`}>Dashboard</button>
          <button onClick={() => setActiveTab('history')} className={`px-4 py-1.5 text-[10px] font-black uppercase rounded-lg transition-all ${activeTab === 'history' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400'}`}>Histórico</button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 md:p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        {activeTab === 'dash' ? (
          <>
            {/* HERO SECTION: PATRIMÔNIO LÍQUIDO */}
            <div className="bg-white p-10 md:p-14 rounded-[3rem] shadow-xl shadow-blue-50 border border-blue-50 flex flex-col items-center text-center relative overflow-hidden">
               <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500"></div>
               <span className="text-gray-400 text-[10px] font-black uppercase tracking-[0.4em] mb-4">Seu Patrimônio Líquido</span>
               <h2 className={`text-6xl md:text-7xl font-black tracking-tighter transition-all ${stats.bal >= 0 ? 'text-gray-900' : 'text-rose-600'}`}>
                 {formatCurrency(stats.bal)}
               </h2>
               <div className="mt-6 px-5 py-2 bg-gray-50 rounded-2xl border border-gray-100 flex items-center space-x-2">
                 <div className={`w-2 h-2 rounded-full ${stats.bal >= 0 ? 'bg-emerald-500' : 'bg-rose-500'}`}></div>
                 <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Saldo Real Atualizado</span>
               </div>
            </div>

            {/* SECONDARY STATS */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white p-5 rounded-[2rem] border border-gray-100 flex items-center space-x-4">
                <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center font-bold">↑</div>
                <div><p className="text-[9px] font-black text-gray-400 uppercase">Ganhos</p><p className="text-lg font-bold text-gray-900">{formatCurrency(stats.inc)}</p></div>
              </div>
              <div className="bg-white p-5 rounded-[2rem] border border-gray-100 flex items-center space-x-4">
                <div className="w-10 h-10 bg-rose-50 text-rose-600 rounded-xl flex items-center justify-center font-bold">↓</div>
                <div><p className="text-[9px] font-black text-gray-400 uppercase">Gastos</p><p className="text-lg font-bold text-gray-900">{formatCurrency(stats.exp)}</p></div>
              </div>
              <div className="bg-white p-5 rounded-[2rem] border border-gray-100 flex items-center space-x-4">
                <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center font-bold">◈</div>
                <div><p className="text-[9px] font-black text-gray-400 uppercase">Investido</p><p className="text-lg font-bold text-gray-900">{formatCurrency(stats.inv)}</p></div>
              </div>
            </div>

            {aiInsight && (
              <div className="bg-gray-900 p-6 rounded-[2rem] text-white flex items-center space-x-4 shadow-2xl">
                <span className="text-3xl">✨</span>
                <p className="text-xs font-medium italic">"{aiInsight}"</p>
              </div>
            )}

            <DashboardCharts transactions={transactions} />
            <GoalTracker goals={goals} onAddGoal={(g) => setGoals([...goals, {...g, id: crypto.randomUUID()}])} onUpdateGoal={()=>{}} onDeleteGoal={(id) => setGoals(goals.filter(g => g.id !== id))} />
            
            <div className="pt-4">
              <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2 mb-4">Atividade Recente</h3>
              <TransactionList transactions={transactions.slice(0, 5)} onEdit={()=>{}} onDelete={(id) => setTransactions(transactions.filter(t => t.id !== id))} />
            </div>
          </>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm">
              <div>
                <h2 className="text-xl font-black text-gray-900 uppercase tracking-tight">Extrato</h2>
                <p className="text-xs text-gray-400 font-bold">Gerencie todos os seus lançamentos</p>
              </div>
              <div className="flex items-center space-x-2">
                <button 
                  onClick={() => exportTransactionsToCSV(transactions)}
                  className="flex-1 sm:flex-none px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-[10px] font-black uppercase text-gray-600 hover:bg-gray-100 transition-all flex items-center justify-center space-x-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                  <span>CSV</span>
                </button>
                <button 
                  onClick={() => exportTransactionsToPDF(transactions)}
                  className="flex-1 sm:flex-none px-4 py-2 bg-blue-600 rounded-xl text-[10px] font-black uppercase text-white hover:bg-blue-700 shadow-lg shadow-blue-100 transition-all flex items-center justify-center space-x-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"></path></svg>
                  <span>PDF</span>
                </button>
              </div>
            </div>
            <TransactionList transactions={transactions} onEdit={()=>{}} onDelete={(id) => setTransactions(transactions.filter(t => t.id !== id))} />
          </div>
        )}
      </main>

      <button onClick={() => setIsFormOpen(true)} className="fixed bottom-6 right-6 w-16 h-16 bg-gray-900 text-white rounded-2xl shadow-2xl flex items-center justify-center hover:scale-110 active:scale-90 transition-all z-50">
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4"></path></svg>
      </button>

      <TransactionForm isOpen={isFormOpen} onClose={() => setIsFormOpen(false)} onSave={(t) => setTransactions([ {...t, id: t.id || crypto.randomUUID()} as Transaction, ...transactions ])} />
    </div>
  );
};

export default App;
