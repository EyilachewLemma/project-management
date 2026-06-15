import type {Request,Response, NextFunction,} from "express";

import { ApiError } from "../utils/ApiError";

export const requireRole = (...roles: string[]) => (req: Request,res: Response,next: NextFunction) => {
    if (!req.user) {
              throw new ApiError(401,"Unauthorized");
    }

    if (!roles.includes(req.user.role?.name ?? "" )) {
      throw new ApiError(403,"Forbidden");
    }

    next();
  };