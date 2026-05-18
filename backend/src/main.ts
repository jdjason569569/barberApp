import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Habilitar CORS para permitir llamadas del frontend
  app.enableCors();

  // Habilitar ValidationPipe de forma global de acuerdo con las reglas de backend.md
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true, // Auto-transform payloads to match DTO classes
    }),
  );

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
