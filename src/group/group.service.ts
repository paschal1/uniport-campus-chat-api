import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Group } from './group.entity';
import { GroupMember } from './group-member.entity';
import { GroupMessage } from './group-message.entity';

@Injectable()
export class GroupService {
  constructor(
    @InjectRepository(Group) private groupRepo: Repository<Group>,
    @InjectRepository(GroupMember) private memberRepo: Repository<GroupMember>,
    @InjectRepository(GroupMessage) private messageRepo: Repository<GroupMessage>,
  ) {}

  async createGroup(name: string, creatorId: number) {
    const group = this.groupRepo.create({ name });
    const savedGroup = await this.groupRepo.save(group);

    const member = this.memberRepo.create({
      userId: creatorId,
      group: savedGroup,
    });
    await this.memberRepo.save(member);

    return savedGroup;
  }

  async addMember(groupId: number, userId: number) {
    const group = await this.groupRepo.findOneBy({ id: groupId });
    if (!group) throw new Error('Group not found');

    const member = this.memberRepo.create({ group, userId });
    return this.memberRepo.save(member);
  }

  async storeMessage(data: { groupId: number; senderId: number; content: string }) {
    const group = await this.groupRepo.findOneBy({ id: data.groupId });
    if (!group) throw new Error('Group not found');

    const msg = this.messageRepo.create({
      group,
      senderId: data.senderId,
      content: data.content,
    });

    return this.messageRepo.save(msg);
  }

  async getGroupMessages(groupId: number) {
    return this.messageRepo.find({
      where: { group: { id: groupId } },
      order: { createdAt: 'ASC' },
    });
  }

  async getUserGroups(userId: number) {
    const memberships = await this.memberRepo.find({
      where: { userId },
      relations: ['group'],
    });
    return memberships.map((m) => m.group);
  }
}
