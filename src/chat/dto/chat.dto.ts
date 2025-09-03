import { IsNumber, IsString, IsOptional } from 'class-validator';

export class ChatMessageDto {
  @IsOptional()
  @IsNumber()
  senderId?: number;

  @IsNumber()
  recipientId: number;

  @IsString()
  message: string;
}
