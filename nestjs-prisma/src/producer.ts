import 'dotenv/config';
import { Kafka } from 'kafkajs';

const brokers = (process.env.KAFKA_BROKERS ?? 'localhost:9092')
  .split(',')
  .map((b) => b.trim())
  .filter(Boolean);

const kafka = new Kafka({
  clientId: 'auth-service',
  brokers,
});

const producer = kafka.producer();

async function sendMessage() {
  const maxAttempts = 10;
  const delayMs = 2000;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      await producer.connect();
      break;
    } catch (error) {
      if (attempt === maxAttempts) {
        throw error;
      }
      console.warn(
        `Kafka not ready (${attempt}/${maxAttempts}). Retrying in ${delayMs / 1000}s...`,
      );
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }

  console.log('Producer Connected');

  await producer.send({
    topic: 'notification-triggers',
    messages: [
      {
        value: JSON.stringify({
          type: 'signup',
          recipientId: 'ansh_101',
        }),
      },
    ],
  });

  console.log('Event Sent Successfully');
  await producer.disconnect();
}

sendMessage().catch((error) => {
  console.error('Producer failed:', error);
  process.exit(1);
});