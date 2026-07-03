import { Global, Module } from '@nestjs/common';
import { SlackNotificationService } from './slack.service';

@Global()
@Module({
  providers: [SlackNotificationService],
  exports: [SlackNotificationService],
})
export class NotificationsModule {}
