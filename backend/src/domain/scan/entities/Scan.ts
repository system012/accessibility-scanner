import { ScanStatus } from '../valueObjects/ScanStatus';
import { ScanResult } from '../valueObjects/ScanResult';

export class Scan {
  constructor(
    public readonly id: string,
    public readonly urls: string[],
    public status: ScanStatus,
    public readonly createdAt: Date,
    public updatedAt: Date,
    public results: ScanResult[] = [],
    public error?: string,
    public jobId?: string
  ) {
    if (!this.urls || this.urls.length === 0) {
      throw new Error('At least one URL is required');
    }
  }

  public updateStatus(newStatus: ScanStatus): void {
    this.status = newStatus;
    this.updatedAt = new Date();
  }

  public initializeResults(urls: string[]): void {
    this.results = urls.map((url) => ScanResult.createPending(url));
    this.updatedAt = new Date();
  }

  public updateSingleResult(url: string, result: ScanResult): void {
    const index = this.results.findIndex((r) => r.url === url);

    if (index === -1) {
      throw new Error(`Result for URL ${url} not found`);
    }

    this.results[index] = result;
    this.updatedAt = new Date();
  }

  public addResults(results: ScanResult[]): void {
    this.results = results;
    this.status = ScanStatus.completed();
    this.updatedAt = new Date();
  }

  public markAsFailed(errorMessage: string): void {
    this.error = errorMessage;
    this.status = ScanStatus.failed();
    this.updatedAt = new Date();
  }

  public isTerminal(): boolean {
    return this.status.isTerminal();
  }
}
