'use client';

import { Expense } from '@/types/expense';
import { formatCurrency } from '@/utils/currency';
import { getCurrentMonthTotal, getTopCategory, getAverageExpense } from '@/utils/analytics';
import { format } from 'date-fns';

// Palette: rosa claro / blush
// #fce8ee = fondo icono (rosa muy claro)
// #C9849A = texto acento (rosa medio, legible)
// #fff7f9 = fondo card alternativo

function TotalIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
        d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
    </svg>
  );
}
function MonthIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  );
}
function TagIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
        d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A2 2 0 013 12V7a4 4 0 014-4z" />
    </svg>
  );
}
function AvgIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
        d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
  );
}

function Card({ title, value, subtitle, icon }: {
  title: string; value: string; subtitle: string; icon: React.ReactNode;
}) {
  return (
    <div style={{ background: '#fff', border: '1px solid #fce8ee' }}
      className="rounded-2xl p-5 shadow-sm flex items-start gap-4">
      {/* ícono: fondo rosa muy claro, texto rosa medio */}
      <div style={{ background: '#fce8ee', color: '#C9849A' }}
        className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0">
        {icon}
      </div>
      <div className="min-w-0">
        <p style={{ color: '#D4A0B0' }} className="text-xs font-semibold uppercase tracking-wider">{title}</p>
        <p className="text-2xl font-bold mt-0.5 tabular-nums text-gray-800">{value}</p>
        <p style={{ color: '#E0B8C4' }} className="text-xs mt-0.5 truncate">{subtitle}</p>
      </div>
    </div>
  );
}

export default function SummaryCards({ expenses }: { expenses: Expense[] }) {
  const total      = expenses.reduce((sum, e) => sum + e.amount, 0);
  const monthTotal = getCurrentMonthTotal(expenses);
  const topCat     = getTopCategory(expenses);
  const avg        = getAverageExpense(expenses);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <Card title="Total Spending"            value={formatCurrency(total)}                        subtitle={`${expenses.length} transactions`}   icon={<TotalIcon />} />
      <Card title={format(new Date(),'MMMM yyyy')} value={formatCurrency(monthTotal)}             subtitle="This month"                          icon={<MonthIcon />} />
      <Card title="Top Category"              value={topCat ?? '—'}                               subtitle={topCat ? 'Highest spend' : 'No data'} icon={<TagIcon />}   />
      <Card title="Avg. per Expense"          value={avg > 0 ? formatCurrency(avg) : '$0.00'}    subtitle="Average amount"                       icon={<AvgIcon />}   />
    </div>
  );
}
