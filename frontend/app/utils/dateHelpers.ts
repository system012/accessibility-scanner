/**
 * Formats an ISO date string to a human-readable format.
 * Uses relative time format for recent dates (< 24 hours ago),
 * and absolute date format for older dates.
 *
 * @param dateString - ISO 8601 date string
 * @returns Formatted date string (e.g., "2 hours ago" or "Jan 15, 2025")
 */
export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

  if (diffHours < 24 && diffHours >= 0) {
    if (diffHours === 0) {
      const diffMinutes = Math.floor(diffMs / (1000 * 60));
      if (diffMinutes === 0) {
        return 'just now';
      }
      return new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(
        -diffMinutes,
        'minute'
      );
    }
    return new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(
      -diffHours,
      'hour'
    );
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}
