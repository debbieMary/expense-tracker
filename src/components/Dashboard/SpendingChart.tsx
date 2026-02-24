'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Expense } from '@/types/expense';
import { getMonthlySummaries } from '@/utils/analytics';
import { getLast6Months } from '@/utils/date';
import { formatCurrency } from '@/utils/currency';
import { format, parseISO } from 'date-fns';

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#fff', border: '1px solid #fce8ee' }}
      className="rounded-xl shadow-lg px-4 py-3 text-sm">
      <p style={{ color: '#D4A0B0' }} className="text-xs font-semibold uppercase tracking-wide mb-1">{label}</p>
      <p className="text-lg font-bold text-gray-800 tabular-nums">{formatCurrency(payload[0].value)}</p>
      <p style={{ color: '#E0B8C4' }} className="text-xs">
        {payload[0].payload.count} transaction{payload[0].payload.count !== 1 ? 's' : ''}
      </p>
    </div>
  );
}

export default function SpendingChart({ expenses }: { expenses: Expense[] }) {
  const months    = getLast6Months();
  const summaries = getMonthlySummaries(expenses, months);
  const data      = summaries.map((s) => ({
    month: format(parseISO(s.month + '-01'), 'MMM yy'),
    total: s.total,
    count: s.count,
  }));
  const hasData = data.some((d) => d.total > 0);

  return (
    <div style={{ background: '#fff', border: '1px solid #fce8ee' }} className="rounded-2xl shadow-sm p-5">
      <div className="mb-5">
        <h3 style={{ color: '#D4A0B0' }} className="text-xs font-semibold uppercase tracking-wider">
          Monthly Spending
        </h3>
        <p style={{ color: '#E0B8C4' }} className="text-xs mt-0.5">Last 6 months</p>
      </div>

      {hasData ? (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data} margin={{ top: 4, right: 4, left: -14, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#fce8ee" vertical={false} />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#D4A0B0', fontWeight: 600 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#D4A0B0' }} axisLine={false} tickLine={false}
              tickFormatter={(v) => `$${v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v}`} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: '#fff7f9' }} />
            {/* #C9849A = rosa claro medio, el color "palo de rosa" exacto */}
            <Bar dataKey="total" fill="#C9849A" radius={[4, 4, 0, 0]} maxBarSize={44} />
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <div className="flex flex-col items-center justify-center h-[220px]">
          <svg className="w-10 h-10 mb-3" style={{ color: '#fce8ee' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          <p style={{ color: '#D4A0B0' }} className="text-sm font-medium">No spending data</p>
        </div>
      )}
    </div>
  );
}
