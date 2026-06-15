import { createClient } from "redis";
import { logger } from "./logger";
import {env} from "./env";

export const redis = createClient({
  socket: {
    host: env.REDIS_HOST,
    port: Number(env.REDIS_PORT),
  },
  password: env.REDIS_PASSWORD || "",
});
redis.on("connect", () => {
  logger.info("Redis connected");
});

redis.on("error", (err) => {
  logger.error(err, "Redis error");
});

redis.on("end", () => {
  logger.info("Redis disconnected");
});

redis.on("reconnecting", () => {
  logger.info("Redis reconnecting");
});

redis.on("ready", () => {
  logger.info("Redis ready");
});

redis.on("close", () => {
  logger.info("Redis closed");
});

redis.on("warning", (warning) => {
  logger.warn(warning, "Redis warning");
});