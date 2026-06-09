import "dotenv/config";

export const env = {
  PORT: process.env.PORT ?? 5000,
  DATABASE_URL: process.env.DATABASE_URL!,
  NODE_ENV: process.env.NODE_ENV ?? "development",
  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET!,
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET!,
  JWT_ACCESS_EXPIRES_IN:process.env.JWT_ACCESS_EXPIRES_IN ?? "15m",
  JWT_REFRESH_EXPIRES_IN:process.env.JWT_REFRESH_EXPIRES_IN ?? "7d",
  SMTP_HOST:process.env.SMTP_HOST,
  SMTP_PORT : process.env.SMTP_PORT,
  SMTP_USER : process.env.SMTP_USER,
  SMTP_PASS : process.env.SMTP_PASS,
  MAIL_FROM : process.env.MAIL_FROM,
  FRONTEND_URL: process.env.FRONTEND_URL,


};