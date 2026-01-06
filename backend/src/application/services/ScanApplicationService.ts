import { Scan } from "../../domain/scan/entities/Scan";
import { ScanStatus } from "../../domain/scan/valueObjects/ScanStatus";
import { ScanResultStatus } from "../../domain/scan/valueObjects/ScanResultStatus";
import { ScanResult } from "../../domain/scan/valueObjects/ScanResult";
import { IScanRepository } from "../../domain/scan/repositories/IScanRepository";
import { ScanValidationService } from "../../domain/scan/services/ScanValidationService";
import { IQueueService } from "../interfaces/IQueueService";
import { IIdGenerator } from "../interfaces/IIdGenerator";
import { CreateScanRequest } from "../dtos/CreateScanRequest";
import { ScanResponse } from "../dtos/ScanResponse";
import { UpdateScanRequest } from "../dtos/UpdateScanRequest";
import {
  ValidationError,
  ScanNotFoundError,
  ConflictError,
  ApplicationError,
} from "../errors/ApplicationErrors";
import { InfrastructureError as InfrastructureErrorBase } from "../../infrastructure/errors/InfrastructureError";

export class ScanApplicationService {
  constructor(
    private readonly scanRepository: IScanRepository,
    private readonly queueService: IQueueService,
    private readonly validationService: ScanValidationService,
    private readonly idGenerator: IIdGenerator
  ) {}

  public async createScan(request: CreateScanRequest): Promise<ScanResponse> {
    try {
      this.validationService.validateUrls(request.urls);
    } catch (error) {
      if (error instanceof Error) {
        throw new ValidationError(error.message);
      }
      throw new ValidationError("URL validation failed");
    }

    const scanId = this.idGenerator.generate();
    const scan = new Scan(
      scanId,
      request.urls,
      ScanStatus.pending(),
      new Date(),
      new Date()
    )
    scan.initializeResults(request.urls);

    try {
      await this.scanRepository.save(scan);
    } catch (error) {
      if (error instanceof InfrastructureErrorBase) {
        throw new ApplicationError('Failed to create scan', { cause: error });
      }
      throw error;
    }

    try {
      const jobId = await this.queueService.addScanJob(scanId, request.urls);
      scan.jobId = jobId;
      await this.scanRepository.update(scan);
    } catch (error) {
      await this.handleJobCreationFailure(scan);
      if (error instanceof InfrastructureErrorBase) {
        throw new ApplicationError('Failed to queue scan job', { cause: error });
      }
      throw error;
    }

    return ScanResponse.fromScan(scan);
  }

  private async handleJobCreationFailure(
    scan: Scan,
  ): Promise<void> {
    try {
      scan.markAsFailed("Failed to queue scan job");
      await this.scanRepository.update(scan);
    } catch (updateError) {
      console.error("Failed to mark scan as failed:", updateError);
    }
  }

  public async getScanById(scanIdString: string): Promise<ScanResponse> {
    if (!this.idGenerator.isValid(scanIdString)) {
      throw new ValidationError("Invalid scan ID format");
    }

    try {
      const scan = await this.scanRepository.findById(scanIdString);

      if (!scan) {
        throw new ScanNotFoundError(scanIdString);
      }

      return ScanResponse.fromScan(scan);
    } catch (error) {
      if (error instanceof ApplicationError) {
        throw error;
      }
      if (error instanceof InfrastructureErrorBase) {
        throw new ApplicationError('Failed to retrieve scan', { cause: error });
      }
      throw error;
    }
  }

  public async getAllScans(): Promise<ScanResponse[]> {
    try {
      const scans = await this.scanRepository.findAll();
      return scans.map((scan) => ScanResponse.fromScan(scan));
    } catch (error) {
      if (error instanceof ApplicationError) {
        throw error;
      }
      if (error instanceof InfrastructureErrorBase) {
        throw new ApplicationError('Failed to retrieve scans', { cause: error });
      }
      throw error;
    }
  }

  public async markScanAsFailed(
    scanIdString: string,
    errorMessage: string
  ): Promise<ScanResponse> {
    if (!this.idGenerator.isValid(scanIdString)) {
      throw new ValidationError("Invalid scan ID format");
    }

    try {
      const scan = await this.scanRepository.findById(scanIdString);

      if (!scan) {
        throw new ScanNotFoundError(scanIdString);
      }

      scan.markAsFailed(errorMessage);
      await this.scanRepository.update(scan);

      return ScanResponse.fromScan(scan);
    } catch (error) {
      if (error instanceof ApplicationError) {
        throw error;
      }
      if (error instanceof InfrastructureErrorBase) {
        throw new ApplicationError('Failed to mark scan as failed', { cause: error });
      }
      throw error;
    }
  }

  public async updateScan(
    scanIdString: string,
    request: UpdateScanRequest
  ): Promise<ScanResponse> {
    if (!this.idGenerator.isValid(scanIdString)) {
      throw new ValidationError("Invalid scan ID format");
    }

    let existingScan;
    try {
      existingScan = await this.scanRepository.findById(scanIdString);

      if (!existingScan) {
        throw new ScanNotFoundError(scanIdString);
      }
    } catch (error) {
      if (error instanceof ApplicationError) {
        throw error;
      }
      if (error instanceof InfrastructureErrorBase) {
        throw new ApplicationError('Failed to retrieve scan for update', { cause: error });
      }
      throw error;
    }

    if (existingScan.jobId) {
      const jobStatus = await this.queueService.getJobStatus(existingScan.jobId);

      if (jobStatus === "pending" || jobStatus === "running") {
        throw new ConflictError(
          `Cannot update scan while job is ${jobStatus}. Please wait for the scan to complete.`
        );
      }
    }

    try {
      this.validationService.validateUrls(request.urls);
    } catch (error) {
      if (error instanceof Error) {
        throw new ValidationError(error.message);
      }
      throw new ValidationError("URL validation failed");
    }

    try {
      this.validationService.validateScanStatus(request.status);
    } catch (error) {
      if (error instanceof Error) {
        throw new ValidationError(error.message);
      }
      throw new ValidationError("Status validation failed");
    }

    const newStatus = ScanStatus.fromString(request.status);

    const newResults = request.results.map((resultDto) => {
      try {
        this.validationService.validateScanResultStatus(resultDto.status);
      } catch (error) {
        if (error instanceof Error) {
          throw new ValidationError(error.message);
        }
        throw new ValidationError("Result status validation failed");
      }

      const resultStatus = ScanResultStatus.fromString(resultDto.status);
      return new ScanResult(
        resultDto.url,
        resultStatus,
        resultDto.violations,
        resultDto.passes,
        new Date(resultDto.timestamp),
        resultDto.error
      );
    });

    const updatedScan = new Scan(
      existingScan.id,
      request.urls,
      newStatus,
      existingScan.createdAt,
      new Date(),
      newResults,
      request.error ?? undefined,
      existingScan.jobId
    );

    try {
      await this.scanRepository.update(updatedScan);
    } catch (error) {
      if (error instanceof InfrastructureErrorBase) {
        throw new ApplicationError('Failed to update scan', { cause: error });
      }
      throw error;
    }

    return ScanResponse.fromScan(updatedScan);
  }

  public async deleteScan(scanIdString: string): Promise<void> {
    if (!this.idGenerator.isValid(scanIdString)) {
      throw new ValidationError("Invalid scan ID format");
    }

    let scan;
    try {
      scan = await this.scanRepository.findById(scanIdString);

      if (!scan) {
        throw new ScanNotFoundError(scanIdString);
      }
    } catch (error) {
      if (error instanceof ApplicationError) {
        throw error;
      }
      if (error instanceof InfrastructureErrorBase) {
        throw new ApplicationError('Failed to retrieve scan for deletion', { cause: error });
      }
      throw error;
    }

    if (scan.jobId) {
      try {
        await this.queueService.removeScanJob(scan.jobId);
      } catch (error) {
        console.error(`Failed to remove job ${scan.jobId} from queue:`, error);
      }
    }

    try {
      await this.scanRepository.delete(scanIdString);
    } catch (error) {
      if (error instanceof InfrastructureErrorBase) {
        throw new ApplicationError('Failed to delete scan', { cause: error });
      }
      throw error;
    }
  }

}
