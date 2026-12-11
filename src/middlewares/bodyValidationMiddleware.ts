import type{ Request, Response, NextFunction } from "express";
import z, { ZodError } from "zod";
import {CustomError} from "./globalErrorHandleMiddleware";

const bodyValidator = (schema: z.ZodType) => {
  return async (req:Request, res:Response, next:NextFunction) => {
    try {
      let data = req.body || {};
      let dat = await schema.parseAsync(data);
      req.body = dat;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        let errBag: Record<string, string> = {};
        error.issues.map((issue) => {
          errBag[issue.path.join(".")] = issue.message;
        });
        next(new CustomError("validation failed", 403, errBag));
      } else {
        next(error);
      }
    }
  };
};

export default bodyValidator;