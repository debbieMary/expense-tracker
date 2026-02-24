export type ExportTemplate = 'tax-report' | 'monthly-summary' | 'category-analysis' | 'year-end';
export type CloudFormat    = 'csv' | 'json' | 'pdf';
export type ScheduleFreq   = 'daily' | 'weekly' | 'monthly';
export type IntegrationId  = 'google-sheets' | 'dropbox' | 'onedrive' | 'notion';
export type IntegStatus    = 'connected' | 'disconnected' | 'syncing';

export interface ExportRecord {
  id:          string;
  template:    ExportTemplate;
  format:      CloudFormat;
  recordCount: number;
  timestamp:   string; // ISO
  destination: string; // 'download' | 'email:addr' | integration id
  size:        string; // e.g. "12 KB"
}

export interface ExportSchedule {
  enabled:    boolean;
  frequency:  ScheduleFreq;
  email:      string;
  format:     CloudFormat;
}

export interface Integration {
  id:       IntegrationId;
  name:     string;
  status:   IntegStatus;
  icon:     string;
  color:    string;
  lastSync?: string; // ISO
}
