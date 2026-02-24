'use client';

import { CATEGORIES, ExpenseFilters } from '@/types/expense';

const ACCENT = '#C9849A';
const BORDER = '#fce8ee';
const LABEL  = '#D4A0B0';

export default function ExpenseFiltersPanel({ filters, onFiltersChange, onClear }: {
  filters: ExpenseFilters;
  onFiltersChange: (f: ExpenseFilters) => void;
  onClear: () => void;
}) {
  const hasActive = filters.startDate || filters.endDate || filters.category !== 'All' || filters.search;

  const inputCls = `w-full px-3 py-2 rounded-xl border text-gray-700 text-sm outline-none transition-colors
    focus:border-[#C9849A] hover:border-pink-300`;

  return (
    <div style={{ background: '#fff', border: `1px solid ${BORDER}` }} className="rounded-2xl p-4 space-y-4">
      {/* Search */}
      <div className="relative">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: ACCENT }}
          fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input type="text" placeholder="Search expenses…" value={filters.search}
          onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
          style={{ borderColor: BORDER }}
          className={`${inputCls} pl-9`} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label style={{ color: LABEL }} className="block text-xs font-semibold uppercase tracking-wider mb-1">Category</label>
          <select value={filters.category}
            onChange={(e) => onFiltersChange({ ...filters, category: e.target.value as ExpenseFilters['category'] })}
            style={{ borderColor: BORDER }}
            className={`${inputCls} bg-white`}>
            <option value="All">All Categories</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label style={{ color: LABEL }} className="block text-xs font-semibold uppercase tracking-wider mb-1">From</label>
          <input type="date" value={filters.startDate}
            onChange={(e) => onFiltersChange({ ...filters, startDate: e.target.value })}
            style={{ borderColor: BORDER }} className={inputCls} />
        </div>
        <div>
          <label style={{ color: LABEL }} className="block text-xs font-semibold uppercase tracking-wider mb-1">To</label>
          <input type="date" value={filters.endDate}
            onChange={(e) => onFiltersChange({ ...filters, endDate: e.target.value })}
            style={{ borderColor: BORDER }} className={inputCls} />
        </div>
      </div>

      {hasActive && (
        <div className="flex items-center justify-between">
          <div className="flex flex-wrap gap-1.5">
            {filters.search && (
              <span style={{ background: '#fff0f5', color: ACCENT }}
                className="px-2 py-0.5 rounded-full text-xs font-medium">
                &ldquo;{filters.search}&rdquo;
              </span>
            )}
            {filters.category !== 'All' && (
              <span style={{ background: '#fff0f5', color: ACCENT }}
                className="px-2 py-0.5 rounded-full text-xs font-medium">{filters.category}</span>
            )}
            {filters.startDate && (
              <span style={{ background: '#fff0f5', color: ACCENT }}
                className="px-2 py-0.5 rounded-full text-xs font-medium">From {filters.startDate}</span>
            )}
            {filters.endDate && (
              <span style={{ background: '#fff0f5', color: ACCENT }}
                className="px-2 py-0.5 rounded-full text-xs font-medium">To {filters.endDate}</span>
            )}
          </div>
          <button onClick={onClear} className="text-xs font-semibold text-red-400 hover:text-red-600 transition-colors">
            Clear all
          </button>
        </div>
      )}
    </div>
  );
}
