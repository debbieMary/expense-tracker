'use client';

import { useState, useMemo } from 'react';
import { Expense, ExpenseFilters } from '@/types/expense';
import { formatCurrency } from '@/utils/currency';
import ExpenseItem from './ExpenseItem';
import ExpenseFiltersPanel from './ExpenseFilters';
import Modal from '@/components/UI/Modal';
import ConfirmDialog from '@/components/UI/ConfirmDialog';
import ExpenseForm from './ExpenseForm';
import { exportToCSV } from '@/utils/export';

const DEFAULT_FILTERS: ExpenseFilters = { startDate: '', endDate: '', category: 'All', search: '' };
const PAGE_SIZE = 15;
const ACCENT = '#C9849A';
const BORDER = '#fce8ee';

export default function ExpenseList({ expenses, onAdd, onUpdate, onDelete, isLoaded }: {
  expenses:  Expense[];
  onAdd:     (d: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdate:  (id: string, d: Partial<Omit<Expense, 'id' | 'createdAt'>>) => void;
  onDelete:  (id: string) => void;
  isLoaded:  boolean;
}) {
  const [filters,      setFilters]      = useState<ExpenseFilters>(DEFAULT_FILTERS);
  const [page,         setPage]         = useState(1);
  const [addOpen,      setAddOpen]      = useState(false);
  const [editExpense,  setEditExpense]  = useState<Expense | null>(null);
  const [delExpense,   setDelExpense]   = useState<Expense | null>(null);

  const filtered = useMemo(() => expenses.filter((e) => {
    if (filters.category !== 'All' && e.category !== filters.category) return false;
    if (filters.startDate && e.date < filters.startDate) return false;
    if (filters.endDate   && e.date > filters.endDate)   return false;
    if (filters.search &&
      !e.description.toLowerCase().includes(filters.search.toLowerCase()) &&
      !e.category.toLowerCase().includes(filters.search.toLowerCase())) return false;
    return true;
  }), [expenses, filters]);

  const totalPages    = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated     = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const filteredTotal = filtered.reduce((s, e) => s + e.amount, 0);

  function changeFilters(f: ExpenseFilters) { setFilters(f); setPage(1); }

  if (!isLoaded) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-4 border-t-transparent rounded-full animate-spin" style={{ borderColor: `${ACCENT} transparent transparent transparent` }} />
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-800">All Expenses</h2>
          <p className="text-sm mt-0.5" style={{ color: '#D4A0B0' }}>
            {filtered.length} expense{filtered.length !== 1 ? 's' : ''} ·{' '}
            <span className="font-semibold text-gray-700">{formatCurrency(filteredTotal)}</span>
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => exportToCSV(filtered)} disabled={filtered.length === 0}
            style={{ border: `1px solid ${BORDER}`, color: ACCENT }}
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold hover:bg-pink-50 disabled:opacity-40 transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Export CSV
          </button>
          <button onClick={() => setAddOpen(true)}
            style={{ background: ACCENT }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold hover:opacity-90 transition-opacity">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Expense
          </button>
        </div>
      </div>

      <ExpenseFiltersPanel filters={filters} onFiltersChange={changeFilters} onClear={() => changeFilters(DEFAULT_FILTERS)} />

      {paginated.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="text-4xl mb-3" style={{ color: BORDER }}>
            <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <h3 className="text-base font-semibold text-gray-600 mb-1">No expenses found</h3>
          <p style={{ color: '#D4A0B0' }} className="text-sm">
            {expenses.length === 0 ? 'Add your first expense to get started' : 'Try adjusting your filters'}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {paginated.map((e) => (
            <ExpenseItem key={e.id} expense={e} onEdit={setEditExpense} onDelete={setDelExpense} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <p style={{ color: '#D4A0B0' }} className="text-sm">Page {page} of {totalPages}</p>
          <div className="flex gap-1">
            {['← Prev', 'Next →'].map((label, i) => (
              <button key={label}
                onClick={() => setPage((p) => i === 0 ? Math.max(1, p - 1) : Math.min(totalPages, p + 1))}
                disabled={i === 0 ? page === 1 : page === totalPages}
                style={{ border: `1px solid ${BORDER}`, color: ACCENT }}
                className="px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-pink-50 disabled:opacity-40 transition-colors">
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      <Modal isOpen={addOpen} onClose={() => setAddOpen(false)} title="Add New Expense">
        <ExpenseForm onSubmit={(d) => { onAdd(d); setAddOpen(false); }} onCancel={() => setAddOpen(false)} />
      </Modal>

      <Modal isOpen={!!editExpense} onClose={() => setEditExpense(null)} title="Edit Expense">
        {editExpense && (
          <ExpenseForm initialData={editExpense}
            onSubmit={(d) => { onUpdate(editExpense.id, d); setEditExpense(null); }}
            onCancel={() => setEditExpense(null)} />
        )}
      </Modal>

      <ConfirmDialog isOpen={!!delExpense} onClose={() => setDelExpense(null)}
        onConfirm={() => { if (delExpense) { onDelete(delExpense.id); setDelExpense(null); } }}
        title="Delete Expense"
        message={`Delete "${delExpense?.description}"? This cannot be undone.`}
        confirmLabel="Delete" variant="danger" />
    </div>
  );
}
