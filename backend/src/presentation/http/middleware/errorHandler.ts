import { Request, Response, NextFunction } from 'express';
import { isApplicationError } from '../../../application/errors/ApplicationErrors';
import { InfrastructureError } from '../../../infrastructure/errors/InfrastructureError';

export function errorHandler(
  error: Error,
  req: Request,
  res: Response,
  _next: NextFunction,
): Response | void {
  const logLevel = isApplicationError(error) && error.statusCode >= 400 && error.statusCode < 500 ? 'warn' : 'error';
  console[logLevel as 'warn' | 'error']('Error occurred:', {
    name: error.name,
    message: error.message,
    stack: error.stack,
    path: req.path,
    method: req.method,
  });

  if (isApplicationError(error)) {
    const exposeMessage = error.statusCode >= 400 && error.statusCode < 500;
    return res.status(error.statusCode).json({
      error: {
        message: exposeMessage ? error.message : 'Internal server error',
        type: error.name,
      },
    });
  }

  if (error instanceof InfrastructureError) {
    console.error('Unhandled infrastructure error:', error);
    return res.status(500).json({
      error: {
        message: 'Internal server error',
        type: 'InfrastructureError',
      },
    });
  }

  console.error('Unhandled error:', error);
  res.status(500).json({
    error: {
      message: 'Internal server error',
      type: 'UnexpectedError',
    },
  });
}
