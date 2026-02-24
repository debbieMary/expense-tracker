'use client';

import { useState } from 'react';
import { useExpenses } from '@/hooks/useExpenses';
import SummaryCards from '@/components/Dashboard/SummaryCards';
import SpendingChart from '@/components/Dashboard/SpendingChart';
import CategoryBreakdown from '@/components/Dashboard/CategoryBreakdown';
import RecentExpenses from '@/components/Dashboard/RecentExpenses';
import Modal from '@/components/UI/Modal';
import ExpenseForm from '@/components/Expenses/ExpenseForm';
import { ToastContainer } from '@/components/UI/Toast';
import { useToast } from '@/hooks/useToast';
import ExportModal from '@/components/Export/ExportModal';

const ACCENT = '#C9849A';

export default function DashboardPage() {
  const { expenses, isLoaded, addExpense } = useExpenses();
  const { toasts, addToast, removeToast }  = useToast();
  const [addOpen, setAddOpen]       = useState(false);
  const [exportOpen, setExportOpen] = useState(false);

  if (!isLoaded) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-10 h-10 border-4 border-t-transparent rounded-full animate-spin"
        style={{ borderColor: `${ACCENT} transparent transparent transparent` }} />
    </div>
  );

  return (
    <>
      <ToastContainer toasts={toasts} onRemove={removeToast} />

      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
            <p style={{ color: '#D4A0B0' }} className="text-sm mt-1">Track and analyze your spending</p>
          </div>
          <button onClick={() => setExportOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold border transition-all hover:opacity-80 shadow-sm"
            style={{ borderColor: ACCENT, color: ACCENT }}>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Export Data
          </button>
          <button onClick={() => setAddOpen(true)}
            style={{ background: ACCENT }}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold hover:opacity-90 transition-opacity shadow-sm">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Expense
          </button>
        </div>

        <SummaryCards expenses={expenses} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2"><SpendingChart expenses={expenses} /></div>
          <CategoryBreakdown expenses={expenses} />
        </div>

        <RecentExpenses expenses={expenses} />
      </div>

      <ExportModal isOpen={exportOpen} onClose={() => setExportOpen(false)} expenses={expenses} />

      <Modal isOpen={addOpen} onClose={() => setAddOpen(false)} title="Add New Expense">
        <ExpenseForm
          onSubmit={(d) => { addExpense(d); setAddOpen(false); addToast('Expense added!', 'success'); }}
          onCancel={() => setAddOpen(false)} />
      </Modal>
    </>
  );
}
