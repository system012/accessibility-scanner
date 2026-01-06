import { ScanResultStatusEnum, ScanResultStatusType } from "../valueObjects/ScanResultStatus";
import { ScanStatusEnum, ScanStatusType } from "../valueObjects/ScanStatus";

export class ScanValidationService {
  private static readonly MAX_URLS_PER_SCAN = 5;
  private static readonly ALLOWED_PROTOCOLS = ["http:", "https:"];

  public validateUrls(urls: string[]): void {
    if (!urls || urls.length === 0) {
      throw new Error("At least one URL is required");
    }

    if (urls.length > ScanValidationService.MAX_URLS_PER_SCAN) {
      throw new Error(
        `Maximum ${ScanValidationService.MAX_URLS_PER_SCAN} URLs allowed per scan`
      );
    }

    for (const url of urls) {
      this.validateSingleUrl(url);
    }

    const uniqueUrls = new Set(urls);
    if (uniqueUrls.size !== urls.length) {
      throw new Error("Duplicate URLs are not allowed");
    }
  }

  private validateSingleUrl(url: string): void {
    if (!url || url.trim().length === 0) {
      throw new Error("URL cannot be empty");
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(url);
    } catch {
      throw new Error(`Invalid URL format: ${url}`);
    }

    if (!ScanValidationService.ALLOWED_PROTOCOLS.includes(parsedUrl.protocol)) {
      throw new Error(
        `Invalid protocol for URL: ${url}. Only HTTP and HTTPS are allowed`
      );
    }

    if (!parsedUrl.hostname) {
      throw new Error(`Invalid hostname for URL: ${url}`);
    }
  }

  public validateScanStatus(status: string): void {
    const validStatuses = Object.values(ScanStatusEnum)
    if (!validStatuses.includes(status as ScanStatusType)) {
      throw new Error(
        `Invalid scan status: ${status}. Must be one of: ${validStatuses.join(", ")}`
      );
    }
  }

  public validateScanResultStatus(status: string): void {
    const validStatuses = Object.values(ScanResultStatusEnum)
    if (!validStatuses.includes(status as ScanResultStatusType)) {
      throw new Error(
        `Invalid scan result status: ${status}. Must be one of: ${validStatuses.join(", ")}`
      );
    }
  }
}
