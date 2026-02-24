'use client';

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { Expense, CATEGORY_COLORS } from '@/types/expense';
import { getCategorySummaries } from '@/utils/analytics';
import { formatCurrency } from '@/utils/currency';

function CustomTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div style={{ background: '#fff', border: '1px solid #fce8ee' }}
      className="rounded-xl shadow-lg px-4 py-3 text-sm">
      <p className="font-semibold text-gray-800">{d.category}</p>
      <p style={{ color: '#C9849A' }} className="text-lg font-bold mt-0.5 tabular-nums">{formatCurrency(d.total)}</p>
      <p style={{ color: '#E0B8C4' }} className="text-xs">{d.percentage.toFixed(1)}% of total</p>
    </div>
  );
}

export default function CategoryBreakdown({ expenses }: { expenses: Expense[] }) {
  const summaries = getCategorySummaries(expenses).filter((s) => s.total > 0);
  const pieData   = summaries.map((s) => ({ name: s.category, value: s.total, ...s }));

  return (
    <div style={{ background: '#fff', border: '1px solid #fce8ee' }} className="rounded-2xl shadow-sm p-5 h-full">
      <h3 style={{ color: '#D4A0B0' }} className="text-xs font-semibold uppercase tracking-wider mb-4">
        By Category
      </h3>

      {summaries.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-[200px]">
          <svg className="w-10 h-10 mb-3" style={{ color: '#fce8ee' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
          </svg>
          <p style={{ color: '#D4A0B0' }} className="text-sm">No data yet</p>
        </div>
      ) : (
        <>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={72}
                paddingAngle={2} dataKey="value" strokeWidth={0}>
                {pieData.map((entry) => (
                  <Cell key={entry.category}
                    fill={CATEGORY_COLORS[entry.category as keyof typeof CATEGORY_COLORS]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>

          <div className="mt-4 space-y-2.5">
            {summaries.slice(0, 6).map((s) => (
              <div key={s.category} className="flex items-center gap-2.5">
                <div className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ background: CATEGORY_COLORS[s.category] }} />
                <span className="text-xs text-gray-600 flex-1 truncate font-medium">{s.category}</span>
                <span className="text-xs font-bold text-gray-700 tabular-nums">{formatCurrency(s.total)}</span>
                <span style={{ color: '#D4A0B0' }} className="text-xs w-9 text-right tabular-nums">
                  {s.percentage.toFixed(0)}%
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
