import { Expense, Category, CategorySummary, MonthlySummary, CATEGORIES } from '@/types/expense';
import { format, parseISO } from 'date-fns';

export function getCategorySummaries(expenses: Expense[]): CategorySummary[] {
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  return CATEGORIES.map((category) => {
    const categoryExpenses = expenses.filter((e) => e.category === category);
    const categoryTotal = categoryExpenses.reduce((sum, e) => sum + e.amount, 0);
    return {
      category,
      total: categoryTotal,
      count: categoryExpenses.length,
      percentage: total > 0 ? (categoryTotal / total) * 100 : 0,
    };
  }).sort((a, b) => b.total - a.total);
}

export function getMonthlySummaries(expenses: Expense[], months: string[]): MonthlySummary[] {
  return months.map((month) => {
    const monthExpenses = expenses.filter((e) => e.date.startsWith(month));
    return {
      month,
      total: monthExpenses.reduce((sum, e) => sum + e.amount, 0),
      count: monthExpenses.length,
    };
  });
}

export function getCurrentMonthTotal(expenses: Expense[]): number {
  const currentMonth = format(new Date(), 'yyyy-MM');
  return expenses
    .filter((e) => e.date.startsWith(currentMonth))
    .reduce((sum, e) => sum + e.amount, 0);
}

export function getTopCategory(expenses: Expense[]): Category | null {
  if (expenses.length === 0) return null;
  const summaries = getCategorySummaries(expenses);
  const top = summaries.find((s) => s.total > 0);
  return top ? top.category : null;
}

export function getAverageExpense(expenses: Expense[]): number {
  if (expenses.length === 0) return 0;
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  return total / expenses.length;
}
