import app from './app';
import {env} from './config/env';
import { logger } from './config/logger';
import { redis } from './config/redis';
import { emailService,} from "./services/email.services";
import { prisma } from './config/prisma';

const bootstrap = async () => {
  
  await prisma.$connect();
  await redis.connect();
  await emailService.verifyConnection();

  app.listen(env.PORT, () => {
    logger.info("Starting server...");
    logger.info({port: env.PORT,},`Server started`);
    
  });
};

bootstrap();