import { get, post, del } from './client';
import type {
  Scan,
  CreateScanRequest,
  AccessibilityViolation,
  ScanResult,
} from '../types/scan.types';

interface ViolationResponse {
  ruleId: string;
  impact: string;
  description: string;
  helpUrl: string;
  nodes: Array<{
    html: string;
    target: string[];
  }>;
}

interface ScanResultResponse {
  url: string;
  status: string;
  violations: ViolationResponse[];
  timestamp: string;
  error?: string;
  passes: number;
}

interface ScanResponse {
  scanId: string;
  urls: string[];
  status: string;
  createdAt: string;
  updatedAt: string;
  results: ScanResultResponse[];
  error?: string;
}

interface ScanListResponse {
  scans: ScanResponse[];
  total: number;
}

export async function createScan(urls: string[]): Promise<Scan> {
  const request: CreateScanRequest = { urls };
  const response = await post<ScanResponse>('/scan', request);
  return transformScan(response);
}

export async function getScanById(scanId: string): Promise<Scan> {
  const response = await get<ScanResponse>(`/scan/${scanId}`);
  return transformScan(response);
}

export async function getAllScans(): Promise<Scan[]> {
  const response = await get<ScanListResponse>('/scan/list');
  return response.scans.map(transformScan);
}

export async function deleteScan(scanId: string): Promise<void> {
  await del(`/scan/${scanId}`);
}

function transformViolation(violation: ViolationResponse): AccessibilityViolation {
  return {
    id: violation.ruleId,
    impact: violation.impact as AccessibilityViolation['impact'],
    description: violation.description,
    help: violation.description,
    helpUrl: violation.helpUrl,
    nodes: violation.nodes,
  };
}

function transformScanResult(result: ScanResultResponse): ScanResult {
  return {
    url: result.url,
    status: result.status as ScanResult['status'],
    violations: result.violations.map(transformViolation),
    passes: result.passes,
    timestamp: result.timestamp,
    error: result.error,
  };
}

function transformScan(backendScan: ScanResponse): Scan {
  return {
    scanId: backendScan.scanId,
    urls: backendScan.urls,
    status: backendScan.status as Scan['status'],
    createdAt: backendScan.createdAt,
    updatedAt: backendScan.updatedAt,
    results: backendScan.results.map(transformScanResult),
    error: backendScan.error,
  };
}
