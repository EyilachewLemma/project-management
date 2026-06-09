import app from './app';
import {env} from './config/env';
import { emailService,} from "./services/email.services";

const start = async () => {
  await emailService.verifyConnection();

  app.listen(env.PORT, () => {
    console.log(
      `Server running on ${env.PORT}`
    );
  });
};

start();