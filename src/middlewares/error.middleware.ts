import type {Request,Response,NextFunction,} from "express";

import { ApiError } from "../utils/ApiError";
import { logger } from "../config/logger";

export const errorMiddleware =(error: Error,req: Request,res: Response,next: NextFunction) => {
   logger.error({err: error,url: req.originalUrl, method: req.method,userId: req.user?.id,},error.message);
   if (error.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: "Invalid data provided",
    });
  
    
  }
  if (error instanceof ApiError) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message:error.message ||  error.message,
    });
  }


  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};