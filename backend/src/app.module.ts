import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { GroupsModule } from './groups/groups.module';
import { MessagesModule } from './messages/messages.module';

@Module({
  imports: [GroupsModule, MessagesModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
