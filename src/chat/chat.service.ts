import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ChatMessage } from './chat-message.entity';
import { Repository } from 'typeorm';
import { ChatMessageDto } from './dto/chat.dto';

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(ChatMessage)
    private chatRepo: Repository<ChatMessage>,
  ) {}

 async storeMessage(dto: ChatMessageDto) {
  const message = this.chatRepo.create({
    senderId: dto.senderId,
    recipientId: dto.recipientId,
    message: dto.message,
  });
  return await this.chatRepo.save(message);
}


  async getMessagesBetweenUsers(user1Id: number, user2Id: number) {
  return this.chatRepo.find({
    where: [
      { senderId: user1Id, recipientId: user2Id },
      { senderId: user2Id, recipientId: user1Id },
    ],
    order: { createdAt: 'ASC' },
  });
}

}
