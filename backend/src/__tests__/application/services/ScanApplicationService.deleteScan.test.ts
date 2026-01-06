import { describe, it, expect, beforeEach, vi } from "vitest";
import { ScanApplicationService } from "../../../application/services/ScanApplicationService";
import { IScanRepository } from "../../../domain/scan/repositories/IScanRepository";
import { IQueueService } from "../../../application/interfaces/IQueueService";
import { IIdGenerator } from "../../../application/interfaces/IIdGenerator";
import { ScanValidationService } from "../../../domain/scan/services/ScanValidationService";
import { Scan } from "../../../domain/scan/entities/Scan";
import { ScanStatus } from "../../../domain/scan/valueObjects/ScanStatus";
import {
  ValidationError,
  NotFoundError,
} from "../../../application/errors/ApplicationErrors";

describe("ScanApplicationService - deleteScan", () => {
  let scanApplicationService: ScanApplicationService;
  let mockScanRepository: IScanRepository;
  let mockQueueService: IQueueService;
  let mockValidationService: ScanValidationService;
  let mockIdGenerator: IIdGenerator;

  beforeEach(() => {
    mockScanRepository = {
      save: vi.fn(),
      findById: vi.fn(),
      findAll: vi.fn(),
      update: vi.fn(),
      getPendingScansCount: vi.fn(),
      delete: vi.fn(),
    } as IScanRepository;

    mockQueueService = {
      addScanJob: vi.fn(),
      getJobStatus: vi.fn(),
      removeScanJob: vi.fn(),
      close: vi.fn(),
    } as IQueueService;

    mockValidationService = new ScanValidationService();

    mockIdGenerator = {
      generate: vi.fn().mockReturnValue("507f1f77bcf86cd799439011"),
      isValid: vi.fn((id: string) => /^[a-f0-9]{24}$/.test(id)),
    } as IIdGenerator;

    scanApplicationService = new ScanApplicationService(
      mockScanRepository,
      mockQueueService,
      mockValidationService,
      mockIdGenerator
    );
  });

  describe("when deleting a scan", () => {
    it("should successfully delete an existing scan without a job", async () => {
      const scanId = "507f1f77bcf86cd799439011";
      const scan = new Scan(
        scanId,
        ["https://example.com"],
        ScanStatus.completed(),
        new Date(),
        new Date()
      );

      vi.mocked(mockScanRepository.findById).mockResolvedValue(scan);
      vi.mocked(mockScanRepository.delete).mockResolvedValue(undefined);

      await scanApplicationService.deleteScan(scanId);

      expect(mockScanRepository.findById).toHaveBeenCalledWith(scanId);
      expect(mockScanRepository.delete).toHaveBeenCalledWith(scanId);
      expect(mockQueueService.removeScanJob).not.toHaveBeenCalled();
    });

    it("should delete scan and remove associated queue job", async () => {
      const scanId = "507f1f77bcf86cd799439011";
      const jobId = "job-123";
      const scan = new Scan(
        scanId,
        ["https://example.com"],
        ScanStatus.pending(),
        new Date(),
        new Date(),
        [],
        undefined,
        jobId
      );

      vi.mocked(mockScanRepository.findById).mockResolvedValue(scan);
      vi.mocked(mockScanRepository.delete).mockResolvedValue(undefined);
      vi.mocked(mockQueueService.removeScanJob).mockResolvedValue(undefined);

      await scanApplicationService.deleteScan(scanId);

      expect(mockScanRepository.findById).toHaveBeenCalledWith(scanId);
      expect(mockQueueService.removeScanJob).toHaveBeenCalledWith(jobId);
      expect(mockScanRepository.delete).toHaveBeenCalledWith(scanId);
    });

    it("should throw ValidationError for invalid scan ID format", async () => {
      const invalidScanId = "not-a-valid-uuid";

      await expect(
        scanApplicationService.deleteScan(invalidScanId)
      ).rejects.toThrow(ValidationError);

      expect(mockScanRepository.findById).not.toHaveBeenCalled();
      expect(mockScanRepository.delete).not.toHaveBeenCalled();
    });

    it("should throw NotFoundError when scan does not exist", async () => {
      const scanId = "507f1f77bcf86cd799439011";

      vi.mocked(mockScanRepository.findById).mockResolvedValue(null);

      await expect(
        scanApplicationService.deleteScan(scanId)
      ).rejects.toThrow(NotFoundError);

      expect(mockScanRepository.findById).toHaveBeenCalledWith(scanId);
      expect(mockScanRepository.delete).not.toHaveBeenCalled();
    });

    it("should still delete scan even if queue job removal fails", async () => {
      const scanId = "507f1f77bcf86cd799439011";
      const jobId = "job-456";
      const scan = new Scan(
        scanId,
        ["https://example.com"],
        ScanStatus.running(),
        new Date(),
        new Date(),
        [],
        undefined,
        jobId
      );

      vi.mocked(mockScanRepository.findById).mockResolvedValue(scan);
      vi.mocked(mockQueueService.removeScanJob).mockRejectedValue(
        new Error("Expected test error: Queue service error")
      );
      vi.mocked(mockScanRepository.delete).mockResolvedValue(undefined);

      await scanApplicationService.deleteScan(scanId);

      expect(mockQueueService.removeScanJob).toHaveBeenCalledWith(jobId);
      expect(mockScanRepository.delete).toHaveBeenCalledWith(scanId);
    });

    it("should delete scan gracefully when job is actively processing", async () => {
      const scanId = "507f1f77bcf86cd799439011";
      const jobId = "job-789";
      const scan = new Scan(
        scanId,
        ["https://example.com"],
        ScanStatus.running(),
        new Date(),
        new Date(),
        [],
        undefined,
        jobId
      );

      vi.mocked(mockScanRepository.findById).mockResolvedValue(scan);
      vi.mocked(mockQueueService.removeScanJob).mockResolvedValue(undefined);
      vi.mocked(mockScanRepository.delete).mockResolvedValue(undefined);

      await scanApplicationService.deleteScan(scanId);

      expect(mockQueueService.removeScanJob).toHaveBeenCalledWith(jobId);
      expect(mockQueueService.removeScanJob).toHaveBeenCalledWith(jobId);
      expect(mockScanRepository.delete).toHaveBeenCalledWith(scanId);
    });
  });
});
