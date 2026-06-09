import type {Request,Response,NextFunction,} from "express";

import { ApiError }
from "../utils/ApiError";

export const errorMiddleware =(error: Error,req: Request,res: Response,next: NextFunction) => {
  if (error instanceof ApiError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  console.error(error);

  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};