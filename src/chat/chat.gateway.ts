import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Socket } from 'socket.io';
import { ChatService } from './chat.service';
import { ChatMessageDto } from './dto/chat.dto';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  constructor(private readonly chatService: ChatService) {}

  // Track connected users using their numeric IDs
  private connectedUsers: Record<number, Socket> = {};

  handleConnection(socket: Socket) {
    const userIdStr = socket.handshake.query.userId as string;
    const userId = Number(userIdStr);

    if (!isNaN(userId)) {
      this.connectedUsers[userId] = socket;
      console.log(`✅ User connected: ${userId}`);
    } else {
      console.warn('❌ Invalid userId on connection');
      socket.disconnect(true);
    }
  }

  handleDisconnect(socket: Socket) {
    const userId = Object.keys(this.connectedUsers).find(
      (key) => this.connectedUsers[Number(key)].id === socket.id,
    );
    if (userId) {
      delete this.connectedUsers[Number(userId)];
      console.log(`❌ User disconnected: ${userId}`);
    }
  }

  @SubscribeMessage('send_message')
  async handleMessage(
    @MessageBody() payload: ChatMessageDto,
    @ConnectedSocket() client: Socket,
  ) {
    const savedMessage = await this.chatService.storeMessage(payload);

    const recipientSocket = this.connectedUsers[savedMessage.recipientId];
    const senderSocket = this.connectedUsers[savedMessage.senderId];

    // Emit to recipient if online
    if (recipientSocket) {
      recipientSocket.emit('receive_message', savedMessage);
    }

    // Optional: Avoid echo if frontend already shows it locally
    if (senderSocket && senderSocket.id !== client.id) {
      senderSocket.emit('receive_message', savedMessage);
    }

    return savedMessage;
  }

  @SubscribeMessage('get_conversation')
  async handleConversation(
    @MessageBody() data: { user1: string; user2: string },
  ) {
    const user1 = Number(data.user1);
    const user2 = Number(data.user2);

    if (isNaN(user1) || isNaN(user2)) {
      return [];
    }

    return await this.chatService.getMessagesBetweenUsers(user1, user2);
  }

  // Optional: Get list of currently online users (for sidebar)
  @SubscribeMessage('get_online_users')
  handleGetOnlineUsers() {
    return Object.keys(this.connectedUsers).map((id) => Number(id));
  }
}
