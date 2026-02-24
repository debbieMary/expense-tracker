'use client';

import { useState, useMemo } from 'react';
import Modal from '@/components/UI/Modal';
import { Expense, Category, CATEGORIES } from '@/types/expense';
import { exportToCSV, exportToJSON, exportToPDF } from '@/utils/export';
import { formatDisplayDate, isInDateRange } from '@/utils/date';
import { formatCurrency } from '@/utils/currency';

type ExportFormat = 'csv' | 'json' | 'pdf';

const ACCENT = '#C9849A';
const LIGHT  = '#fce8ee';

const FORMAT_DESCRIPTIONS: Record<ExportFormat, string> = {
  csv:  'Spreadsheet-compatible comma-separated values — open in Excel, Google Sheets, etc.',
  json: 'Structured JSON for developers, data pipelines, or importing into other apps.',
  pdf:  'Printable report via your browser\'s print dialog — save as PDF from there.',
};

export default function ExportModal({
  isOpen,
  onClose,
  expenses,
}: {
  isOpen: boolean;
  onClose: () => void;
  expenses: Expense[];
}) {
  const [format, setFormat]       = useState<ExportFormat>('csv');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate]     = useState('');
  const [categories, setCategories] = useState<Set<Category>>(new Set(CATEGORIES));
  const [filename, setFilename]   = useState('expenses');
  const [isExporting, setIsExporting] = useState(false);

  // ── Derived data ────────────────────────────────────────────────────────────
  const filtered = useMemo(
    () =>
      expenses.filter(
        (e) => isInDateRange(e.date, startDate, endDate) && categories.has(e.category)
      ),
    [expenses, startDate, endDate, categories]
  );

  const total     = useMemo(() => filtered.reduce((s, e) => s + e.amount, 0), [filtered]);
  const preview   = filtered.slice(0, 5);
  const overflow  = filtered.length - preview.length;

  // ── Handlers ────────────────────────────────────────────────────────────────
  function toggleCategory(cat: Category) {
    setCategories((prev) => {
      const next = new Set(prev);
      next.has(cat) ? next.delete(cat) : next.add(cat);
      return next;
    });
  }

  function toggleAll() {
    setCategories(categories.size === CATEGORIES.length ? new Set() : new Set(CATEGORIES));
  }

  async function handleExport() {
    if (filtered.length === 0 || isExporting) return;
    setIsExporting(true);
    await new Promise((r) => setTimeout(r, 700)); // show loading state
    const ext  = format;
    const name = `${filename.trim() || 'expenses'}.${ext}`;
    if (format === 'csv')  exportToCSV(filtered, name);
    if (format === 'json') exportToJSON(filtered, name);
    if (format === 'pdf')  exportToPDF(filtered, filename.trim() || 'expenses');
    setIsExporting(false);
    onClose();
  }

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Export Data" size="lg">
      <div className="space-y-6">

        {/* ── Format tabs ─────────────────────────────────────────────────── */}
        <section>
          <SectionLabel>Export Format</SectionLabel>
          <div className="grid grid-cols-3 gap-2">
            {(['csv', 'json', 'pdf'] as ExportFormat[]).map((f) => (
              <button
                key={f}
                onClick={() => setFormat(f)}
                className="py-2.5 rounded-xl text-sm font-bold uppercase tracking-wide transition-all"
                style={
                  format === f
                    ? { background: ACCENT, color: '#fff', boxShadow: '0 2px 8px #C9849A55' }
                    : { background: LIGHT, color: ACCENT }
                }
              >
                {f}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-gray-400 leading-relaxed">{FORMAT_DESCRIPTIONS[format]}</p>
        </section>

        {/* ── Date range ──────────────────────────────────────────────────── */}
        <section>
          <SectionLabel>Date Range <span className="font-normal text-gray-400 normal-case tracking-normal">(optional)</span></SectionLabel>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-xs text-gray-400 mb-1">From</p>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border focus:outline-none focus:ring-2 focus:ring-pink-200"
                style={{ borderColor: '#f0e0e8' }}
              />
            </div>
            <div>
              <p className="text-xs text-gray-400 mb-1">To</p>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border focus:outline-none focus:ring-2 focus:ring-pink-200"
                style={{ borderColor: '#f0e0e8' }}
              />
            </div>
          </div>
        </section>

        {/* ── Category filter ──────────────────────────────────────────────── */}
        <section>
          <div className="flex items-center justify-between mb-2">
            <SectionLabel>Categories</SectionLabel>
            <button
              onClick={toggleAll}
              className="text-xs font-semibold hover:underline"
              style={{ color: ACCENT }}
            >
              {categories.size === CATEGORIES.length ? 'Deselect all' : 'Select all'}
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const active = categories.has(cat);
              return (
                <button
                  key={cat}
                  onClick={() => toggleCategory(cat)}
                  className="px-3 py-1.5 rounded-full text-xs font-semibold border transition-all"
                  style={
                    active
                      ? { background: ACCENT, color: '#fff', borderColor: ACCENT }
                      : { background: '#fff', color: '#aaa', borderColor: '#e5e7eb' }
                  }
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </section>

        {/* ── Filename ─────────────────────────────────────────────────────── */}
        <section>
          <SectionLabel>Filename</SectionLabel>
          <div
            className="flex items-center rounded-xl border overflow-hidden"
            style={{ borderColor: '#f0e0e8' }}
          >
            <input
              value={filename}
              onChange={(e) => setFilename(e.target.value)}
              placeholder="expenses"
              className="flex-1 px-3 py-2.5 text-sm focus:outline-none"
            />
            <span
              className="px-3 py-2.5 text-sm border-l bg-gray-50 text-gray-400"
              style={{ borderColor: '#f0e0e8' }}
            >
              .{format}
            </span>
          </div>
        </section>

        {/* ── Summary card ─────────────────────────────────────────────────── */}
        <div className="rounded-2xl p-4" style={{ background: LIGHT }}>
          <SectionLabel>Export Summary</SectionLabel>
          {filtered.length === 0 ? (
            <p className="text-sm text-gray-400 mt-1">No records match the selected filters.</p>
          ) : (
            <div className="flex items-center justify-between mt-1">
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-black" style={{ color: ACCENT }}>
                  {filtered.length}
                </span>
                <span className="text-sm text-gray-500">
                  record{filtered.length !== 1 ? 's' : ''} selected
                </span>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-400">Total amount</p>
                <p className="text-base font-bold text-gray-700">{formatCurrency(total)}</p>
              </div>
            </div>
          )}
        </div>

        {/* ── Preview table ─────────────────────────────────────────────────── */}
        {filtered.length > 0 && (
          <section>
            <SectionLabel>Preview</SectionLabel>
            <div
              className="mt-2 rounded-xl border overflow-hidden"
              style={{ borderColor: '#f0e0e8' }}
            >
              <table className="w-full text-xs">
                <thead>
                  <tr style={{ background: LIGHT }}>
                    {['Date', 'Category', 'Amount', 'Description'].map((h) => (
                      <th
                        key={h}
                        className="px-3 py-2.5 text-left font-semibold uppercase tracking-wide"
                        style={{ color: ACCENT, fontSize: '10px' }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {preview.map((e, i) => (
                    <tr
                      key={e.id}
                      className="border-t"
                      style={{
                        borderColor: '#fce8ee',
                        background: i % 2 === 1 ? '#fffafb' : '#fff',
                      }}
                    >
                      <td className="px-3 py-2 text-gray-500 whitespace-nowrap">
                        {formatDisplayDate(e.date)}
                      </td>
                      <td className="px-3 py-2 text-gray-600">{e.category}</td>
                      <td className="px-3 py-2 font-semibold text-gray-700">
                        {formatCurrency(e.amount)}
                      </td>
                      <td className="px-3 py-2 text-gray-400 max-w-[140px] truncate">
                        {e.description}
                      </td>
                    </tr>
                  ))}
                  {overflow > 0 && (
                    <tr className="border-t" style={{ borderColor: '#fce8ee' }}>
                      <td
                        colSpan={4}
                        className="px-3 py-2 text-center italic"
                        style={{ color: ACCENT }}
                      >
                        + {overflow} more record{overflow !== 1 ? 's' : ''}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* ── Actions ──────────────────────────────────────────────────────── */}
        <div className="flex items-center justify-end gap-3 pt-1 border-t" style={{ borderColor: LIGHT }}>
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-sm font-medium text-gray-500 hover:bg-gray-100 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleExport}
            disabled={filtered.length === 0 || isExporting}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            style={{ background: ACCENT, boxShadow: filtered.length > 0 ? '0 2px 10px #C9849A44' : 'none' }}
          >
            {isExporting ? (
              <>
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                Exporting…
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Export {filtered.length} record{filtered.length !== 1 ? 's' : ''}
              </>
            )}
          </button>
        </div>

      </div>
    </Modal>
  );
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">{children}</p>
  );
}
