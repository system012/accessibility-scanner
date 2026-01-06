import { Readable } from 'stream';
import { IScanRepository } from '../../domain/scan/repositories/IScanRepository';
import { IScanExporter } from '../interfaces/IScanExporter';
import { ScanNotFoundError, ApplicationError } from '../errors/ApplicationErrors';
import { InfrastructureError } from '../../infrastructure/errors/InfrastructureError';

export class ScanExportApplicationService {
  constructor(
    private scanRepository: IScanRepository,
    private exporter: IScanExporter
  ) {}

  async exportScan(scanId: string): Promise<{ stream: Readable; filename: string }> {
    let scan;
    try {
      scan = await this.scanRepository.findById(scanId);
      if (!scan) {
        throw new ScanNotFoundError(scanId);
      }
    } catch (error) {
      if (error instanceof ApplicationError) {
        throw error;
      }
      if (error instanceof InfrastructureError) {
        throw new ApplicationError('Failed to retrieve scan for export', { cause: error });
      }
      throw error;
    }

    try {
      const stream = this.exporter.export(scan);
      const date = new Date().toISOString().split('T')[0];
      const filename = `scan-${scanId}-${date}.${this.exporter.fileExtension}`;

      return { stream, filename };
    } catch (error) {
      if (error instanceof Error) {
        throw new ApplicationError('Failed to export scan', { cause: error });
      }
      throw error;
    }
  }
}
