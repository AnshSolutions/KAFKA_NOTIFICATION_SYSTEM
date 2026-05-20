import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Kafka Microservice configuration link karna
  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.KAFKA,
    options: {
      client: {
        brokers: ['localhost:9092'],
      },
      consumer: {
        groupId: 'notification-group',
      },
    },
  });

  // Kafka and HTTP dono ko ek sath start karna
  await app.startAllMicroservices();
  await app.listen(3000);
  console.log('🚀 Custom NestJS Microservice Engine is LIVE on port 3000!');
}
bootstrap();