import pinoHttp from "pino-http";

import { logger } from "../config/logger";
import { tokenService } from "../services/token.service";

export const requestLogger = pinoHttp({
      logger,
      genReqId:()=>tokenService.genReqId(),// helps to identify each request 
      customSuccessMessage:(req, res) => {
        return `${req.method} ${req.url} completed`;
      },

    customErrorMessage:
      (req, res, err) => {
        return `${req.method} ${req.url} failed`;
      },
  });