import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Group } from './group.entity';
import { GroupMember } from './group-member.entity';
import { GroupMessage } from './group-message.entity';
import { GroupService } from './group.service';
import { GroupController } from './group.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Group, GroupMember, GroupMessage])],
  controllers: [GroupController],   //  Add controller
  providers: [GroupService],
  exports: [GroupService],
})
export class GroupModule {}
