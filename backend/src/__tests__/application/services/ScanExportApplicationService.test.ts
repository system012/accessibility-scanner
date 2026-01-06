import { describe, it, expect, beforeEach, vi } from "vitest";
import { ScanExportApplicationService } from "../../../application/services/ScanExportApplicationService";
import { IScanRepository } from "../../../domain/scan/repositories/IScanRepository";
import { IScanExporter } from "../../../application/interfaces/IScanExporter";
import { Scan } from "../../../domain/scan/entities/Scan";
import { ScanStatus } from "../../../domain/scan/valueObjects/ScanStatus";
import { ScanResult } from "../../../domain/scan/valueObjects/ScanResult";
import { ScanResultStatus } from "../../../domain/scan/valueObjects/ScanResultStatus";
import {
  NotFoundError,
} from "../../../application/errors/ApplicationErrors";
import { Readable } from "stream";

describe("ScanExportApplicationService", () => {
  let scanExportApplicationService: ScanExportApplicationService;
  let mockScanRepository: IScanRepository;
  let mockExporter: IScanExporter;

  beforeEach(() => {
    mockScanRepository = {
      save: vi.fn(),
      findById: vi.fn(),
      findAll: vi.fn(),
      update: vi.fn(),
      getPendingScansCount: vi.fn(),
      delete: vi.fn(),
    } as IScanRepository;

    mockExporter = {
      export: vi.fn(),
      contentType: "text/csv",
      fileExtension: "csv",
    } as IScanExporter;

    scanExportApplicationService = new ScanExportApplicationService(
      mockScanRepository,
      mockExporter
    );
  });

  describe("successful export", () => {
    it("should return stream and filename for valid scan ID", async () => {
      const scanId = "507f1f77bcf86cd799439011";
      const mockStream = {} as Readable;
      const scan = new Scan(
        scanId,
        ["https://example.com"],
        ScanStatus.completed(),
        new Date(),
        new Date()
      );

      const result = new ScanResult(
        "https://example.com",
        ScanResultStatus.completed(),
        [
          {
            id: "color-contrast",
            impact: "serious",
            description: "Color contrast issue",
            help: "Fix contrast",
            helpUrl: "https://example.com/help",
            nodes: [
              {
                html: "<button>Click</button>",
                target: [["button", "id=submit-btn"]],
              },
            ],
          },
        ],
        5,
        new Date()
      );

      scan.results = [result];

      vi.mocked(mockScanRepository.findById).mockResolvedValue(scan);
      vi.mocked(mockExporter.export).mockReturnValue(mockStream);

      const { stream, filename } = await scanExportApplicationService.exportScan(scanId);

      expect(stream).toBe(mockStream);
      expect(filename).toMatch(/^scan-507f1f77bcf86cd799439011-\d{4}-\d{2}-\d{2}\.csv$/);
      expect(mockScanRepository.findById).toHaveBeenCalledWith(scanId);
      expect(mockExporter.export).toHaveBeenCalledWith(scan);
    });

    it("should include correct date in filename", async () => {
      const scanId = "507f1f77bcf86cd799439011";
      const mockStream = {} as Readable;
      const scan = new Scan(
        scanId,
        ["https://example.com"],
        ScanStatus.completed(),
        new Date(),
        new Date()
      );

      vi.mocked(mockScanRepository.findById).mockResolvedValue(scan);
      vi.mocked(mockExporter.export).mockReturnValue(mockStream);

      const { filename } = await scanExportApplicationService.exportScan(scanId);

      expect(filename).toContain("scan-507f1f77bcf86cd799439011-");
      expect(filename).toMatch(/\.csv$/);
    });
  });

  describe("error cases", () => {
    it("should throw NotFoundError when scan does not exist", async () => {
      const scanId = "507f1f77bcf86cd799439011";

      vi.mocked(mockScanRepository.findById).mockResolvedValue(null);

      await expect(
        scanExportApplicationService.exportScan(scanId)
      ).rejects.toThrow(NotFoundError);

      await expect(
        scanExportApplicationService.exportScan(scanId)
      ).rejects.toThrow(`Scan with ID ${scanId} not found`);

      expect(mockScanRepository.findById).toHaveBeenCalledWith(scanId);
      expect(mockExporter.export).not.toHaveBeenCalled();
    });
  });
});
