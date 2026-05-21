import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { NotificationsController } from './notifications.controller';
import { NotificationService } from './notification.service';
import { PrismaService } from './prisma.service';

@Module({
  imports: [],
  controllers: [AppController, NotificationsController],
  providers: [AppService, PrismaService, NotificationService],
})
export class AppModule {}
