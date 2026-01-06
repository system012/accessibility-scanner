export interface ErrorContext {
  [key: string]: unknown;
}

export class InfrastructureError extends Error {
  public readonly context: ErrorContext;

  constructor(
    message: string,
    context: ErrorContext & { cause?: Error } = {}
  ) {
    const { cause, ...restContext } = context;
    super(message);
    this.name = 'InfrastructureError';
    this.context = restContext;

    if (cause) {
      this.cause = cause;
    }

    Object.setPrototypeOf(this, InfrastructureError.prototype);
  }
}
