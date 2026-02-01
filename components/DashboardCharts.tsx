
import React, { useMemo, useState, useRef, useEffect } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';
import { Transaction } from '../types';
import { CATEGORIES } from '../constants';
import { formatCurrency, getRelativeDateString } from '../utils/formatters';

interface DashboardChartsProps {
  transactions: Transaction[];
}

interface SelectionDetail {
  type: 'category' | 'date';
  label: string;
  value: string;
}

const DashboardCharts: React.FC<DashboardChartsProps> = ({ transactions }) => {
  const [selection, setSelection] = useState<SelectionDetail | null>(null);
  const detailsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selection && detailsRef.current) {
      detailsRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [selection]);

  const expensePieData = useMemo(() => {
    const expenses = transactions.filter(t => t.type === 'EXPENSE');
    const grouped = expenses.reduce((acc, curr) => {
      acc[curr.category] = (acc[curr.category] || 0) + Math.abs(curr.amount);
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(grouped).map(([name, value]) => ({
      name,
      value: value as number,
      color: CATEGORIES.find(c => c.name === name)?.color || '#ccc'
    })).sort((a, b) => b.value - a.value);
  }, [transactions]);

  const investmentPieData = useMemo(() => {
    const investments = transactions.filter(t => t.type === 'INVESTMENT');
    const grouped = investments.reduce((acc, curr) => {
      acc[curr.category] = (acc[curr.category] || 0) + Math.abs(curr.amount);
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(grouped).map(([name, value]) => ({
      name,
      value: value as number,
      color: CATEGORIES.find(c => c.name === name)?.color || '#6366f1'
    })).sort((a, b) => b.value - a.value);
  }, [transactions]);

  const barData = useMemo(() => {
    const last30Days = Array.from({ length: 30 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toISOString().split('T')[0];
    }).reverse();

    return last30Days.map(date => {
      const dayTransactions = transactions.filter(t => t.date.startsWith(date));
      const income = dayTransactions.filter(t => t.type === 'INCOME').reduce((s, t) => s + t.amount, 0);
      const expense = dayTransactions.filter(t => t.type === 'EXPENSE').reduce((s, t) => s + Math.abs(t.amount), 0);
      const investment = dayTransactions.filter(t => t.type === 'INVESTMENT').reduce((s, t) => s + Math.abs(t.amount), 0);
      return {
        fullDate: date,
        date: date.split('-').slice(2).join('/'),
        receitas: income,
        despesas: expense,
        investimentos: investment
      };
    }).filter(d => d.receitas > 0 || d.despesas > 0 || d.investimentos > 0);
  }, [transactions]);

  const filteredDetails = useMemo(() => {
    if (!selection) return [];
    if (selection.type === 'category') {
      return transactions.filter(t => t.category === selection.value);
    } else {
      return transactions.filter(t => t.date.startsWith(selection.value));
    }
  }, [transactions, selection]);

  const selectionSummary = useMemo(() => {
    if (!filteredDetails.length) return null;
    const total = filteredDetails.reduce((acc, t) => acc + Math.abs(t.amount), 0);
    return {
      total,
      count: filteredDetails.length
    };
  }, [filteredDetails]);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className={`bg-white p-6 rounded-[2.5rem] shadow-sm border transition-all ${selection?.type === 'category' && expensePieData.some(d => d.name === selection.value) ? 'border-rose-200 ring-2 ring-rose-50' : 'border-gray-100'}`}>
          <h3 className="text-sm font-black text-gray-800 mb-4 uppercase tracking-widest flex items-center justify-between">
            Gastos
            <span className="w-2 h-2 rounded-full bg-rose-500"></span>
          </h3>
          <div className="h-[240px] w-full">
            {expensePieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expensePieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={8}
                    dataKey="value"
                    stroke="none"
                    onClick={(data) => setSelection({ type: 'category', label: `Categoria: ${data.name}`, value: data.name })}
                  >
                    {expensePieData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={entry.color} 
                        className="hover:opacity-80 cursor-pointer outline-none"
                        stroke={selection?.value === entry.name ? '#fff' : 'none'}
                        strokeWidth={4}
                        opacity={selection && selection.value !== entry.name ? 0.4 : 1}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => formatCurrency(value)} contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-[10px] text-gray-300 font-bold uppercase tracking-tighter italic">Nenhum gasto</div>
            )}
          </div>
        </div>

        <div className={`bg-white p-6 rounded-[2.5rem] shadow-sm border transition-all ${selection?.type === 'category' && investmentPieData.some(d => d.name === selection.value) ? 'border-indigo-200 ring-2 ring-indigo-50' : 'border-gray-100'}`}>
          <h3 className="text-sm font-black text-gray-800 mb-4 uppercase tracking-widest flex items-center justify-between">
            Investimentos
            <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
          </h3>
          <div className="h-[240px] w-full">
            {investmentPieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={investmentPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={8}
                    dataKey="value"
                    stroke="none"
                    onClick={(data) => setSelection({ type: 'category', label: `Investimento: ${data.name}`, value: data.name })}
                  >
                    {investmentPieData.map((entry, index) => (
                      <Cell 
                        key={`cell-inv-${index}`} 
                        fill={entry.color} 
                        className="hover:opacity-80 cursor-pointer outline-none"
                        stroke={selection?.value === entry.name ? '#fff' : 'none'}
                        strokeWidth={4}
                        opacity={selection && selection.value !== entry.name ? 0.4 : 1}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => formatCurrency(value)} contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-[10px] text-gray-300 font-bold uppercase tracking-tighter italic">Nenhum investimento</div>
            )}
          </div>
        </div>

        <div className={`bg-white p-6 rounded-[2.5rem] shadow-sm border transition-all ${selection?.type === 'date' ? 'border-blue-200 ring-2 ring-blue-50' : 'border-gray-100'} lg:col-span-1`}>
          <h3 className="text-sm font-black text-gray-800 mb-4 uppercase tracking-widest flex items-center justify-between">
            Histórico 30D
            <span className="w-2 h-2 rounded-full bg-blue-500"></span>
          </h3>
          <div className="h-[240px] w-full">
            {barData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} onClick={(e) => e && e.activePayload && setSelection({ type: 'date', label: `Data: ${getRelativeDateString(e.activePayload[0].payload.fullDate)}`, value: e.activePayload[0].payload.fullDate })}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: '#cbd5e1', fontWeight: 'bold' }} />
                  <Tooltip cursor={{ fill: '#f8fafc' }} formatter={(value: number) => formatCurrency(value)} contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                  <Bar dataKey="receitas" stackId="a">
                    {barData.map((entry, index) => (
                      <Cell key={`cell-rec-${index}`} fill={selection?.value === entry.fullDate ? '#059669' : '#10b981'} radius={[4, 4, 0, 0]} opacity={selection && selection.value !== entry.fullDate ? 0.3 : 1} />
                    ))}
                  </Bar>
                  <Bar dataKey="despesas" stackId="a">
                    {barData.map((entry, index) => (
                      <Cell key={`cell-exp-${index}`} fill={selection?.value === entry.fullDate ? '#e11d48' : '#f43f5e'} radius={[4, 4, 0, 0]} opacity={selection && selection.value !== entry.fullDate ? 0.3 : 1} />
                    ))}
                  </Bar>
                  <Bar dataKey="investimentos" stackId="a">
                    {barData.map((entry, index) => (
                      <Cell key={`cell-inv-${index}`} fill={selection?.value === entry.fullDate ? '#4f46e5' : '#6366f1'} radius={[4, 4, 0, 0]} opacity={selection && selection.value !== entry.fullDate ? 0.3 : 1} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-[10px] text-gray-300 font-bold uppercase tracking-tighter italic">Sem dados históricos</div>
            )}
          </div>
        </div>
      </div>

      {selection && (
        <div ref={detailsRef} className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-blue-50 animate-in slide-in-from-bottom-4 duration-500">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div className="flex items-center">
              <span className="w-3 h-8 bg-blue-600 rounded-full mr-4 shadow-lg shadow-blue-100"></span>
              <div>
                <h4 className="font-black text-gray-800 text-lg uppercase tracking-widest">
                  {selection.label}
                </h4>
                {selectionSummary && (
                  <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mt-1">
                    {selectionSummary.count} transações • Total: {formatCurrency(selectionSummary.total)}
                  </p>
                )}
              </div>
            </div>
            <button onClick={() => setSelection(null)} className="self-end md:self-auto px-4 py-2 bg-gray-50 hover:bg-gray-100 rounded-xl text-[10px] font-black uppercase text-gray-400 transition-colors flex items-center space-x-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              <span>Limpar Filtro</span>
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[400px] overflow-y-auto custom-scrollbar pr-2">
            {filteredDetails.length > 0 ? filteredDetails.map(t => (
              <div key={t.id} className="flex justify-between items-center p-4 bg-gray-50/50 rounded-2xl border border-gray-100 hover:border-blue-100 transition-colors">
                <div className="flex items-center space-x-3">
                  <span className="text-xl bg-white w-10 h-10 rounded-xl flex items-center justify-center shadow-sm">
                    {CATEGORIES.find(c => c.name === t.category)?.icon || '📦'}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-gray-800 truncate max-w-[150px] md:max-w-none">{t.description || t.category}</p>
                    <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest">{getRelativeDateString(t.date)} • {t.category}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`font-black text-sm block ${t.type === 'INCOME' ? 'text-emerald-500' : t.type === 'INVESTMENT' ? 'text-indigo-500' : 'text-rose-500'}`}>
                    {t.type === 'INCOME' ? '+' : ''}{formatCurrency(t.amount)}
                  </span>
                </div>
              </div>
            )) : (
              <p className="col-span-full text-center py-10 text-gray-400 font-bold italic">Nenhuma transação encontrada para este filtro.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardCharts;
