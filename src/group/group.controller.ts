import { Controller, Post, Get, Param, Body } from '@nestjs/common';
import { GroupService } from './group.service';

@Controller('groups')
export class GroupController {
  constructor(private readonly groupService: GroupService) {}

  @Post()
  async createGroup(@Body() body: { name: string; creatorId: number }) {
    return this.groupService.createGroup(body.name, body.creatorId);
  }

  @Post(':id/members')
  async addMember(@Param('id') groupId: number, @Body() body: { userId: number }) {
    return this.groupService.addMember(groupId, body.userId);
  }

  @Get(':id/messages')
  async getGroupMessages(@Param('id') groupId: number) {
    return this.groupService.getGroupMessages(groupId);
  }

  @Get('user/:id')
  async getUserGroups(@Param('id') userId: number) {
    return this.groupService.getUserGroups(userId);
  }
}
