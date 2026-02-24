'use client';

import { useState } from 'react';
import { Expense, Category, CATEGORIES, CATEGORY_COLORS } from '@/types/expense';
import { getTodayISO } from '@/utils/date';
import { parseCurrencyInput } from '@/utils/currency';
import CategoryIcon from '@/components/UI/CategoryIcon';

interface FormData { date: string; amount: string; category: Category; description: string; }
interface FormErrors { date?: string; amount?: string; description?: string; }

const ACCENT = '#C9849A';
const BORDER = '#fce8ee';
const LABEL  = '#D4A0B0';

export default function ExpenseForm({
  onSubmit,
  onCancel,
  initialData,
}: {
  onSubmit: (data: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onCancel: () => void;
  initialData?: Expense;
}) {
  const [formData, setFormData] = useState<FormData>({
    date:        initialData?.date        ?? getTodayISO(),
    amount:      initialData?.amount?.toString() ?? '',
    category:    initialData?.category   ?? 'Food',
    description: initialData?.description ?? '',
  });
  const [errors, setErrors]         = useState<FormErrors>({});
  const [isSubmitting, setSubmitting] = useState(false);

  function validate(): FormErrors {
    const e: FormErrors = {};
    if (!formData.date) e.date = 'Date is required';
    const amt = parseCurrencyInput(formData.amount);
    if (!formData.amount)   e.amount = 'Amount is required';
    else if (amt <= 0)      e.amount = 'Must be greater than 0';
    else if (amt > 1000000) e.amount = 'Amount too large';
    if (!formData.description.trim())       e.description = 'Description is required';
    else if (formData.description.length < 2) e.description = 'Too short';
    return e;
  }

  async function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setSubmitting(true);
    try {
      onSubmit({
        date: formData.date,
        amount: parseCurrencyInput(formData.amount),
        category: formData.category,
        description: formData.description.trim(),
      });
    } finally { setSubmitting(false); }
  }

  function set<K extends keyof FormData>(field: K, val: FormData[K]) {
    setFormData((p) => ({ ...p, [field]: val }));
    if (errors[field as keyof FormErrors]) setErrors((p) => ({ ...p, [field]: undefined }));
  }

  const input = (hasErr: boolean) =>
    `w-full px-3 py-2.5 rounded-xl border text-gray-800 text-sm outline-none transition-colors ${
      hasErr ? 'border-red-300 bg-red-50' : 'hover:border-pink-300 focus:border-[#C9849A]'
    }`;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">

      {/* Date */}
      <div>
        <label style={{ color: LABEL }} className="block text-xs font-semibold uppercase tracking-wider mb-1.5">Date</label>
        <input type="date" value={formData.date} max={getTodayISO()}
          onChange={(e) => set('date', e.target.value)}
          style={{ borderColor: errors.date ? '' : BORDER }}
          className={input(!!errors.date)} />
        {errors.date && <p className="mt-1 text-xs text-red-500">{errors.date}</p>}
      </div>

      {/* Amount */}
      <div>
        <label style={{ color: LABEL }} className="block text-xs font-semibold uppercase tracking-wider mb-1.5">Amount (USD)</label>
        <div className="relative">
          <span style={{ color: ACCENT }} className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold">$</span>
          <input type="number" step="0.01" min="0.01" placeholder="0.00"
            value={formData.amount} onChange={(e) => set('amount', e.target.value)}
            style={{ borderColor: errors.amount ? '' : BORDER }}
            className={`${input(!!errors.amount)} pl-7`} />
        </div>
        {errors.amount && <p className="mt-1 text-xs text-red-500">{errors.amount}</p>}
      </div>

      {/* Category */}
      <div>
        <label style={{ color: LABEL }} className="block text-xs font-semibold uppercase tracking-wider mb-1.5">Category</label>
        <div className="grid grid-cols-3 gap-2">
          {CATEGORIES.map((cat) => {
            const sel = formData.category === cat;
            return (
              <button key={cat} type="button" onClick={() => set('category', cat)}
                style={{
                  borderColor: sel ? ACCENT : BORDER,
                  background:  sel ? '#fff0f5' : '#fff',
                  color:       sel ? ACCENT    : '#888',
                }}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-medium transition-all">
                <span style={{ color: sel ? ACCENT : CATEGORY_COLORS[cat] }}>
                  <CategoryIcon category={cat} size={15} />
                </span>
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Description */}
      <div>
        <label style={{ color: LABEL }} className="block text-xs font-semibold uppercase tracking-wider mb-1.5">Description</label>
        <input type="text" placeholder="What did you spend on?"
          value={formData.description} maxLength={200}
          onChange={(e) => set('description', e.target.value)}
          style={{ borderColor: errors.description ? '' : BORDER }}
          className={input(!!errors.description)} />
        {errors.description && <p className="mt-1 text-xs text-red-500">{errors.description}</p>}
        <p style={{ color: '#E0B8C4' }} className="mt-1 text-xs text-right">{formData.description.length}/200</p>
      </div>

      {/* Buttons */}
      <div className="flex gap-3 pt-1">
        <button type="button" onClick={onCancel}
          style={{ border: `1px solid ${BORDER}`, color: ACCENT }}
          className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-pink-50 transition-colors">
          Cancel
        </button>
        <button type="submit" disabled={isSubmitting}
          style={{ background: ACCENT }}
          className="flex-1 px-4 py-2.5 rounded-xl text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity">
          {isSubmitting ? 'Saving…' : initialData ? 'Update' : 'Add Expense'}
        </button>
      </div>
    </form>
  );
}
