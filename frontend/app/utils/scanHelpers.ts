import type { Scan, ScanResult } from '../types/scan.types';

export function areAllResultsTerminal(scan?: Scan): boolean {
  if (!scan || !scan.results || scan.results.length === 0) {
    return false;
  }

  return scan.results.every(
    (result) => result.status === 'completed' || result.status === 'failed'
  );
}

export function getCompletedCount(results: ScanResult[]): number {
  return results.filter(
    (result) => result.status === 'completed' || result.status === 'failed'
  ).length;
}

export function getProgressText(completed: number, total: number): string {
  return `${completed} of ${total} URLs scanned`;
}

export function getProgressPercentage(completed: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((completed / total) * 100);
}
