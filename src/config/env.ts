import "dotenv/config";

export const env = {
  PORT: process.env.PORT ?? 5000,
  DATABASE_URL: process.env.DATABASE_URL!,
  NODE_ENV: process.env.NODE_ENV ?? "development",
  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET!,
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET!,
  JWT_ACCESS_EXPIRES_IN:process.env.JWT_ACCESS_EXPIRES_IN ?? "1h",
  JWT_REFRESH_EXPIRES_IN:process.env.JWT_REFRESH_EXPIRES_IN ?? "7d",
  SMTP_HOST:process.env.SMTP_HOST,
  SMTP_PORT : process.env.SMTP_PORT,
  SMTP_USER : process.env.SMTP_USER,
  SMTP_PASS : process.env.SMTP_PASS,
  MAIL_FROM : process.env.MAIL_FROM,
  FRONTEND_URL: process.env.FRONTEND_URL,
  LOG_LEVEL: process.env.NODE_ENV === "production" ? "info" : "debug",
  MAX_LOGIN_ATTEMPTS: process.env.MAX_LOGIN_ATTEMPTS ?? 3,
  // Redis Related Variables
 REDIS_HOST: process.env.REDIS_HOST ?? "localhost",
 REDIS_PORT: process.env.REDIS_PORT ?? 6379,
 REDIS_PASSWORD: process.env.REDIS_PASSWORD ?? "",

  


};