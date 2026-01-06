import { Scan } from "../../domain/scan/entities/Scan";
import { ViolationDto } from "./ViolationDto";

interface ScanResultDto {
  url: string;
  status: string;
  violations: ViolationDto[];
  timestamp: string;
  error?: string;
}

export class ScanResponse {
  public readonly scanId: string;
  public readonly urls: string[];
  public readonly status: string;
  public readonly createdAt: string;
  public readonly updatedAt: string;
  public readonly results: ScanResultDto[];
  public readonly error?: string;

  constructor(scan: Scan) {
    this.scanId = scan.id;
    this.urls = scan.urls;
    this.status = scan.status.getValue();
    this.createdAt = scan.createdAt.toISOString();
    this.updatedAt = scan.updatedAt.toISOString();
    this.results = this.mapResults(scan);
    this.error = scan.error;
  }

  private mapResults(scan: Scan): ScanResultDto[] {
    return scan.results.map((result) => ({
      url: result.url,
      status: result.status.getValue(),
      passes: result.passes,
      violations: result.violations.map((violation) => ({
        ruleId: violation.id,
        impact: violation.impact,
        description: violation.description,
        helpUrl: violation.helpUrl,
        nodes: violation.nodes.map((node) => ({
          html: node.html,
          target: node.target.flatMap((selector) => selector),
        })),
      })),
      timestamp: result.timestamp.toISOString(),
      error: result.error,
    }));
  }

  public static fromScan(scan: Scan): ScanResponse {
    return new ScanResponse(scan);
  }
}
