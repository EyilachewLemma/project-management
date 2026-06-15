import nodemailer from "nodemailer";

import { env } from "../config/env";
import { logger } from "../config/logger";

class EmailService {
  private transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: false,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    } as any);

  async sendEmail(to: string,subject: string,html: string ) {
    await this.transporter.sendMail({from: env.MAIL_FROM,to,subject,html,});
       }
 async verifyConnection() {
  await this.transporter.verify();
logger.info("SMTP connection established");
}
}

export const emailService = new EmailService();