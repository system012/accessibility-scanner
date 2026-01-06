import { Job } from "bullmq";
import { QueueJobData } from "../../../application/interfaces/IQueueService";
import { IAccessibilityScanner } from "../../../application/interfaces/IAccessibilityScanner";
import { IScanRepository } from "../../../domain/scan/repositories/IScanRepository";
import { ScanStatus } from "../../../domain/scan/valueObjects/ScanStatus";
import { ScanResult } from "../../../domain/scan/valueObjects/ScanResult";

export class ScanProcessor {
  constructor(
    private readonly scanner: IAccessibilityScanner,
    private readonly scanRepository: IScanRepository
  ) {}

  public async process(job: Job<QueueJobData>): Promise<void> {
    const { scanId, urls } = job.data;

    try {
      const scan = await this.scanRepository.findById(scanId);

      if (!scan) {
        throw new Error(`Scan with ID ${scanId} not found`);
      }

      scan.updateStatus(ScanStatus.running());
      await this.scanRepository.update(scan);

      for (const url of urls) {
        const runningResult = ScanResult.createRunning(url);
        scan.updateSingleResult(url, runningResult);
        await this.scanRepository.update(scan);
        console.log(`Scanning URL: ${url}`);

        const result = await this.scanner.scanUrl(url);
        console.log(`Completed scan for URL: ${url}`);

        scan.updateSingleResult(url, result);
        await this.scanRepository.update(scan);
      }

      const successfulResults = scan.results.filter((r) => r.status.isCompleted()).length;
      const status = successfulResults > 0 ? ScanStatus.completed() : ScanStatus.failed();
      scan.updateStatus(status);

      await this.scanRepository.update(scan);

      console.log(
        `Scan ${scanId} completed with ${successfulResults}/${urls.length} successful results`
      );
    } catch (error) {
      console.error(`Scan ${scanId} failed:`, error);

      try {
        const scan = await this.scanRepository.findById(scanId);
        if (scan) {
          const errorMessage =
            error instanceof Error ? error.message : "Unknown error occurred";
          scan.markAsFailed(errorMessage);
          await this.scanRepository.update(scan);
        }
      } catch (updateError) {
        console.error(
          `Failed to update scan status for ${scanId}:`,
          updateError
        );
      }

      throw error;
    }
  }
}
