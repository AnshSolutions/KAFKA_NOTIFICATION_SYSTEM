import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { NotificationService } from './notification.service';

@Controller('api')
export class NotificationsController {
  constructor(private readonly notifications: NotificationService) {}

  @Get('notifications')
  list(@Query('limit') limit?: string) {
    return this.notifications.listRecent(
      limit ? Math.min(Number(limit) || 50, 100) : 50,
    );
  }

  @Post('demo/seed')
  seed(@Body() body?: { recipientId?: string }) {
    return this.notifications.seedLoginDemo(
      body?.recipientId?.trim() || 'demo_user',
    );
  }

  @Post('demo/trigger')
  trigger(@Body() body: { type: string; recipientId?: string }) {
    return this.notifications.publishEvent({
      type: body.type || 'login',
      recipientId: body.recipientId?.trim() || 'demo_user',
    });
  }
}
