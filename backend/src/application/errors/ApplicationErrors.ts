export class ApplicationError extends Error {
  public statusCode = 500;
  public readonly cause?: Error;

  constructor(
    message: string,
    context: { cause?: Error } = {}
  ) {
    super(message);
    this.name = 'ApplicationError';
    this.cause = context.cause;
    Object.setPrototypeOf(this, ApplicationError.prototype);
  }
}

export class ValidationError extends ApplicationError {
  public statusCode = 400;

  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
    Object.setPrototypeOf(this, ValidationError.prototype);
  }
}

export class NotFoundError extends ApplicationError {
  public statusCode = 404;

  constructor(message: string) {
    super(message);
    this.name = "NotFoundError";
    Object.setPrototypeOf(this, NotFoundError.prototype);
  }
}

export class ConflictError extends ApplicationError {
  public statusCode = 409;

  constructor(message: string) {
    super(message);
    this.name = "ConflictError";
    Object.setPrototypeOf(this, ConflictError.prototype);
  }
}

export class ScanNotFoundError extends NotFoundError {
  constructor(scanId: string) {
    super(`Scan with ID ${scanId} not found`);
    this.name = 'ScanNotFoundError';
    Object.setPrototypeOf(this, ScanNotFoundError.prototype);
  }
}

export class ExportError extends ApplicationError {
  public statusCode = 500;

  constructor(
    message: string,
    context: { cause?: Error } = {}
  ) {
    super(message, context);
    this.name = 'ExportError';
    Object.setPrototypeOf(this, ExportError.prototype);
  }
}

export function isApplicationError(error: unknown): error is ApplicationError {
  return error instanceof ApplicationError;
}
