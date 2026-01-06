import type { Impact, AccessibilityViolation } from '../types/scan.types';

export function groupBySeverity(
  violations: AccessibilityViolation[]
): Record<Impact, AccessibilityViolation[]> {
  const grouped: Record<Impact, AccessibilityViolation[]> = {
    critical: [],
    serious: [],
    moderate: [],
    minor: [],
  };

  violations.forEach((violation) => {
    grouped[violation.impact].push(violation);
  });

  return grouped;
}

export function getSeverityColor(impact: Impact): string {
  const colorMap: Record<Impact, string> = {
    critical: 'red',
    serious: 'orange',
    moderate: 'yellow',
    minor: 'blue',
  };

  return colorMap[impact];
}

export function getSeverityOrder(): Impact[] {
  return ['critical', 'serious', 'moderate', 'minor'];
}
