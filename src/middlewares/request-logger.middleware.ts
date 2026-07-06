import pinoHttp from "pino-http";
import type {Request,Response} from "express";
import { logger } from "../config/logger";
import { tokenService } from "../services/token.service";

export const requestLogger = pinoHttp({
  logger,
  genReqId: () => tokenService.genReqId(), // Generate unique request ID for tracking

  customSuccessMessage: (req, res) => {
    return `${req.method} ${req.url} - Status: ${res.statusCode}`;
  },

  customErrorMessage: (req:Request, res:Response, err:any) => {
    const statusCode = res.statusCode || 500;
    const errorMessage = err?.message || "Unknown error";
    const errorStack = err?.stack || "";

    // Log full error details
    logger.error(
      {
        method: req.method,
        url: req.url,
        statusCode,
        errorMessage,
        errorStack,
        requestId: req.id,
        userId: req?.user?.id, // Log user info if authenticated
      },
      `Request failed: ${req.method} ${req.url}`,
    );

    return `${req.method} ${req.url} - Status: ${statusCode} - Error: ${errorMessage}`;
  },

  // Log requests at trace level for verbose debugging
  level: "debug",

  // Customize which headers/properties are serialized
  serializers: {
    req: (req) => ({
      method: req.method,
      url: req.url,
      headers: {
        "user-agent": req.headers["user-agent"],
        "content-type": req.headers["content-type"],
      },
      remoteAddress: req.socket?.remoteAddress,
      remotePort: req.socket?.remotePort,
    }),
  },
});
