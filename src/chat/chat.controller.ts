import { Controller, Get, Post, Body, UseGuards, Request, Param } from '@nestjs/common';
import { ChatService } from './chat.service';
import { ChatMessageDto } from './dto/chat.dto';
import { JwtAuthGuard } from '../users/jwt-auth.guard'; // Adjust path as needed

@UseGuards(JwtAuthGuard) // Protect all routes in this controller
@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  // Send/store a chat message
@Post('message')
async sendMessage(@Body() dto: ChatMessageDto, @Request() req) {
  dto.senderId = req.user.userId; //  override senderId
  const saved = await this.chatService.storeMessage(dto);
  return { message: 'Message sent', data: saved };
}



 @Get('conversation/:userId')
async getConversation(@Request() req, @Param('userId') userId: string) {
  const user1 = req.user.id;
  const user2 = Number(userId);
  return this.chatService.getMessagesBetweenUsers(user1, user2);
}

}
