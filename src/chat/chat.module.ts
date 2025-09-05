import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChatController } from './chat.controller';
import { ChatService } from './chat.service';
import { ChatMessage } from './chat-message.entity';
import { ChatGateway } from './chat.gateway';  
import { GroupModule } from '../group/group.module';

@Module({
  imports: [TypeOrmModule.forFeature([ChatMessage]), GroupModule],
  controllers: [ChatController],
  providers: [ChatService, ChatGateway], 
  exports: [ChatService],
})
export class ChatModule {}
