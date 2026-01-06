import { describe, it, expect, beforeEach, vi } from "vitest";
import { ScanApplicationService } from "../../../application/services/ScanApplicationService";
import { IScanRepository } from "../../../domain/scan/repositories/IScanRepository";
import { IQueueService } from "../../../application/interfaces/IQueueService";
import { IIdGenerator } from "../../../application/interfaces/IIdGenerator";
import { ScanValidationService } from "../../../domain/scan/services/ScanValidationService";
import { Scan } from "../../../domain/scan/entities/Scan";
import { ScanStatus } from "../../../domain/scan/valueObjects/ScanStatus";
import { ScanResponse } from "../../../application/dtos/ScanResponse";

describe("ScanApplicationService - getAllScans", () => {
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
    it("should return empty array when no scans exist", async () => {
      vi.mocked(mockScanRepository.findAll).mockResolvedValue([]);

      const responses = await scanApplicationService.getAllScans();

      expect(responses).toEqual([]);
      expect(mockScanRepository.findAll).toHaveBeenCalledTimes(1);
    });

    it("should return array of scan responses when scans exist", async () => {
      const scanId1 = "507f1f77bcf86cd799439011";
      const scanId2 = "507f1f77bcf86cd799439012";
      const scan1 = new Scan(
        scanId1,
        ["https://example.com"],
        ScanStatus.pending(),
        new Date(),
        new Date()
      );
      const scan2 = new Scan(
        scanId2,
        ["https://test.com"],
        ScanStatus.completed(),
        new Date(),
        new Date()
      );
      const scans = [scan1, scan2];

      vi.mocked(mockScanRepository.findAll).mockResolvedValue(scans);

      const responses = await scanApplicationService.getAllScans();

      expect(responses).toHaveLength(2);
      expect(responses[0]).toBeInstanceOf(ScanResponse);
      expect(responses[0].scanId).toBe(scanId1);
      expect(responses[0].urls).toEqual(["https://example.com"]);
      expect(responses[0].status).toBe("pending");
      expect(responses[1]).toBeInstanceOf(ScanResponse);
      expect(responses[1].scanId).toBe(scanId2);
      expect(responses[1].urls).toEqual(["https://test.com"]);
      expect(responses[1].status).toBe("completed");
      expect(mockScanRepository.findAll).toHaveBeenCalledTimes(1);
    });
  });
});