import { ValidationError } from "../errors/ApplicationErrors";
import { AccessibilityViolation } from "../../domain/scan/valueObjects/ScanResult";

export interface UpdateScanResultDto {
  url: string;
  status: string;
  violations: AccessibilityViolation[];
  passes: number;
  timestamp: string;
  error?: string;
}

export class UpdateScanRequest {
  constructor(
    public readonly urls: string[],
    public readonly status: string,
    public readonly results: UpdateScanResultDto[],
    public readonly error?: string | null
  ) {
    this.validate();
  }

  private validate(): void {
    if (!this.urls) {
      throw new ValidationError("URLs field is required");
    }

    if (!Array.isArray(this.urls)) {
      throw new ValidationError("URLs must be an array");
    }

    if (this.urls.length === 0) {
      throw new ValidationError("At least one URL is required");
    }

    for (const url of this.urls) {
      if (typeof url !== "string") {
        throw new ValidationError("All URLs must be strings");
      }
    }

    if (!this.status) {
      throw new ValidationError("Status field is required");
    }

    if (typeof this.status !== "string") {
      throw new ValidationError("Status must be a string");
    }

    if (!this.results) {
      throw new ValidationError("Results field is required");
    }

    if (!Array.isArray(this.results)) {
      throw new ValidationError("Results must be an array");
    }

    for (const result of this.results) {
      if (!result.url || typeof result.url !== "string") {
        throw new ValidationError("Each result must have a URL string");
      }
      if (!result.status || typeof result.status !== "string") {
        throw new ValidationError("Each result must have a status string");
      }
      if (!Array.isArray(result.violations)) {
        throw new ValidationError("Each result must have a violations array");
      }
      if (typeof result.passes !== "number") {
        throw new ValidationError("Each result must have a passes count");
      }
      if (!result.timestamp) {
        throw new ValidationError("Each result must have a timestamp");
      }
    }
  }
}
