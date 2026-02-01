
import React from 'react';
import { Transaction } from '../types';
import { CATEGORIES } from '../constants';
import { formatCurrency, getRelativeDateString } from '../utils/formatters';

interface TransactionListProps {
  transactions: Transaction[];
  onEdit: (t: Transaction) => void;
  onDelete: (id: string) => void;
}

const TransactionList: React.FC<TransactionListProps> = ({ transactions, onEdit, onDelete }) => {
  if (transactions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white rounded-[2.5rem] border-2 border-dashed border-gray-100">
        <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center text-4xl mb-4 opacity-50">💸</div>
        <p className="font-bold text-gray-400">Nenhum registro por aqui ainda.</p>
        <p className="text-xs text-gray-300">Que tal começar lançando uma despesa ou investimento?</p>
      </div>
    );
  }

  const groups: { [date: string]: Transaction[] } = {};
  transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).forEach(t => {
    const dateKey = t.date.split('T')[0];
    if (!groups[dateKey]) groups[dateKey] = [];
    groups[dateKey].push(t);
  });

  return (
    <div className="space-y-8">
      {Object.entries(groups).map(([date, items]) => (
        <div key={date} className="space-y-3">
          <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-2">
            {getRelativeDateString(date)}
          </h3>
          <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 divide-y divide-gray-50 overflow-hidden">
            {items.map(t => {
              const catInfo = CATEGORIES.find(c => c.name === t.category);
              const isInv = t.type === 'INVESTMENT';
              const isInc = t.type === 'INCOME';

              return (
                <div key={t.id} className="group flex items-center justify-between p-5 hover:bg-gray-50 transition-all">
                  <div className="flex items-center space-x-4">
                    <div 
                      className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl shadow-sm transition-transform group-hover:scale-110" 
                      style={{ backgroundColor: `${catInfo?.color}15`, color: catInfo?.color }}
                    >
                      {catInfo?.icon || '📦'}
                    </div>
                    <div>
                      <p className="font-bold text-gray-800 text-sm">{t.description || t.category}</p>
                      <div className="flex items-center space-x-2">
                         <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{t.category}</span>
                         {isInv && (
                           <span className="bg-indigo-50 text-indigo-500 text-[8px] px-1.5 py-0.5 rounded font-black uppercase">Ativo</span>
                         )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-5">
                    <span className={`font-black text-base ${isInc ? 'text-emerald-500' : isInv ? 'text-indigo-500' : 'text-rose-500'}`}>
                      {isInc ? '+' : ''}{formatCurrency(t.amount)}
                    </span>
                    <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => onEdit(t)} className="p-2 text-blue-500 hover:bg-blue-50 rounded-xl transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
                      </button>
                      <button onClick={() => onDelete(t.id)} className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

export default TransactionList;
