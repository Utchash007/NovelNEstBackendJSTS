import { Response } from 'express';

export class AppError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode: number = 500) {
    super(message);
    this.statusCode = statusCode;
    Object.setPrototypeOf(this, new Target.prototype.constructor(message));
  }
}

// Fix prototype chain manually for TS
const Target = Error;

export const successResponse = <T>(
  res: Response,
  data: T,
  message: string = 'Success',
  statusCode: number = 200,
) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

export const errorResponse = (
  res: Response,
  message: string = 'Internal Server Error',
  statusCode: number = 500,
  details: unknown = null,
) => {
  return res.status(statusCode).json({
    success: false,
    message,
    statusCode,
    ...(details && { details }),
  });
};
