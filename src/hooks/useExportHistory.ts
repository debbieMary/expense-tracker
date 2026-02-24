'use client';

import { useLocalStorage } from './useLocalStorage';
import { ExportRecord } from '@/types/cloud';

export function useExportHistory() {
  const [history, setHistory] = useLocalStorage<ExportRecord[]>('export-history-v3', []);

  function addRecord(record: Omit<ExportRecord, 'id'>) {
    setHistory((prev) => [
      { ...record, id: crypto.randomUUID() },
      ...prev.slice(0, 19), // keep last 20
    ]);
  }

  function clearHistory() {
    setHistory([]);
  }

  return { history, addRecord, clearHistory };
}
