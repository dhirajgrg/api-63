import { Request, Response, NextFunction } from "express";
import {CustomError} from "./globalErrorHandleMiddleware";

const authMiddleware = (allowedRoles?: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const userRole = req.user?.role;
    if (!userRole || !allowedRoles?.includes(userRole)) {
      next(new CustomError("forbidden access", 403));
      return;
    }
    return next();
  };
};

export default authMiddleware;
