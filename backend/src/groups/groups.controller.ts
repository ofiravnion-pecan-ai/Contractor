import { Controller, Post, Body, Get } from '@nestjs/common';
import { GroupsService } from './groups.service';

export interface CreateGroupDto {
  name: string;
  participants: string[];
}

export interface CreateMultipleGroupsDto {
  groups: CreateGroupDto[];
}

@Controller('groups')
export class GroupsController {
  constructor(private readonly groupsService: GroupsService) {}

  @Get('status')
  async getStatus() {
    return this.groupsService.checkConnectionStatus();
  }

  @Post('create')
  async createGroup(@Body() createGroupDto: CreateGroupDto) {
    return this.groupsService.createGroup(
      createGroupDto.name,
      createGroupDto.participants,
    );
  }

  @Post('create-multiple')
  async createMultipleGroups(@Body() createMultipleDto: CreateMultipleGroupsDto) {
    return this.groupsService.createMultipleGroups(createMultipleDto.groups);
  }
}
