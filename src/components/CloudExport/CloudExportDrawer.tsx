'use client';

import { useState, useMemo } from 'react';
import { Expense } from '@/types/expense';
import { ExportRecord, ExportSchedule, Integration, IntegrationId } from '@/types/cloud';
import { useExportHistory } from '@/hooks/useExportHistory';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import {
  exportTaxReport,
  exportMonthlySummary,
  exportCategoryAnalysis,
  exportYearEndReview,
  generateShareId,
  estimateSize,
} from '@/utils/cloudExport';
import { formatCurrency } from '@/utils/currency';
import { getTodayISO } from '@/utils/date';
import { format } from 'date-fns';

// ── Constants ─────────────────────────────────────────────────────────────────

const ACCENT = '#C9849A';
const LIGHT  = '#fce8ee';

const DEFAULT_SCHEDULE: ExportSchedule = {
  enabled: false, frequency: 'monthly', email: '', format: 'csv',
};

const DEFAULT_INTEGRATIONS: Integration[] = [
  { id: 'google-sheets', name: 'Google Sheets', status: 'disconnected', icon: 'G', color: '#34A853' },
  { id: 'dropbox',       name: 'Dropbox',        status: 'disconnected', icon: '⬡', color: '#0061FF' },
  { id: 'onedrive',      name: 'OneDrive',        status: 'disconnected', icon: '◫', color: '#0078D4' },
  { id: 'notion',        name: 'Notion',           status: 'disconnected', icon: 'N', color: '#191919' },
];

type Tab = 'templates' | 'send' | 'connect' | 'schedule' | 'history';

const TABS: { id: Tab; label: string }[] = [
  { id: 'templates', label: 'Templates'    },
  { id: 'send',      label: 'Send & Share' },
  { id: 'connect',   label: 'Integrations' },
  { id: 'schedule',  label: 'Schedule'     },
  { id: 'history',   label: 'History'      },
];

// ── Main Component ────────────────────────────────────────────────────────────

export default function CloudExportDrawer({
  isOpen,
  onClose,
  expenses,
}: {
  isOpen: boolean;
  onClose: () => void;
  expenses: Expense[];
}) {
  const [activeTab, setActiveTab]               = useState<Tab>('templates');
  const { history, addRecord, clearHistory }    = useExportHistory();
  const [schedule, setSchedule]                 = useLocalStorage<ExportSchedule>('export-schedule-v3', DEFAULT_SCHEDULE);
  const [integrations, setIntegrations]         = useLocalStorage<Integration[]>('export-integrations-v3', DEFAULT_INTEGRATIONS);

  // Send tab state
  const [email, setEmail]         = useState('');
  const [emailStatus, setEmailStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [shareLink, setShareLink] = useState('');
  const [linkCopied, setLinkCopied] = useState(false);

  // Template loading
  const [loadingTpl, setLoadingTpl] = useState<string | null>(null);

  // Integration syncing
  const [syncingId, setSyncingId] = useState<string | null>(null);

  // ── Derived data ──────────────────────────────────────────────────────────
  const currentMonthCount = useMemo(() => {
    const prefix = format(new Date(), 'yyyy-MM');
    return expenses.filter((e) => e.date.startsWith(prefix)).length;
  }, [expenses]);

  const yearCount = useMemo(() => {
    const prefix = String(new Date().getFullYear());
    return expenses.filter((e) => e.date.startsWith(prefix)).length;
  }, [expenses]);

  const recommendation = useMemo<string>(() => {
    const day = new Date().getDate();
    const mo  = new Date().getMonth();
    if (mo === 11 || (mo === 0 && day < 15)) return 'year-end';
    if (day >= 25) return 'monthly-summary';
    return 'tax-report';
  }, []);

  const nextExportDate = useMemo(() => {
    if (!schedule.enabled) return null;
    const now = new Date();
    if (schedule.frequency === 'daily') {
      const d = new Date(now); d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0);
      return format(d, 'EEE, MMM d') + ' at 9:00 AM';
    }
    if (schedule.frequency === 'weekly') {
      const d = new Date(now);
      d.setDate(d.getDate() + ((8 - now.getDay()) % 7 || 7));
      return format(d, 'EEE, MMM d') + ' at 9:00 AM';
    }
    return format(new Date(now.getFullYear(), now.getMonth() + 1, 1, 9), 'MMM d, yyyy') + ' at 9:00 AM';
  }, [schedule]);

  // ── Handlers ──────────────────────────────────────────────────────────────
  async function runTemplate(id: string, fn: () => void, count: number) {
    setLoadingTpl(id);
    await new Promise((r) => setTimeout(r, 800));
    fn();
    addRecord({ template: id as ExportRecord['template'], format: 'csv', recordCount: count,
      timestamp: new Date().toISOString(), destination: 'download', size: estimateSize(count) });
    setLoadingTpl(null);
  }

  async function handleSendEmail() {
    if (!email || emailStatus !== 'idle') return;
    setEmailStatus('sending');
    await new Promise((r) => setTimeout(r, 1600));
    addRecord({ template: 'tax-report', format: 'csv', recordCount: expenses.length,
      timestamp: new Date().toISOString(), destination: `email:${email}`, size: estimateSize(expenses.length) });
    setEmailStatus('sent');
    setTimeout(() => setEmailStatus('idle'), 3000);
  }

  function handleGenerateLink() {
    setShareLink(`exptrack.app/share/${generateShareId()}`);
  }

  async function handleCopyLink() {
    try { await navigator.clipboard.writeText('https://' + shareLink); } catch {}
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2000);
  }

  async function handleConnect(id: IntegrationId) {
    const integ = integrations.find((i) => i.id === id);
    if (!integ) return;
    if (integ.status === 'connected') {
      setIntegrations((prev) => prev.map((i) => i.id === id ? { ...i, status: 'disconnected' as const } : i));
      return;
    }
    setIntegrations((prev) => prev.map((i) => i.id === id ? { ...i, status: 'syncing' as const } : i));
    await new Promise((r) => setTimeout(r, 1300));
    setIntegrations((prev) => prev.map((i) =>
      i.id === id ? { ...i, status: 'connected' as const, lastSync: new Date().toISOString() } : i
    ));
  }

  async function handleSync(id: IntegrationId) {
    setSyncingId(id);
    setIntegrations((prev) => prev.map((i) => i.id === id ? { ...i, status: 'syncing' as const } : i));
    await new Promise((r) => setTimeout(r, 1500));
    setIntegrations((prev) => prev.map((i) =>
      i.id === id ? { ...i, status: 'connected' as const, lastSync: new Date().toISOString() } : i
    ));
    addRecord({ template: 'tax-report', format: 'csv', recordCount: expenses.length,
      timestamp: new Date().toISOString(), destination: id, size: estimateSize(expenses.length) });
    setSyncingId(null);
  }

  // ── Render ────────────────────────────────────────────────────────────────
  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40 bg-black/25 backdrop-blur-sm" onClick={onClose} />

      {/* Drawer */}
      <div className="fixed inset-y-0 right-0 z-50 flex flex-col bg-white w-full max-w-md shadow-2xl">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b flex-none"
          style={{ borderColor: LIGHT }}>
          <div>
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-none"
                style={{ background: ACCENT }}>
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
                </svg>
              </div>
              <div>
                <h2 className="text-sm font-bold text-gray-800 leading-none">Cloud Export Hub</h2>
                <p className="text-xs mt-0.5" style={{ color: ACCENT }}>{expenses.length} records available</p>
              </div>
            </div>
          </div>
          <button onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-gray-400">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Tab bar */}
        <div className="flex border-b overflow-x-auto flex-none" style={{ borderColor: LIGHT }}>
          {TABS.map(({ id, label }) => (
            <button key={id} onClick={() => setActiveTab(id)}
              className="flex-none px-4 py-3 text-xs font-semibold whitespace-nowrap transition-colors border-b-2"
              style={activeTab === id
                ? { color: ACCENT, borderColor: ACCENT }
                : { color: '#9ca3af', borderColor: 'transparent' }}>
              {label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {activeTab === 'templates' && (
            <TemplatesTab
              expenses={expenses}
              recommendation={recommendation}
              currentMonthCount={currentMonthCount}
              yearCount={yearCount}
              loadingTpl={loadingTpl}
              onExport={runTemplate}
            />
          )}
          {activeTab === 'send' && (
            <SendTab
              expenses={expenses}
              email={email}
              setEmail={setEmail}
              emailStatus={emailStatus}
              onSendEmail={handleSendEmail}
              shareLink={shareLink}
              onGenerateLink={handleGenerateLink}
              linkCopied={linkCopied}
              onCopyLink={handleCopyLink}
            />
          )}
          {activeTab === 'connect' && (
            <ConnectTab
              integrations={integrations}
              syncingId={syncingId}
              onConnect={handleConnect}
              onSync={handleSync}
            />
          )}
          {activeTab === 'schedule' && (
            <ScheduleTab
              schedule={schedule}
              setSchedule={setSchedule}
              nextExportDate={nextExportDate}
            />
          )}
          {activeTab === 'history' && (
            <HistoryTab history={history} onClear={clearHistory} />
          )}
        </div>
      </div>
    </>
  );
}

// ── Shared primitives ─────────────────────────────────────────────────────────

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">{children}</p>;
}

function Spinner() {
  return (
    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
    </svg>
  );
}

// ── QR Code visualisation ─────────────────────────────────────────────────────

function QRDisplay({ value }: { value: string }) {
  const SIZE = 13;
  const cells = useMemo(() => {
    return Array.from({ length: SIZE * SIZE }, (_, idx) => {
      const row = Math.floor(idx / SIZE);
      const col = idx % SIZE;
      // Corner finder patterns
      const inTL = row < 4 && col < 4;
      const inTR = row < 4 && col >= SIZE - 4;
      const inBL = row >= SIZE - 4 && col < 4;
      if (inTL) {
        const r = row, c = col;
        return (r === 0 || r === 3 || c === 0 || c === 3) || (r >= 1 && r <= 2 && c >= 1 && c <= 2);
      }
      if (inTR) {
        const r = row, c = col - (SIZE - 4);
        return (r === 0 || r === 3 || c === 0 || c === 3) || (r >= 1 && r <= 2 && c >= 1 && c <= 2);
      }
      if (inBL) {
        const r = row - (SIZE - 4), c = col;
        return (r === 0 || r === 3 || c === 0 || c === 3) || (r >= 1 && r <= 2 && c >= 1 && c <= 2);
      }
      // Timing strip
      if (row === 4 || col === 4) return (row + col) % 2 === 0;
      // Data modules – deterministic from share value
      const code = value.charCodeAt((row * 7 + col * 3) % value.length);
      return (code + row * 11 + col * 7) % 3 !== 0;
    });
  }, [value]);

  return (
    <div className="p-2 bg-white rounded-lg shadow-sm border border-gray-100 inline-block flex-none">
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${SIZE}, 7px)`, gap: '1px' }}>
        {cells.map((filled, i) => (
          <div key={i} style={{ width: 7, height: 7, background: filled ? '#1a1a1a' : '#fff' }} />
        ))}
      </div>
    </div>
  );
}

// ── Tab: Templates ────────────────────────────────────────────────────────────

function TemplatesTab({
  expenses, recommendation, currentMonthCount, yearCount, loadingTpl, onExport,
}: {
  expenses: Expense[];
  recommendation: string;
  currentMonthCount: number;
  yearCount: number;
  loadingTpl: string | null;
  onExport: (id: string, fn: () => void, count: number) => void;
}) {
  const templates = [
    {
      id: 'tax-report',
      label: 'Tax Report',
      desc: 'All expenses sorted by date with category subtotals. Ready for your accountant.',
      icon: '🧾',
      count: expenses.length,
      color: '#34A853',
      fn: () => exportTaxReport(expenses),
    },
    {
      id: 'monthly-summary',
      label: 'Monthly Summary',
      desc: `${format(new Date(), 'MMMM')} breakdown by category with daily totals.`,
      icon: '📅',
      count: currentMonthCount,
      color: '#4285F4',
      fn: () => exportMonthlySummary(expenses),
    },
    {
      id: 'category-analysis',
      label: 'Category Analysis',
      desc: 'Spending patterns with averages, maximums, and share of total budget.',
      icon: '🏷️',
      count: expenses.length,
      color: '#9C27B0',
      fn: () => exportCategoryAnalysis(expenses),
    },
    {
      id: 'year-end',
      label: 'Year-End Review',
      desc: `${new Date().getFullYear()} monthly totals and annual category breakdown.`,
      icon: '📈',
      count: yearCount,
      color: '#FF6B35',
      fn: () => exportYearEndReview(expenses),
    },
  ];

  const rec = templates.find((t) => t.id === recommendation);

  return (
    <div className="p-5 space-y-4">
      {/* Smart recommendation banner */}
      {rec && (
        <div className="rounded-2xl p-4 flex items-start gap-3" style={{ background: LIGHT }}>
          <span className="text-xl">{rec.icon}</span>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold uppercase tracking-widest" style={{ color: ACCENT }}>✨ Recommended for today</p>
            <p className="text-sm font-semibold text-gray-700 mt-0.5">{rec.label}</p>
            <p className="text-xs text-gray-400 mt-0.5">{rec.count} records ready to export</p>
          </div>
          <button
            onClick={() => onExport(rec.id, rec.fn, rec.count)}
            disabled={loadingTpl === rec.id || rec.count === 0}
            className="flex-none text-xs font-bold px-3 py-1.5 rounded-lg text-white disabled:opacity-40 flex items-center gap-1.5"
            style={{ background: ACCENT }}>
            {loadingTpl === rec.id ? <Spinner /> : 'Export'}
          </button>
        </div>
      )}

      {/* Template cards */}
      <div className="space-y-2.5">
        {templates.map((t) => (
          <div key={t.id}
            className="flex items-center gap-4 p-4 rounded-2xl border transition-shadow hover:shadow-sm"
            style={{ borderColor: recommendation === t.id ? t.color + '66' : '#f0e0e8',
              background: recommendation === t.id ? t.color + '08' : '#fff' }}>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-none"
              style={{ background: t.color + '18' }}>
              {t.icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="text-sm font-semibold text-gray-800">{t.label}</p>
                {recommendation === t.id && (
                  <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                    style={{ background: LIGHT, color: ACCENT }}>Recommended</span>
                )}
              </div>
              <p className="text-xs text-gray-400 mt-0.5 leading-relaxed">{t.desc}</p>
              <p className="text-xs font-semibold mt-1" style={{ color: t.color }}>
                {t.count} records · CSV
              </p>
            </div>
            <button
              onClick={() => onExport(t.id, t.fn, t.count)}
              disabled={loadingTpl !== null || t.count === 0}
              className="flex-none w-9 h-9 rounded-xl flex items-center justify-center text-white transition-all disabled:opacity-40"
              style={{ background: t.color }}>
              {loadingTpl === t.id
                ? <Spinner />
                : <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
              }
            </button>
          </div>
        ))}
      </div>

      {/* Total summary bar */}
      <div className="rounded-xl p-3 flex items-center justify-between"
        style={{ background: '#f9fafb', border: '1px solid #f0e0e8' }}>
        <span className="text-xs text-gray-400">Total data available</span>
        <span className="text-xs font-bold text-gray-600">
          {expenses.length} records · {formatCurrency(expenses.reduce((s, e) => s + e.amount, 0))}
        </span>
      </div>
    </div>
  );
}

// ── Tab: Send & Share ─────────────────────────────────────────────────────────

function SendTab({
  expenses, email, setEmail, emailStatus, onSendEmail,
  shareLink, onGenerateLink, linkCopied, onCopyLink,
}: {
  expenses: Expense[];
  email: string;
  setEmail: (v: string) => void;
  emailStatus: 'idle' | 'sending' | 'sent';
  onSendEmail: () => void;
  shareLink: string;
  onGenerateLink: () => void;
  linkCopied: boolean;
  onCopyLink: () => void;
}) {
  return (
    <div className="p-5 space-y-6">

      {/* Email */}
      <div>
        <SectionLabel>📧 Email Export</SectionLabel>
        <p className="text-xs text-gray-400 mb-3 leading-relaxed">
          Send all {expenses.length} records as a CSV attachment directly to any inbox.
        </p>
        <div className="flex gap-2">
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && onSendEmail()}
            placeholder="recipient@example.com"
            type="email"
            className="flex-1 px-3 py-2.5 text-sm rounded-xl border focus:outline-none focus:ring-2 focus:ring-pink-100"
            style={{ borderColor: '#f0e0e8' }}
          />
          <button
            onClick={onSendEmail}
            disabled={!email || emailStatus !== 'idle'}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold text-white transition-all disabled:opacity-40 flex items-center gap-1.5 flex-none"
            style={{ background: emailStatus === 'sent' ? '#34A853' : ACCENT }}>
            {emailStatus === 'sending' ? <Spinner />
              : emailStatus === 'sent' ? '✓ Sent!'
              : 'Send'}
          </button>
        </div>
      </div>

      {/* Shareable link */}
      <div>
        <SectionLabel>🔗 Shareable Link</SectionLabel>
        <p className="text-xs text-gray-400 mb-3 leading-relaxed">
          Generate a temporary read-only link — share with your bookkeeper or team without attachment hassle.
        </p>
        {!shareLink ? (
          <button onClick={onGenerateLink}
            className="w-full py-2.5 rounded-xl text-sm font-semibold border transition-all hover:opacity-80"
            style={{ borderColor: ACCENT, color: ACCENT }}>
            Generate Link
          </button>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center gap-2 rounded-xl border p-3"
              style={{ borderColor: '#d1fae5', background: '#f0fdf4' }}>
              <span className="w-2 h-2 rounded-full bg-emerald-400 flex-none animate-pulse" />
              <span className="text-xs text-gray-600 flex-1 truncate font-mono">https://{shareLink}</span>
              <button onClick={onCopyLink}
                className="flex-none text-xs font-bold px-2.5 py-1 rounded-lg transition-all"
                style={linkCopied
                  ? { background: '#d1fae5', color: '#065f46' }
                  : { background: LIGHT, color: ACCENT }}>
                {linkCopied ? '✓ Copied' : 'Copy'}
              </button>
            </div>
            <p className="text-xs text-gray-400">⏱ Expires in 24 hours · Read-only · No account needed</p>
          </div>
        )}
      </div>

      {/* QR Code — only show once a link is generated */}
      {shareLink && (
        <div>
          <SectionLabel>📱 QR Code</SectionLabel>
          <p className="text-xs text-gray-400 mb-3">Scan from any mobile device — no typing required.</p>
          <div className="flex items-center gap-4 p-4 rounded-2xl border"
            style={{ borderColor: '#f0e0e8' }}>
            <QRDisplay value={shareLink} />
            <div>
              <p className="text-sm font-semibold text-gray-700">Scan to open</p>
              <p className="text-xs text-gray-400 mt-0.5">Works on iOS & Android</p>
              <p className="text-xs font-mono mt-2 break-all" style={{ color: ACCENT }}>
                https://{shareLink}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Slack mockup */}
      <div>
        <SectionLabel>💬 Slack</SectionLabel>
        <div className="flex items-center justify-between p-4 rounded-2xl border"
          style={{ borderColor: '#f0e0e8', background: '#fafafa' }}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-purple-600 flex items-center justify-center text-white text-xs font-bold">S</div>
            <div>
              <p className="text-sm font-semibold text-gray-700">Slack Workspace</p>
              <p className="text-xs text-gray-400">Post a summary to any channel</p>
            </div>
          </div>
          <button className="text-xs font-semibold px-3 py-1.5 rounded-lg"
            style={{ background: LIGHT, color: ACCENT }}>Connect</button>
        </div>
      </div>
    </div>
  );
}

// ── Tab: Integrations ─────────────────────────────────────────────────────────

function ConnectTab({
  integrations, syncingId, onConnect, onSync,
}: {
  integrations: Integration[];
  syncingId: string | null;
  onConnect: (id: IntegrationId) => void;
  onSync: (id: IntegrationId) => void;
}) {
  function sinceNow(iso?: string) {
    if (!iso) return null;
    const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
    if (mins < 1)  return 'just now';
    if (mins < 60) return `${mins}m ago`;
    return `${Math.floor(mins / 60)}h ago`;
  }

  const connectedCount = integrations.filter((i) => i.status === 'connected').length;

  return (
    <div className="p-5 space-y-4">
      {/* Status summary */}
      <div className="flex items-center gap-3 p-3 rounded-xl"
        style={{ background: connectedCount > 0 ? '#f0fdf4' : '#f9fafb',
          border: `1px solid ${connectedCount > 0 ? '#d1fae5' : '#f0e0e8'}` }}>
        <div className={`w-2 h-2 rounded-full ${connectedCount > 0 ? 'bg-emerald-400' : 'bg-gray-300'}`} />
        <p className="text-xs font-semibold text-gray-600">
          {connectedCount === 0
            ? 'No integrations connected'
            : `${connectedCount} of ${integrations.length} integrations active`}
        </p>
      </div>

      {/* Integration cards */}
      <div className="space-y-3">
        {integrations.map((integ) => {
          const isConnected  = integ.status === 'connected';
          const isSyncing    = integ.status === 'syncing' || syncingId === integ.id;
          const lastSyncText = sinceNow(integ.lastSync);

          return (
            <div key={integ.id}
              className="rounded-2xl border p-4 transition-all"
              style={{
                borderColor: isConnected ? integ.color + '44' : '#f0e0e8',
                background:  isConnected ? integ.color + '06' : '#fff',
              }}>
              <div className="flex items-center gap-3">
                {/* Icon */}
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm flex-none"
                  style={{ background: integ.color }}>
                  {integ.icon}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-semibold text-gray-800">{integ.name}</p>
                    {isConnected && (
                      <span className="flex items-center gap-1 text-xs font-medium text-emerald-600">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        Live
                      </span>
                    )}
                    {isSyncing && <span className="text-xs text-gray-400">Syncing…</span>}
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {isSyncing
                      ? 'Establishing connection…'
                      : isConnected
                        ? `Last sync: ${lastSyncText ?? 'never'}`
                        : 'Not connected — click to authorise'}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex gap-2 flex-none">
                  {isConnected && !isSyncing && (
                    <button onClick={() => onSync(integ.id as IntegrationId)}
                      className="text-xs font-semibold px-2.5 py-1.5 rounded-lg border transition-all"
                      style={{ borderColor: integ.color + '66', color: integ.color }}>
                      Sync
                    </button>
                  )}
                  <button
                    onClick={() => onConnect(integ.id as IntegrationId)}
                    disabled={isSyncing}
                    className="text-xs font-semibold px-3 py-1.5 rounded-lg text-white transition-all disabled:opacity-50"
                    style={{ background: isSyncing ? '#9ca3af' : isConnected ? '#ef4444' : integ.color }}>
                    {isSyncing ? '…' : isConnected ? 'Disconnect' : 'Connect'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Storage usage */}
      <div className="rounded-2xl p-4" style={{ background: LIGHT }}>
        <SectionLabel>Cloud Storage</SectionLabel>
        <div className="space-y-3">
          {[
            { label: 'Google Drive', used: 12.4, total: 15, color: '#34A853' },
            { label: 'Dropbox',      used: 0,    total: 2,  color: '#0061FF' },
          ].map((s) => (
            <div key={s.label}>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-gray-500 font-medium">{s.label}</span>
                <span className="text-gray-400">{s.used} / {s.total} GB</span>
              </div>
              <div className="h-1.5 bg-white/70 rounded-full overflow-hidden">
                <div className="h-full rounded-full"
                  style={{ width: `${(s.used / s.total) * 100}%`, background: s.color, transition: 'width 0.5s' }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Tab: Schedule ─────────────────────────────────────────────────────────────

function ScheduleTab({
  schedule, setSchedule, nextExportDate,
}: {
  schedule: ExportSchedule;
  setSchedule: (v: ExportSchedule | ((prev: ExportSchedule) => ExportSchedule)) => void;
  nextExportDate: string | null;
}) {
  const [saved, setSaved] = useState(false);

  function update(partial: Partial<ExportSchedule>) {
    setSchedule((prev) => ({ ...prev, ...partial }));
  }

  function handleSave() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="p-5 space-y-5">

      {/* Toggle */}
      <div className="flex items-center justify-between p-4 rounded-2xl" style={{ background: LIGHT }}>
        <div>
          <p className="text-sm font-bold text-gray-800">Auto-Export</p>
          <p className="text-xs text-gray-400 mt-0.5">Automatically deliver exports on a recurring schedule</p>
        </div>
        <button
          onClick={() => update({ enabled: !schedule.enabled })}
          className="relative w-12 h-6 rounded-full transition-colors duration-200 flex-none"
          style={{ background: schedule.enabled ? ACCENT : '#d1d5db' }}>
          <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-200 ${schedule.enabled ? 'translate-x-6' : 'translate-x-0.5'}`} />
        </button>
      </div>

      {/* Frequency */}
      <div>
        <SectionLabel>Frequency</SectionLabel>
        <div className="grid grid-cols-3 gap-2">
          {(['daily', 'weekly', 'monthly'] as const).map((f) => (
            <button key={f} onClick={() => update({ frequency: f })}
              disabled={!schedule.enabled}
              className="py-2.5 rounded-xl text-xs font-bold capitalize transition-all disabled:opacity-35"
              style={schedule.frequency === f && schedule.enabled
                ? { background: ACCENT, color: '#fff' }
                : { background: '#f9fafb', color: '#9ca3af', border: '1px solid #f0e0e8' }}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Delivery email */}
      <div>
        <SectionLabel>Deliver to</SectionLabel>
        <input
          value={schedule.email}
          onChange={(e) => update({ email: e.target.value })}
          disabled={!schedule.enabled}
          placeholder="your@email.com"
          type="email"
          className="w-full px-3 py-2.5 text-sm rounded-xl border focus:outline-none focus:ring-2 focus:ring-pink-100 disabled:opacity-40 disabled:bg-gray-50"
          style={{ borderColor: '#f0e0e8' }}
        />
      </div>

      {/* Format */}
      <div>
        <SectionLabel>Format</SectionLabel>
        <div className="grid grid-cols-3 gap-2">
          {(['csv', 'json', 'pdf'] as const).map((f) => (
            <button key={f} onClick={() => update({ format: f })}
              disabled={!schedule.enabled}
              className="py-2 rounded-xl text-xs font-bold uppercase transition-all disabled:opacity-35"
              style={schedule.format === f && schedule.enabled
                ? { background: ACCENT, color: '#fff' }
                : { background: '#f9fafb', color: '#9ca3af', border: '1px solid #f0e0e8' }}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Next export preview */}
      {schedule.enabled && nextExportDate && (
        <div className="rounded-2xl border p-4" style={{ borderColor: '#d1fae5', background: '#f0fdf4' }}>
          <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-1">Next Export</p>
          <p className="text-sm font-bold text-emerald-700">{nextExportDate}</p>
          <p className="text-xs text-emerald-500 mt-0.5">
            {schedule.email ? `→ ${schedule.email}` : '⚠ No delivery email set'}
          </p>
        </div>
      )}

      {/* Save */}
      <button onClick={handleSave}
        className="w-full py-3 rounded-xl text-sm font-bold text-white transition-all"
        style={{ background: saved ? '#34A853' : ACCENT }}>
        {saved ? '✓ Settings Saved' : 'Save Schedule'}
      </button>
    </div>
  );
}

// ── Tab: History ──────────────────────────────────────────────────────────────

function HistoryTab({ history, onClear }: { history: ExportRecord[]; onClear: () => void }) {
  if (history.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-56 gap-3 p-5 text-center">
        <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: LIGHT }}>
          <svg className="w-6 h-6" fill="none" stroke={ACCENT} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <div>
          <p className="text-sm font-semibold text-gray-600">No exports yet</p>
          <p className="text-xs text-gray-400 mt-0.5">
            Every download, email, and sync will appear here
          </p>
        </div>
      </div>
    );
  }

  const LABELS: Record<string, string> = {
    'tax-report': 'Tax Report',
    'monthly-summary': 'Monthly Summary',
    'category-analysis': 'Category Analysis',
    'year-end': 'Year-End Review',
  };

  function destLabel(dest: string) {
    if (dest === 'download')          return '↓ Downloaded';
    if (dest.startsWith('email:'))    return `✉ ${dest.slice(6)}`;
    if (dest === 'google-sheets')     return '↑ Google Sheets';
    if (dest === 'dropbox')           return '↑ Dropbox';
    if (dest === 'onedrive')          return '↑ OneDrive';
    if (dest === 'notion')            return '↑ Notion';
    return dest;
  }

  // Group by calendar date
  const grouped = history.reduce<Record<string, ExportRecord[]>>((acc, r) => {
    const d      = new Date(r.timestamp);
    const today  = new Date();
    const isToday = d.toDateString() === today.toDateString();
    const key    = isToday ? 'Today' : format(d, 'MMMM d, yyyy');
    acc[key] = acc[key] ?? [];
    acc[key].push(r);
    return acc;
  }, {});

  const formatIcons: Record<string, string> = { csv: '📊', json: '{ }', pdf: '📄' };

  return (
    <div className="p-5">
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">
          {history.length} export{history.length !== 1 ? 's' : ''}
        </p>
        <button onClick={onClear} className="text-xs font-semibold text-red-400 hover:text-red-600 transition-colors">
          Clear all
        </button>
      </div>

      <div className="space-y-5">
        {Object.entries(grouped).map(([dateLabel, records]) => (
          <div key={dateLabel}>
            <p className="text-xs font-bold text-gray-300 mb-2">{dateLabel}</p>
            <div className="space-y-2">
              {records.map((r) => (
                <div key={r.id}
                  className="flex items-center gap-3 p-3 rounded-xl border"
                  style={{ borderColor: '#f0e0e8' }}>
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-none text-sm"
                    style={{ background: LIGHT }}>
                    {formatIcons[r.format] ?? '📁'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-gray-700 truncate">
                      {LABELS[r.template] ?? r.template}
                    </p>
                    <p className="text-xs text-gray-400 truncate">
                      {destLabel(r.destination)} · {r.recordCount} records · {r.size}
                    </p>
                  </div>
                  <p className="text-xs text-gray-300 flex-none">
                    {format(new Date(r.timestamp), 'HH:mm')}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
