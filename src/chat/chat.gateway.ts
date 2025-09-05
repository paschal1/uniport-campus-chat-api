import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service';
import { ChatMessageDto } from './dto/chat.dto';
import { GroupService } from 'src/group/group.service';

@WebSocketGateway({
  cors: {
    origin: 'http://localhost:3000',
  },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  constructor(
    private readonly chatService: ChatService,
    private readonly groupService: GroupService, // ✅ Inject GroupService
  ) {}

  @WebSocketServer()
  server: Server; // ✅ Add server instance to emit messages

  // Track connected users using their numeric IDs
  private connectedUsers: Record<number, Socket> = {};

  handleConnection(socket: Socket) {
    const userIdStr = socket.handshake.query.userId as string;
    const userId = Number(userIdStr);

    if (!isNaN(userId)) {
      this.connectedUsers[userId] = socket;
      console.log(` User connected: ${userId}`);
    } else {
      console.warn('Invalid userId on connection');
      socket.disconnect(true);
    }
  }

  handleDisconnect(socket: Socket) {
    const userId = Object.keys(this.connectedUsers).find(
      (key) => this.connectedUsers[Number(key)].id === socket.id,
    );
    if (userId) {
      delete this.connectedUsers[Number(userId)];
      console.log(`User disconnected: ${userId}`);
    }
  }

  // ----------- PRIVATE CHAT -----------

  @SubscribeMessage('send_message')
  async handleMessage(
    @MessageBody() payload: ChatMessageDto,
    @ConnectedSocket() client: Socket,
  ) {
    const savedMessage = await this.chatService.storeMessage(payload);

    const recipientSocket = this.connectedUsers[savedMessage.recipientId];
    const senderSocket = this.connectedUsers[savedMessage.senderId];

    if (recipientSocket) {
      recipientSocket.emit('receive_message', savedMessage);
    }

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

  @SubscribeMessage('get_online_users')
  handleGetOnlineUsers() {
    return Object.keys(this.connectedUsers).map((id) => Number(id));
  }

  // ----------- GROUP CHAT -----------

  @SubscribeMessage('join_group')
  async handleJoinGroup(
    @MessageBody() data: { groupId: number; userId: number },
    @ConnectedSocket() client: Socket,
  ) {
    await this.groupService.addMember(data.groupId, data.userId);
    client.join(`group_${data.groupId}`);
    console.log(`User ${data.userId} joined group ${data.groupId}`);
    return { event: 'joined_group', groupId: data.groupId };
  }

  @SubscribeMessage('send_group_message')
  async handleGroupMessage(
    @MessageBody() data: { groupId: number; senderId: number; content: string },
  ) {
    const savedMessage = await this.groupService.storeMessage(data);

    this.server
      .to(`group_${data.groupId}`)
      .emit('receive_group_message', savedMessage);

    return savedMessage;
  }

  @SubscribeMessage('get_group_messages')
  async handleGetGroupMessages(@MessageBody() data: { groupId: number }) {
    return this.groupService.getGroupMessages(data.groupId);
  }
}
