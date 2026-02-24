import { Expense } from '@/types/expense';
import { formatDisplayDate } from './date';
import { formatCurrency } from './currency';

// ── CSV ──────────────────────────────────────────────────────────────────────

export function exportToCSV(expenses: Expense[], filename = 'expenses.csv'): void {
  const headers = ['Date', 'Category', 'Amount', 'Description'];
  const rows = expenses.map((e) => [
    formatDisplayDate(e.date),
    e.category,
    e.amount.toFixed(2),
    `"${e.description.replace(/"/g, '""')}"`,
  ]);
  const content = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  triggerDownload(content, filename, 'text/csv;charset=utf-8;');
}

// ── JSON ─────────────────────────────────────────────────────────────────────

export function exportToJSON(expenses: Expense[], filename = 'expenses.json'): void {
  const data = expenses.map((e) => ({
    date: formatDisplayDate(e.date),
    category: e.category,
    amount: e.amount,
    description: e.description,
  }));
  triggerDownload(JSON.stringify(data, null, 2), filename, 'application/json');
}

// ── PDF (HTML print) ─────────────────────────────────────────────────────────

export function exportToPDF(expenses: Expense[], filename = 'expenses'): void {
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  const rows = expenses
    .map(
      (e) => `
    <tr>
      <td>${formatDisplayDate(e.date)}</td>
      <td>${e.category}</td>
      <td class="amount">$${e.amount.toFixed(2)}</td>
      <td>${e.description}</td>
    </tr>`
    )
    .join('');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${filename}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: Arial, sans-serif; color: #333; padding: 32px; font-size: 13px; }
    header { margin-bottom: 24px; }
    h1 { font-size: 22px; color: #C9849A; margin-bottom: 4px; }
    .meta { color: #999; font-size: 12px; }
    table { width: 100%; border-collapse: collapse; }
    thead tr { background: #fce8ee; }
    th { text-align: left; padding: 9px 12px; color: #C9849A; font-size: 11px; text-transform: uppercase; letter-spacing: .04em; }
    td { padding: 8px 12px; border-bottom: 1px solid #f5e6ec; vertical-align: top; }
    tr:last-child td { border-bottom: none; }
    td.amount { font-weight: 600; white-space: nowrap; }
    .footer { margin-top: 20px; text-align: right; }
    .footer .label { font-size: 11px; color: #999; text-transform: uppercase; letter-spacing: .04em; }
    .footer .value { font-size: 18px; font-weight: bold; color: #C9849A; }
    @media print { body { padding: 0; } button { display: none; } }
  </style>
</head>
<body>
  <header>
    <h1>Expense Report</h1>
    <p class="meta">Generated on ${new Date().toLocaleDateString('en-US', { dateStyle: 'long' })} &middot; ${expenses.length} record${expenses.length !== 1 ? 's' : ''}</p>
  </header>
  <table>
    <thead>
      <tr>
        <th>Date</th><th>Category</th><th>Amount</th><th>Description</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
  <div class="footer">
    <p class="label">Total</p>
    <p class="value">${formatCurrency(total)}</p>
  </div>
</body>
</html>`;

  const win = window.open('', '_blank');
  if (win) {
    win.document.write(html);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 300);
  }
}

// ── Shared helper ─────────────────────────────────────────────────────────────

function triggerDownload(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
