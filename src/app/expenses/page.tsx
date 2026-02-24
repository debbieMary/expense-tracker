'use client';

import { useExpenses } from '@/hooks/useExpenses';
import ExpenseList from '@/components/Expenses/ExpenseList';
import { ToastContainer } from '@/components/UI/Toast';
import { useToast } from '@/hooks/useToast';
import { Expense } from '@/types/expense';

export default function ExpensesPage() {
  const { expenses, isLoaded, addExpense, updateExpense, deleteExpense } = useExpenses();
  const { toasts, addToast, removeToast } = useToast();

  function handleAdd(data: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>) {
    addExpense(data);
    addToast('Expense added successfully!', 'success');
  }

  function handleUpdate(id: string, data: Partial<Omit<Expense, 'id' | 'createdAt'>>) {
    updateExpense(id, data);
    addToast('Expense updated!', 'success');
  }

  function handleDelete(id: string) {
    deleteExpense(id);
    addToast('Expense deleted.', 'info');
  }

  return (
    <>
      <ToastContainer toasts={toasts} onRemove={removeToast} />
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Expenses</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage, filter, and export all your expenses
          </p>
        </div>
        <ExpenseList
          expenses={expenses}
          onAdd={handleAdd}
          onUpdate={handleUpdate}
          onDelete={handleDelete}
          isLoaded={isLoaded}
        />
      </div>
    </>
  );
}
