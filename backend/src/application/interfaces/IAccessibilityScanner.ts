import { ScanResult } from "../../domain/scan/valueObjects/ScanResult";

export interface IAccessibilityScanner {
  scanUrl(url: string): Promise<ScanResult>;
  closeBrowser(): Promise<void>;
}
