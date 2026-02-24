export type Category =
  | 'Food'
  | 'Transportation'
  | 'Entertainment'
  | 'Shopping'
  | 'Bills'
  | 'Other';

export interface Expense {
  id: string;
  date: string; // ISO date string YYYY-MM-DD
  amount: number;
  category: Category;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface ExpenseFilters {
  startDate: string;
  endDate: string;
  category: Category | 'All';
  search: string;
}

export interface CategorySummary {
  category: Category;
  total: number;
  count: number;
  percentage: number;
}

export interface MonthlySummary {
  month: string; // YYYY-MM
  total: number;
  count: number;
}

export const CATEGORIES: Category[] = [
  'Food',
  'Transportation',
  'Entertainment',
  'Shopping',
  'Bills',
  'Other',
];

export const CATEGORY_COLORS: Record<Category, string> = {
  Food:           '#D4889A', // rosa palo suave
  Transportation: '#B0A8D0', // lavanda suave
  Entertainment:  '#D4A8C0', // malva claro
  Shopping:       '#D4B090', // durazno/albaricoque
  Bills:          '#90B8A8', // sage/menta suave
  Other:          '#B8B0A8', // gris cálido
};
