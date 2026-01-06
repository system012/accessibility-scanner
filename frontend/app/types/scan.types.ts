export type ScanStatus = 'pending' | 'running' | 'completed' | 'failed';
export type ScanResultStatus = 'pending' | 'running' | 'completed' | 'failed';
export type Impact = 'minor' | 'moderate' | 'serious' | 'critical';

export interface AccessibilityViolation {
  id: string;
  impact: Impact;
  description: string;
  help: string;
  helpUrl: string;
  nodes: Array<{
    html: string;
    target: string[];
  }>;
}

export interface ScanResult {
  url: string;
  status: ScanResultStatus;
  violations: AccessibilityViolation[];
  passes: number;
  timestamp: string;
  error?: string;
}

export interface Scan {
  scanId: string;
  urls: string[];
  status: ScanStatus;
  createdAt: string;
  updatedAt: string;
  results: ScanResult[];
  error?: string;
  jobId?: string;
}

export interface CreateScanRequest {
  urls: string[];
}

export interface UpdateScanRequest {
  status?: ScanStatus;
  results?: ScanResult[];
  error?: string;
}
