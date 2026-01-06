import { describe, it, expect, beforeEach, vi } from "vitest";
import { ScanApplicationService } from "../../../application/services/ScanApplicationService";
import { IScanRepository } from "../../../domain/scan/repositories/IScanRepository";
import { IQueueService } from "../../../application/interfaces/IQueueService";
import { IIdGenerator } from "../../../application/interfaces/IIdGenerator";
import { ScanValidationService } from "../../../domain/scan/services/ScanValidationService";
import { Scan } from "../../../domain/scan/entities/Scan";
import { ScanStatus } from "../../../domain/scan/valueObjects/ScanStatus";
import { UpdateScanRequest } from "../../../application/dtos/UpdateScanRequest";
import {
  ValidationError,
  NotFoundError,
  ConflictError,
} from "../../../application/errors/ApplicationErrors";

describe("ScanApplicationService - updateScan", () => {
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

  describe("successful updates", () => {
    it("should successfully update scan with all required fields", async () => {
      const scanId = "507f1f77bcf86cd799439011";
      const originalScan = new Scan(
        scanId,
        ["https://example.com"],
        ScanStatus.pending(),
        new Date("2024-01-01"),
        new Date("2024-01-01")
      );

      const updateRequest = new UpdateScanRequest(
        ["https://updated.com"],
        "completed",
        [
          {
            url: "https://updated.com",
            status: "completed",
            violations: [],
            passes: 10,
            timestamp: new Date().toISOString(),
          },
        ],
        null
      );

      vi.mocked(mockScanRepository.findById).mockResolvedValue(originalScan);
      vi.mocked(mockScanRepository.update).mockResolvedValue(undefined);

      const result = await scanApplicationService.updateScan(
        scanId,
        updateRequest
      );

      expect(mockScanRepository.findById).toHaveBeenCalledWith(scanId);
      expect(mockScanRepository.update).toHaveBeenCalled();
      expect(result.scanId).toBe(scanId);
      expect(result.urls).toEqual(["https://updated.com"]);
      expect(result.status).toBe("completed");
    });

    it("should preserve immutable fields (scanId, createdAt, jobId)", async () => {
      const scanId = "507f1f77bcf86cd799439011";
      const originalCreatedAt = new Date("2024-01-01");
      const jobId = "job-123";
      const originalScan = new Scan(
        scanId,
        ["https://example.com"],
        ScanStatus.completed(),
        originalCreatedAt,
        new Date("2024-01-02"),
        [],
        undefined,
        jobId
      );

      const updateRequest = new UpdateScanRequest(
        ["https://updated.com"],
        "completed",
        [],
        null
      );

      vi.mocked(mockScanRepository.findById).mockResolvedValue(originalScan);
      vi.mocked(mockQueueService.getJobStatus).mockResolvedValue("completed");
      vi.mocked(mockScanRepository.update).mockResolvedValue(undefined);

      const result = await scanApplicationService.updateScan(
        scanId,
        updateRequest
      );

      expect(result.scanId).toBe(scanId);
      expect(result.createdAt).toBe(originalCreatedAt.toISOString());
    });

    it("should allow update when jobId is null", async () => {
      const scanId = "507f1f77bcf86cd799439011";
      const originalScan = new Scan(
        scanId,
        ["https://example.com"],
        ScanStatus.pending(),
        new Date(),
        new Date(),
        [],
        undefined,
        undefined
      );

      const updateRequest = new UpdateScanRequest(
        ["https://example.com"],
        "completed",
        [],
        null
      );

      vi.mocked(mockScanRepository.findById).mockResolvedValue(originalScan);
      vi.mocked(mockScanRepository.update).mockResolvedValue(undefined);

      await expect(
        scanApplicationService.updateScan(scanId, updateRequest)
      ).resolves.toBeDefined();

      expect(mockQueueService.getJobStatus).not.toHaveBeenCalled();
    });

    it("should allow update when job status is completed", async () => {
      const scanId = "507f1f77bcf86cd799439011";
      const originalScan = new Scan(
        scanId,
        ["https://example.com"],
        ScanStatus.completed(),
        new Date(),
        new Date(),
        [],
        undefined,
        "job-123"
      );

      const updateRequest = new UpdateScanRequest(
        ["https://example.com"],
        "completed",
        [],
        null
      );

      vi.mocked(mockScanRepository.findById).mockResolvedValue(originalScan);
      vi.mocked(mockQueueService.getJobStatus).mockResolvedValue("completed");
      vi.mocked(mockScanRepository.update).mockResolvedValue(undefined);

      await expect(
        scanApplicationService.updateScan(scanId, updateRequest)
      ).resolves.toBeDefined();

      expect(mockQueueService.getJobStatus).toHaveBeenCalledWith("job-123");
    });

    it("should allow update when job status is error", async () => {
      const scanId = "507f1f77bcf86cd799439011";
      const originalScan = new Scan(
        scanId,
        ["https://example.com"],
        ScanStatus.failed(),
        new Date(),
        new Date(),
        [],
        "Error message",
        "job-123"
      );

      const updateRequest = new UpdateScanRequest(
        ["https://example.com"],
        "pending",
        [],
        null
      );

      vi.mocked(mockScanRepository.findById).mockResolvedValue(originalScan);
      vi.mocked(mockQueueService.getJobStatus).mockResolvedValue("error");
      vi.mocked(mockScanRepository.update).mockResolvedValue(undefined);

      await expect(
        scanApplicationService.updateScan(scanId, updateRequest)
      ).resolves.toBeDefined();

      expect(mockQueueService.getJobStatus).toHaveBeenCalledWith("job-123");
    });
  });

  describe("validation errors", () => {
    it("should throw ValidationError for invalid scan ID format", async () => {
      const invalidScanId = "not-a-valid-uuid";
      const updateRequest = new UpdateScanRequest(
        ["https://example.com"],
        "completed",
        [],
        null
      );

      await expect(
        scanApplicationService.updateScan(invalidScanId, updateRequest)
      ).rejects.toThrow(ValidationError);

      expect(mockScanRepository.findById).not.toHaveBeenCalled();
    });

    it("should throw NotFoundError when scan doesn't exist", async () => {
      const scanId = "507f1f77bcf86cd799439011";
      const updateRequest = new UpdateScanRequest(
        ["https://example.com"],
        "completed",
        [],
        null
      );

      vi.mocked(mockScanRepository.findById).mockResolvedValue(null);

      await expect(
        scanApplicationService.updateScan(scanId, updateRequest)
      ).rejects.toThrow(NotFoundError);

      expect(mockScanRepository.findById).toHaveBeenCalledWith(scanId);
      expect(mockScanRepository.update).not.toHaveBeenCalled();
    });
  });

  describe("conflict errors - active jobs", () => {
    it("should throw ConflictError when job status is pending", async () => {
      const scanId = "507f1f77bcf86cd799439011";
      const originalScan = new Scan(
        scanId,
        ["https://example.com"],
        ScanStatus.pending(),
        new Date(),
        new Date(),
        [],
        undefined,
        "job-123"
      );

      const updateRequest = new UpdateScanRequest(
        ["https://example.com"],
        "completed",
        [],
        null
      );

      vi.mocked(mockScanRepository.findById).mockResolvedValue(originalScan);
      vi.mocked(mockQueueService.getJobStatus).mockResolvedValue("pending");

      await expect(
        scanApplicationService.updateScan(scanId, updateRequest)
      ).rejects.toThrow(ConflictError);

      expect(mockQueueService.getJobStatus).toHaveBeenCalledWith("job-123");
      expect(mockScanRepository.update).not.toHaveBeenCalled();
    });

    it("should throw ConflictError when job status is running", async () => {
      const scanId = "507f1f77bcf86cd799439011";
      const originalScan = new Scan(
        scanId,
        ["https://example.com"],
        ScanStatus.running(),
        new Date(),
        new Date(),
        [],
        undefined,
        "job-456"
      );

      const updateRequest = new UpdateScanRequest(
        ["https://example.com"],
        "completed",
        [],
        null
      );

      vi.mocked(mockScanRepository.findById).mockResolvedValue(originalScan);
      vi.mocked(mockQueueService.getJobStatus).mockResolvedValue("running");

      await expect(
        scanApplicationService.updateScan(scanId, updateRequest)
      ).rejects.toThrow(ConflictError);

      expect(mockQueueService.getJobStatus).toHaveBeenCalledWith("job-456");
      expect(mockScanRepository.update).not.toHaveBeenCalled();
    });
  });
});
