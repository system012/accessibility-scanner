export interface QueueJobData {
  scanId: string;
  urls: string[];
}

export interface IQueueService {
  addScanJob(scanId: string, urls: string[]): Promise<string>;
  getJobStatus(
    jobId: string,
  ): Promise<"pending" | "running" | "completed" | "error" | null>;
  removeScanJob(jobId: string): Promise<void>;
  close(): Promise<void>;
}
