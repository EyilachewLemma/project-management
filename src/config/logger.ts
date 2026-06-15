import pino from "pino";
import {env} from "../config/env";

const loggerOptions: pino.LoggerOptions = {
  level: env.LOG_LEVEL || "info",
  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      "res.headers['set-cookie']",
      "password",
      "refreshToken",
      "accessToken",
    ],
    remove: true,
  },
};

if (env.NODE_ENV !== "production") {
  // assign transport only in non-production to avoid undefined union type issues
  // use any cast to satisfy pino's transport typing for this simple config
  (loggerOptions as any).transport = { target: "pino-pretty" };
}

export const logger = pino(loggerOptions);