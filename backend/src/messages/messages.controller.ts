import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { MessagesService } from './messages.service';

export interface GetMessagesDto {
  groupId: string;
  limit?: number;
  includeMedia?: boolean;
}

export interface AnalyzeMessagesDto {
  groupId: string;
  analysisType?: string;
}

@Controller('messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Get('group/:groupId')
  async getGroupMessages(
    @Param('groupId') groupId: string,
    @Query('limit') limit?: number,
    @Query('includeMedia') includeMedia?: boolean,
  ) {
    return this.messagesService.getGroupMessages(
      groupId,
      limit ? parseInt(limit.toString()) : undefined,
      includeMedia !== undefined ? includeMedia === true : true,
    );
  }

  @Post('analyze')
  async analyzeMessages(@Body() analyzeDto: AnalyzeMessagesDto) {
    return this.messagesService.analyzeMessages(
      analyzeDto.groupId,
      analyzeDto.analysisType || 'summary',
    );
  }
}

