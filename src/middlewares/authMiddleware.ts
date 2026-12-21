import { Request, Response, NextFunction } from "express";
import { JwtPayload } from "jsonwebtoken";
import { verifySessionToken } from "../utilities/helper";
import { CustomError } from "./globalErrorHandleMiddleware";

const authMiddleware = (allowedRoles?: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      next(new CustomError("Unauthorized", 401));
      return;
    }

    const token = authHeader.split(" ")[1];

    try {
      const decoded = verifySessionToken(token) as JwtPayload;
      const userId = decoded?.id;
      const userRole = decoded?.role;

      if (!userId || !userRole) {
        next(new CustomError("Unauthorized", 401));
        return;
      }

      req.user = { id: userId, role: userRole };

      if (allowedRoles && !allowedRoles.includes(userRole)) {
        next(new CustomError("forbidden access", 403));
        return;
      }
    } catch (error) {
      next(new CustomError("Unauthorized", 401));
      return;
    }

    return next();
  };
};

export default authMiddleware;
