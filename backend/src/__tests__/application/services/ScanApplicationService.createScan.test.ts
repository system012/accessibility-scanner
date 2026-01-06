import { describe, it, expect, beforeEach, vi } from "vitest";
import { ScanApplicationService } from "../../../application/services/ScanApplicationService";
import { IScanRepository } from "../../../domain/scan/repositories/IScanRepository";
import { IQueueService } from "../../../application/interfaces/IQueueService";
import { IIdGenerator } from "../../../application/interfaces/IIdGenerator";
import { ScanValidationService } from "../../../domain/scan/services/ScanValidationService";
import { Scan } from "../../../domain/scan/entities/Scan";
import { CreateScanRequest } from "../../../application/dtos/CreateScanRequest";
import {
  ValidationError
} from "../../../application/errors/ApplicationErrors";

describe("ScanApplicationService - createScan", () => {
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

  describe("successful scan creation", () => {
    it("should successfully create scan with single valid URL", async () => {
      const request = new CreateScanRequest(["https://example.com"]);
      const jobId = "job-123";

      vi.mocked(mockScanRepository.save).mockResolvedValue(undefined);
      vi.mocked(mockQueueService.addScanJob).mockResolvedValue(jobId);
      vi.mocked(mockScanRepository.update).mockResolvedValue(undefined);

      const response = await scanApplicationService.createScan(request);

      expect(response).toBeDefined();
      expect(response.urls).toEqual(["https://example.com"]);
      expect(response.status).toBe("pending");
    });

    it("should successfully create scan with multiple valid URLs", async () => {
      const urls = [
        "https://example.com",
        "https://test.com",
        "https://demo.com",
      ];
      const request = new CreateScanRequest(urls);
      const jobId = "job-456";

      vi.mocked(mockScanRepository.save).mockResolvedValue(undefined);
      vi.mocked(mockQueueService.addScanJob).mockResolvedValue(jobId);
      vi.mocked(mockScanRepository.update).mockResolvedValue(undefined);

      const response = await scanApplicationService.createScan(request);

      expect(response).toBeDefined();
      expect(response.urls).toEqual(urls);
      expect(response.status).toBe("pending");
    });

    it("should save scan with correct initial data", async () => {
      const request = new CreateScanRequest(["https://example.com"]);
      let savedScan: Scan | null = null;

      vi.mocked(mockScanRepository.save).mockImplementation(
        async (scan: Scan) => {
          savedScan = scan;
        }
      );
      vi.mocked(mockQueueService.addScanJob).mockResolvedValue("job-123");
      vi.mocked(mockScanRepository.update).mockResolvedValue(undefined);

      await scanApplicationService.createScan(request);

      expect(savedScan).not.toBeNull();
      expect(savedScan!.urls).toEqual(["https://example.com"]);
      expect(savedScan!.status.getValue()).toBe("pending");
      expect(savedScan!.results).toHaveLength(1);
      expect(savedScan!.results[0].url).toBe("https://example.com");
      expect(savedScan!.results[0].status.getValue()).toBe("pending");
    });

    it("should create queue job and update scan with jobId", async () => {
      const request = new CreateScanRequest(["https://example.com"]);
      const jobId = "job-789";
      let savedScan: Scan | null = null;
      let updatedScan: Scan | null = null;

      vi.mocked(mockScanRepository.save).mockImplementation(
        async (scan: Scan) => {
          savedScan = scan;
        }
      );
      vi.mocked(mockQueueService.addScanJob).mockResolvedValue(jobId);
      vi.mocked(mockScanRepository.update).mockImplementation(
        async (scan: Scan) => {
          updatedScan = scan;
        }
      );

      await scanApplicationService.createScan(request);

      expect(mockQueueService.addScanJob).toHaveBeenCalledWith(
        savedScan!.id,
        savedScan!.urls
      );
      expect(updatedScan).not.toBeNull();
      expect(updatedScan!.jobId).toBe(jobId);
    });

    it("should return correct ScanResponse", async () => {
      const request = new CreateScanRequest(["https://example.com"]);
      const jobId = "job-999";

      vi.mocked(mockScanRepository.save).mockResolvedValue(undefined);
      vi.mocked(mockQueueService.addScanJob).mockResolvedValue(jobId);
      vi.mocked(mockScanRepository.update).mockResolvedValue(undefined);

      const response = await scanApplicationService.createScan(request);

      expect(response.scanId).toBeDefined();
      expect(response.urls).toEqual(["https://example.com"]);
      expect(response.status).toBe("pending");
      expect(response.createdAt).toBeDefined();
      expect(response.updatedAt).toBeDefined();
    });
  });

  describe("CreateScanRequest DTO validation", () => {
    it("should throw ValidationError for empty URL array", () => {
      expect(() => new CreateScanRequest([])).toThrow(ValidationError);
    });

    it("should throw ValidationError for null URLs", () => {
      expect(() => new CreateScanRequest(null as any)).toThrow(ValidationError);
    });

    it("should throw ValidationError for undefined URLs", () => {
      expect(() => new CreateScanRequest(undefined as any)).toThrow(ValidationError);
    });

    it("should throw ValidationError for non-array URLs", () => {
      expect(() => new CreateScanRequest("not-an-array" as any)).toThrow(ValidationError);
    });

    it("should throw ValidationError for URLs containing non-strings", () => {
      expect(() => new CreateScanRequest(["https://example.com", 123 as any])).toThrow(ValidationError);
    });
  });
});
