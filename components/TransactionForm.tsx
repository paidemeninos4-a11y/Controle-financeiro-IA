
import React, { useState, useEffect } from 'react';
import { Transaction, TransactionType } from '../types';
import { CATEGORIES } from '../constants';

interface TransactionFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (transaction: Omit<Transaction, 'id'> & { id?: string }) => void;
  editingTransaction?: Transaction | null;
}

const TransactionForm: React.FC<TransactionFormProps> = ({ isOpen, onClose, onSave, editingTransaction }) => {
  const [type, setType] = useState<TransactionType>('EXPENSE');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (editingTransaction) {
      setType(editingTransaction.type);
      setAmount(Math.abs(editingTransaction.amount).toString());
      setCategory(editingTransaction.category);
      setDate(editingTransaction.date.split('T')[0]);
      setDescription(editingTransaction.description);
    } else {
      resetForm('EXPENSE');
    }
  }, [editingTransaction, isOpen]);

  const resetForm = (newType: TransactionType) => {
    setType(newType);
    setAmount('');
    const firstCat = CATEGORIES.find(c => c.type === newType)?.name || '';
    setCategory(firstCat);
    setDate(new Date().toISOString().split('T')[0]);
    setDescription('');
  };

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !category) return;
    onSave({
      id: editingTransaction?.id,
      type,
      amount: parseFloat(amount) * (type === 'INCOME' ? 1 : -1),
      category,
      date: new Date(date).toISOString(),
      description
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl animate-in zoom-in duration-200">
        <div className="p-8 border-b flex justify-between items-center bg-gray-50/50">
          <h2 className="text-xl font-bold text-gray-800">
            {editingTransaction ? 'Editar Lançamento' : 'Novo Lançamento'}
          </h2>
          <button onClick={onClose} className="p-2 text-gray-400">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="flex p-1 bg-gray-100 rounded-2xl">
            {(['INCOME', 'EXPENSE', 'INVESTMENT'] as TransactionType[]).map(t => (
              <button key={t} type="button" onClick={() => setType(t)} className={`flex-1 py-2 text-xs font-black rounded-xl transition-all ${type === t ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-400'}`}>
                {t === 'INCOME' ? 'Receita' : t === 'EXPENSE' ? 'Despesa' : 'Investir'}
              </button>
            ))}
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Valor</label>
              <div className="relative group">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold">R$</span>
                <input required type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full pl-12 pr-4 py-4 bg-gray-50 rounded-2xl text-gray-900 font-black text-xl outline-none focus:ring-2 focus:ring-blue-500" placeholder="0,00" />
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Categoria</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full px-5 py-4 bg-gray-50 rounded-2xl text-gray-900 font-bold outline-none focus:ring-2 focus:ring-blue-500">
                {CATEGORIES.filter(c => c.type === type).map(cat => (
                  <option key={cat.id} value={cat.name}>{cat.icon} {cat.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Data</label>
              <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className="w-full px-5 py-4 bg-gray-50 rounded-2xl text-gray-900 font-bold outline-none" />
            </div>
            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Descrição</label>
              <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-5 py-4 bg-gray-50 rounded-2xl text-gray-900 font-bold outline-none" placeholder="O que é isso?" />
            </div>
          </div>
          <button type="submit" className="w-full py-4 bg-gray-900 text-white font-black rounded-2xl shadow-xl hover:scale-[1.02] active:scale-95 transition-all">
            {editingTransaction ? 'ATUALIZAR' : 'CONCLUIR'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default TransactionForm;
