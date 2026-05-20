import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { PrismaService } from './prisma.service';

// Payload ka structure define karne ke liye interface
interface NotificationPayload {
  recipientId: string;
  name: string;
  action: 'signup' | 'payment_success';
}

@Controller()
export class AppController {
  constructor(private readonly prisma: PrismaService) {}

  // Yeh decorator Kafka ke topic se incoming events consume karega
  @EventPattern('notification-triggers')
  async handleNotificationEvent(@Payload() data: NotificationPayload) {
    console.log('📥 [Kafka Event Captured]:', data);

    let content = '';
    if (data.action === 'signup') {
      content = `Welcome, ${data.name}! Your account has been successfully verified.`;
    } else if (data.action === 'payment_success') {
      content = `Hi ${data.name}, we have successfully processed your invoice.`;
    } else {
      content = `Notification update for action: ${data.action}`;
    }

    // Prisma ka use karke Postgres Database mein data insert karna
    const log = await this.prisma.notificationLog.create({
      data: {
        recipientId: data.recipientId,
        content: content,
        category: data.action.toUpperCase(),
        status: 'SENT',
      },
    });

    console.log(`💾 [Database Log Saved]: Row ID: ${log.id}`);
  }
}