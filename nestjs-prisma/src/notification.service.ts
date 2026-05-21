import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Kafka, Producer } from 'kafkajs';
import { PrismaService } from './prisma.service';

export type NotificationEvent = {
  type: string;
  recipientId: string;
};

@Injectable()
export class NotificationService implements OnModuleInit, OnModuleDestroy {
  private producer: Producer | null = null;

  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit() {
    const brokers = (process.env.KAFKA_BROKERS ?? 'localhost:9092')
      .split(',')
      .map((b) => b.trim())
      .filter(Boolean);

    const kafka = new Kafka({
      clientId: 'notification-api',
      brokers,
    });
    this.producer = kafka.producer();
    try {
      await this.producer.connect();
    } catch {
      console.warn('Kafka producer not connected — demo seed will write to DB only.');
      this.producer = null;
    }
  }

  async onModuleDestroy() {
    await this.producer?.disconnect();
  }

  buildContent(type: string, recipientId: string): string {
    switch (type) {
      case 'signup':
        return `Welcome! Your account was created for ${recipientId}.`;
      case 'login':
        return `New login detected for ${recipientId} from Chrome on Windows.`;
      case 'login_otp':
        return `Your OTP for ${recipientId} is 482910 (valid 5 minutes).`;
      case 'password_reset':
        return `Password reset requested for ${recipientId}. Ignore if this wasn't you.`;
      case 'payment_success':
        return `Payment of ₹499 succeeded for ${recipientId}.`;
      case 'security_alert':
        return `Unusual sign-in attempt blocked for ${recipientId}.`;
      default:
        return `Notification for ${recipientId}`;
    }
  }

  async saveFromEvent(data: NotificationEvent) {
    const content = this.buildContent(data.type, data.recipientId);
    return this.prisma.notificationLog.create({
      data: {
        recipientId: data.recipientId,
        content,
        category: data.type,
      },
    });
  }

  async listRecent(limit = 50) {
    return this.prisma.notificationLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  async publishEvent(event: NotificationEvent) {
    if (!this.producer) {
      return this.saveFromEvent(event);
    }

    await this.producer.send({
      topic: 'notification-triggers',
      messages: [{ value: JSON.stringify(event) }],
    });
    return { queued: true, ...event };
  }

  async seedLoginDemo(recipientId = 'demo_user') {
    const events: NotificationEvent[] = [
      { type: 'signup', recipientId },
      { type: 'login', recipientId },
      { type: 'login_otp', recipientId },
      { type: 'password_reset', recipientId },
      { type: 'payment_success', recipientId },
      { type: 'security_alert', recipientId },
    ];

    const results = [];
    for (const event of events) {
      results.push(await this.publishEvent(event));
      await new Promise((r) => setTimeout(r, 400));
    }
    return { sent: events.length, recipientId, results };
  }
}
