import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });

  // CORS
  app.enableCors({ origin: true, credentials: true });

  // Global prefix (opsiyonel)
  // app.setGlobalPrefix('api');

  // Request validation (class-validator kullanıyorsan)
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));

  // Reverse proxy arkasında güven (opsiyonel)
  // (app.getHttpAdapter().getInstance() as any).set('trust proxy', 1);

  // Graceful shutdown (Docker stop'ta bağlantıları düzgün kapatır)
  app.enableShutdownHooks();

  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port, '0.0.0.0');
  console.log(`API up on http://0.0.0.0:${port}`);
}
bootstrap();
