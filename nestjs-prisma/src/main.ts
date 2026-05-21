import 'dotenv/config';
import { existsSync } from 'fs';
import { join } from 'path';
import { NestFactory } from '@nestjs/core';
import { INestApplication } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { Transport, MicroserviceOptions } from '@nestjs/microservices';

const kafkaBrokers = (process.env.KAFKA_BROKERS ?? 'localhost:9092')
  .split(',')
  .map((b) => b.trim())
  .filter(Boolean);

async function startKafkaMicroservice(app: INestApplication) {
  const maxAttempts = Number(process.env.KAFKA_CONNECT_RETRIES ?? 15);
  const delayMs = Number(process.env.KAFKA_CONNECT_DELAY_MS ?? 2000);

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      await app.startAllMicroservices();
      return;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (attempt === maxAttempts) {
        throw new Error(
          `Kafka not available after ${maxAttempts} attempts. From repo root run: npm run infra. Last error: ${message}`,
        );
      }
      console.warn(
        `Kafka not ready (${attempt}/${maxAttempts}). Retrying in ${delayMs / 1000}s...`,
      );
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  const frontendDist = join(process.cwd(), 'frontend', 'dist');
  if (existsSync(frontendDist)) {
    app.useStaticAssets(frontendDist);
    app.use((req, res, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api')) {
        return next();
      }
      if (req.path.includes('.')) {
        return next();
      }
      res.sendFile(join(frontendDist, 'index.html'));
    });
  } else {
    console.warn(
      'React build not found. Run: cd frontend && npm install && npm run build — or use npm run frontend:dev on port 5173',
    );
  }

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.KAFKA,
    options: {
      client: {
        brokers: kafkaBrokers,
      },
      consumer: {
        groupId: process.env.KAFKA_GROUP_ID ?? 'notification-group',
      },
    },
  });

  await startKafkaMicroservice(app);
  await app.listen(process.env.PORT ?? 3000);

  const port = process.env.PORT ?? 3000;
  const uiHint = existsSync(frontendDist)
    ? `http://localhost:${port}`
    : 'http://localhost:5173 (npm run frontend:dev)';
  console.log(
    `API: http://localhost:${port}/api  |  UI: ${uiHint}  |  Kafka: ${kafkaBrokers.join(', ')}`,
  );
}
bootstrap();