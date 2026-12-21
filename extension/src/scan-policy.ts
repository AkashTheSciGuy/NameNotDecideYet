import { normalizeUrl } from './api.ts';

export function directLinkedInUrl(raw: string): string | null {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:' || parsed.hostname !== 'www.linkedin.com' ||
        parsed.username || parsed.password || parsed.port ||
        !/^\/jobs\/view\/(?:[^/]*-)?\d+\/?$/.test(parsed.pathname)) return null;
    const normalized = normalizeUrl(raw);
    return /^https:\/\/www\.linkedin\.com\/jobs\/view\/\d+\/$/.test(normalized) ? normalized : null;
  } catch { return null; }
}

export type ScanRecord = {
  url: string;
  status: 'pending' | 'running' | 'complete' | 'error';
  at: number;
  result?: import('./api.ts').Verdict;
  message?: string;
};

export const scanKey = (tabId: number) => 'scan:' + tabId;
export const SCAN_TTL = 2 * 60 * 1000;

export function shouldScan(url: string, auto: boolean, record: ScanRecord | undefined, now: number): boolean {
  if (record?.url === url) {
    if (record.status === 'pending') return now - record.at <= SCAN_TTL;
    // Do not repeatedly send the same listing on DOM updates or network failures.
    return false;
  }
  return auto;
}
