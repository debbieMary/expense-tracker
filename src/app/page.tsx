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
import CloudExportDrawer from '@/components/CloudExport/CloudExportDrawer';

const ACCENT = '#C9849A';

export default function DashboardPage() {
  const { expenses, isLoaded, addExpense } = useExpenses();
  const { toasts, addToast, removeToast }  = useToast();
  const [addOpen, setAddOpen]       = useState(false);
  const [cloudOpen, setCloudOpen]   = useState(false);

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
          <button onClick={() => setCloudOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold border transition-all hover:opacity-80 shadow-sm"
            style={{ borderColor: ACCENT, color: ACCENT }}>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
            </svg>
            Cloud Export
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

      <CloudExportDrawer isOpen={cloudOpen} onClose={() => setCloudOpen(false)} expenses={expenses} />

      <Modal isOpen={addOpen} onClose={() => setAddOpen(false)} title="Add New Expense">
        <ExpenseForm
          onSubmit={(d) => { addExpense(d); setAddOpen(false); addToast('Expense added!', 'success'); }}
          onCancel={() => setAddOpen(false)} />
      </Modal>
    </>
  );
}
