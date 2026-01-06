import { describe, it, expect, beforeEach, vi } from "vitest";
import { ScanApplicationService } from "../../../application/services/ScanApplicationService";
import { IScanRepository } from "../../../domain/scan/repositories/IScanRepository";
import { IQueueService } from "../../../application/interfaces/IQueueService";
import { IIdGenerator } from "../../../application/interfaces/IIdGenerator";
import { ScanValidationService } from "../../../domain/scan/services/ScanValidationService";
import { Scan } from "../../../domain/scan/entities/Scan";
import { ScanStatus } from "../../../domain/scan/valueObjects/ScanStatus";
import { ScanResponse } from "../../../application/dtos/ScanResponse";
import {
  ValidationError,
  NotFoundError,
} from "../../../application/errors/ApplicationErrors";

describe("ScanApplicationService - getScanById", () => {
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

  describe("successful retrieval", () => {
    it("should return scan response when scan exists", async () => {
      const scanId = "507f1f77bcf86cd799439011";
      const scan = new Scan(
        scanId,
        ["https://example.com"],
        ScanStatus.pending(),
        new Date(),
        new Date()
      );

      vi.mocked(mockScanRepository.findById).mockResolvedValue(scan);

      const response = await scanApplicationService.getScanById(scanId);

      expect(response).toBeInstanceOf(ScanResponse);
      expect(response.scanId).toBe(scanId);
      expect(response.urls).toEqual(["https://example.com"]);
      expect(response.status).toBe("pending");
      expect(mockScanRepository.findById).toHaveBeenCalledWith(scanId);
    });
  });

  describe("error cases", () => {
    it("should throw ValidationError for invalid scan ID format", async () => {
      const invalidId = "invalid-id";

      await expect(scanApplicationService.getScanById(invalidId)).rejects.toThrow(ValidationError);
      await expect(scanApplicationService.getScanById(invalidId)).rejects.toThrow("Invalid scan ID format");
      expect(mockScanRepository.findById).not.toHaveBeenCalled();
    });

    it("should throw NotFoundError when scan does not exist", async () => {
      const scanId = "507f1f77bcf86cd799439011";

      vi.mocked(mockScanRepository.findById).mockResolvedValue(null);

      await expect(scanApplicationService.getScanById(scanId)).rejects.toThrow(NotFoundError);
      await expect(scanApplicationService.getScanById(scanId)).rejects.toThrow(`Scan with ID ${scanId} not found`);
      expect(mockScanRepository.findById).toHaveBeenCalledWith(scanId);
    });
  });
});