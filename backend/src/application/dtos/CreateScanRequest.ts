import { ValidationError } from "../errors/ApplicationErrors";

export class CreateScanRequest {
  constructor(public readonly urls: string[]) {
    this.validate();
  }

  private validate(): void {
    if (!this.urls) {
      throw new ValidationError("URLs array is required");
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
  }
}
