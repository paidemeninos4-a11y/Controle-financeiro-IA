
import React, { useState } from 'react';
import { Goal } from '../types';
import { formatCurrency } from '../utils/formatters';
import { GOAL_ICONS, GOAL_COLORS } from '../constants';

interface GoalTrackerProps {
  goals: Goal[];
  onAddGoal: (goal: Omit<Goal, 'id'>) => void;
  onUpdateGoal: (goal: Goal) => void;
  onDeleteGoal: (id: string) => void;
}

const GoalTracker: React.FC<GoalTrackerProps> = ({ goals, onAddGoal, onUpdateGoal, onDeleteGoal }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [current, setCurrent] = useState('');
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderValue, setReminderValue] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddGoal({
      name,
      targetAmount: parseFloat(target),
      currentAmount: parseFloat(current) || 0,
      icon: GOAL_ICONS[0],
      color: GOAL_COLORS[0],
      reminderEnabled,
      reminderValue: reminderEnabled ? reminderValue : undefined,
    });
    setIsAdding(false);
    setName(''); setTarget(''); setCurrent(''); setReminderValue('');
  };

  return (
    <section className="space-y-6">
      <div className="flex justify-between items-center px-2">
        <h3 className="text-sm font-black text-gray-800 uppercase tracking-widest">Metas de Longo Prazo</h3>
        <button onClick={() => setIsAdding(true)} className="text-blue-600 text-xs font-black uppercase">Adicionar</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {goals.map(goal => (
          <div key={goal.id} className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm group">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-xl">{goal.icon}</div>
                <div>
                  <h4 className="font-bold text-gray-800">{goal.name}</h4>
                  <p className="text-[10px] text-gray-400 font-bold">Faltam {formatCurrency(goal.targetAmount - goal.currentAmount)}</p>
                </div>
              </div>
              <button onClick={() => onDeleteGoal(goal.id)} className="text-gray-300 hover:text-rose-500 opacity-0 group-hover:opacity-100">✕</button>
            </div>
            <div className="h-2 w-full bg-gray-50 rounded-full overflow-hidden">
              <div className="h-full bg-blue-500 transition-all duration-1000" style={{ width: `${(goal.currentAmount/goal.targetAmount)*100}%` }}></div>
            </div>
          </div>
        ))}
      </div>

      {isAdding && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl animate-in zoom-in">
            <h3 className="text-xl font-black text-gray-900 mb-6 uppercase">Nova Meta</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input required value={name} onChange={e => setName(e.target.value)} className="w-full px-5 py-4 bg-gray-50 rounded-2xl text-gray-900 font-bold outline-none" placeholder="Nome da Meta" />
              <input required type="number" value={target} onChange={e => setTarget(e.target.value)} className="w-full px-5 py-4 bg-gray-50 rounded-2xl text-gray-900 font-bold outline-none" placeholder="Valor Alvo" />
              <input type="number" value={current} onChange={e => setCurrent(e.target.value)} className="w-full px-5 py-4 bg-gray-50 rounded-2xl text-gray-900 font-bold outline-none" placeholder="Já Tenho" />
              <div className="flex space-x-2 pt-4">
                <button type="button" onClick={() => setIsAdding(false)} className="flex-1 py-4 text-gray-400 font-bold">Cancelar</button>
                <button type="submit" className="flex-1 py-4 bg-blue-600 text-white font-black rounded-2xl">CRIAR</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};

export default GoalTracker;
