import { AxeResults, NodeResult } from "axe-core";
import { ScanResultStatus } from "./ScanResultStatus";

export interface AccessibilityViolation {
  id: string;
  impact: "minor" | "moderate" | "serious" | "critical";
  description: string;
  help: string;
  helpUrl: string;
  nodes: Array<{
    html: string;
    target: NodeResult["target"];
  }>;
}

export class ScanResult {
  constructor(
    public readonly url: string,
    public readonly status: ScanResultStatus,
    public readonly violations: AccessibilityViolation[],
    public readonly passes: number,
    public readonly timestamp: Date,
    public readonly error?: string
  ) {
    this.validate();
  }

  private validate(): void {
    if (!this.url || !this.isValidUrl(this.url)) {
      throw new Error("Invalid URL provided");
    }
  }

  private isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  public hasViolations(): boolean {
    return this.violations.length > 0;
  }

  public static fromAxeResults(
    url: string,
    axeResults: AxeResults
  ): ScanResult {
    return new ScanResult(
      url,
      ScanResultStatus.completed(),
      axeResults.violations.map((v) => ({
        id: v.id,
        impact: v.impact as AccessibilityViolation["impact"],
        description: v.description,
        help: v.help,
        helpUrl: v.helpUrl,
        nodes: v.nodes.map((n) => ({
          html: n.html,
          target: n.target,
        })),
      })),
      axeResults.passes.length,
      new Date()
    );
  }

  public static createPending(url: string): ScanResult {
    return new ScanResult(
      url,
      ScanResultStatus.pending(),
      [],
      0,
      new Date()
    );
  }

  public static createRunning(url: string): ScanResult {
    return new ScanResult(
      url,
      ScanResultStatus.running(),
      [],
      0,
      new Date()
    );
  }

  public static createError(url: string, errorMessage: string): ScanResult {
    return new ScanResult(
      url,
      ScanResultStatus.failed(),
      [],
      0,
      new Date(),
      errorMessage
    );
  }
}
