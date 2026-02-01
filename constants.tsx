
import { Category } from './types';

export const CATEGORIES: Category[] = [
  { id: '1', name: 'Alimentação', icon: '🍔', color: '#f87171', type: 'EXPENSE' },
  { id: '2', name: 'Transporte', icon: '🚗', color: '#fb923c', type: 'EXPENSE' },
  { id: '3', name: 'Lazer', icon: '🎮', color: '#facc15', type: 'EXPENSE' },
  { id: '4', name: 'Saúde', icon: '🏥', color: '#4ade80', type: 'EXPENSE' },
  { id: '5', name: 'Moradia', icon: '🏠', color: '#60a5fa', type: 'EXPENSE' },
  { id: '6', name: 'Educação', icon: '📚', color: '#818cf8', type: 'EXPENSE' },
  { id: '7', name: 'Outros', icon: '📦', color: '#94a3b8', type: 'EXPENSE' },
  { id: '8', name: 'Salário', icon: '💰', color: '#10b981', type: 'INCOME' },
  { id: '9', name: 'Extra', icon: '✨', color: '#34d399', type: 'INCOME' },
  { id: '10', name: 'Vendas', icon: '🏷️', color: '#059669', type: 'INCOME' },
  { id: '11', name: 'Renda Fixa', icon: '🛡️', color: '#6366f1', type: 'INVESTMENT' },
  { id: '12', name: 'Ações', icon: '📊', color: '#8b5cf6', type: 'INVESTMENT' },
  { id: '13', name: 'Cripto', icon: '₿', color: '#f59e0b', type: 'INVESTMENT' },
  { id: '14', name: 'FIIs', icon: '🏢', color: '#ec4899', type: 'INVESTMENT' },
  { id: '15', name: 'Reserva', icon: '🏦', color: '#06b6d4', type: 'INVESTMENT' },
];

export const STORAGE_KEY = 'finance_flow_transactions_v3';
export const GOALS_STORAGE_KEY = 'finance_flow_goals_v3';

export const GOAL_ICONS = ['✈️', '🏠', '🚗', '💻', '🎮', '🎓', '💍', '🏖️', '💰'];
export const GOAL_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
