import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const logger = new Logger('BOOTSTRAP');
  const port = process.env.PORT ?? 3000;

  await app.listen(port, "0.0.0.0", () => {
    logger.log(`App listening on port ${port}`);
  });
}
bootstrap();
