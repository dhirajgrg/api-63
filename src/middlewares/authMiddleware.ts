import { Request, Response, NextFunction } from "express";
import { JwtPayload } from "jsonwebtoken";
import { verifySessionToken } from "../utilities/helper";
import { CustomError } from "./globalErrorHandleMiddleware";

const authMiddleware = (allowedRoles?: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    // The header wins; browsers without one fall back to the cookie
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : (req.cookies?.sessionToken as string | undefined);

    if (!token) {
      next(new CustomError("Unauthorized", 401));
      return;
    }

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
