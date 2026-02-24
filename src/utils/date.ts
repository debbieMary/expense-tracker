import { format, parseISO, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';

export function formatDisplayDate(dateStr: string): string {
  return format(parseISO(dateStr), 'MMM d, yyyy');
}

export function formatMonthYear(dateStr: string): string {
  return format(parseISO(dateStr + '-01'), 'MMMM yyyy');
}

export function getCurrentMonth(): string {
  return format(new Date(), 'yyyy-MM');
}

export function getTodayISO(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

export function getMonthStart(monthStr: string): string {
  return format(startOfMonth(parseISO(monthStr + '-01')), 'yyyy-MM-dd');
}

export function getMonthEnd(monthStr: string): string {
  return format(endOfMonth(parseISO(monthStr + '-01')), 'yyyy-MM-dd');
}

export function isInDateRange(dateStr: string, start: string, end: string): boolean {
  if (!start && !end) return true;
  const date = parseISO(dateStr);
  const startDate = start ? parseISO(start) : new Date(0);
  const endDate = end ? parseISO(end) : new Date(8640000000000000);
  return isWithinInterval(date, { start: startDate, end: endDate });
}

export function getLast6Months(): string[] {
  const months: string[] = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push(format(d, 'yyyy-MM'));
  }
  return months;
}
