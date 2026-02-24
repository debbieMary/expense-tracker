'use client';

import { Expense, CATEGORY_COLORS } from '@/types/expense';
import { formatCurrency } from '@/utils/currency';
import { formatDisplayDate } from '@/utils/date';
import CategoryIcon from '@/components/UI/CategoryIcon';

export default function ExpenseItem({ expense, onEdit, onDelete }: {
  expense: Expense;
  onEdit:   (e: Expense) => void;
  onDelete: (e: Expense) => void;
}) {
  const color = CATEGORY_COLORS[expense.category];

  return (
    <div style={{ background: '#fff', border: '1px solid #fce8ee' }}
      className="group flex items-center gap-4 px-4 py-3 rounded-2xl hover:shadow-sm transition-all">

      <div className="flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center"
        style={{ background: `${color}18`, color }}>
        <CategoryIcon category={expense.category} size={17} />
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-gray-800 truncate">{expense.description}</p>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-xs font-medium px-1.5 py-0.5 rounded-full"
            style={{ background: `${color}15`, color }}>
            {expense.category}
          </span>
          <span style={{ color: '#D4A0B0' }} className="text-xs">{formatDisplayDate(expense.date)}</span>
        </div>
      </div>

      <p className="flex-shrink-0 text-sm font-bold text-gray-800 tabular-nums">
        {formatCurrency(expense.amount)}
      </p>

      <div className="flex-shrink-0 flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
        <button onClick={() => onEdit(expense)}
          style={{ color: '#C9849A' }}
          className="p-1.5 rounded-lg hover:bg-pink-50 transition-colors" title="Edit">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </button>
        <button onClick={() => onDelete(expense)}
          className="p-1.5 rounded-lg text-gray-300 hover:text-red-400 hover:bg-red-50 transition-colors" title="Delete">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </div>
  );
}
