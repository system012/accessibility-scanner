import { describe, it, expect, beforeEach } from "vitest";
import { ScanValidationService } from "../../../../domain/scan/services/ScanValidationService";

describe("ScanValidationService", () => {
  let scanValidationService: ScanValidationService;

  beforeEach(() => {
    scanValidationService = new ScanValidationService();
  });

  describe("validateUrls", () => {
    it("should throw error for empty URL array", () => {
      expect(() => scanValidationService.validateUrls([])).toThrow(
        "At least one URL is required"
      );
    });

    it("should throw error for more than 5 URLs", () => {
      const urls = [
        "https://example1.com",
        "https://example2.com",
        "https://example3.com",
        "https://example4.com",
        "https://example5.com",
        "https://example6.com",
      ];

      expect(() => scanValidationService.validateUrls(urls)).toThrow(
        "Maximum 5 URLs allowed per scan"
      );
    });

    it("should throw error for invalid URL format", () => {
      expect(() => scanValidationService.validateUrls(["not-a-valid-url"])).toThrow(
        "Invalid URL format: not-a-valid-url"
      );
    });

    it("should throw error for duplicate URLs", () => {
      const urls = [
        "https://example.com",
        "https://example.com",
      ];

      expect(() => scanValidationService.validateUrls(urls)).toThrow(
        "Duplicate URLs are not allowed"
      );
    });

    it("should throw error for non-HTTP/HTTPS protocol", () => {
      expect(() => scanValidationService.validateUrls(["ftp://example.com"])).toThrow(
        "Invalid protocol for URL: ftp://example.com. Only HTTP and HTTPS are allowed"
      );
    });

    it("should throw error for empty URL string", () => {
      expect(() => scanValidationService.validateUrls([""])).toThrow(
        "URL cannot be empty"
      );
    });

    it("should throw error for whitespace-only URL", () => {
      expect(() => scanValidationService.validateUrls(["   "])).toThrow(
        "URL cannot be empty"
      );
    });

    it("should throw error for URL without hostname", () => {
      expect(() => scanValidationService.validateUrls(["https://"])).toThrow(
        "Invalid URL format: https://"
      );
    });

    it("should pass validation for valid single URL", () => {
      expect(() => scanValidationService.validateUrls(["https://example.com"])).not.toThrow();
    });

    it("should pass validation for valid multiple URLs", () => {
      const urls = [
        "https://example1.com",
        "https://example2.com",
        "https://example3.com",
      ];

      expect(() => scanValidationService.validateUrls(urls)).not.toThrow();
    });

    it("should pass validation for maximum allowed URLs", () => {
      const urls = [
        "https://example1.com",
        "https://example2.com",
        "https://example3.com",
        "https://example4.com",
        "https://example5.com",
      ];

      expect(() => scanValidationService.validateUrls(urls)).not.toThrow();
    });
  });

  describe("validateScanStatus", () => {
    it("should not throw for valid scan statuses", () => {
      expect(() => scanValidationService.validateScanStatus("pending")).not.toThrow();
      expect(() => scanValidationService.validateScanStatus("running")).not.toThrow();
      expect(() => scanValidationService.validateScanStatus("completed")).not.toThrow();
      expect(() => scanValidationService.validateScanStatus("failed")).not.toThrow();
    });

    it("should throw error for invalid scan status", () => {
      expect(() => scanValidationService.validateScanStatus("invalid")).toThrow(
        "Invalid scan status: invalid. Must be one of: pending, running, completed, failed"
      );
    });
  });

  describe("validateScanResultStatus", () => {
    it("should not throw for valid scan result statuses", () => {
      expect(() => scanValidationService.validateScanResultStatus("pending")).not.toThrow();
      expect(() => scanValidationService.validateScanResultStatus("running")).not.toThrow();
      expect(() => scanValidationService.validateScanResultStatus("completed")).not.toThrow();
      expect(() => scanValidationService.validateScanResultStatus("failed")).not.toThrow();
    });

    it("should throw error for invalid scan result status", () => {
      expect(() => scanValidationService.validateScanResultStatus("invalid")).toThrow(
        "Invalid scan result status: invalid. Must be one of: pending, running, completed, failed"
      );
    });
  });
});