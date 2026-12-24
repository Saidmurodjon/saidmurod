// Mistake reports: what the site sends and what the admin panel lists.

export interface MistakeReport {
  /** Path only. The query is left out because it can hold a private key (/cv?access=…). */
  pagePath: string;
  quote?: string;
  context?: string;
  comment?: string;
}

export interface MistakeReportRecord {
  id: number;
  pagePath: string;
  quote: string | null;
  context: string | null;
  comment: string | null;
  resolvedAt: string | null;
  createdAt: string;
}

// Shared so that the browser cuts long selections to what the API accepts.
export const MISTAKE_LIMITS = { pagePath: 300, quote: 500, context: 600, comment: 1000 } as const;
