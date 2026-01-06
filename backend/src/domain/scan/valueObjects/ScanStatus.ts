export const ScanStatusEnum = {
  PENDING: 'pending',
  RUNNING: 'running',
  COMPLETED: 'completed',
  FAILED: 'failed',
} as const;

export type ScanStatusType = typeof ScanStatusEnum[keyof typeof ScanStatusEnum];

function isScanStatusType(value: string): value is ScanStatusType {
  return Object.values(ScanStatusEnum).includes(value as ScanStatusType);
}

export class ScanStatus {
  private constructor(private readonly value: ScanStatusType) {}

  public static pending(): ScanStatus {
    return new ScanStatus(ScanStatusEnum.PENDING);
  }

  public static running(): ScanStatus {
    return new ScanStatus(ScanStatusEnum.RUNNING);
  }

  public static completed(): ScanStatus {
    return new ScanStatus(ScanStatusEnum.COMPLETED);
  }

  public static failed(): ScanStatus {
    return new ScanStatus(ScanStatusEnum.FAILED);
  }

  public static fromString(value: string): ScanStatus {
    if (!isScanStatusType(value)) {
      throw new Error(`Invalid scan status: ${value}`);
    }

    return new ScanStatus(value);
  }

  public isCompleted(): boolean {
    return this.value === ScanStatusEnum.COMPLETED;
  }

  public isFailed(): boolean {
    return this.value === ScanStatusEnum.FAILED;
  }

  public isTerminal(): boolean {
    return this.isCompleted() || this.isFailed();
  }

  public getValue(): string {
    return this.value;
  }

  public toString(): string {
    return this.value;
  }
}
