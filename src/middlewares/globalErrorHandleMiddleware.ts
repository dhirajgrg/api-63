import { type Request, type Response, type NextFunction } from "express";

// custom error handler
export class CustomError extends Error {
  statusCode: number;
  details: Record<string, string>;
  constructor(
    message: string,
    statusCode: number,
    details: Record<string, string> = {},
  ) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

//global error handler
export const globalErrorHandler = (err: CustomError, req: Request, res: Response, next: NextFunction) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error";
  let details = err.details || null;

  console.log(err)

  res.status(statusCode).json({
    data: null,
    message: message,
    meta: details,
  });
};




