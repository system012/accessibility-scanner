import { InfrastructureError, ErrorContext } from './InfrastructureError';

export class DatabaseError extends InfrastructureError {
  constructor(
    message: string,
    context: ErrorContext & { cause?: Error } = {}
  ) {
    super(message, context);
    this.name = 'DatabaseError';
    Object.setPrototypeOf(this, DatabaseError.prototype);
  }
}
