import { Expense, CATEGORIES } from '@/types/expense';
import { formatDisplayDate, getTodayISO } from './date';
import { format } from 'date-fns';

// ── Shared ────────────────────────────────────────────────────────────────────

function dl(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url  = URL.createObjectURL(blob);
  const a    = Object.assign(document.createElement('a'), { href: url, download: filename });
  a.click();
  URL.revokeObjectURL(url);
}

function csvRow(...cells: (string | number)[]) {
  return cells.map((c) => (typeof c === 'string' && c.includes(',') ? `"${c.replace(/"/g, '""')}"` : c)).join(',');
}

export function estimateSize(count: number) {
  return `${(Math.round(count * 0.13 * 10) / 10).toFixed(1)} KB`;
}

// ── Tax Report ────────────────────────────────────────────────────────────────

export function exportTaxReport(expenses: Expense[]): void {
  const sorted = [...expenses].sort((a, b) => a.date.localeCompare(b.date));

  const header  = `# TAX EXPENSE REPORT\n# Generated: ${getTodayISO()}\n# Records: ${expenses.length}\n`;
  const cols    = csvRow('Date', 'Category', 'Amount', 'Description', 'Year');
  const rows    = sorted.map((e) =>
    csvRow(formatDisplayDate(e.date), e.category, e.amount.toFixed(2), e.description, e.date.slice(0, 4))
  );

  const totals  = CATEGORIES.map((cat) => {
    const t = expenses.filter((e) => e.category === cat).reduce((s, e) => s + e.amount, 0);
    return t > 0 ? csvRow(cat, 'SUBTOTAL', t.toFixed(2), '', '') : null;
  }).filter(Boolean);

  const grand = expenses.reduce((s, e) => s + e.amount, 0);

  const content = [
    header,
    cols,
    ...rows,
    '',
    '# --- CATEGORY TOTALS ---',
    csvRow('Category', 'Type', 'Total', '', ''),
    ...totals,
    '',
    csvRow('ALL CATEGORIES', 'GRAND TOTAL', grand.toFixed(2), '', ''),
  ].join('\n');

  dl(content, `tax-report-${getTodayISO()}.csv`, 'text/csv;charset=utf-8;');
}

// ── Monthly Summary ───────────────────────────────────────────────────────────

export function exportMonthlySummary(expenses: Expense[]): void {
  const now          = new Date();
  const prefix       = format(now, 'yyyy-MM');
  const monthLabel   = format(now, 'MMMM yyyy');
  const monthExp     = expenses.filter((e) => e.date.startsWith(prefix));
  const grandTotal   = monthExp.reduce((s, e) => s + e.amount, 0);

  const header = `# MONTHLY SUMMARY: ${monthLabel}\n# Generated: ${getTodayISO()}\n`;

  const breakdown = CATEGORIES.map((cat) => {
    const catExp  = monthExp.filter((e) => e.category === cat);
    const total   = catExp.reduce((s, e) => s + e.amount, 0);
    const pct     = grandTotal > 0 ? ((total / grandTotal) * 100).toFixed(1) + '%' : '0%';
    return catExp.length > 0 ? csvRow(cat, catExp.length, total.toFixed(2), pct) : null;
  }).filter(Boolean);

  const daily = Object.entries(
    monthExp.reduce<Record<string, number>>((acc, e) => {
      acc[e.date] = (acc[e.date] ?? 0) + e.amount;
      return acc;
    }, {})
  )
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, total]) => csvRow(formatDisplayDate(date), '', total.toFixed(2), ''));

  const content = [
    header,
    '# CATEGORY BREAKDOWN',
    csvRow('Category', 'Transactions', 'Total', '% of Spend'),
    ...breakdown,
    csvRow('TOTAL', monthExp.length, grandTotal.toFixed(2), '100%'),
    '',
    '# DAILY BREAKDOWN',
    csvRow('Date', '', 'Total', ''),
    ...daily,
  ].join('\n');

  dl(content, `monthly-summary-${prefix}.csv`, 'text/csv;charset=utf-8;');
}

// ── Category Analysis ─────────────────────────────────────────────────────────

export function exportCategoryAnalysis(expenses: Expense[]): void {
  const grand = expenses.reduce((s, e) => s + e.amount, 0);

  const rows = CATEGORIES.map((cat) => {
    const catExp = expenses.filter((e) => e.category === cat);
    if (catExp.length === 0) return null;
    const total   = catExp.reduce((s, e) => s + e.amount, 0);
    const avg     = total / catExp.length;
    const pct     = grand > 0 ? ((total / grand) * 100).toFixed(1) + '%' : '0%';
    const max     = Math.max(...catExp.map((e) => e.amount));
    return csvRow(cat, catExp.length, total.toFixed(2), avg.toFixed(2), max.toFixed(2), pct);
  }).filter(Boolean);

  const content = [
    `# CATEGORY ANALYSIS REPORT\n# Generated: ${getTodayISO()}\n# Total Records: ${expenses.length}\n`,
    csvRow('Category', 'Transactions', 'Total Spent', 'Avg Transaction', 'Largest', 'Share'),
    ...rows,
    '',
    csvRow('ALL', expenses.length, grand.toFixed(2), (grand / Math.max(expenses.length, 1)).toFixed(2), '', '100%'),
  ].join('\n');

  dl(content, `category-analysis-${getTodayISO()}.csv`, 'text/csv;charset=utf-8;');
}

// ── Year-End Review ───────────────────────────────────────────────────────────

export function exportYearEndReview(expenses: Expense[]): void {
  const year    = new Date().getFullYear();
  const yearExp = expenses.filter((e) => e.date.startsWith(String(year)));
  const grand   = yearExp.reduce((s, e) => s + e.amount, 0);

  const monthly = Array.from({ length: 12 }, (_, i) => {
    const m     = String(i + 1).padStart(2, '0');
    const mExp  = yearExp.filter((e) => e.date.startsWith(`${year}-${m}`));
    const total = mExp.reduce((s, e) => s + e.amount, 0);
    return csvRow(format(new Date(year, i, 1), 'MMMM'), mExp.length, total.toFixed(2));
  });

  const catRows = CATEGORIES.map((cat) => {
    const total = yearExp.filter((e) => e.category === cat).reduce((s, e) => s + e.amount, 0);
    return total > 0 ? csvRow(cat, total.toFixed(2), grand > 0 ? ((total / grand) * 100).toFixed(1) + '%' : '0%') : null;
  }).filter(Boolean);

  const content = [
    `# YEAR-END REVIEW ${year}\n# Generated: ${getTodayISO()}\n`,
    '# MONTHLY BREAKDOWN',
    csvRow('Month', 'Transactions', 'Total'),
    ...monthly,
    csvRow('ANNUAL TOTAL', yearExp.length, grand.toFixed(2)),
    '',
    '# ANNUAL CATEGORY BREAKDOWN',
    csvRow('Category', 'Total', 'Share'),
    ...catRows,
  ].join('\n');

  dl(content, `year-end-${year}.csv`, 'text/csv;charset=utf-8;');
}

// ── Utilities ─────────────────────────────────────────────────────────────────

export function generateShareId(): string {
  return Math.random().toString(36).slice(2, 9);
}
