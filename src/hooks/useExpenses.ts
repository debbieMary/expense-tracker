'use client';

import { useCallback } from 'react';
import { Expense, Category, ExpenseFilters } from '@/types/expense';
import { useLocalStorage } from './useLocalStorage';
import { getTodayISO } from '@/utils/date';
import { isInDateRange } from '@/utils/date';

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

const SEED_EXPENSES: Expense[] = [
  {
    id: '1',
    date: '2026-02-01',
    amount: 45.50,
    category: 'Food',
    description: 'Grocery shopping',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '2',
    date: '2026-02-03',
    amount: 28.00,
    category: 'Transportation',
    description: 'Gas station fill-up',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '3',
    date: '2026-02-05',
    amount: 120.00,
    category: 'Bills',
    description: 'Electric bill',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '4',
    date: '2026-02-07',
    amount: 55.00,
    category: 'Entertainment',
    description: 'Netflix + Spotify subscriptions',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '5',
    date: '2026-02-10',
    amount: 89.99,
    category: 'Shopping',
    description: 'New shoes',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '6',
    date: '2026-02-12',
    amount: 32.75,
    category: 'Food',
    description: 'Restaurant dinner',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '7',
    date: '2026-02-14',
    amount: 15.00,
    category: 'Transportation',
    description: 'Uber ride',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '8',
    date: '2026-01-15',
    amount: 200.00,
    category: 'Bills',
    description: 'Internet + phone bill',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '9',
    date: '2026-01-20',
    amount: 67.50,
    category: 'Food',
    description: 'Weekly groceries',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '10',
    date: '2026-01-25',
    amount: 42.00,
    category: 'Entertainment',
    description: 'Movie tickets',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '11',
    date: '2025-12-20',
    amount: 350.00,
    category: 'Shopping',
    description: 'Holiday gifts',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '12',
    date: '2025-12-28',
    amount: 85.00,
    category: 'Food',
    description: 'Holiday dinner',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export function useExpenses() {
  const [expenses, setExpenses, isLoaded] = useLocalStorage<Expense[]>(
    'expenses',
    SEED_EXPENSES
  );

  const addExpense = useCallback(
    (data: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const newExpense: Expense = {
        ...data,
        id: generateId(),
        createdAt: now,
        updatedAt: now,
      };
      setExpenses((prev) => [newExpense, ...prev].sort((a, b) => b.date.localeCompare(a.date)));
    },
    [setExpenses]
  );

  const updateExpense = useCallback(
    (id: string, data: Partial<Omit<Expense, 'id' | 'createdAt'>>) => {
      setExpenses((prev) =>
        prev
          .map((e) =>
            e.id === id ? { ...e, ...data, updatedAt: new Date().toISOString() } : e
          )
          .sort((a, b) => b.date.localeCompare(a.date))
      );
    },
    [setExpenses]
  );

  const deleteExpense = useCallback(
    (id: string) => {
      setExpenses((prev) => prev.filter((e) => e.id !== id));
    },
    [setExpenses]
  );

  const filterExpenses = useCallback(
    (filters: ExpenseFilters): Expense[] => {
      return expenses.filter((expense) => {
        if (filters.category !== 'All' && expense.category !== filters.category) return false;
        if (!isInDateRange(expense.date, filters.startDate, filters.endDate)) return false;
        if (
          filters.search &&
          !expense.description.toLowerCase().includes(filters.search.toLowerCase()) &&
          !expense.category.toLowerCase().includes(filters.search.toLowerCase())
        )
          return false;
        return true;
      });
    },
    [expenses]
  );

  return {
    expenses,
    isLoaded,
    addExpense,
    updateExpense,
    deleteExpense,
    filterExpenses,
  };
}
