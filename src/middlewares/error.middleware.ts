import type {Request,Response,NextFunction,} from "express";

import { ApiError } from "../utils/ApiError";
import { logger } from "../config/logger";

export const errorMiddleware =(error: Error,req: Request,res: Response,next: NextFunction) => {
  if (error instanceof ApiError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

 logger.error({err: error,url: req.originalUrl, method: req.method,userId: req.user?.id,},error.message);
  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};