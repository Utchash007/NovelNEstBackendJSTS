import { Request, Response, NextFunction } from 'express';
import { AppError, errorResponse } from '../utils/response';
import logger from '../utils/logger';

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  next: NextFunction,
) => {
  const isClientError = err instanceof AppError && err.statusCode < 500;

  if (isClientError) {
    logger.warn(`Client Error: ${err.message}`, { path: req.path, statusCode: err.statusCode });
  } else {
    logger.error(`System Error: ${err.message}`, { stack: err.stack, path: req.path });
  }

  if (err instanceof AppError) {
    return errorResponse(res, err.message, err.statusCode);
  }

  // Handle default internal server errors
  return errorResponse(
    res,
    process.env.NODE_ENV === 'production' ? 'Internal Server Error' : err.message,
    500,
  );
};

export default errorHandler;
