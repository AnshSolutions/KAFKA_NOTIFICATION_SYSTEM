import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { NotificationService } from './notification.service';

@Controller()
export class AppController {
  constructor(private readonly notifications: NotificationService) {}

  @EventPattern('notification-triggers')
  async handleNotification(@Payload() message: Record<string, unknown>) {
    const data = this.parseEventPayload(message);
    console.log('Received Event:', data);

    const notification = await this.notifications.saveFromEvent(data);
    console.log('Notification Saved:', notification);
  }

  private parseEventPayload(message: Record<string, unknown>): {
    type: string;
    recipientId: string;
  } {
    const raw = message.value ?? message;
    const parsed =
      typeof raw === 'string'
        ? (JSON.parse(raw) as Record<string, unknown>)
        : (raw as Record<string, unknown>);

    return {
      type: String(parsed.type ?? 'unknown'),
      recipientId: String(parsed.recipientId ?? ''),
    };
  }
}
