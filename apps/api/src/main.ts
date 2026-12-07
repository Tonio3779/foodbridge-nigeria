
import 'dotenv/config';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  // TEMPORARY DATABASE CONNECTION DIAGNOSTICS
  console.log('API WORKING DIRECTORY:', process.cwd());
  console.log('DATABASE CONFIG:', {
    host: process.env.DATABASE_URL
      ? new URL(process.env.DATABASE_URL).hostname
      : 'MISSING',
    port: process.env.DATABASE_URL
      ? new URL(process.env.DATABASE_URL).port
      : 'MISSING',
    sslmode: process.env.DATABASE_URL
      ? new URL(process.env.DATABASE_URL).searchParams.get('sslmode')
      : 'MISSING',
  });

  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api/v1');

  app.enableCors({
    origin: process.env.FRONTEND_URL?.split(',') ?? 'http://localhost:5173',
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const port = Number(process.env.PORT ?? 4000);

  await app.listen(port);

  console.log(`FoodBridge API running on http://localhost:${port}/api/v1`);
}

bootstrap();
