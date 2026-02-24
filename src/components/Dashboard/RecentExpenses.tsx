'use client';

import Link from 'next/link';
import { Expense, CATEGORY_COLORS } from '@/types/expense';
import { formatCurrency } from '@/utils/currency';
import { formatDisplayDate } from '@/utils/date';
import CategoryIcon from '@/components/UI/CategoryIcon';

export default function RecentExpenses({ expenses }: { expenses: Expense[] }) {
  const recent = expenses.slice(0, 5);

  return (
    <div style={{ background: '#fff', border: '1px solid #fce8ee' }} className="rounded-2xl shadow-sm p-5">
      <div className="flex items-center justify-between mb-5">
        <h3 style={{ color: '#D4A0B0' }} className="text-xs font-semibold uppercase tracking-wider">
          Recent Transactions
        </h3>
        <Link href="/expenses" style={{ color: '#C9849A' }}
          className="text-xs font-semibold uppercase tracking-wide hover:opacity-70 transition-opacity">
          View all
        </Link>
      </div>

      {recent.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10">
          <svg className="w-10 h-10 mb-3" style={{ color: '#fce8ee' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <p style={{ color: '#D4A0B0' }} className="text-sm">No transactions yet</p>
        </div>
      ) : (
        <div className="divide-y" style={{ borderColor: '#fce8ee' }}>
          {recent.map((expense) => {
            const color = CATEGORY_COLORS[expense.category];
            return (
              <div key={expense.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <div className="w-8 h-8 rounded-md flex items-center justify-center flex-shrink-0"
                  style={{ background: `${color}18`, color }}>
                  <CategoryIcon category={expense.category} size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{expense.description}</p>
                  <p style={{ color: '#D4A0B0' }} className="text-xs">
                    {expense.category} · {formatDisplayDate(expense.date)}
                  </p>
                </div>
                <p className="text-sm font-bold text-gray-800 tabular-nums flex-shrink-0">
                  {formatCurrency(expense.amount)}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
