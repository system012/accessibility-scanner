export const ScanResultStatusEnum = {
  PENDING: 'pending',
  RUNNING: 'running',
  COMPLETED: 'completed',
  FAILED: 'failed',
} as const;

export type ScanResultStatusType = typeof ScanResultStatusEnum[keyof typeof ScanResultStatusEnum];

function isScanResultStatusType(value: string): value is ScanResultStatusType {
  return Object.values(ScanResultStatusEnum).includes(value as ScanResultStatusType);
}

export class ScanResultStatus {
  private constructor(private readonly value: ScanResultStatusType) {}

  public static pending(): ScanResultStatus {
    return new ScanResultStatus(ScanResultStatusEnum.PENDING);
  }

  public static running(): ScanResultStatus {
    return new ScanResultStatus(ScanResultStatusEnum.RUNNING);
  }

  public static completed(): ScanResultStatus {
    return new ScanResultStatus(ScanResultStatusEnum.COMPLETED);
  }

  public static failed(): ScanResultStatus {
    return new ScanResultStatus(ScanResultStatusEnum.FAILED);
  }

  public static fromString(value: string): ScanResultStatus {
    if (!isScanResultStatusType(value)) {
      throw new Error(`Invalid scan result status: ${value}`);
    }

    return new ScanResultStatus(value);
  }

  public isCompleted(): boolean {
    return this.value === ScanResultStatusEnum.COMPLETED;
  }

  public isFailed(): boolean {
    return this.value === ScanResultStatusEnum.FAILED;
  }

  public isPending(): boolean {
    return this.value === ScanResultStatusEnum.PENDING;
  }

  public isRunning(): boolean {
    return this.value === ScanResultStatusEnum.RUNNING;
  }

  public getValue(): string {
    return this.value;
  }

  public toString(): string {
    return this.value;
  }
}
